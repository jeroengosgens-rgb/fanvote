import { 
  type Match, 
  type InsertMatch,
  type UpdateMatch,
  type Player,
  type InsertPlayer,
  type UpdatePlayer,
  type Sponsor,
  type InsertSponsor,
  type UpdateSponsor,
  type Vote,
  type InsertVote,
  type GoalVote,
  type InsertGoalVote,
  type Prediction,
  type InsertPrediction,
  type UpdatePrediction,
  type Partner,
  type InsertPartner,
  type UpdatePartner,
  type User,
  type InsertUser,
  type Follow,
  type InsertFollow,
  type Reaction,
  type InsertReaction,
  type Comment,
  type InsertComment,
  type UpdateComment,
  type CommentReaction,
  type InsertCommentReaction,
  type TimelineEvent,
  type InsertTimelineEvent,
  type UpdateTimelineEvent,
  type MatchRole,
  type InsertMatchRole,
  type Invite,
  type InsertInvite,
  type AuditLog,
  type InsertAuditLog,
  type MatchLock,
  type InsertMatchLock,
  type UpdateMatchLock,
  type MatchPrize,
  type InsertMatchPrize,
  type MatchParticipant,
  type InsertMatchParticipant,
  type MatchLeaderboard,
  type InsertMatchLeaderboard,
  type BlogPost,
  type InsertBlogPost,
  type UpdateBlogPost,
  matches,
  players,
  sponsors,
  votes,
  goalVotes,
  predictions,
  partners,
  users,
  follows,
  reactions,
  comments,
  commentReactions,
  timelineEvents,
  matchRoles,
  invites,
  auditLog,
  matchLocks,
  matchPrizes,
  matchParticipants,
  matchLeaderboard,
  blogPosts
} from "@shared/schema";
import { randomUUID } from "crypto";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { eq, and, asc } from "drizzle-orm";

