import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertMatchSchema, insertPlayerSchema, insertSponsorSchema } from "@shared/schema";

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

  const httpServer = createServer(app);

  return httpServer;
}
