import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, uniqueIndex, timestamp, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const matches = pgTable("matches", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  homeTeam: text("home_team").notNull(),
  awayTeam: text("away_team").notNull(),
  homeTeamLogo: text("home_team_logo"),
  awayTeamLogo: text("away_team_logo"),
  date: text("date").notNull(),
  matchDateTime: timestamp("match_date_time"),
  venue: text("venue").notNull(),
  status: text("status").notNull().default("upcoming"),
  homeScore: integer("home_score").default(0),
  awayScore: integer("away_score").default(0),
  halftimeHomeScore: integer("halftime_home_score"),
  halftimeAwayScore: integer("halftime_away_score"),
  gender: text("gender").notNull().default("male"),
  matchFormat: text("match_format").notNull().default("11v11"),
  firstHalfDuration: integer("first_half_duration").default(45),
  secondHalfDuration: integer("second_half_duration").default(45),
  createdByUserId: varchar("created_by_user_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const players = pgTable("players", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matchId: varchar("match_id").notNull(),
  name: text("name").notNull(),
  position: text("position").notNull(),
  team: text("team").notNull(),
  jerseyNumber: integer("jersey_number"),
  photo: text("photo"),
  isStarting: integer("is_starting").notNull().default(1),
});

export const sponsors = pgTable("sponsors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matchId: varchar("match_id").notNull(),
  name: text("name").notNull(),
  logo: text("logo").notNull(),
  link: text("link"),
});

export const votes = pgTable("votes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matchId: varchar("match_id").notNull(),
  sessionId: text("session_id").notNull(),
  bestPlayerId: varchar("best_player_id").notNull(),
  secondBestPlayerId: varchar("second_best_player_id").notNull(),
  thirdBestPlayerId: varchar("third_best_player_id").notNull(),
}, (table) => ({
  uniqueSessionMatch: uniqueIndex("unique_session_match").on(table.matchId, table.sessionId),
}));

export const goalVotes = pgTable("goal_votes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matchId: varchar("match_id").notNull(),
  sessionId: text("session_id").notNull(),
  eventId: varchar("event_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  uniqueSessionMatchGoal: uniqueIndex("unique_session_match_goal").on(table.matchId, table.sessionId),
}));

export const predictions = pgTable("predictions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matchId: varchar("match_id").notNull(),
  userId: varchar("user_id").notNull(),
  halftimeScoreHome: integer("halftime_score_home"),
  halftimeScoreAway: integer("halftime_score_away"),
  finalScoreHome: integer("final_score_home"),
  finalScoreAway: integer("final_score_away"),
  firstGoalMinute: integer("first_goal_minute"),
  firstGoalScorer: text("first_goal_scorer"),
  firstScoringTeam: text("first_scoring_team"),
  totalGoalsFirstHalf: integer("total_goals_first_half"),
  totalGoalsSecondHalf: integer("total_goals_second_half"),
  totalGoalsMatch: integer("total_goals_match"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  uniqueUserMatchPrediction: uniqueIndex("unique_user_match_prediction").on(table.userId, table.matchId),
}));

export const partners = pgTable("partners", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  logo: text("logo").notNull(),
  link: text("link"),
  displayOrder: integer("display_order").notNull().default(0),
});

// Session storage table (Replit Auth integration)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (Email/Password Authentication)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique().notNull(),
  password: text("password").notNull(),
  firstName: varchar("first_name").notNull(),
  lastName: varchar("last_name").notNull(),
  profileImageUrl: varchar("profile_image_url"),
  role: text("role").default("fan"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Follow system - users can follow matches
export const follows = pgTable("follows", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  matchId: varchar("match_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  uniqueUserMatch: uniqueIndex("unique_user_match_follow").on(table.userId, table.matchId),
}));

// Reactions system - users can react to matches (like, love, fire, clap)
export const reactions = pgTable("reactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  matchId: varchar("match_id").notNull(),
  type: text("type").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  uniqueUserMatchReaction: uniqueIndex("unique_user_match_reaction").on(table.userId, table.matchId),
}));

// Comments system - users can comment on matches
export const comments = pgTable("comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  matchId: varchar("match_id").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Comment reactions - users can react to individual comments (like only for now)
export const commentReactions = pgTable("comment_reactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  commentId: varchar("comment_id").notNull(),
  type: text("type").notNull().default("like"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  uniqueUserCommentReaction: uniqueIndex("unique_user_comment_reaction").on(table.userId, table.commentId),
}));

