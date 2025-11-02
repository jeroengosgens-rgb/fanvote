import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertMatchSchema, insertPlayerSchema, insertSponsorSchema, insertVoteSchema, insertPartnerSchema, updatePartnerSchema } from "@shared/schema";
import { setupAuth, isAuthenticated } from "./replitAuth";

// Helper functions for match status and voting deadlines
function getMatchStatus(matchDateTime: Date | null): 'upcoming' | 'live' | 'completed' {
  if (!matchDateTime) {
    return 'upcoming'; // Default to upcoming if no datetime is set
  }
  
  const now = new Date();
  const matchStart = new Date(matchDateTime);
  const matchEnd = new Date(matchStart.getTime() + 2 * 60 * 60 * 1000); // Match + 2 hours
  
  if (now < matchStart) {
    return 'upcoming';
  } else if (now >= matchStart && now <= matchEnd) {
    return 'live';
  } else {
    return 'completed';
  }
}

function isVotingOpen(matchDateTime: Date | null): boolean {
  if (!matchDateTime) {
    return true; // Allow voting for legacy matches without datetime
  }
  
  const now = new Date();
  const matchStart = new Date(matchDateTime);
  const votingDeadline = new Date(matchStart.getTime() + 3 * 60 * 60 * 1000); // Match + 2h duration + 1h grace period
  
  // Voting is open if match has started and deadline hasn't passed
  return now >= matchStart && now < votingDeadline;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication
  await setupAuth(app);

  // Get current user
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
  // Get all matches with dynamic status
  app.get("/api/matches", async (_req, res) => {
    try {
      const matches = await storage.getAllMatches();
      
      // Update match status dynamically based on current time
      const matchesWithStatus = matches.map(match => ({
        ...match,
        status: getMatchStatus(match.matchDateTime)
      }));
      
      res.json(matchesWithStatus);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch matches" });
    }
  });

  // Get single match with players and sponsors
  app.get("/api/matches/:id", async (req, res) => {
    try {
      const match = await storage.getMatch(req.params.id);
      if (!match) {
        return res.status(404).json({ error: "Match not found" });
      }

      const players = await storage.getPlayersByMatch(req.params.id);
      const sponsors = await storage.getSponsorsByMatch(req.params.id);

      res.json({ match, players, sponsors });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch match" });
    }
  });

  // Create match with players and sponsors
  app.post("/api/matches", async (req, res) => {
    try {
      const { players, sponsors, ...matchData } = req.body;

      // Validate match data
      const validatedMatch = insertMatchSchema.parse(matchData);
      
      // Create match
      const match = await storage.createMatch(validatedMatch);

      // Create players
      if (players && Array.isArray(players)) {
        for (const playerData of players) {
          const validatedPlayer = insertPlayerSchema.parse({
            ...playerData,
            matchId: match.id
          });
          await storage.createPlayer(validatedPlayer);
        }
      }

      // Create sponsors
      if (sponsors && Array.isArray(sponsors)) {
        for (const sponsorData of sponsors) {
          const validatedSponsor = insertSponsorSchema.parse({
            ...sponsorData,
            matchId: match.id
          });
          await storage.createSponsor(validatedSponsor);
        }
      }

      res.status(201).json(match);
    } catch (error) {
      console.error("Error creating match:", error);
      res.status(400).json({ error: "Failed to create match" });
    }
  });

  // Submit vote
  app.post("/api/matches/:id/vote", async (req, res) => {
    try {
      const matchId = req.params.id;
      const { sessionId, bestPlayerId, secondBestPlayerId, thirdBestPlayerId } = req.body;

      // Check if match exists
      const match = await storage.getMatch(matchId);
      if (!match) {
        return res.status(404).json({ error: "Match not found" });
      }

      // Check if voting is still open (1 hour after match end)
      if (!isVotingOpen(match.matchDateTime)) {
        return res.status(403).json({ error: "Stemmen is gesloten voor deze wedstrijd" });
      }

      // Check if user already voted
      const existingVote = await storage.getVoteBySessionAndMatch(sessionId, matchId);
      if (existingVote) {
        return res.status(400).json({ error: "You have already voted for this match" });
      }

      // Validate vote data
      const validatedVote = insertVoteSchema.parse({
        matchId,
        sessionId,
        bestPlayerId,
        secondBestPlayerId,
        thirdBestPlayerId
      });

      // Create vote
      const vote = await storage.createVote(validatedVote);
      res.status(201).json(vote);
    } catch (error) {
      console.error("Error submitting vote:", error);
      res.status(400).json({ error: "Failed to submit vote" });
    }
  });

  // Get match rankings with detailed vote breakdown
  app.get("/api/matches/:id/rankings", async (req, res) => {
    try {
      const match = await storage.getMatch(req.params.id);
      if (!match) {
        return res.status(404).json({ error: "Match not found" });
      }

      const players = await storage.getPlayersByMatch(req.params.id);
      const votes = await storage.getVotesByMatch(req.params.id);

      // Count votes for each player
      const voteStats = new Map<string, { bestVotes: number, secondBestVotes: number, thirdBestVotes: number }>();
      
      players.forEach(player => {
        voteStats.set(player.id, { bestVotes: 0, secondBestVotes: 0, thirdBestVotes: 0 });
      });

      votes.forEach(vote => {
        const best = voteStats.get(vote.bestPlayerId);
        if (best) best.bestVotes++;
        
        const second = voteStats.get(vote.secondBestPlayerId);
        if (second) second.secondBestVotes++;
        
        const third = voteStats.get(vote.thirdBestPlayerId);
        if (third) third.thirdBestVotes++;
      });

      // Create rankings with detailed stats (Best: 3 points, Second: 2 points, Third: 1 point)
      const rankings = players.map(player => {
        const stats = voteStats.get(player.id) || { bestVotes: 0, secondBestVotes: 0, thirdBestVotes: 0 };
        const totalPoints = (stats.bestVotes * 3) + (stats.secondBestVotes * 2) + (stats.thirdBestVotes * 1);
        
        return {
          player,
          bestVotes: stats.bestVotes,
          secondBestVotes: stats.secondBestVotes,
          thirdBestVotes: stats.thirdBestVotes,
          totalPoints
        };
      });

      // Sort by points (descending)
      rankings.sort((a, b) => b.totalPoints - a.totalPoints);

      res.json(rankings);
    } catch (error) {
      console.error("Error fetching match rankings:", error);
      res.status(500).json({ error: "Failed to fetch match rankings" });
    }
  });

  // Get match results with vote tallies
  app.get("/api/matches/:id/results", async (req, res) => {
    try {
      const match = await storage.getMatch(req.params.id);
      if (!match) {
        return res.status(404).json({ error: "Match not found" });
      }

      const players = await storage.getPlayersByMatch(req.params.id);
      const votes = await storage.getVotesByMatch(req.params.id);
      const sponsors = await storage.getSponsorsByMatch(req.params.id);

      // Count votes for each player (Best: 3 points, Second: 2 points, Third: 1 point)
      const playerPoints = new Map<string, number>();
      
      votes.forEach(vote => {
        playerPoints.set(vote.bestPlayerId, (playerPoints.get(vote.bestPlayerId) || 0) + 3);
        playerPoints.set(vote.secondBestPlayerId, (playerPoints.get(vote.secondBestPlayerId) || 0) + 2);
        playerPoints.set(vote.thirdBestPlayerId, (playerPoints.get(vote.thirdBestPlayerId) || 0) + 1);
      });

      // Create player ranking with points
      const playersWithPoints = players.map(player => ({
        ...player,
        points: playerPoints.get(player.id) || 0
      }));

      // Sort by points (descending)
      playersWithPoints.sort((a, b) => b.points - a.points);

      if (playersWithPoints.length < 3) {
        return res.status(400).json({ error: "Not enough players to show results" });
      }

      res.json({
        match,
        winner: playersWithPoints[0],
        secondPlace: playersWithPoints[1],
        thirdPlace: playersWithPoints[2],
        sponsor: sponsors[0] || null
      });
    } catch (error) {
      console.error("Error fetching match results:", error);
      res.status(500).json({ error: "Failed to fetch match results" });
    }
  });

  // Get all partners
  app.get("/api/partners", async (_req, res) => {
    try {
      const partners = await storage.getAllPartners();
      res.json(partners);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch partners" });
    }
  });

  // Get single partner
  app.get("/api/partners/:id", async (req, res) => {
    try {
      const partner = await storage.getPartner(req.params.id);
      if (!partner) {
        return res.status(404).json({ error: "Partner not found" });
      }
      res.json(partner);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch partner" });
    }
  });

  // Create partner
  app.post("/api/partners", async (req, res) => {
    try {
      const validatedPartner = insertPartnerSchema.parse(req.body);
      const partner = await storage.createPartner(validatedPartner);
      res.status(201).json(partner);
    } catch (error: any) {
      console.error("Error creating partner:", error);
      // Distinguish validation errors from server errors
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: "Invalid partner data" });
      }
      res.status(500).json({ error: "Failed to create partner" });
    }
  });

  // Update partner
  app.patch("/api/partners/:id", async (req, res) => {
    try {
      const validatedPartner = updatePartnerSchema.parse(req.body);
      
      // Ensure at least one field is being updated
      if (Object.keys(validatedPartner).length === 0) {
        return res.status(400).json({ error: "At least one field must be provided for update" });
      }
      
      const partner = await storage.updatePartner(req.params.id, validatedPartner);
      if (!partner) {
        return res.status(404).json({ error: "Partner not found" });
      }
      res.json(partner);
    } catch (error: any) {
      console.error("Error updating partner:", error);
      // Distinguish validation errors from server errors
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: "Invalid partner data" });
      }
      res.status(500).json({ error: "Failed to update partner" });
    }
  });

  // Delete partner
  app.delete("/api/partners/:id", async (req, res) => {
    try {
      const deleted = await storage.deletePartner(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Partner not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting partner:", error);
      res.status(500).json({ error: "Failed to delete partner" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