export interface IStorage {
  // Users (Email/Password Authentication)
  getUser(id: string): Promise<User | undefined>;
  getUserById(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Matches
  getAllMatches(): Promise<Match[]>;
  getMatch(id: string): Promise<Match | undefined>;
  createMatch(match: InsertMatch): Promise<Match>;
  updateMatch(id: string, match: UpdateMatch): Promise<Match | undefined>;
  deleteMatch(id: string): Promise<boolean>;
  
  // Players
  getPlayersByMatch(matchId: string): Promise<Player[]>;
  getPlayer(id: string): Promise<Player | undefined>;
  createPlayer(player: InsertPlayer): Promise<Player>;
  updatePlayer(id: string, player: UpdatePlayer): Promise<Player | undefined>;
  deletePlayer(id: string): Promise<boolean>;
  
  // Sponsors
  getSponsorsByMatch(matchId: string): Promise<Sponsor[]>;
  getSponsor(id: string): Promise<Sponsor | undefined>;
  createSponsor(sponsor: InsertSponsor): Promise<Sponsor>;
  updateSponsor(id: string, sponsor: UpdateSponsor): Promise<Sponsor | undefined>;
  deleteSponsor(id: string): Promise<boolean>;
  
  // Votes
  getVotesByMatch(matchId: string): Promise<Vote[]>;
  getVoteBySessionAndMatch(sessionId: string, matchId: string): Promise<Vote | undefined>;
  createVote(vote: InsertVote): Promise<Vote>;
  
  // Goal Votes
  getGoalVotesByMatch(matchId: string): Promise<GoalVote[]>;
  getGoalVoteBySessionAndMatch(sessionId: string, matchId: string): Promise<GoalVote | undefined>;
  createGoalVote(goalVote: InsertGoalVote): Promise<GoalVote>;
  
  // Predictions
  getAllPredictions(): Promise<Prediction[]>;
  getPredictionsByMatch(matchId: string): Promise<Prediction[]>;
  getPredictionByUserAndMatch(userId: string, matchId: string): Promise<Prediction | undefined>;
  createPrediction(prediction: InsertPrediction): Promise<Prediction>;
  updatePrediction(id: string, prediction: UpdatePrediction): Promise<Prediction | undefined>;
  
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
  
  // Timeline Events
  getTimelineEventsByMatch(matchId: string): Promise<TimelineEvent[]>;
  getTimelineEvent(id: string): Promise<TimelineEvent | undefined>;
  createTimelineEvent(event: InsertTimelineEvent): Promise<TimelineEvent>;
  updateTimelineEvent(id: string, event: UpdateTimelineEvent): Promise<TimelineEvent | undefined>;
  deleteTimelineEvent(id: string): Promise<boolean>;
  
  // Match Roles
  getMatchRolesByMatch(matchId: string): Promise<MatchRole[]>;
  getMatchRolesByUser(userId: string, matchId: string): Promise<MatchRole[]>;
  createMatchRole(role: InsertMatchRole): Promise<MatchRole>;
  deleteMatchRole(userId: string, matchId: string, role: string): Promise<boolean>;
  
  // Invites
  getInvitesByMatch(matchId: string): Promise<Invite[]>;
  getInviteByToken(tokenHash: string): Promise<Invite | undefined>;
  createInvite(invite: InsertInvite & { tokenHash: string }): Promise<Invite>;
  acceptInvite(tokenHash: string, userId: string): Promise<Invite | undefined>;
  revokeInvite(id: string, userId: string): Promise<Invite | undefined>;
  
  // Audit Log
  getAuditLogByMatch(matchId: string): Promise<AuditLog[]>;
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;
  
  // Match Locks
  getMatchLock(matchId: string): Promise<MatchLock | undefined>;
  createMatchLock(lock: InsertMatchLock): Promise<MatchLock>;
  updateMatchLock(matchId: string, lock: UpdateMatchLock): Promise<MatchLock | undefined>;
  
  // Match Prizes
  getPrizesByMatch(matchId: string): Promise<MatchPrize[]>;
  createPrize(prize: InsertMatchPrize): Promise<MatchPrize>;
  updatePrize(id: string, prize: Partial<InsertMatchPrize>): Promise<MatchPrize | undefined>;
  deletePrize(id: string): Promise<boolean>;
  deleteAllPrizesByMatch(matchId: string): Promise<void>;
  
  // Match Participants
  getParticipantByUserAndMatch(userId: string, matchId: string): Promise<MatchParticipant | undefined>;
  getParticipantsByMatch(matchId: string): Promise<MatchParticipant[]>;
  createParticipant(participant: InsertMatchParticipant): Promise<MatchParticipant>;
  updateParticipant(userId: string, matchId: string, updates: Partial<MatchParticipant>): Promise<MatchParticipant | undefined>;
  
  // Match Leaderboard
  getLeaderboardByMatch(matchId: string): Promise<MatchLeaderboard[]>;
  updateLeaderboard(matchId: string, entries: InsertMatchLeaderboard[]): Promise<void>;
  
  // Blog Posts
  getAllBlogPosts(status?: string): Promise<BlogPost[]>;
  getBlogPost(id: string): Promise<BlogPost | undefined>;
  getBlogPostBySlug(slug: string): Promise<BlogPost | undefined>;
  createBlogPost(blogPost: InsertBlogPost): Promise<BlogPost>;
  updateBlogPost(id: string, blogPost: UpdateBlogPost): Promise<BlogPost | undefined>;
  deleteBlogPost(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private matches: Map<string, Match>;
  private players: Map<string, Player>;
  private sponsors: Map<string, Sponsor>;
  private votes: Map<string, Vote>;
  private goalVotes: Map<string, GoalVote>;
  private predictions: Map<string, Prediction>;
  private partners: Map<string, Partner>;
  private matchRoles: Map<string, MatchRole>;
  private invites: Map<string, Invite>;
  private auditLogs: Map<string, AuditLog>;
  private matchLocks: Map<string, MatchLock>;

  constructor() {
    this.users = new Map();
    this.matches = new Map();
    this.players = new Map();
    this.sponsors = new Map();
    this.votes = new Map();
    this.goalVotes = new Map();
    this.predictions = new Map();
    this.partners = new Map();
    this.matchRoles = new Map();
    this.invites = new Map();
    this.auditLogs = new Map();
    this.matchLocks = new Map();
  }

  // Users (Email/Password Authentication)
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserById(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.email === email);
  }

  async createUser(userData: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      id,
      email: userData.email,
      password: userData.password,
      firstName: userData.firstName,
      lastName: userData.lastName,
      profileImageUrl: userData.profileImageUrl ?? null,
      role: userData.role ?? "fan",
      createdAt: new Date(),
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
      status: insertMatch.status ?? "upcoming",
      gender: insertMatch.gender ?? "male",
      homeScore: insertMatch.homeScore ?? 0,
      awayScore: insertMatch.awayScore ?? 0,
      halftimeHomeScore: null,
      halftimeAwayScore: null,
      createdAt: new Date(),
      createdByUserId: insertMatch.createdByUserId ?? null,
    };
    this.matches.set(id, match);
    return match;
  }