// Timeline events - track match progress (halves, goals, substitutions, cards, etc.)
export const timelineEvents = pgTable("timeline_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matchId: varchar("match_id").notNull(),
  type: text("type").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
  team: text("team"),
  playerName: text("player_name"),
  assistPlayerName: text("assist_player_name"),
  playerIn: text("player_in"),
  playerOut: text("player_out"),
  minute: integer("minute"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Match roles - match-scoped permissions for users
export const matchRoles = pgTable("match_roles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matchId: varchar("match_id").notNull(),
  userId: varchar("user_id").notNull(),
  role: text("role").notNull(),
  grantedBy: varchar("granted_by"),
  grantedAt: timestamp("granted_at").defaultNow(),
}, (table) => ({
  uniqueUserMatchRole: uniqueIndex("unique_user_match_role").on(table.userId, table.matchId, table.role),
}));

// Invites - token-based access invitations
export const invites = pgTable("invites", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matchId: varchar("match_id").notNull(),
  role: text("role").notNull(),
  contact: text("contact"),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  acceptedAt: timestamp("accepted_at"),
  acceptedBy: varchar("accepted_by"),
  revokedAt: timestamp("revoked_at"),
  revokedBy: varchar("revoked_by"),
  createdBy: varchar("created_by").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  metadata: jsonb("metadata"),
});

// Audit log - track critical actions for security and accountability
export const auditLog = pgTable("audit_log", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matchId: varchar("match_id"),
  userId: varchar("user_id"),
  action: text("action").notNull(),
  payload: jsonb("payload"),
  ipAddress: text("ip_address"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Match locks - control lineup editing windows
export const matchLocks = pgTable("match_locks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matchId: varchar("match_id").notNull().unique(),
  locked: integer("locked").notNull().default(0),
  lockUntil: timestamp("lock_until"),
  lockedBy: varchar("locked_by"),
  lockedAt: timestamp("locked_at"),
  unlockedBy: varchar("unlocked_by"),
  unlockedAt: timestamp("unlocked_at"),
});

// Match prizes - prizes that can be won per match (max 5)
export const matchPrizes = pgTable("match_prizes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matchId: varchar("match_id").notNull(),
  position: integer("position").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  image: text("image"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  uniqueMatchPosition: uniqueIndex("unique_match_prize_position").on(table.matchId, table.position),
}));

// Match participants - tracks which users participate and which events they've completed
export const matchParticipants = pgTable("match_participants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matchId: varchar("match_id").notNull(),
  userId: varchar("user_id").notNull(),
  completedHalftimePrediction: integer("completed_halftime_prediction").notNull().default(0),
  completedFinalPrediction: integer("completed_final_prediction").notNull().default(0),
  completedFirstGoalMinute: integer("completed_first_goal_minute").notNull().default(0),
  completedFirstGoalScorer: integer("completed_first_goal_scorer").notNull().default(0),
  completedBestPlayerVote: integer("completed_best_player_vote").notNull().default(0),
  completedBestGoalVote: integer("completed_best_goal_vote").notNull().default(0),
  totalPoints: integer("total_points").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  uniqueUserMatch: uniqueIndex("unique_participant_user_match").on(table.userId, table.matchId),
}));

// Match leaderboard - top 5 participants with scores for each match
export const matchLeaderboard = pgTable("match_leaderboard", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matchId: varchar("match_id").notNull(),
  userId: varchar("user_id").notNull(),
  position: integer("position").notNull(),
  points: integer("points").notNull(),
  completedAllEvents: integer("completed_all_events").notNull(),
  calculatedAt: timestamp("calculated_at").defaultNow(),
}, (table) => ({
  uniqueMatchPosition: uniqueIndex("unique_match_leaderboard_position").on(table.matchId, table.position),
}));

// Blog posts
export const blogPosts = pgTable("blog_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  slug: varchar("slug").notNull().unique(),
  excerpt: text("excerpt").notNull(),
  content: text("content").notNull(),
  featuredImage: text("featured_image"),
  authorId: varchar("author_id").notNull(),
  status: text("status").notNull().default("draft"),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  slugIndex: uniqueIndex("blog_posts_slug_idx").on(table.slug),
}));

