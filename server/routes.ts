import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertMatchSchema, updateMatchSchema, insertPlayerSchema, updatePlayerSchema, insertSponsorSchema, updateSponsorSchema, insertVoteSchema, insertGoalVoteSchema, insertPredictionSchema, updatePredictionSchema, insertPartnerSchema, updatePartnerSchema, insertFollowSchema, insertReactionSchema, insertCommentSchema, insertTimelineEventSchema, updateTimelineEventSchema, insertInviteSchema, registerUserSchema, loginSchema, insertBlogPostSchema, updateBlogPostSchema } from "@shared/schema";
import { setupAuth, isAuthenticated, hashPassword } from "./replitAuth";
import { getUserPermissions, canManageInvites, canEditLineup, canManageTimeline, canDeleteMatch } from "./permissions";
import { calculatePredictionScore } from "./scoring";
import crypto from "crypto";
import passport from "passport";
import multer from "multer";
import path from "path";
import fs from "fs";
import { nanoid } from "nanoid";

// Helper functions for match status and voting deadlines
function getMatchStatus(matchDateTime: Date | null, timelineEvents?: any[]): 'upcoming' | 'live' | 'completed' {
  // Priority 1: Check timeline events for manual control
  if (timelineEvents && timelineEvents.length > 0) {
    const hasEndMatch = timelineEvents.some(event => event.type === 'end_match');
    const hasStartEvent = timelineEvents.some(event => 
      event.type === 'start_first_half' || event.type === 'start_second_half'
    );
    
    // If match has ended manually via timeline
    if (hasEndMatch) {
      return 'completed';
    }
    
    // If match has started manually but not ended
    if (hasStartEvent) {
      return 'live';
    }
  }
  
  // Priority 2: Fall back to time-based status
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
  const matchEnd = new Date(matchStart.getTime() + 2 * 60 * 60 * 1000); // Match ends 2 hours after start
  const votingDeadline = new Date(matchEnd.getTime() + 1 * 60 * 60 * 1000); // Voting closes 1 hour after match end
  
  // Voting is open from match start until 1 hour after match end
  return now >= matchStart && now < votingDeadline;
}

