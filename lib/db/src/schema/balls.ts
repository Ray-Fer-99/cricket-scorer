import { pgTable, serial, integer, text, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const ballsTable = pgTable("balls", {
  id: serial("id").primaryKey(),
  matchId: integer("match_id").notNull(),
  overNumber: integer("over_number").notNull(),
  ballNumber: integer("ball_number").notNull(),
  batsmanId: integer("batsman_id").notNull(),
  bowlerId: integer("bowler_id").notNull(),
  eventType: text("event_type").notNull(),
  runs: integer("runs").notNull().default(0),
  isExtra: boolean("is_extra").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertBallSchema = createInsertSchema(ballsTable).omit({ id: true, createdAt: true });
export type InsertBall = z.infer<typeof insertBallSchema>;
export type Ball = typeof ballsTable.$inferSelect;