export const insertMatchSchema = createInsertSchema(matches).omit({ id: true, createdAt: true }).extend({
  matchDateTime: z.coerce.date().nullable().optional(),
  gender: z.enum(["male", "female"]).optional().default("male"),
  matchFormat: z.enum(["11v11", "9v9", "7v7", "5v5"]).optional().default("11v11"),
  firstHalfDuration: z.number().min(1).max(60).optional().default(45),
  secondHalfDuration: z.number().min(1).max(60).optional().default(45),
  createdByUserId: z.string().nullable().optional(),
});
export const updateMatchSchema = insertMatchSchema.partial();
export const insertPlayerSchema = createInsertSchema(players).omit({ id: true }).extend({
  isStarting: z.number().min(0).max(1).optional().default(1),
});
export const updatePlayerSchema = insertPlayerSchema.omit({ matchId: true }).partial();
export const insertSponsorSchema = createInsertSchema(sponsors).omit({ id: true });
export const updateSponsorSchema = insertSponsorSchema.omit({ matchId: true }).partial();
export const insertVoteSchema = createInsertSchema(votes).omit({ id: true });
export const insertGoalVoteSchema = createInsertSchema(goalVotes).omit({ id: true, createdAt: true });
export const insertPredictionSchema = createInsertSchema(predictions).omit({ id: true, createdAt: true, updatedAt: true }).extend({
  halftimeScoreHome: z.number().min(0).max(99).nullable().optional(),
  halftimeScoreAway: z.number().min(0).max(99).nullable().optional(),
  finalScoreHome: z.number().min(0).max(99).nullable().optional(),
  finalScoreAway: z.number().min(0).max(99).nullable().optional(),
  firstGoalMinute: z.number().min(1).max(150).nullable().optional(),
  firstGoalScorer: z.string().nullable().optional(),
  firstScoringTeam: z.enum(["home", "away"]).nullable().optional(),
});
export const updatePredictionSchema = insertPredictionSchema.omit({ matchId: true, userId: true }).partial();
export const insertPartnerSchema = createInsertSchema(partners).omit({ id: true });
export const updatePartnerSchema = insertPartnerSchema.partial();
export const insertFollowSchema = createInsertSchema(follows).omit({ id: true, createdAt: true });
export const insertReactionSchema = createInsertSchema(reactions).omit({ id: true, createdAt: true });
export const insertCommentSchema = createInsertSchema(comments).omit({ id: true, createdAt: true, updatedAt: true });
export const updateCommentSchema = insertCommentSchema.pick({ content: true });
export const insertCommentReactionSchema = createInsertSchema(commentReactions).omit({ id: true, createdAt: true });
export const insertTimelineEventSchema = createInsertSchema(timelineEvents).omit({ id: true, createdAt: true, timestamp: true }).extend({
  type: z.enum(["start_first_half", "end_first_half", "halftime", "start_second_half", "end_match", "goal", "substitution", "yellow_card", "red_card", "open_event"]),
  team: z.enum(["home", "away"]).nullable().optional(),
  playerName: z.string().nullable().optional(),
  assistPlayerName: z.string().nullable().optional(),
  playerIn: z.string().nullable().optional(),
  playerOut: z.string().nullable().optional(),
  minute: z.number().nullable().optional(),
  description: z.string().max(1000).nullable().optional(),
});
export const updateTimelineEventSchema = insertTimelineEventSchema.partial();
export const insertMatchRoleSchema = createInsertSchema(matchRoles).omit({ id: true, grantedAt: true }).extend({
  role: z.enum(["matchModerator", "teamAEditor", "teamBEditor"]),
});
export const insertInviteSchema = createInsertSchema(invites).omit({ id: true, createdAt: true, acceptedAt: true, acceptedBy: true, revokedAt: true, revokedBy: true }).extend({
  role: z.enum(["matchModerator", "teamAEditor", "teamBEditor"]),
  expiresAt: z.coerce.date(),
});
export const insertAuditLogSchema = createInsertSchema(auditLog).omit({ id: true, createdAt: true });
export const insertMatchLockSchema = createInsertSchema(matchLocks).omit({ id: true });
export const updateMatchLockSchema = insertMatchLockSchema.partial();
export const insertMatchPrizeSchema = createInsertSchema(matchPrizes).omit({ id: true, createdAt: true }).extend({
  position: z.number().min(1).max(5),
  title: z.string().min(1).max(100),
  description: z.string().max(500).nullable().optional(),
  image: z.string().nullable().optional(),
});
export const insertMatchParticipantSchema = createInsertSchema(matchParticipants).omit({ id: true, createdAt: true, updatedAt: true, totalPoints: true });
export const insertMatchLeaderboardSchema = createInsertSchema(matchLeaderboard).omit({ id: true, calculatedAt: true });
export const insertBlogPostSchema = createInsertSchema(blogPosts).omit({ id: true, createdAt: true, updatedAt: true }).extend({
  title: z.string().min(1).max(200),
  slug: z.string().min(1).max(200),
  excerpt: z.string().min(1).max(500),
  content: z.string().min(1),
  featuredImage: z.string().nullable().optional(),
  status: z.enum(["draft", "published"]).optional().default("draft"),
  publishedAt: z.coerce.date().nullable().optional(),
});
export const updateBlogPostSchema = insertBlogPostSchema.partial();
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export const registerUserSchema = insertUserSchema.extend({
  email: z.string().email(),
  password: z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message: "Password must contain uppercase, lowercase, and number"
  }),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
});
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export type InsertMatch = z.infer<typeof insertMatchSchema>;
export type UpdateMatch = z.infer<typeof updateMatchSchema>;
export type Match = typeof matches.$inferSelect;
export type InsertPlayer = z.infer<typeof insertPlayerSchema>;
export type UpdatePlayer = z.infer<typeof updatePlayerSchema>;
export type Player = typeof players.$inferSelect;
export type InsertSponsor = z.infer<typeof insertSponsorSchema>;
export type UpdateSponsor = z.infer<typeof updateSponsorSchema>;
export type Sponsor = typeof sponsors.$inferSelect;
export type InsertVote = z.infer<typeof insertVoteSchema>;
export type Vote = typeof votes.$inferSelect;
export type InsertGoalVote = z.infer<typeof insertGoalVoteSchema>;
export type GoalVote = typeof goalVotes.$inferSelect;
export type InsertPrediction = z.infer<typeof insertPredictionSchema>;
export type UpdatePrediction = z.infer<typeof updatePredictionSchema>;
export type Prediction = typeof predictions.$inferSelect;
export type InsertPartner = z.infer<typeof insertPartnerSchema>;
export type UpdatePartner = z.infer<typeof updatePartnerSchema>;
export type Partner = typeof partners.$inferSelect;
export type InsertFollow = z.infer<typeof insertFollowSchema>;
export type Follow = typeof follows.$inferSelect;
export type InsertReaction = z.infer<typeof insertReactionSchema>;
export type Reaction = typeof reactions.$inferSelect;
export type InsertComment = z.infer<typeof insertCommentSchema>;
export type UpdateComment = z.infer<typeof updateCommentSchema>;
export type Comment = typeof comments.$inferSelect;
export type InsertCommentReaction = z.infer<typeof insertCommentReactionSchema>;
export type CommentReaction = typeof commentReactions.$inferSelect;
export type InsertTimelineEvent = z.infer<typeof insertTimelineEventSchema>;
export type UpdateTimelineEvent = z.infer<typeof updateTimelineEventSchema>;
export type TimelineEvent = typeof timelineEvents.$inferSelect;
export type TimelineEventType = "start_first_half" | "end_first_half" | "halftime" | "start_second_half" | "end_match" | "goal" | "substitution" | "yellow_card" | "red_card" | "open_event";