// Helper function to map player team to role team
function mapTeamToRole(team: string): 'A' | 'B' {
  return team === 'home' ? 'A' : 'B';
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication
  await setupAuth(app);

  // Register new user
  app.post('/api/register', async (req, res) => {
    try {
      const validatedData = registerUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(400).json({ error: "Email already registered" });
      }
      
      // Hash password
      const hashedPassword = await hashPassword(validatedData.password);
      
      // Create user
      const user = await storage.createUser({
        email: validatedData.email,
        password: hashedPassword,
        firstName: validatedData.firstName,
        lastName: validatedData.lastName,
        role: validatedData.role || "fan",
        profileImageUrl: null,
      });
      
      // Auto-login after registration
      req.login(user, (err) => {
        if (err) {
          return res.status(500).json({ error: "Registration successful but login failed" });
        }
        res.status(201).json({ 
          message: "Registration successful",
          user: {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role
          }
        });
      });
    } catch (error: any) {
      console.error("Registration error:", error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: "Invalid registration data", details: error.errors });
      }
      res.status(500).json({ error: "Registration failed" });
    }
  });

  // Login
  app.post('/api/login', (req, res, next) => {
    try {
      const validatedData = loginSchema.parse(req.body);
      
      passport.authenticate('local', (err: any, user: any, info: any) => {
        if (err) {
          return next(err);
        }
        
        if (!user) {
          return res.status(401).json({ error: info.message || "Invalid email or password" });
        }
        
        req.login(user, (err) => {
          if (err) {
            return next(err);
          }
          
          return res.json({ 
            message: "Login successful",
            user: {
              id: user.id,
              email: user.email,
              firstName: user.firstName,
              lastName: user.lastName,
              role: user.role
            }
          });
        });
      })(req, res, next);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: "Invalid login data" });
      }
      res.status(500).json({ error: "Login failed" });
    }
  });

  // Logout
  app.post('/api/logout', (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ error: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  // Get current user
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      res.json({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        profileImageUrl: user.profileImageUrl
      });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
  // Get all matches with dynamic status
  app.get("/api/matches", async (_req, res) => {
    try {
      const matches = await storage.getAllMatches();
      
      // Get timeline events for all matches and update status
      const matchesWithStatus = await Promise.all(matches.map(async (match) => {
        const timelineEvents = await storage.getTimelineEventsByMatch(match.id);
        return {
          ...match,
          status: getMatchStatus(match.matchDateTime, timelineEvents)
        };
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
      const timelineEvents = await storage.getTimelineEventsByMatch(req.params.id);

      // Update match status dynamically based on timeline events and time
      const matchWithStatus = {
        ...match,
        status: getMatchStatus(match.matchDateTime, timelineEvents)
      };

      res.json({ match: matchWithStatus, players, sponsors });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch match" });
    }
  });

  // Helper function to get userId from authenticated user (works for both Replit Auth and local auth)
  const getUserId = (user: any): string => {
    if (user.claims?.sub) {
      // Replit Auth (OIDC)
      return user.claims.sub;
    } else if (user.id) {
      // Local auth
      return user.id;
    }
    throw new Error("Unable to determine user ID");
  };

  // Create match with players and sponsors (requires authentication)
  app.post("/api/matches", isAuthenticated, async (req: any, res) => {
    try {
      const { players, sponsors, ...matchData } = req.body;
      const userId = getUserId(req.user);

      console.log("Creating match with data:", JSON.stringify(matchData, null, 2));

      // Validate match data and add creator
      const validatedMatch = insertMatchSchema.parse({
        ...matchData,
        createdByUserId: userId,
      });
      
      // Create match
      const match = await storage.createMatch(validatedMatch);

      // Automatically assign Moderator role to creator (Team A)
      await storage.createMatchRole({
        userId,
        matchId: match.id,
        role: 'matchModerator',
        grantedBy: userId,
      });

      // Also assign Team A Editor role to creator
      await storage.createMatchRole({
        userId,
        matchId: match.id,
        role: 'teamAEditor',
        grantedBy: userId,
      });

      // Log the match creation
      await storage.createAuditLog({
        matchId: match.id,
        userId,
        action: 'match_created',
      });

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
    } catch (error: any) {
      console.error("Error creating match:", error);
      if (error.name === 'ZodError') {
        console.error("Zod validation errors:", JSON.stringify(error.errors, null, 2));
        return res.status(400).json({ 
          error: "Validatiefout", 
          details: error.errors 
        });
      }
      res.status(400).json({ error: "Failed to create match" });
    }
  });

  // Update match
  app.patch("/api/matches/:id", async (req, res) => {
    try {
      const validatedMatch = updateMatchSchema.parse(req.body);
      
      // Ensure at least one field is being updated
      if (Object.keys(validatedMatch).length === 0) {
        return res.status(400).json({ error: "At least one field must be provided for update" });
      }
      
      const match = await storage.updateMatch(req.params.id, validatedMatch);
      if (!match) {
        return res.status(404).json({ error: "Match not found" });
      }
      res.json(match);
    } catch (error: any) {
      console.error("Error updating match:", error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: "Invalid match data" });
      }
      res.status(500).json({ error: "Failed to update match" });
    }
  });

  // Delete match (requires authentication and moderator role)
  app.delete("/api/matches/:id", isAuthenticated, async (req: any, res) => {
    try {
      // Check if user is moderator for this match
      const canDelete = await canDeleteMatch(getUserId(req.user), req.params.id);
      if (!canDelete) {
        return res.status(403).json({ error: "Only moderators can delete matches" });
      }
      
      const deleted = await storage.deleteMatch(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Match not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting match:", error);
      res.status(500).json({ error: "Failed to delete match" });
    }
  });

  // Create player
  app.post("/api/players", isAuthenticated, async (req: any, res) => {
    try {
      const validatedPlayer = insertPlayerSchema.parse(req.body);
      
      // Check permission to edit this team
      const hasPermission = await canEditLineup(
        getUserId(req.user),
        validatedPlayer.matchId,
        mapTeamToRole(validatedPlayer.team)
      );
      
      if (!hasPermission) {
        return res.status(403).json({ error: "You do not have permission to edit this team's lineup" });
      }
      
      const player = await storage.createPlayer(validatedPlayer);
      res.status(201).json(player);
    } catch (error: any) {
      console.error("Error creating player:", error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: "Invalid player data" });
      }
      res.status(400).json({ error: "Failed to create player" });
    }
  });

  // Update player
  app.patch("/api/players/:id", isAuthenticated, async (req: any, res) => {
    try {
      const validatedPlayer = updatePlayerSchema.parse(req.body);
      
      if (Object.keys(validatedPlayer).length === 0) {
        return res.status(400).json({ error: "At least one field must be provided for update" });
      }
      
      // Get existing player to check team and matchId
      const existingPlayer = await storage.getPlayer(req.params.id);
      if (!existingPlayer) {
        return res.status(404).json({ error: "Player not found" });
      }
      
      // Check permission to edit this team
      const hasPermission = await canEditLineup(
        getUserId(req.user),
        existingPlayer.matchId,
        mapTeamToRole(existingPlayer.team)
      );
      
      if (!hasPermission) {
        return res.status(403).json({ error: "You do not have permission to edit this team's lineup" });
      }
      
      const player = await storage.updatePlayer(req.params.id, validatedPlayer);
      res.json(player);
    } catch (error: any) {
      console.error("Error updating player:", error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: "Invalid player data" });
      }
      res.status(500).json({ error: "Failed to update player" });
    }
  });

  // Delete player
  app.delete("/api/players/:id", isAuthenticated, async (req: any, res) => {
    try {
      // Get existing player to check team and matchId
      const existingPlayer = await storage.getPlayer(req.params.id);
      if (!existingPlayer) {
        return res.status(404).json({ error: "Player not found" });
      }
      
      // Check permission to edit this team
      const hasPermission = await canEditLineup(
        getUserId(req.user),
        existingPlayer.matchId,
        mapTeamToRole(existingPlayer.team)
      );
      
      if (!hasPermission) {
        return res.status(403).json({ error: "You do not have permission to edit this team's lineup" });
      }
      
      const success = await storage.deletePlayer(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      console.error("Error deleting player:", error);
      res.status(500).json({ error: "Failed to delete player" });
    }
  });

  // Create sponsor
  app.post("/api/sponsors", async (req, res) => {
    try {
      const validatedSponsor = insertSponsorSchema.parse(req.body);
      const sponsor = await storage.createSponsor(validatedSponsor);
      res.status(201).json(sponsor);
    } catch (error: any) {
      console.error("Error creating sponsor:", error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: "Invalid sponsor data" });
      }
      res.status(400).json({ error: "Failed to create sponsor" });
    }
  });

  // Update sponsor
  app.patch("/api/sponsors/:id", async (req, res) => {
    try {
      const validatedSponsor = updateSponsorSchema.parse(req.body);
      
      if (Object.keys(validatedSponsor).length === 0) {
        return res.status(400).json({ error: "At least one field must be provided for update" });
      }
      
      const sponsor = await storage.updateSponsor(req.params.id, validatedSponsor);
      if (!sponsor) {
        return res.status(404).json({ error: "Sponsor not found" });
      }
      res.json(sponsor);
    } catch (error: any) {
      console.error("Error updating sponsor:", error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: "Invalid sponsor data" });
      }
      res.status(500).json({ error: "Failed to update sponsor" });
    }
  });

  // Delete sponsor
  app.delete("/api/sponsors/:id", async (req, res) => {
    try {
      const success = await storage.deleteSponsor(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Sponsor not found" });
      }
      res.status(204).send();
    } catch (error: any) {
      console.error("Error deleting sponsor:", error);
      res.status(500).json({ error: "Failed to delete sponsor" });
    }
  });

  // Submit vote
  app.post("/api/matches/:id/vote", isAuthenticated, async (req: any, res) => {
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

  // Check if user has voted for a match (player vote)
  app.get("/api/matches/:id/vote/status", async (req, res) => {
    try {
      const matchId = req.params.id;
      const sessionId = req.sessionID;

      const existingVote = await storage.getVoteBySessionAndMatch(sessionId, matchId);
      res.json({ hasVoted: !!existingVote });
    } catch (error) {
      console.error("Error checking vote status:", error);
      res.status(500).json({ error: "Failed to check vote status" });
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

  // Submit goal vote
  app.post("/api/matches/:id/goal-vote", async (req, res) => {
    try {
      const matchId = req.params.id;
      const { sessionId, eventId } = req.body;

      // Check if match exists
      const match = await storage.getMatch(matchId);
      if (!match) {
        return res.status(404).json({ error: "Match not found" });
      }

      // Check if voting is still open
      if (!isVotingOpen(match.matchDateTime)) {
        return res.status(403).json({ error: "Stemmen is gesloten voor deze wedstrijd" });
      }

      // Check if user already voted
      const existingVote = await storage.getGoalVoteBySessionAndMatch(sessionId, matchId);
      if (existingVote) {
        return res.status(400).json({ error: "You have already voted for goal of the match" });
      }

      // Validate vote data
      const validatedVote = insertGoalVoteSchema.parse({
        matchId,
        sessionId,
        eventId
      });

      // Create vote
      const vote = await storage.createGoalVote(validatedVote);
      res.status(201).json(vote);
    } catch (error) {
      console.error("Error submitting goal vote:", error);
      res.status(400).json({ error: "Failed to submit goal vote" });
    }
  });

  // Check if user has voted for goal of the match
  app.get("/api/matches/:id/goal-vote/status", async (req, res) => {
    try {
      const matchId = req.params.id;
      const sessionId = req.sessionID;

      const existingVote = await storage.getGoalVoteBySessionAndMatch(sessionId, matchId);
      res.json({ hasVoted: !!existingVote });
    } catch (error) {
      console.error("Error checking goal vote status:", error);
      res.status(500).json({ error: "Failed to check goal vote status" });
    }
  });

  // Get goal rankings (goals with vote counts)
  app.get("/api/matches/:id/goal-rankings", async (req, res) => {
    try {
      const match = await storage.getMatch(req.params.id);
      if (!match) {
        return res.status(404).json({ error: "Match not found" });
      }

      // Get all goal events from timeline
      const timelineEvents = await storage.getTimelineEventsByMatch(req.params.id);
      const goalEvents = timelineEvents.filter(event => event.type === 'goal');

      // Get all goal votes
      const goalVotes = await storage.getGoalVotesByMatch(req.params.id);

      // Count votes for each goal
      const voteCount = new Map<string, number>();
      goalVotes.forEach(vote => {
        voteCount.set(vote.eventId, (voteCount.get(vote.eventId) || 0) + 1);
      });

      // Create rankings with goal details and vote counts
      const rankings = goalEvents.map(goal => ({
        event: goal,
        votes: voteCount.get(goal.id) || 0
      }));

      // Sort by votes (descending)
      rankings.sort((a, b) => b.votes - a.votes);

      res.json(rankings);
    } catch (error) {
      console.error("Error fetching goal rankings:", error);
      res.status(500).json({ error: "Failed to fetch goal rankings" });
    }
  });

  // Submit or update prediction
  app.post("/api/matches/:id/predictions", isAuthenticated, async (req: any, res) => {
    try {
      const matchId = req.params.id;
      const userId = getUserId(req.user);

      const match = await storage.getMatch(matchId);
      if (!match) {
        return res.status(404).json({ error: "Match not found" });
      }

      // Check if predictions are open (1 week before match until kickoff)
      if (!match.matchDateTime) {
        return res.status(400).json({ error: "Match has no scheduled date" });
      }

      const now = new Date();
      const matchStart = new Date(match.matchDateTime);
      const oneWeekBefore = new Date(matchStart.getTime() - 7 * 24 * 60 * 60 * 1000);

      if (now < oneWeekBefore) {
        return res.status(403).json({ error: "Predictions open 1 week before match" });
      }

      if (now >= matchStart) {
        return res.status(403).json({ error: "Predictions closed - match has started" });
      }

      // Check if user already has a prediction
      const existingPrediction = await storage.getPredictionByUserAndMatch(userId, matchId);

      if (existingPrediction) {
        // Update existing prediction
        const validatedUpdate = updatePredictionSchema.parse(req.body);
        const updated = await storage.updatePrediction(existingPrediction.id, validatedUpdate);
        return res.json(updated);
      } else {
        // Create new prediction
        const validatedPrediction = insertPredictionSchema.parse({
          matchId,
          userId,
          ...req.body
        });
        const prediction = await storage.createPrediction(validatedPrediction);
        return res.status(201).json(prediction);
      }
    } catch (error) {
      console.error("Error submitting prediction:", error);
      res.status(400).json({ error: "Failed to submit prediction" });
    }
  });

  // Get user's prediction for a match
  app.get("/api/matches/:id/predictions", isAuthenticated, async (req: any, res) => {
    try {
      const matchId = req.params.id;
      const userId = getUserId(req.user);

      const prediction = await storage.getPredictionByUserAndMatch(userId, matchId);
      res.json(prediction || null);
    } catch (error) {
      console.error("Error fetching prediction:", error);
      res.status(500).json({ error: "Failed to fetch prediction" });
    }
  });

  // Get prediction statistics for a match
  app.get("/api/matches/:id/predictions/stats", async (req, res) => {
    try {
      const matchId = req.params.id;
      const predictions = await storage.getPredictionsByMatch(matchId);

      res.json({
        total: predictions.length,
        predictions
      });
    } catch (error) {
      console.error("Error fetching prediction stats:", error);
      res.status(500).json({ error: "Failed to fetch prediction stats" });
    }
  });

  // Get prediction results/leaderboard for a specific match
  app.get("/api/matches/:id/predictions/results", async (req, res) => {
    try {
      const matchId = req.params.id;
      
      // Get match details
      const match = await storage.getMatch(matchId);
      if (!match) {
        return res.status(404).json({ error: "Match not found" });
      }

      // Check if match is completed
      const timelineEvents = await storage.getTimelineEventsByMatch(matchId);
      const matchStatus = getMatchStatus(match.matchDateTime, timelineEvents);
      
      console.log(`[Prediction Results] Match ${matchId} status: ${matchStatus}`);
      
      if (matchStatus !== 'completed') {
        return res.status(400).json({ error: "Match is not completed yet" });
      }

      // Get all predictions for this match
      const predictions = await storage.getPredictionsByMatch(matchId);
      
      console.log(`[Prediction Results] Found ${predictions.length} predictions for match ${matchId}`);
      
      if (predictions.length === 0) {
        return res.json([]);
      }

      // Calculate scores for each prediction
      const results = await Promise.all(predictions.map(async (prediction) => {
        const user = await storage.getUserById(prediction.userId);
        const score = calculatePredictionScore(prediction, match, timelineEvents);
        
        return {
          userId: prediction.userId,
          userName: user ? `${user.firstName} ${user.lastName}` : 'Unknown',
          userAvatar: user?.profileImageUrl || null,
          halftimePoints: score.halftimePoints,
          finalPoints: score.finalPoints,
          firstGoalMinutePoints: score.firstGoalMinutePoints,
          firstGoalScorerPoints: score.firstGoalScorerPoints,
          totalPoints: score.totalPoints,
          prediction: {
            halftimeScoreHome: prediction.halftimeScoreHome,
            halftimeScoreAway: prediction.halftimeScoreAway,
            finalScoreHome: prediction.finalScoreHome,
            finalScoreAway: prediction.finalScoreAway,
            firstGoalMinute: prediction.firstGoalMinute,
            firstGoalScorer: prediction.firstGoalScorer,
            firstScoringTeam: prediction.firstScoringTeam
          }
        };
      }));

      // Sort by total points (descending)
      results.sort((a, b) => b.totalPoints - a.totalPoints);

      res.json(results);
    } catch (error) {
      console.error("Error fetching prediction results:", error);
      res.status(500).json({ error: "Failed to fetch prediction results" });
    }
  });

  // Get global predictions leaderboard
  app.get("/api/predictions/leaderboard", async (req, res) => {
    try {
      // Get all predictions
      const allPredictions = await storage.getAllPredictions();

      // Get all completed matches
      const allMatches = await storage.getAllMatches();
      const completedMatches = allMatches.filter(m => {
        const timelineEvents: any[] = [];
        return getMatchStatus(m.matchDateTime, timelineEvents) === 'completed';
      });

      // Calculate points for each user
      const userPoints = new Map<string, { points: number; correct: number; total: number; user: any }>();

      for (const prediction of allPredictions) {
        const match = completedMatches.find(m => m.id === prediction.matchId);
        if (!match) continue;

        // Get timeline events for first goal data
        const timelineEvents = await storage.getTimelineEventsByMatch(match.id);
        const firstGoal = timelineEvents
          .filter(e => e.type === 'goal')
          .sort((a, b) => (a.minute || 0) - (b.minute || 0))[0];

        let points = 0;
        let correct = 0;

        // Halftime score (2 points each)
        if (prediction.halftimeScoreHome === match.homeScore && prediction.halftimeScoreAway === match.awayScore) {
          points += 4;
          correct++;
        }

        // Final score (3 points each)
        if (prediction.finalScoreHome === match.homeScore && prediction.finalScoreAway === match.awayScore) {
          points += 6;
          correct++;
        }

        // First goal minute (within 5 minutes = 3 points)
        if (firstGoal && prediction.firstGoalMinute) {
          const diff = Math.abs((firstGoal.minute || 0) - prediction.firstGoalMinute);
          if (diff <= 5) {
            points += 3;
            correct++;
          }
        }

        // First goal scorer (5 points)
        if (firstGoal && prediction.firstGoalScorer === firstGoal.playerName) {
          points += 5;
          correct++;
        }

        // First scoring team (2 points)
        if (firstGoal && prediction.firstScoringTeam === firstGoal.team) {
          points += 2;
          correct++;
        }

        if (!userPoints.has(prediction.userId)) {
          // Get user details
          const user = await storage.getUserById(prediction.userId);
          userPoints.set(prediction.userId, {
            points: 0,
            correct: 0,
            total: 0,
            user: user ? { id: user.id, firstName: user.firstName, lastName: user.lastName } : null
          });
        }

        const userStats = userPoints.get(prediction.userId)!;
        userStats.points += points;
        userStats.correct += correct;
        userStats.total++;
      }

      // Convert to array and sort by points
      const leaderboard = Array.from(userPoints.values())
        .filter(entry => entry.user !== null)
        .sort((a, b) => b.points - a.points)
        .slice(0, 100);

      res.json(leaderboard);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ error: "Failed to fetch leaderboard" });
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

      // Update match status dynamically based on current time
      const matchWithStatus = {
        ...match,
        status: getMatchStatus(match.matchDateTime)
      };

      res.json({
        match: matchWithStatus,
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

  // Custom user endpoint that returns null instead of 401 for non-authenticated users
  app.get("/api/user", (req, res) => {
    if (!req.user) {
      return res.json(null);
    }
    res.json(req.user);
  });

  // ============== ENGAGEMENT ROUTES ==============

  // Get follow status and count for a match
  app.get("/api/matches/:matchId/follows", async (req, res) => {
    try {
      const { matchId } = req.params;
      const userId = (req as any).user?.claims?.sub;
      
      const count = await storage.getFollowCountByMatch(matchId);
      const isFollowing = userId ? !!(await storage.getFollowByUserAndMatch(userId, matchId)) : false;
      
      res.json({ count, isFollowing });
    } catch (error) {
      console.error("Error fetching follows:", error);
      res.status(500).json({ error: "Failed to fetch follows" });
    }
  });

  // Follow a match
  app.post("/api/matches/:matchId/follow", isAuthenticated, async (req: any, res) => {
    try {
      const { matchId } = req.params;
      const userId = getUserId(req.user);
      
      // Check if already following
      const existing = await storage.getFollowByUserAndMatch(userId, matchId);
      if (existing) {
        return res.status(400).json({ error: "Already following this match" });
      }
      
      const validated = insertFollowSchema.parse({ userId, matchId });
      const follow = await storage.createFollow(validated);
      res.status(201).json(follow);
    } catch (error: any) {
      console.error("Error creating follow:", error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: "Invalid follow data" });
      }
      res.status(500).json({ error: "Failed to follow match" });
    }
  });

  // Unfollow a match
  app.delete("/api/matches/:matchId/follow", isAuthenticated, async (req: any, res) => {
    try {
      const { matchId } = req.params;
      const userId = getUserId(req.user);
      
      const deleted = await storage.deleteFollow(userId, matchId);
      if (!deleted) {
        return res.status(404).json({ error: "Follow not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting follow:", error);
      res.status(500).json({ error: "Failed to unfollow match" });
    }
  });

  // Get reactions for a match
  app.get("/api/matches/:matchId/reactions", async (req, res) => {
    try {
      const { matchId } = req.params;
      const userId = (req as any).user?.claims?.sub;
      
      const counts = await storage.getReactionCountsByMatch(matchId);
      const userReaction = userId ? await storage.getReactionByUserAndMatch(userId, matchId) : null;
      
      res.json({ counts, userReaction: userReaction?.type || null });
    } catch (error) {
      console.error("Error fetching reactions:", error);
      res.status(500).json({ error: "Failed to fetch reactions" });
    }
  });

  // Add or update reaction to a match
  app.post("/api/matches/:matchId/react", isAuthenticated, async (req: any, res) => {
    try {
      const { matchId } = req.params;
      const userId = getUserId(req.user);
      const { type } = req.body;
      
      if (!type || !['like', 'love', 'fire', 'clap'].includes(type)) {
        return res.status(400).json({ error: "Invalid reaction type" });
      }
      
      // Check if user already reacted
      const existing = await storage.getReactionByUserAndMatch(userId, matchId);
      
      let reaction;
      if (existing) {
        // Update existing reaction
        reaction = await storage.updateReaction(userId, matchId, type);
      } else {
        // Create new reaction
        const validated = insertReactionSchema.parse({ userId, matchId, type });
        reaction = await storage.createReaction(validated);
      }
      
      res.status(200).json(reaction);
    } catch (error: any) {
      console.error("Error creating/updating reaction:", error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: "Invalid reaction data" });
      }
      res.status(500).json({ error: "Failed to react to match" });
    }
  });

  // Remove reaction from a match
  app.delete("/api/matches/:matchId/react", isAuthenticated, async (req: any, res) => {
    try {
      const { matchId } = req.params;
      const userId = getUserId(req.user);
      
      const deleted = await storage.deleteReaction(userId, matchId);
      if (!deleted) {
        return res.status(404).json({ error: "Reaction not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting reaction:", error);
      res.status(500).json({ error: "Failed to remove reaction" });
    }
  });

  // Get comments for a match
  app.get("/api/matches/:matchId/comments", async (req, res) => {
    try {
      const { matchId } = req.params;
      const comments = await storage.getCommentsByMatch(matchId);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ error: "Failed to fetch comments" });
    }
  });

  // Add comment to a match
  app.post("/api/matches/:matchId/comments", isAuthenticated, async (req: any, res) => {
    try {
      const { matchId } = req.params;
      const userId = getUserId(req.user);
      const { content } = req.body;
      
      if (!content || content.trim().length === 0) {
        return res.status(400).json({ error: "Comment content is required" });
      }
      
      const validated = insertCommentSchema.parse({ userId, matchId, content: content.trim() });
      const comment = await storage.createComment(validated);
      
      // Fetch user data to return complete comment object
      const user = await storage.getUser(userId);
      res.status(201).json({ ...comment, user });
    } catch (error: any) {
      console.error("Error creating comment:", error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: "Invalid comment data" });
      }
      res.status(500).json({ error: "Failed to create comment" });
    }
  });

  // Update comment
  app.patch("/api/comments/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = getUserId(req.user);
      const { content } = req.body;
      
      if (!content || content.trim().length === 0) {
        return res.status(400).json({ error: "Comment content is required" });
      }
      
      // Check if comment exists and belongs to user
      const existing = await storage.getComment(id);
      if (!existing) {
        return res.status(404).json({ error: "Comment not found" });
      }
      if (existing.userId !== userId) {
        return res.status(403).json({ error: "Not authorized to update this comment" });
      }
      
      const comment = await storage.updateComment(id, content.trim());
      res.json(comment);
    } catch (error) {
      console.error("Error updating comment:", error);
      res.status(500).json({ error: "Failed to update comment" });
    }
  });

  // Delete comment
  app.delete("/api/comments/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = getUserId(req.user);
      
      // Check if comment exists and belongs to user
      const existing = await storage.getComment(id);
      if (!existing) {
        return res.status(404).json({ error: "Comment not found" });
      }
      if (existing.userId !== userId) {
        return res.status(403).json({ error: "Not authorized to delete this comment" });
      }
      
      const deleted = await storage.deleteComment(id);
      if (!deleted) {
        return res.status(404).json({ error: "Comment not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting comment:", error);
      res.status(500).json({ error: "Failed to delete comment" });
    }
  });

  // Get reaction count for a comment
  app.get("/api/comments/:commentId/reactions", async (req, res) => {
    try {
      const { commentId } = req.params;
      const userId = (req as any).user?.claims?.sub;
      
      const count = await storage.getCommentReactionCountsByComment(commentId);
      const userReaction = userId ? await storage.getCommentReactionByUserAndComment(userId, commentId) : null;
      
      res.json({ count, hasReacted: !!userReaction });
    } catch (error) {
      console.error("Error fetching comment reactions:", error);
      res.status(500).json({ error: "Failed to fetch comment reactions" });
    }
  });

  // Add or toggle reaction to a comment
  app.post("/api/comments/:commentId/react", isAuthenticated, async (req: any, res) => {
    try {
      const { commentId } = req.params;
      const userId = getUserId(req.user);
      const type = "like"; // Only like for now
      
      // Check if user already reacted
      const existing = await storage.getCommentReactionByUserAndComment(userId, commentId);
      
      if (existing) {
        // Remove reaction (toggle off)
        await storage.deleteCommentReaction(userId, commentId);
        res.status(200).json({ removed: true });
      } else {
        // Create new reaction
        const reaction = await storage.createCommentReaction({ userId, commentId, type });
        res.status(201).json(reaction);
      }
    } catch (error: any) {
      console.error("Error creating/removing comment reaction:", error);
      res.status(500).json({ error: "Failed to react to comment" });
    }
  });

  // Get timeline events for a match
  app.get("/api/matches/:matchId/timeline", async (req, res) => {
    try {
      const { matchId } = req.params;
      const events = await storage.getTimelineEventsByMatch(matchId);
      res.json(events);
    } catch (error) {
      console.error("Error fetching timeline events:", error);
      res.status(500).json({ error: "Failed to fetch timeline events" });
    }
  });

  // Add timeline event to a match (requires authentication and moderator role)
  app.post("/api/matches/:matchId/timeline", isAuthenticated, async (req: any, res) => {
    try {
      const { matchId } = req.params;
      const { type, team, playerName, assistPlayerName, playerIn, playerOut, minute, description } = req.body;
      
      // Check if user is moderator for this match
      const canManage = await canManageTimeline(getUserId(req.user), matchId);
      if (!canManage) {
        return res.status(403).json({ error: "Only moderators can manage the match timeline" });
      }
      
      console.log("=== Timeline Event POST Request ===");
      console.log("Match ID:", matchId);
      console.log("Request body:", JSON.stringify(req.body, null, 2));
      console.log("Extracted values:", { type, team, playerName, assistPlayerName, playerIn, playerOut, minute, description });
      
      // Validate input
      const validated = insertTimelineEventSchema.parse({ 
        matchId, 
        type, 
        team, 
        playerName,
        assistPlayerName,
        playerIn,
        playerOut,
        minute,
        description
      });
      
      // Additional validation: goals must have a team
      if (type === "goal" && !team) {
        return res.status(400).json({ error: "Goal events must specify a team" });
      }
      
      console.log("Validated data:", JSON.stringify(validated, null, 2));
      
      const event = await storage.createTimelineEvent(validated);
      
      // If this is a goal, automatically update the score
      if (type === "goal" && team) {
        const match = await storage.getMatch(matchId);
        if (match) {
          const updates: any = {};
          if (team === "home") {
            updates.homeScore = (match.homeScore ?? 0) + 1;
          } else if (team === "away") {
            updates.awayScore = (match.awayScore ?? 0) + 1;
          }
          await storage.updateMatch(matchId, updates);
          console.log("Score updated:", updates);
        }
      }
      
      console.log("Created event:", JSON.stringify(event, null, 2));
      console.log("===================================");
      
      res.status(201).json(event);
    } catch (error: any) {
      console.error("Error creating timeline event:", error);
      if (error.name === 'ZodError') {
        console.error("Zod validation errors:", JSON.stringify(error.errors, null, 2));
        return res.status(400).json({ error: "Invalid timeline event data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create timeline event" });
    }
  });

  // Update timeline event (requires authentication and moderator role)
  app.patch("/api/timeline/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      // Check if event exists
      const existing = await storage.getTimelineEvent(id);
      if (!existing) {
        return res.status(404).json({ error: "Timeline event not found" });
      }
      
      // Check if user is moderator for this match
      const canManage = await canManageTimeline(getUserId(req.user), existing.matchId);
      if (!canManage) {
        return res.status(403).json({ error: "Only moderators can manage the match timeline" });
      }
      
      // Validate update data
      const validated = updateTimelineEventSchema.parse(updateData);
      const event = await storage.updateTimelineEvent(id, validated);
      
      res.json(event);
    } catch (error: any) {
      console.error("Error updating timeline event:", error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: "Invalid timeline event data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update timeline event" });
    }
  });

  // Delete timeline event (requires authentication and moderator role)
  app.delete("/api/timeline/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      
      // Check if event exists
      const existing = await storage.getTimelineEvent(id);
      if (!existing) {
        return res.status(404).json({ error: "Timeline event not found" });
      }
      
      // Check if user is moderator for this match
      const canManage = await canManageTimeline(getUserId(req.user), existing.matchId);
      if (!canManage) {
        return res.status(403).json({ error: "Only moderators can manage the match timeline" });
      }
      
      // If this is a goal, automatically update the score (decrement)
      if (existing.type === "goal" && existing.team) {
        const match = await storage.getMatch(existing.matchId);
        if (match) {
          const updates: any = {};
          if (existing.team === "home") {
            updates.homeScore = Math.max(0, (match.homeScore ?? 0) - 1);
          } else if (existing.team === "away") {
            updates.awayScore = Math.max(0, (match.awayScore ?? 0) - 1);
          }
          await storage.updateMatch(existing.matchId, updates);
          console.log("Score decremented:", updates);
        }
      }
      
      const deleted = await storage.deleteTimelineEvent(id);
      if (!deleted) {
        return res.status(404).json({ error: "Timeline event not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting timeline event:", error);
      res.status(500).json({ error: "Failed to delete timeline event" });
    }
  });

  // Get permissions for current user on a match
  app.get("/api/matches/:id/permissions", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = getUserId(req.user);
      
      const permissions = await getUserPermissions(userId, id);
      res.json(permissions);
    } catch (error) {
      console.error("Error fetching permissions:", error);
      res.status(500).json({ error: "Failed to fetch permissions" });
    }
  });

  // Get all roles for a match
  app.get("/api/matches/:id/roles", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const roles = await storage.getMatchRolesByMatch(id);
      res.json(roles);
    } catch (error) {
      console.error("Error fetching roles:", error);
      res.status(500).json({ error: "Failed to fetch roles" });
    }
  });

  // Get all invites for a match (moderators only)
  app.get("/api/matches/:id/invites", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = getUserId(req.user);
      
      // Check if user can manage invites
      if (!await canManageInvites(userId, id)) {
        return res.status(403).json({ error: "You don't have permission to view invites" });
      }
      
      const invites = await storage.getInvitesByMatch(id);
      res.json(invites);
    } catch (error) {
      console.error("Error fetching invites:", error);
      res.status(500).json({ error: "Failed to fetch invites" });
    }
  });

  // Create an invite for a match (moderators only)
  app.post("/api/matches/:id/invites", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = getUserId(req.user);
      
      // Check if user can manage invites
      if (!await canManageInvites(userId, id)) {
        return res.status(403).json({ error: "You don't have permission to create invites" });
      }
      
      // Validate request body
      const validated = insertInviteSchema.parse({
        ...req.body,
        matchId: id,
        createdBy: userId,
      });
      
      // Generate secure random token (32 bytes = 256 bits)
      const token = crypto.randomBytes(32).toString('hex');
      
      // Hash the token for storage (SHA-256)
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
      
      // Set expiration to 48 hours from now
      const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);
      
      // Create invite with hashed token
      const invite = await storage.createInvite({
        ...validated,
        tokenHash,
        expiresAt,
      });
      
      // Return invite with plain token (only time it's visible)
      res.json({
        ...invite,
        token, // Only returned once at creation
      });
    } catch (error: any) {
      console.error("Error creating invite:", error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ error: "Invalid invite data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create invite" });
    }
  });

  // Accept an invite (public endpoint with token)
  app.post("/api/invites/:token/accept", isAuthenticated, async (req: any, res) => {
    try {
      const { token } = req.params;
      const userId = getUserId(req.user);
      
      // Hash the provided token to look it up
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
      
      // Get invite by token hash
      const invite = await storage.getInviteByToken(tokenHash);
      
      if (!invite) {
        return res.status(404).json({ error: "Invite not found or invalid" });
      }
      
      // Check if already accepted
      if (invite.acceptedAt) {
        return res.status(400).json({ error: "This invite has already been used" });
      }
      
      // Check if revoked
      if (invite.revokedAt) {
        return res.status(400).json({ error: "This invite has been revoked" });
      }
      
      // Check if expired
      if (new Date() > new Date(invite.expiresAt)) {
        return res.status(400).json({ error: "This invite has expired" });
      }
      
      // Accept the invite
      await storage.acceptInvite(tokenHash, userId);
      
      // Assign the role to the user
      await storage.createMatchRole({
        userId,
        matchId: invite.matchId,
        role: invite.role as "matchModerator" | "teamAEditor" | "teamBEditor",
        grantedBy: invite.createdBy,
      });
      
      // Log the action
      await storage.createAuditLog({
        matchId: invite.matchId,
        userId,
        action: 'role_granted',
      });
      
      res.json({ 
        success: true, 
        matchId: invite.matchId,
        role: invite.role 
      });
    } catch (error) {
      console.error("Error accepting invite:", error);
      res.status(500).json({ error: "Failed to accept invite" });
    }
  });

  // Revoke an invite (moderators only)
  app.delete("/api/invites/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = getUserId(req.user);
      
      // Get the invite to check match ID
      const invites = await storage.getInvitesByMatch(''); // We need to find the invite first
      const invite = invites.find(i => i.id === id);
      
      if (!invite) {
        return res.status(404).json({ error: "Invite not found" });
      }
      
      // Check if user can manage invites for this match
      if (!await canManageInvites(userId, invite.matchId)) {
        return res.status(403).json({ error: "You don't have permission to revoke invites" });
      }
      
      // Revoke the invite
      await storage.revokeInvite(id, userId);
      
      // Log the action
      await storage.createAuditLog({
        matchId: invite.matchId,
        userId,
        action: 'invite_revoked',
      });
      
      res.status(204).send();
    } catch (error) {
      console.error("Error revoking invite:", error);
      res.status(500).json({ error: "Failed to revoke invite" });
    }
  });

  // Get prizes for a match (with defaults)
  app.get("/api/matches/:id/prizes", async (req, res) => {
    try {
      const { id } = req.params;
      const prizes = await storage.getPrizesByMatch(id);
      
      // If no prizes, return default prizes
      if (prizes.length === 0) {
        const defaultPrizes = [
          {
            id: 'default-1',
            matchId: id,
            position: 1,
            title: 'The Match Hero',
            description: null,
            image: null,
            createdAt: new Date(),
          },
          {
            id: 'default-2',
            matchId: id,
            position: 2,
            title: 'You did not win anything',
            description: null,
            image: null,
            createdAt: new Date(),
          },
          {
            id: 'default-3',
            matchId: id,
            position: 3,
            title: 'You did not win anything',
            description: null,
            image: null,
            createdAt: new Date(),
          },
          {
            id: 'default-4',
            matchId: id,
            position: 4,
            title: 'You did not win anything',
            description: null,
            image: null,
            createdAt: new Date(),
          },
          {
            id: 'default-5',
            matchId: id,
            position: 5,
            title: 'You did not win anything',
            description: null,
            image: null,
            createdAt: new Date(),
          },
        ];
        return res.json(defaultPrizes);
      }
      
      // If fewer than 5 prizes, fill missing slots with defaults
      if (prizes.length < 5) {
        const existingPositions = new Set(prizes.map(p => p.position));
        const filledPrizes = [...prizes];
        
        for (let pos = 1; pos <= 5; pos++) {
          if (!existingPositions.has(pos)) {
            filledPrizes.push({
              id: `default-${pos}`,
              matchId: id,
              position: pos,
              title: pos === 1 ? 'The Match Hero' : 'You did not win anything',
              description: null,
              image: null,
              createdAt: new Date(),
            });
          }
        }
        
        return res.json(filledPrizes.sort((a, b) => a.position - b.position));
      }
      
      res.json(prizes);
    } catch (error) {
      console.error("Error fetching prizes:", error);
      res.status(500).json({ error: "Failed to fetch prizes" });
    }
  });

  // Create/update prizes for a match (moderators only)
  app.post("/api/matches/:id/prizes", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = getUserId(req.user);

      if (!await canManageTimeline(userId, id)) {
        return res.status(403).json({ error: "Only moderators can manage prizes" });
      }

      // Handle both single prize and array of prizes
      const isSinglePrize = req.body.position !== undefined;
      const prizes = isSinglePrize ? [req.body] : req.body.prizes;

      if (!Array.isArray(prizes) || prizes.length > 5) {
        return res.status(400).json({ error: "Must provide 1-5 prizes" });
      }

      // For single prize update, only delete/update that specific position
      if (isSinglePrize) {
        const position = req.body.position;
        const existingPrizes = await storage.getPrizesByMatch(id);
        const existingPrize = existingPrizes.find(p => p.position === position);
        
        if (existingPrize && !existingPrize.id.startsWith('default-')) {
          await storage.deletePrize(existingPrize.id);
        }
      } else {
        // Bulk update - delete all existing prizes
        await storage.deleteAllPrizesByMatch(id);
      }

      const created = [];
      for (const prize of prizes) {
        const result = await storage.createPrize({
          matchId: id,
          position: prize.position,
          title: prize.title,
          description: prize.description || null,
          image: prize.image || null,
        });
        created.push(result);
      }

      res.json(isSinglePrize ? created[0] : created);
    } catch (error) {
      console.error("Error saving prizes:", error);
      res.status(500).json({ error: "Failed to save prizes" });
    }
  });

  // Get leaderboard for a match
  app.get("/api/matches/:id/leaderboard", async (req, res) => {
    try {
      const { id } = req.params;
      const leaderboard = await storage.getLeaderboardByMatch(id);
      
      const withUserInfo = await Promise.all(
        leaderboard.map(async (entry) => {
          const user = await storage.getUserById(entry.userId);
          return {
            ...entry,
            userName: user ? `${user.firstName} ${user.lastName}` : "Unknown User",
            userEmail: user?.email,
          };
        })
      );
      
      res.json(withUserInfo);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ error: "Failed to fetch leaderboard" });
    }
  });

  // Calculate/recalculate leaderboard for a match
  app.post("/api/matches/:id/leaderboard/calculate", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = getUserId(req.user);

      if (!await canManageTimeline(userId, id)) {
        return res.status(403).json({ error: "Only moderators can recalculate leaderboard" });
      }

      const match = await storage.getMatch(id);
      if (!match) {
        return res.status(404).json({ error: "Match not found" });
      }

      const participants = await storage.getParticipantsByMatch(id);
      const eligibleParticipants = participants.filter(p => 
        p.completedHalftimePrediction === 1 &&
        p.completedFinalPrediction === 1 &&
        p.completedFirstGoalMinute === 1 &&
        p.completedFirstGoalScorer === 1 &&
        p.completedBestPlayerVote === 1 &&
        p.completedBestGoalVote === 1
      );

      const sorted = eligibleParticipants
        .sort((a, b) => b.totalPoints - a.totalPoints)
        .slice(0, 5);

      const leaderboardEntries = sorted.map((p, index) => ({
        matchId: id,
        userId: p.userId,
        position: index + 1,
        points: p.totalPoints,
        completedAllEvents: 1,
      }));

      await storage.updateLeaderboard(id, leaderboardEntries);

      res.json({ success: true, topFive: leaderboardEntries });
    } catch (error) {
      console.error("Error calculating leaderboard:", error);
      res.status(500).json({ error: "Failed to calculate leaderboard" });
    }
  });

  // Get participant status for current user and match
  app.get("/api/matches/:id/participation", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = getUserId(req.user);

      let participant = await storage.getParticipantByUserAndMatch(userId, id);
      
      if (!participant) {
        participant = await storage.createParticipant({
          userId,
          matchId: id,
          completedHalftimePrediction: 0,
          completedFinalPrediction: 0,
          completedFirstGoalMinute: 0,
          completedFirstGoalScorer: 0,
          completedBestPlayerVote: 0,
          completedBestGoalVote: 0,
        });
      }

      res.json(participant);
    } catch (error) {
      console.error("Error fetching participation:", error);
      res.status(500).json({ error: "Failed to fetch participation status" });
    }
  });

  // ===== Blog Routes =====
  
  // Configure multer for blog image uploads
  const blogUploadDir = path.join(process.cwd(), "attached_assets", "blog");
  if (!fs.existsSync(blogUploadDir)) {
    fs.mkdirSync(blogUploadDir, { recursive: true });
  }

  const blogStorage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, blogUploadDir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      const filename = `${nanoid()}-${Date.now()}${ext}`;
      cb(null, filename);
    },
  });

  const blogUpload = multer({
    storage: blogStorage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: (req, file, cb) => {
      const allowedTypes = /jpeg|jpg|png|gif|webp/;
      const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
      const mimetype = allowedTypes.test(file.mimetype);
      
      if (extname && mimetype) {
        cb(null, true);
      } else {
        cb(new Error("Only image files are allowed"));
      }
    },
  });

  // Upload blog image (authenticated only)
  app.post("/api/blog/upload", isAuthenticated, blogUpload.single("image"), (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No image file provided" });
      }

      const imageUrl = `/attached_assets/blog/${req.file.filename}`;
      res.json({ url: imageUrl });
    } catch (error: any) {
      console.error("Error uploading blog image:", error);
      res.status(500).json({ error: error.message || "Failed to upload image" });
    }
  });
  
  // Get all published blog posts (public)
  app.get("/api/blog", async (req, res) => {
    try {
      const posts = await storage.getAllBlogPosts("published");
      res.json(posts);
    } catch (error) {
      console.error("Error fetching blog posts:", error);
      res.status(500).json({ error: "Failed to fetch blog posts" });
    }
  });

  // Get all blog posts including drafts (authenticated only)
  app.get("/api/blog/all", isAuthenticated, async (req, res) => {
    try {
      const posts = await storage.getAllBlogPosts();
      res.json(posts);
    } catch (error) {
      console.error("Error fetching all blog posts:", error);
      res.status(500).json({ error: "Failed to fetch blog posts" });
    }
  });

  // Get single blog post by slug (public)
  app.get("/api/blog/:slug", async (req, res) => {
    try {
      const { slug } = req.params;
      const post = await storage.getBlogPostBySlug(slug);
      
      if (!post) {
        return res.status(404).json({ error: "Blog post not found" });
      }

      // Only show published posts to non-authenticated users
      if (post.status === "draft" && !req.user) {
        return res.status(404).json({ error: "Blog post not found" });
      }

      res.json(post);
    } catch (error) {
      console.error("Error fetching blog post:", error);
      res.status(500).json({ error: "Failed to fetch blog post" });
    }
  });

  // Create new blog post (authenticated only)
  app.post("/api/blog", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req.user);
      
      const validatedData = insertBlogPostSchema.parse({
        ...req.body,
        authorId: userId,
      });

      const post = await storage.createBlogPost(validatedData);
      res.status(201).json(post);
    } catch (error: any) {
      console.error("Error creating blog post:", error);
      res.status(400).json({ error: error.message || "Failed to create blog post" });
    }
  });

  // Update blog post (author or admin only)
  app.patch("/api/blog/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = getUserId(req.user);
      
      const existingPost = await storage.getBlogPost(id);
      if (!existingPost) {
        return res.status(404).json({ error: "Blog post not found" });
      }

      // Only author can update their post
      if (existingPost.authorId !== userId) {
        return res.status(403).json({ error: "You can only edit your own blog posts" });
      }

      const validatedData = updateBlogPostSchema.parse(req.body);
      const updatedPost = await storage.updateBlogPost(id, validatedData);
      
      res.json(updatedPost);
    } catch (error: any) {
      console.error("Error updating blog post:", error);
      res.status(400).json({ error: error.message || "Failed to update blog post" });
    }
  });

  // Delete blog post (author only)
  app.delete("/api/blog/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = getUserId(req.user);
      
      const existingPost = await storage.getBlogPost(id);
      if (!existingPost) {
        return res.status(404).json({ error: "Blog post not found" });
      }

      // Only author can delete their post
      if (existingPost.authorId !== userId) {
        return res.status(403).json({ error: "You can only delete your own blog posts" });
      }

      await storage.deleteBlogPost(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting blog post:", error);
      res.status(500).json({ error: "Failed to delete blog post" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
