import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertMatchSchema, insertPlayerSchema, insertSponsorSchema, insertVoteSchema, insertPartnerSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all matches
  app.get("/api/matches", async (_req, res) => {
    try {
      const matches = await storage.getAllMatches();
      res.json(matches);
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

  // Create partner
  app.post("/api/partners", async (req, res) => {
    try {
      const validatedPartner = insertPartnerSchema.parse(req.body);
      const partner = await storage.createPartner(validatedPartner);
      res.status(201).json(partner);
    } catch (error) {
      console.error("Error creating partner:", error);
      res.status(400).json({ error: "Failed to create partner" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
