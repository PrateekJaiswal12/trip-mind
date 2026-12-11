import { pgTable, date, index, integer, jsonb, text, timestamp } from "drizzle-orm/pg-core";
import { user } from "./auth-schema";

export const trip = pgTable("trip", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  origin: text("origin").notNull(),
  destination: text("destination").notNull(),
  startDate: date("start_date").notNull(),
  days: integer("days").notNull(),
  budget: integer("budget").notNull(),
  preferences: text("preferences"),
  status: text("status").notNull(),
  plan: jsonb("plan"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
},(table) => [
    index("trip_userId_idx").on(table.userId)
]);
