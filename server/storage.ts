import { 
  type Match, 
  type InsertMatch,
  type Player,
  type InsertPlayer,
  type Sponsor,
  type InsertSponsor,
  type Vote,
  type InsertVote
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Matches
  getAllMatches(): Promise<Match[]>;
  getMatch(id: string): Promise<Match | undefined>;
  createMatch(match: InsertMatch): Promise<Match>;
  
  // Players
  getPlayersByMatch(matchId: string): Promise<Player[]>;
  createPlayer(player: InsertPlayer): Promise<Player>;
  
  // Sponsors
  getSponsorsByMatch(matchId: string): Promise<Sponsor[]>;
  createSponsor(sponsor: InsertSponsor): Promise<Sponsor>;
  
  // Votes
  getVotesByMatch(matchId: string): Promise<Vote[]>;
  getVoteBySessionAndMatch(sessionId: string, matchId: string): Promise<Vote | undefined>;
  createVote(vote: InsertVote): Promise<Vote>;
}

export class MemStorage implements IStorage {
  private matches: Map<string, Match>;
  private players: Map<string, Player>;
  private sponsors: Map<string, Sponsor>;
  private votes: Map<string, Vote>;

  constructor() {
    this.matches = new Map();
    this.players = new Map();
    this.sponsors = new Map();
    this.votes = new Map();
  }

  // Matches
  async getAllMatches(): Promise<Match[]> {
    return Array.from(this.matches.values());
  }

  async getMatch(id: string): Promise<Match | undefined> {
    return this.matches.get(id);
  }

  async createMatch(insertMatch: InsertMatch): Promise<Match> {
    const id = randomUUID();
    const match: Match = { 
      ...insertMatch,
      id,
      homeTeamLogo: insertMatch.homeTeamLogo ?? null,
      awayTeamLogo: insertMatch.awayTeamLogo ?? null,
      status: insertMatch.status ?? "upcoming"
    };
    this.matches.set(id, match);
    return match;
  }

  // Players
  async getPlayersByMatch(matchId: string): Promise<Player[]> {
    return Array.from(this.players.values()).filter(
      (player) => player.matchId === matchId
    );
  }

  async createPlayer(insertPlayer: InsertPlayer): Promise<Player> {
    const id = randomUUID();
    const player: Player = { 
      ...insertPlayer,
      id,
      photo: insertPlayer.photo ?? null
    };
    this.players.set(id, player);
    return player;
  }

  // Sponsors
  async getSponsorsByMatch(matchId: string): Promise<Sponsor[]> {
    return Array.from(this.sponsors.values()).filter(
      (sponsor) => sponsor.matchId === matchId
    );
  }

  async createSponsor(insertSponsor: InsertSponsor): Promise<Sponsor> {
    const id = randomUUID();
    const sponsor: Sponsor = { 
      ...insertSponsor,
      id,
      link: insertSponsor.link ?? null
    };
    this.sponsors.set(id, sponsor);
    return sponsor;
  }

  // Votes
  async getVotesByMatch(matchId: string): Promise<Vote[]> {
    return Array.from(this.votes.values()).filter(
      (vote) => vote.matchId === matchId
    );
  }

  async getVoteBySessionAndMatch(sessionId: string, matchId: string): Promise<Vote | undefined> {
    return Array.from(this.votes.values()).find(
      (vote) => vote.sessionId === sessionId && vote.matchId === matchId
    );
  }

  async createVote(insertVote: InsertVote): Promise<Vote> {
    const id = randomUUID();
    const vote: Vote = { ...insertVote, id };
    this.votes.set(id, vote);
    return vote;
  }
}

export const storage = new MemStorage();
