import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const profiles = sqliteTable("profiles", {
  id: text("id").primaryKey(),
  cohortCode: text("cohort_code").notNull(),
  pseudonym: text("pseudonym").notNull(),
  origin: text("origin").notNull().default(""),
  hobbies: text("hobbies").notNull().default(""),
  stream: text("stream").notNull(),
  capstone: text("capstone").notNull().default(""),
  disciplinesJson: text("disciplines_json").notNull().default("[]"),
  interestsJson: text("interests_json").notNull().default("[]"),
  interestDetail: text("interest_detail").notNull().default(""),
  discoveryMode: text("discovery_mode").notNull().default("bridge"),
  socialOptIn: integer("social_opt_in", { mode: "boolean" }).notNull().default(true),
  foodRestrictions: text("food_restrictions").notNull().default(""),
  budget: text("budget").notNull().default("free"),
  leaderboardOptIn: integer("leaderboard_opt_in", { mode: "boolean" }).notNull().default(false),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [index("profiles_cohort_idx").on(table.cohortCode)]);

export const progress = sqliteTable("progress", {
  profileId: text("profile_id").primaryKey().references(() => profiles.id, { onDelete: "cascade" }),
  xp: integer("xp").notNull().default(30),
  rp: integer("rp").notNull().default(2),
  completed: integer("completed").notNull().default(2),
  placeXp: integer("place_xp").notNull().default(20),
  peopleXp: integer("people_xp").notNull().default(10),
  puzzleXp: integer("puzzle_xp").notNull().default(0),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});
