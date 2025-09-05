import { sql } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  decimal,
  integer,
  boolean,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Fountains table
export const fountains = pgTable("fountains", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  description: text("description"),
  latitude: decimal("latitude", { precision: 10, scale: 8 }).notNull(),
  longitude: decimal("longitude", { precision: 11, scale: 8 }).notNull(),
  address: text("address").notNull(),
  temperature: varchar("temperature"), // cold, room-temp, warm
  accessibility: boolean("accessibility").default(false),
  waterPressure: varchar("water_pressure"), // low, good, high
  cleanliness: varchar("cleanliness"), // poor, good, excellent
  photos: text("photos").array().default(sql`'{}'`), // Array of photo URLs
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Reviews table
export const reviews = pgTable("reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fountainId: varchar("fountain_id").references(() => fountains.id),
  userId: varchar("user_id").references(() => users.id),
  rating: integer("rating").notNull(), // 1-5 stars
  content: text("content"),
  temperature: varchar("temperature"), // cold, room-temp, warm
  waterPressure: varchar("water_pressure"), // low, good, high
  cleanliness: varchar("cleanliness"), // poor, good, excellent
  photos: text("photos").array().default(sql`'{}'`), // Array of photo URLs
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  fountains: many(fountains),
  reviews: many(reviews),
}));

export const fountainsRelations = relations(fountains, ({ one, many }) => ({
  createdBy: one(users, {
    fields: [fountains.createdBy],
    references: [users.id],
  }),
  reviews: many(reviews),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  fountain: one(fountains, {
    fields: [reviews.fountainId],
    references: [fountains.id],
  }),
  user: one(users, {
    fields: [reviews.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertFountainSchema = createInsertSchema(fountains).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertReviewSchema = createInsertSchema(reviews).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertFountain = z.infer<typeof insertFountainSchema>;
export type Fountain = typeof fountains.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Review = typeof reviews.$inferSelect;

// Extended types with relations
export type FountainWithDetails = Fountain & {
  createdBy?: User;
  reviews?: Review[];
  averageRating?: number;
  reviewCount?: number;
};

export type ReviewWithUser = Review & {
  user?: User;
};