// Match role types
export type InsertMatchRole = z.infer<typeof insertMatchRoleSchema>;
export type MatchRole = typeof matchRoles.$inferSelect;
export type MatchRoleType = "matchModerator" | "teamAEditor" | "teamBEditor";

// Invite types
export type InsertInvite = z.infer<typeof insertInviteSchema>;
export type Invite = typeof invites.$inferSelect;

// Audit log types
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type AuditLog = typeof auditLog.$inferSelect;

// Match lock types
export type InsertMatchLock = z.infer<typeof insertMatchLockSchema>;
export type UpdateMatchLock = z.infer<typeof updateMatchLockSchema>;
export type MatchLock = typeof matchLocks.$inferSelect;

// Match prize types
export type InsertMatchPrize = z.infer<typeof insertMatchPrizeSchema>;
export type MatchPrize = typeof matchPrizes.$inferSelect;

// Match participant types
export type InsertMatchParticipant = z.infer<typeof insertMatchParticipantSchema>;
export type MatchParticipant = typeof matchParticipants.$inferSelect;

// Match leaderboard types
export type InsertMatchLeaderboard = z.infer<typeof insertMatchLeaderboardSchema>;
export type MatchLeaderboard = typeof matchLeaderboard.$inferSelect;

// Blog post types
export type InsertBlogPost = z.infer<typeof insertBlogPostSchema>;
export type UpdateBlogPost = z.infer<typeof updateBlogPostSchema>;
export type BlogPost = typeof blogPosts.$inferSelect;
export type BlogPostStatus = "draft" | "published";

// User types (Email/Password Authentication)
export type InsertUser = z.infer<typeof insertUserSchema>;
export type RegisterUser = z.infer<typeof registerUserSchema>;
export type LoginUser = z.infer<typeof loginSchema>;
export type User = typeof users.$inferSelect;

// User role types
export type UserRole = "organization" | "coach" | "team_manager" | "player" | "parent" | "fan";