  async updateMatch(id: string, updateMatch: UpdateMatch): Promise<Match | undefined> {
    const existing = this.matches.get(id);
    if (!existing) return undefined;
    
    const updated: Match = { ...existing, ...updateMatch };
    this.matches.set(id, updated);
    return updated;
  }

  async deleteMatch(id: string): Promise<boolean> {
    return this.matches.delete(id);
  }

  // Players
  async getPlayersByMatch(matchId: string): Promise<Player[]> {
    return Array.from(this.players.values()).filter(
      (player) => player.matchId === matchId
    );
  }

  async getPlayer(id: string): Promise<Player | undefined> {
    return this.players.get(id);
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

  async updatePlayer(id: string, updatePlayer: UpdatePlayer): Promise<Player | undefined> {
    const existing = this.players.get(id);
    if (!existing) return undefined;
    
    const updated: Player = { ...existing, ...updatePlayer };
    this.players.set(id, updated);
    return updated;
  }

  async deletePlayer(id: string): Promise<boolean> {
    return this.players.delete(id);
  }

  // Sponsors
  async getSponsorsByMatch(matchId: string): Promise<Sponsor[]> {
    return Array.from(this.sponsors.values()).filter(
      (sponsor) => sponsor.matchId === matchId
    );
  }

  async getSponsor(id: string): Promise<Sponsor | undefined> {
    return this.sponsors.get(id);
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

  async updateSponsor(id: string, updateSponsor: UpdateSponsor): Promise<Sponsor | undefined> {
    const existing = this.sponsors.get(id);
    if (!existing) return undefined;
    
    const updated: Sponsor = { ...existing, ...updateSponsor };
    this.sponsors.set(id, updated);
    return updated;
  }

  async deleteSponsor(id: string): Promise<boolean> {
    return this.sponsors.delete(id);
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

  // Goal Votes
  async getGoalVotesByMatch(matchId: string): Promise<GoalVote[]> {
    return Array.from(this.goalVotes.values()).filter(
      (vote) => vote.matchId === matchId
    );
  }

  async getGoalVoteBySessionAndMatch(sessionId: string, matchId: string): Promise<GoalVote | undefined> {
    return Array.from(this.goalVotes.values()).find(
      (vote) => vote.sessionId === sessionId && vote.matchId === matchId
    );
  }

  async createGoalVote(insertGoalVote: InsertGoalVote): Promise<GoalVote> {
    const id = randomUUID();
    const goalVote: GoalVote = { 
      ...insertGoalVote, 
      id,
      createdAt: new Date()
    };
    this.goalVotes.set(id, goalVote);
    return goalVote;
  }

  // Predictions
  async getAllPredictions(): Promise<Prediction[]> {
    return Array.from(this.predictions.values());
  }

  async getPredictionsByMatch(matchId: string): Promise<Prediction[]> {
    return Array.from(this.predictions.values()).filter(
      (prediction) => prediction.matchId === matchId
    );
  }

  async getPredictionByUserAndMatch(userId: string, matchId: string): Promise<Prediction | undefined> {
    return Array.from(this.predictions.values()).find(
      (prediction) => prediction.userId === userId && prediction.matchId === matchId
    );
  }

  async createPrediction(insertPrediction: InsertPrediction): Promise<Prediction> {
    const id = randomUUID();
    const prediction: Prediction = {
      ...insertPrediction,
      id,
      halftimeScoreHome: insertPrediction.halftimeScoreHome ?? null,
      halftimeScoreAway: insertPrediction.halftimeScoreAway ?? null,
      finalScoreHome: insertPrediction.finalScoreHome ?? null,
      finalScoreAway: insertPrediction.finalScoreAway ?? null,
      firstGoalMinute: insertPrediction.firstGoalMinute ?? null,
      firstGoalScorer: insertPrediction.firstGoalScorer ?? null,
      firstScoringTeam: insertPrediction.firstScoringTeam ?? null,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.predictions.set(id, prediction);
    return prediction;
  }

  async updatePrediction(id: string, updatePrediction: UpdatePrediction): Promise<Prediction | undefined> {
    const existing = this.predictions.get(id);
    if (!existing) return undefined;

    const updated: Prediction = { 
      ...existing, 
      ...updatePrediction,
      updatedAt: new Date()
    };
    this.predictions.set(id, updated);
    return updated;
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
  async getCommentReactionsByComment(_commentId: string): Promise<CommentReaction[]> {
    throw new Error("MemStorage engagement methods not implemented. Use DbStorage.");
  }
  async getCommentReactionByUserAndComment(_userId: string, _commentId: string): Promise<CommentReaction | undefined> {
    throw new Error("MemStorage engagement methods not implemented. Use DbStorage.");
  }
  async createCommentReaction(_reaction: InsertCommentReaction): Promise<CommentReaction> {
    throw new Error("MemStorage engagement methods not implemented. Use DbStorage.");
  }
  async deleteCommentReaction(_userId: string, _commentId: string): Promise<boolean> {
    throw new Error("MemStorage engagement methods not implemented. Use DbStorage.");
  }
  async getCommentReactionCountsByComment(_commentId: string): Promise<number> {
    throw new Error("MemStorage engagement methods not implemented. Use DbStorage.");
  }
  async getTimelineEventsByMatch(_matchId: string): Promise<TimelineEvent[]> {
    throw new Error("MemStorage timeline methods not implemented. Use DbStorage.");
  }
  async getTimelineEvent(_id: string): Promise<TimelineEvent | undefined> {
    throw new Error("MemStorage timeline methods not implemented. Use DbStorage.");
  }
  async createTimelineEvent(_event: InsertTimelineEvent): Promise<TimelineEvent> {
    throw new Error("MemStorage timeline methods not implemented. Use DbStorage.");
  }
  async updateTimelineEvent(_id: string, _event: UpdateTimelineEvent): Promise<TimelineEvent | undefined> {
    throw new Error("MemStorage timeline methods not implemented. Use DbStorage.");
  }
  async deleteTimelineEvent(_id: string): Promise<boolean> {
    throw new Error("MemStorage timeline methods not implemented. Use DbStorage.");
  }
  
  // Match Roles (not implemented - use DbStorage)
  async getMatchRolesByMatch(_matchId: string): Promise<MatchRole[]> {
    throw new Error("MemStorage role methods not implemented. Use DbStorage.");
  }
  async getMatchRolesByUser(_userId: string, _matchId: string): Promise<MatchRole[]> {
    throw new Error("MemStorage role methods not implemented. Use DbStorage.");
  }
  async createMatchRole(_role: InsertMatchRole): Promise<MatchRole> {
    throw new Error("MemStorage role methods not implemented. Use DbStorage.");
  }
  async deleteMatchRole(_userId: string, _matchId: string, _role: string): Promise<boolean> {
    throw new Error("MemStorage role methods not implemented. Use DbStorage.");
  }
  
  // Invites (not implemented - use DbStorage)
  async getInvitesByMatch(_matchId: string): Promise<Invite[]> {
    throw new Error("MemStorage invite methods not implemented. Use DbStorage.");
  }
  async getInviteByToken(_tokenHash: string): Promise<Invite | undefined> {
    throw new Error("MemStorage invite methods not implemented. Use DbStorage.");
  }
  async createInvite(_invite: InsertInvite & { tokenHash: string }): Promise<Invite> {
    throw new Error("MemStorage invite methods not implemented. Use DbStorage.");
  }
  async acceptInvite(_tokenHash: string, _userId: string): Promise<Invite | undefined> {
    throw new Error("MemStorage invite methods not implemented. Use DbStorage.");
  }
  async revokeInvite(_id: string, _userId: string): Promise<Invite | undefined> {
    throw new Error("MemStorage invite methods not implemented. Use DbStorage.");
  }
  
  // Audit Log (not implemented - use DbStorage)
  async getAuditLogByMatch(_matchId: string): Promise<AuditLog[]> {
    throw new Error("MemStorage audit log methods not implemented. Use DbStorage.");
  }
  async createAuditLog(_log: InsertAuditLog): Promise<AuditLog> {
    throw new Error("MemStorage audit log methods not implemented. Use DbStorage.");
  }
  
  // Match Locks (not implemented - use DbStorage)
  async getMatchLock(_matchId: string): Promise<MatchLock | undefined> {
    throw new Error("MemStorage match lock methods not implemented. Use DbStorage.");
  }
  async createMatchLock(_lock: InsertMatchLock): Promise<MatchLock> {
    throw new Error("MemStorage match lock methods not implemented. Use DbStorage.");
  }
  async updateMatchLock(_matchId: string, _lock: UpdateMatchLock): Promise<MatchLock | undefined> {
    throw new Error("MemStorage match lock methods not implemented. Use DbStorage.");
  }

  // Match Prizes (not implemented - use DbStorage)
  async getPrizesByMatch(_matchId: string): Promise<MatchPrize[]> {
    throw new Error("MemStorage match prize methods not implemented. Use DbStorage.");
  }
  async createPrize(_prize: InsertMatchPrize): Promise<MatchPrize> {
    throw new Error("MemStorage match prize methods not implemented. Use DbStorage.");
  }
  async updatePrize(_id: string, _prize: Partial<InsertMatchPrize>): Promise<MatchPrize | undefined> {
    throw new Error("MemStorage match prize methods not implemented. Use DbStorage.");
  }
  async deletePrize(_id: string): Promise<boolean> {
    throw new Error("MemStorage match prize methods not implemented. Use DbStorage.");
  }
  async deleteAllPrizesByMatch(_matchId: string): Promise<void> {
    throw new Error("MemStorage match prize methods not implemented. Use DbStorage.");
  }

  // Match Participants (not implemented - use DbStorage)
  async getParticipantByUserAndMatch(_userId: string, _matchId: string): Promise<MatchParticipant | undefined> {
    throw new Error("MemStorage match participant methods not implemented. Use DbStorage.");
  }
  async getParticipantsByMatch(_matchId: string): Promise<MatchParticipant[]> {
    throw new Error("MemStorage match participant methods not implemented. Use DbStorage.");
  }
  async createParticipant(_participant: InsertMatchParticipant): Promise<MatchParticipant> {
    throw new Error("MemStorage match participant methods not implemented. Use DbStorage.");
  }
  async updateParticipant(_userId: string, _matchId: string, _updates: Partial<MatchParticipant>): Promise<MatchParticipant | undefined> {
    throw new Error("MemStorage match participant methods not implemented. Use DbStorage.");
  }

  // Match Leaderboard (not implemented - use DbStorage)
  async getLeaderboardByMatch(_matchId: string): Promise<MatchLeaderboard[]> {
    throw new Error("MemStorage match leaderboard methods not implemented. Use DbStorage.");
  }
  async updateLeaderboard(_matchId: string, _entries: InsertMatchLeaderboard[]): Promise<void> {
    throw new Error("MemStorage match leaderboard methods not implemented. Use DbStorage.");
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

  // Users (Email/Password Authentication)
  async getUser(id: string): Promise<User | undefined> {
    const results = await this.db.select().from(users).where(eq(users.id, id));
    return results[0];
  }

  async getUserById(id: string): Promise<User | undefined> {
    const results = await this.db.select().from(users).where(eq(users.id, id));
    return results[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const results = await this.db.select().from(users).where(eq(users.email, email));
    return results[0];
  }

  async createUser(userData: InsertUser): Promise<User> {
    const results = await this.db
      .insert(users)
      .values(userData)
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

  async updateMatch(id: string, updateMatch: UpdateMatch): Promise<Match | undefined> {
    const results = await this.db
      .update(matches)
      .set(updateMatch)
      .where(eq(matches.id, id))
      .returning();
    return results[0];
  }

  async deleteMatch(id: string): Promise<boolean> {
    const results = await this.db.delete(matches).where(eq(matches.id, id)).returning();
    return results.length > 0;
  }

  // Players
  async getPlayersByMatch(matchId: string): Promise<Player[]> {
    return await this.db.select().from(players).where(eq(players.matchId, matchId));
  }

  async getPlayer(id: string): Promise<Player | undefined> {
    const results = await this.db.select().from(players).where(eq(players.id, id));
    return results[0];
  }

  async createPlayer(insertPlayer: InsertPlayer): Promise<Player> {
    const results = await this.db.insert(players).values(insertPlayer).returning();
    return results[0];
  }

  async updatePlayer(id: string, updatePlayer: UpdatePlayer): Promise<Player | undefined> {
    const results = await this.db
      .update(players)
      .set(updatePlayer)
      .where(eq(players.id, id))
      .returning();
    return results[0];
  }

  async deletePlayer(id: string): Promise<boolean> {
    const results = await this.db.delete(players).where(eq(players.id, id)).returning();
    return results.length > 0;
  }

  // Sponsors
  async getSponsorsByMatch(matchId: string): Promise<Sponsor[]> {
    return await this.db.select().from(sponsors).where(eq(sponsors.matchId, matchId));
  }

  async getSponsor(id: string): Promise<Sponsor | undefined> {
    const results = await this.db.select().from(sponsors).where(eq(sponsors.id, id));
    return results[0];
  }

  async createSponsor(insertSponsor: InsertSponsor): Promise<Sponsor> {
    const results = await this.db.insert(sponsors).values(insertSponsor).returning();
    return results[0];
  }

  async updateSponsor(id: string, updateSponsor: UpdateSponsor): Promise<Sponsor | undefined> {
    const results = await this.db
      .update(sponsors)
      .set(updateSponsor)
      .where(eq(sponsors.id, id))
      .returning();
    return results[0];
  }

  async deleteSponsor(id: string): Promise<boolean> {
    const results = await this.db.delete(sponsors).where(eq(sponsors.id, id)).returning();
    return results.length > 0;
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

  // Goal Votes
  async getGoalVotesByMatch(matchId: string): Promise<GoalVote[]> {
    return await this.db.select().from(goalVotes).where(eq(goalVotes.matchId, matchId));
  }

  async getGoalVoteBySessionAndMatch(sessionId: string, matchId: string): Promise<GoalVote | undefined> {
    const results = await this.db.select().from(goalVotes).where(
      and(eq(goalVotes.sessionId, sessionId), eq(goalVotes.matchId, matchId))
    );
    return results[0];
  }

  async createGoalVote(insertGoalVote: InsertGoalVote): Promise<GoalVote> {
    // Check if vote already exists for this session and match
    const existing = await this.getGoalVoteBySessionAndMatch(insertGoalVote.sessionId, insertGoalVote.matchId);
    if (existing) {
      throw new Error("You have already voted for goal of the match");
    }
    
    const results = await this.db.insert(goalVotes).values(insertGoalVote).returning();
    return results[0];
  }

  // Predictions
  async getAllPredictions(): Promise<Prediction[]> {
    return await this.db.select().from(predictions);
  }

  async getPredictionsByMatch(matchId: string): Promise<Prediction[]> {
    return await this.db.select().from(predictions).where(eq(predictions.matchId, matchId));
  }

  async getPredictionByUserAndMatch(userId: string, matchId: string): Promise<Prediction | undefined> {
    const results = await this.db.select().from(predictions).where(
      and(eq(predictions.userId, userId), eq(predictions.matchId, matchId))
    );
    return results[0];
  }

  async createPrediction(insertPrediction: InsertPrediction): Promise<Prediction> {
    const results = await this.db.insert(predictions).values(insertPrediction).returning();
    return results[0];
  }

  async updatePrediction(id: string, updatePrediction: UpdatePrediction): Promise<Prediction | undefined> {
    const results = await this.db
      .update(predictions)
      .set({ ...updatePrediction, updatedAt: new Date() })
      .where(eq(predictions.id, id))
      .returning();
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

  // Timeline Events
  async getTimelineEventsByMatch(matchId: string): Promise<TimelineEvent[]> {
    return await this.db.select().from(timelineEvents)
      .where(eq(timelineEvents.matchId, matchId))
      .orderBy(asc(timelineEvents.timestamp));
  }

  async getTimelineEvent(id: string): Promise<TimelineEvent | undefined> {
    const results = await this.db.select().from(timelineEvents).where(eq(timelineEvents.id, id));
    return results[0];
  }

  async createTimelineEvent(insertEvent: InsertTimelineEvent): Promise<TimelineEvent> {
    const results = await this.db.insert(timelineEvents).values(insertEvent).returning();
    return results[0];
  }

  async updateTimelineEvent(id: string, updateEvent: UpdateTimelineEvent): Promise<TimelineEvent | undefined> {
    const results = await this.db
      .update(timelineEvents)
      .set(updateEvent)
      .where(eq(timelineEvents.id, id))
      .returning();
    return results[0];
  }

  async deleteTimelineEvent(id: string): Promise<boolean> {
    const results = await this.db.delete(timelineEvents).where(eq(timelineEvents.id, id)).returning();
    return results.length > 0;
  }

  // Match Roles
  async getMatchRolesByMatch(matchId: string): Promise<MatchRole[]> {
    return await this.db.select().from(matchRoles).where(eq(matchRoles.matchId, matchId));
  }

  async getMatchRolesByUser(userId: string, matchId: string): Promise<MatchRole[]> {
    return await this.db.select().from(matchRoles)
      .where(and(eq(matchRoles.userId, userId), eq(matchRoles.matchId, matchId)));
  }

  async createMatchRole(role: InsertMatchRole): Promise<MatchRole> {
    const results = await this.db.insert(matchRoles).values(role).returning();
    return results[0];
  }

  async deleteMatchRole(userId: string, matchId: string, role: string): Promise<boolean> {
    const results = await this.db.delete(matchRoles)
      .where(and(
        eq(matchRoles.userId, userId),
        eq(matchRoles.matchId, matchId),
        eq(matchRoles.role, role)
      ))
      .returning();
    return results.length > 0;
  }

  // Invites
  async getInvitesByMatch(matchId: string): Promise<Invite[]> {
    return await this.db.select().from(invites)
      .where(eq(invites.matchId, matchId))
      .orderBy(asc(invites.createdAt));
  }

  async getInviteByToken(tokenHash: string): Promise<Invite | undefined> {
    const results = await this.db.select().from(invites).where(eq(invites.tokenHash, tokenHash));
    return results[0];
  }

  async createInvite(invite: InsertInvite & { tokenHash: string }): Promise<Invite> {
    const results = await this.db.insert(invites).values(invite).returning();
    return results[0];
  }

  async acceptInvite(tokenHash: string, userId: string): Promise<Invite | undefined> {
    const results = await this.db.update(invites)
      .set({ acceptedAt: new Date(), acceptedBy: userId })
      .where(eq(invites.tokenHash, tokenHash))
      .returning();
    return results[0];
  }

  async revokeInvite(id: string, userId: string): Promise<Invite | undefined> {
    const results = await this.db.update(invites)
      .set({ revokedAt: new Date(), revokedBy: userId })
      .where(eq(invites.id, id))
      .returning();
    return results[0];
  }

  // Audit Log
  async getAuditLogByMatch(matchId: string): Promise<AuditLog[]> {
    return await this.db.select().from(auditLog)
      .where(eq(auditLog.matchId, matchId))
      .orderBy(asc(auditLog.createdAt));
  }

  async createAuditLog(log: InsertAuditLog): Promise<AuditLog> {
    const results = await this.db.insert(auditLog).values(log).returning();
    return results[0];
  }

  // Match Locks
  async getMatchLock(matchId: string): Promise<MatchLock | undefined> {
    const results = await this.db.select().from(matchLocks).where(eq(matchLocks.matchId, matchId));
    return results[0];
  }

  async createMatchLock(lock: InsertMatchLock): Promise<MatchLock> {
    const results = await this.db.insert(matchLocks).values(lock).returning();
    return results[0];
  }

  async updateMatchLock(matchId: string, lock: UpdateMatchLock): Promise<MatchLock | undefined> {
    const results = await this.db.update(matchLocks)
      .set(lock)
      .where(eq(matchLocks.matchId, matchId))
      .returning();
    return results[0];
  }

  // Match Prizes
  async getPrizesByMatch(matchId: string): Promise<MatchPrize[]> {
    return await this.db.select().from(matchPrizes).where(eq(matchPrizes.matchId, matchId)).orderBy(asc(matchPrizes.position));
  }

  async createPrize(prize: InsertMatchPrize): Promise<MatchPrize> {
    const results = await this.db.insert(matchPrizes).values(prize).returning();
    return results[0];
  }

  async updatePrize(id: string, prize: Partial<InsertMatchPrize>): Promise<MatchPrize | undefined> {
    const results = await this.db.update(matchPrizes)
      .set(prize)
      .where(eq(matchPrizes.id, id))
      .returning();
    return results[0];
  }

  async deletePrize(id: string): Promise<boolean> {
    const result = await this.db.delete(matchPrizes).where(eq(matchPrizes.id, id)).returning();
    return result.length > 0;
  }

  async deleteAllPrizesByMatch(matchId: string): Promise<void> {
    await this.db.delete(matchPrizes).where(eq(matchPrizes.matchId, matchId));
  }

  // Match Participants
  async getParticipantByUserAndMatch(userId: string, matchId: string): Promise<MatchParticipant | undefined> {
    const results = await this.db.select().from(matchParticipants)
      .where(and(eq(matchParticipants.userId, userId), eq(matchParticipants.matchId, matchId)));
    return results[0];
  }

  async getParticipantsByMatch(matchId: string): Promise<MatchParticipant[]> {
    return await this.db.select().from(matchParticipants).where(eq(matchParticipants.matchId, matchId));
  }

  async createParticipant(participant: InsertMatchParticipant): Promise<MatchParticipant> {
    const results = await this.db.insert(matchParticipants).values(participant).returning();
    return results[0];
  }

  async updateParticipant(userId: string, matchId: string, updates: Partial<MatchParticipant>): Promise<MatchParticipant | undefined> {
    const results = await this.db.update(matchParticipants)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(matchParticipants.userId, userId), eq(matchParticipants.matchId, matchId)))
      .returning();
    return results[0];
  }

  // Match Leaderboard
  async getLeaderboardByMatch(matchId: string): Promise<MatchLeaderboard[]> {
    return await this.db.select().from(matchLeaderboard)
      .where(eq(matchLeaderboard.matchId, matchId))
      .orderBy(asc(matchLeaderboard.position));
  }

  async updateLeaderboard(matchId: string, entries: InsertMatchLeaderboard[]): Promise<void> {
    await this.db.delete(matchLeaderboard).where(eq(matchLeaderboard.matchId, matchId));
    
    if (entries.length > 0) {
      await this.db.insert(matchLeaderboard).values(entries);
    }
  }

  // Blog Posts
  async getAllBlogPosts(status?: string): Promise<BlogPost[]> {
    if (status) {
      return await this.db.select().from(blogPosts).where(eq(blogPosts.status, status)).orderBy(asc(blogPosts.publishedAt));
    }
    return await this.db.select().from(blogPosts).orderBy(asc(blogPosts.publishedAt));
  }

  async getBlogPost(id: string): Promise<BlogPost | undefined> {
    const results = await this.db.select().from(blogPosts).where(eq(blogPosts.id, id)).limit(1);
    return results[0];
  }

  async getBlogPostBySlug(slug: string): Promise<BlogPost | undefined> {
    const results = await this.db.select().from(blogPosts).where(eq(blogPosts.slug, slug)).limit(1);
    return results[0];
  }

  async createBlogPost(blogPost: InsertBlogPost): Promise<BlogPost> {
    const result = await this.db.insert(blogPosts).values(blogPost).returning();
    return result[0];
  }

  async updateBlogPost(id: string, blogPost: UpdateBlogPost): Promise<BlogPost | undefined> {
    const result = await this.db.update(blogPosts).set({
      ...blogPost,
      updatedAt: new Date()
    }).where(eq(blogPosts.id, id)).returning();
    return result[0];
  }

  async deleteBlogPost(id: string): Promise<boolean> {
    const result = await this.db.delete(blogPosts).where(eq(blogPosts.id, id)).returning();
    return result.length > 0;
  }
}

// Use database storage instead of in-memory storage
export const storage = new DbStorage();
