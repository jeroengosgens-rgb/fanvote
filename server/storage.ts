import { 
  type Match, 
  type InsertMatch,
  type Player,
  type InsertPlayer,
  type Sponsor,
  type InsertSponsor,
  type Vote,
  type InsertVote,
  type Partner,
  type InsertPartner,
  type UpdatePartner,
  type User,
  type UpsertUser,
  type Follow,
  type InsertFollow,
  type Reaction,
  type InsertReaction,
  type Comment,
  type InsertComment,
  type UpdateComment,
  type CommentReaction,
  type InsertCommentReaction,
  matches,
  players,
  sponsors,
  votes,
  partners,
  users,
  follows,
  reactions,
  comments,
  commentReactions
} from "@shared/schema";
import { randomUUID } from "crypto";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { eq, and, asc } from "drizzle-orm";

export interface IStorage {
  // Users (Replit Auth integration)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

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
  
  // Partners
  getAllPartners(): Promise<Partner[]>;
  getPartner(id: string): Promise<Partner | undefined>;
  createPartner(partner: InsertPartner): Promise<Partner>;
  updatePartner(id: string, partner: UpdatePartner): Promise<Partner | undefined>;
  deletePartner(id: string): Promise<boolean>;
  
  // Follows
  getFollowsByMatch(matchId: string): Promise<Follow[]>;
  getFollowByUserAndMatch(userId: string, matchId: string): Promise<Follow | undefined>;
  createFollow(follow: InsertFollow): Promise<Follow>;
  deleteFollow(userId: string, matchId: string): Promise<boolean>;
  getFollowCountByMatch(matchId: string): Promise<number>;
  
  // Reactions
  getReactionsByMatch(matchId: string): Promise<Reaction[]>;
  getReactionByUserAndMatch(userId: string, matchId: string): Promise<Reaction | undefined>;
  createReaction(reaction: InsertReaction): Promise<Reaction>;
  updateReaction(userId: string, matchId: string, type: string): Promise<Reaction | undefined>;
  deleteReaction(userId: string, matchId: string): Promise<boolean>;
  getReactionCountsByMatch(matchId: string): Promise<Record<string, number>>;
  
  // Comments
  getCommentsByMatch(matchId: string): Promise<Array<Comment & { user: User }>>;
  getComment(id: string): Promise<Comment | undefined>;
  createComment(comment: InsertComment): Promise<Comment>;
  updateComment(id: string, content: string): Promise<Comment | undefined>;
  deleteComment(id: string): Promise<boolean>;
  
  // Comment Reactions
  getCommentReactionsByComment(commentId: string): Promise<CommentReaction[]>;
  getCommentReactionByUserAndComment(userId: string, commentId: string): Promise<CommentReaction | undefined>;
  createCommentReaction(reaction: InsertCommentReaction): Promise<CommentReaction>;
  deleteCommentReaction(userId: string, commentId: string): Promise<boolean>;
  getCommentReactionCountsByComment(commentId: string): Promise<number>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private matches: Map<string, Match>;
  private players: Map<string, Player>;
  private sponsors: Map<string, Sponsor>;
  private votes: Map<string, Vote>;
  private partners: Map<string, Partner>;

  constructor() {
    this.users = new Map();
    this.matches = new Map();
    this.players = new Map();
    this.sponsors = new Map();
    this.votes = new Map();
    this.partners = new Map();
  }

  // Users (Replit Auth integration)
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existing = userData.id ? this.users.get(userData.id) : undefined;
    const user: User = {
      id: userData.id || randomUUID(),
      email: userData.email ?? null,
      firstName: userData.firstName ?? null,
      lastName: userData.lastName ?? null,
      profileImageUrl: userData.profileImageUrl ?? null,
      role: userData.role ?? null,
      createdAt: existing?.createdAt ?? new Date(),
      updatedAt: new Date(),
    };
    this.users.set(user.id, user);
    return user;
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
      matchDateTime: insertMatch.matchDateTime ?? null,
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
      jerseyNumber: insertPlayer.jerseyNumber ?? null,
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

