import { pgTable, serial, text, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const playersTable = pgTable("players", {
  id: serial("id").primaryKey(),
  matchId: integer("match_id").notNull(),
  name: text("name").notNull(),
  team: text("team").notNull(),
  runs: integer("runs").notNull().default(0),
  ballsFaced: integer("balls_faced").notNull().default(0),
  wicketsTaken: integer("wickets_taken").notNull().default(0),
  runsConceded: integer("runs_conceded").notNull().default(0),
  ballsBowled: integer("balls_bowled").notNull().default(0),
});

export const insertPlayerSchema = createInsertSchema(playersTable).omit({ id: true });
export type InsertPlayer = z.infer<typeof insertPlayerSchema>;
export type Player = typeof playersTable.$inferSelect;
