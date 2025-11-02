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
});

export const players = pgTable("players", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  matchId: varchar("match_id").notNull(),
  name: text("name").notNull(),
  position: text("position").notNull(),
  team: text("team").notNull(),
  jerseyNumber: integer("jersey_number"),
  photo: text("photo"),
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

// User storage table (Replit Auth integration)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMatchSchema = createInsertSchema(matches).omit({ id: true });
export const insertPlayerSchema = createInsertSchema(players).omit({ id: true });
export const insertSponsorSchema = createInsertSchema(sponsors).omit({ id: true });
export const insertVoteSchema = createInsertSchema(votes).omit({ id: true });
export const insertPartnerSchema = createInsertSchema(partners).omit({ id: true });
export const updatePartnerSchema = insertPartnerSchema.partial();

export type InsertMatch = z.infer<typeof insertMatchSchema>;
export type Match = typeof matches.$inferSelect;
export type InsertPlayer = z.infer<typeof insertPlayerSchema>;
export type Player = typeof players.$inferSelect;
export type InsertSponsor = z.infer<typeof insertSponsorSchema>;
export type Sponsor = typeof sponsors.$inferSelect;
export type InsertVote = z.infer<typeof insertVoteSchema>;
export type Vote = typeof votes.$inferSelect;
export type InsertPartner = z.infer<typeof insertPartnerSchema>;
export type UpdatePartner = z.infer<typeof updatePartnerSchema>;
export type Partner = typeof partners.$inferSelect;

// User types (Replit Auth integration)
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