  // Partners
  async getAllPartners(): Promise<Partner[]> {
    return Array.from(this.partners.values()).sort((a, b) => a.displayOrder - b.displayOrder);
  }

  async getPartner(id: string): Promise<Partner | undefined> {
    return this.partners.get(id);
  }

  async createPartner(insertPartner: InsertPartner): Promise<Partner> {
    const id = randomUUID();
    const partner: Partner = { 
      ...insertPartner,
      id,
      link: insertPartner.link ?? null,
      displayOrder: insertPartner.displayOrder ?? 0
    };
    this.partners.set(id, partner);
    return partner;
  }

  async updatePartner(id: string, updatePartner: UpdatePartner): Promise<Partner | undefined> {
    const existing = this.partners.get(id);
    if (!existing) return undefined;
    
    const updated: Partner = { ...existing, ...updatePartner };
    this.partners.set(id, updated);
    return updated;
  }

  async deletePartner(id: string): Promise<boolean> {
    return this.partners.delete(id);
  }

  // Engagement methods (not implemented for MemStorage - use DbStorage instead)
  async getFollowsByMatch(_matchId: string): Promise<Follow[]> {
    throw new Error("MemStorage engagement methods not implemented. Use DbStorage.");
  }
  async getFollowByUserAndMatch(_userId: string, _matchId: string): Promise<Follow | undefined> {
    throw new Error("MemStorage engagement methods not implemented. Use DbStorage.");
  }
  async createFollow(_follow: InsertFollow): Promise<Follow> {
    throw new Error("MemStorage engagement methods not implemented. Use DbStorage.");
  }
  async deleteFollow(_userId: string, _matchId: string): Promise<boolean> {
    throw new Error("MemStorage engagement methods not implemented. Use DbStorage.");
  }
  async getFollowCountByMatch(_matchId: string): Promise<number> {
    throw new Error("MemStorage engagement methods not implemented. Use DbStorage.");
  }
  async getReactionsByMatch(_matchId: string): Promise<Reaction[]> {
    throw new Error("MemStorage engagement methods not implemented. Use DbStorage.");
  }
  async getReactionByUserAndMatch(_userId: string, _matchId: string): Promise<Reaction | undefined> {
    throw new Error("MemStorage engagement methods not implemented. Use DbStorage.");
  }
  async createReaction(_reaction: InsertReaction): Promise<Reaction> {
    throw new Error("MemStorage engagement methods not implemented. Use DbStorage.");
  }
  async updateReaction(_userId: string, _matchId: string, _type: string): Promise<Reaction | undefined> {
    throw new Error("MemStorage engagement methods not implemented. Use DbStorage.");
  }
  async deleteReaction(_userId: string, _matchId: string): Promise<boolean> {
    throw new Error("MemStorage engagement methods not implemented. Use DbStorage.");
  }
  async getReactionCountsByMatch(_matchId: string): Promise<Record<string, number>> {
    throw new Error("MemStorage engagement methods not implemented. Use DbStorage.");
  }
  async getCommentsByMatch(_matchId: string): Promise<Array<Comment & { user: User }>> {
    throw new Error("MemStorage engagement methods not implemented. Use DbStorage.");
  }
  async getComment(_id: string): Promise<Comment | undefined> {
    throw new Error("MemStorage engagement methods not implemented. Use DbStorage.");
  }
  async createComment(_comment: InsertComment): Promise<Comment> {
    throw new Error("MemStorage engagement methods not implemented. Use DbStorage.");
  }
  async updateComment(_id: string, _content: string): Promise<Comment | undefined> {
    throw new Error("MemStorage engagement methods not implemented. Use DbStorage.");
  }
  async deleteComment(_id: string): Promise<boolean> {
    throw new Error("MemStorage engagement methods not implemented. Use DbStorage.");
  }
}

// Database storage implementation using PostgreSQL
export class DbStorage implements IStorage {
  private db;

  constructor() {
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL environment variable is not set. Please configure your database connection.");
    }
    const sql = neon(process.env.DATABASE_URL);
    this.db = drizzle(sql);
  }

  // Users (Replit Auth integration)
  async getUser(id: string): Promise<User | undefined> {
    const results = await this.db.select().from(users).where(eq(users.id, id));
    return results[0];
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const results = await this.db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return results[0];
  }

  // Matches
  async getAllMatches(): Promise<Match[]> {
    return await this.db.select().from(matches);
  }

  async getMatch(id: string): Promise<Match | undefined> {
    const results = await this.db.select().from(matches).where(eq(matches.id, id));
    return results[0];
  }

  async createMatch(insertMatch: InsertMatch): Promise<Match> {
    const results = await this.db.insert(matches).values(insertMatch).returning();
    return results[0];
  }

  // Players
  async getPlayersByMatch(matchId: string): Promise<Player[]> {
    return await this.db.select().from(players).where(eq(players.matchId, matchId));
  }

  async createPlayer(insertPlayer: InsertPlayer): Promise<Player> {
    const results = await this.db.insert(players).values(insertPlayer).returning();
    return results[0];
  }

  // Sponsors
  async getSponsorsByMatch(matchId: string): Promise<Sponsor[]> {
    return await this.db.select().from(sponsors).where(eq(sponsors.matchId, matchId));
  }

  async createSponsor(insertSponsor: InsertSponsor): Promise<Sponsor> {
    const results = await this.db.insert(sponsors).values(insertSponsor).returning();
    return results[0];
  }

  // Votes
  async getVotesByMatch(matchId: string): Promise<Vote[]> {
    return await this.db.select().from(votes).where(eq(votes.matchId, matchId));
  }

  async getVoteBySessionAndMatch(sessionId: string, matchId: string): Promise<Vote | undefined> {
    const results = await this.db.select().from(votes).where(
      and(eq(votes.sessionId, sessionId), eq(votes.matchId, matchId))
    );
    return results[0];
  }

  async createVote(insertVote: InsertVote): Promise<Vote> {
    // Check if vote already exists for this session and match
    const existing = await this.getVoteBySessionAndMatch(insertVote.sessionId, insertVote.matchId);
    if (existing) {
      throw new Error("You have already voted for this match");
    }
    
    const results = await this.db.insert(votes).values(insertVote).returning();
    return results[0];
  }

  // Partners
  async getAllPartners(): Promise<Partner[]> {
    return await this.db.select().from(partners).orderBy(asc(partners.displayOrder));
  }

  async getPartner(id: string): Promise<Partner | undefined> {
    const results = await this.db.select().from(partners).where(eq(partners.id, id));
    return results[0];
  }

  async createPartner(insertPartner: InsertPartner): Promise<Partner> {
    const results = await this.db.insert(partners).values(insertPartner).returning();
    return results[0];
  }

  async updatePartner(id: string, updatePartner: UpdatePartner): Promise<Partner | undefined> {
    const results = await this.db
      .update(partners)
      .set(updatePartner)
      .where(eq(partners.id, id))
      .returning();
    return results[0];
  }

  async deletePartner(id: string): Promise<boolean> {
    const results = await this.db.delete(partners).where(eq(partners.id, id)).returning();
    return results.length > 0;
  }

  // Follows
  async getFollowsByMatch(matchId: string): Promise<Follow[]> {
    return await this.db.select().from(follows).where(eq(follows.matchId, matchId));
  }

  async getFollowByUserAndMatch(userId: string, matchId: string): Promise<Follow | undefined> {
    const results = await this.db.select().from(follows).where(
      and(eq(follows.userId, userId), eq(follows.matchId, matchId))
    );
    return results[0];
  }

  async createFollow(insertFollow: InsertFollow): Promise<Follow> {
    const results = await this.db.insert(follows).values(insertFollow).returning();
    return results[0];
  }

  async deleteFollow(userId: string, matchId: string): Promise<boolean> {
    const results = await this.db.delete(follows).where(
      and(eq(follows.userId, userId), eq(follows.matchId, matchId))
    ).returning();
    return results.length > 0;
  }

  async getFollowCountByMatch(matchId: string): Promise<number> {
    const results = await this.db.select().from(follows).where(eq(follows.matchId, matchId));
    return results.length;
  }

  // Reactions
  async getReactionsByMatch(matchId: string): Promise<Reaction[]> {
    return await this.db.select().from(reactions).where(eq(reactions.matchId, matchId));
  }

  async getReactionByUserAndMatch(userId: string, matchId: string): Promise<Reaction | undefined> {
    const results = await this.db.select().from(reactions).where(
      and(eq(reactions.userId, userId), eq(reactions.matchId, matchId))
    );
    return results[0];
  }

  async createReaction(insertReaction: InsertReaction): Promise<Reaction> {
    const results = await this.db.insert(reactions).values(insertReaction).returning();
    return results[0];
  }

  async updateReaction(userId: string, matchId: string, type: string): Promise<Reaction | undefined> {
    const results = await this.db
      .update(reactions)
      .set({ type })
      .where(and(eq(reactions.userId, userId), eq(reactions.matchId, matchId)))
      .returning();
    return results[0];
  }

  async deleteReaction(userId: string, matchId: string): Promise<boolean> {
    const results = await this.db.delete(reactions).where(
      and(eq(reactions.userId, userId), eq(reactions.matchId, matchId))
    ).returning();
    return results.length > 0;
  }

  async getReactionCountsByMatch(matchId: string): Promise<Record<string, number>> {
    const allReactions = await this.db.select().from(reactions).where(eq(reactions.matchId, matchId));
    const counts: Record<string, number> = {};
    for (const reaction of allReactions) {
      counts[reaction.type] = (counts[reaction.type] || 0) + 1;
    }
    return counts;
  }

  // Comments
  async getCommentsByMatch(matchId: string): Promise<Array<Comment & { user: User }>> {
    const results = await this.db
      .select({
        comment: comments,
        user: users,
      })
      .from(comments)
      .leftJoin(users, eq(comments.userId, users.id))
      .where(eq(comments.matchId, matchId))
      .orderBy(asc(comments.createdAt));

    return results.map(r => ({
      ...r.comment,
      user: r.user!,
    }));
  }

  async getComment(id: string): Promise<Comment | undefined> {
    const results = await this.db.select().from(comments).where(eq(comments.id, id));
    return results[0];
  }

  async createComment(insertComment: InsertComment): Promise<Comment> {
    const results = await this.db.insert(comments).values(insertComment).returning();
    return results[0];
  }

  async updateComment(id: string, content: string): Promise<Comment | undefined> {
    const results = await this.db
      .update(comments)
      .set({ content, updatedAt: new Date() })
      .where(eq(comments.id, id))
      .returning();
    return results[0];
  }

  async deleteComment(id: string): Promise<boolean> {
    const results = await this.db.delete(comments).where(eq(comments.id, id)).returning();
    return results.length > 0;
  }

  // Comment Reactions
  async getCommentReactionsByComment(commentId: string): Promise<CommentReaction[]> {
    return await this.db.select().from(commentReactions).where(eq(commentReactions.commentId, commentId));
  }

  async getCommentReactionByUserAndComment(userId: string, commentId: string): Promise<CommentReaction | undefined> {
    const results = await this.db.select().from(commentReactions).where(
      and(eq(commentReactions.userId, userId), eq(commentReactions.commentId, commentId))
    );
    return results[0];
  }

  async createCommentReaction(insertReaction: InsertCommentReaction): Promise<CommentReaction> {
    const results = await this.db.insert(commentReactions).values(insertReaction).returning();
    return results[0];
  }

  async deleteCommentReaction(userId: string, commentId: string): Promise<boolean> {
    const results = await this.db.delete(commentReactions).where(
      and(eq(commentReactions.userId, userId), eq(commentReactions.commentId, commentId))
    ).returning();
    return results.length > 0;
  }

  async getCommentReactionCountsByComment(commentId: string): Promise<number> {
    const results = await this.db.select().from(commentReactions).where(eq(commentReactions.commentId, commentId));
    return results.length;
  }
}

// Use database storage instead of in-memory storage
export const storage = new DbStorage();
