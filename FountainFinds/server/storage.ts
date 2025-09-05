import {
  users,
  fountains,
  reviews,
  type User,
  type UpsertUser,
  type Fountain,
  type InsertFountain,
  type Review,
  type InsertReview,
  type FountainWithDetails,
  type ReviewWithUser,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, avg, count, and } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Fountain operations
  getFountains(): Promise<FountainWithDetails[]>;
  getFountain(id: string): Promise<FountainWithDetails | undefined>;
  createFountain(fountain: InsertFountain): Promise<Fountain>;
  updateFountain(id: string, fountain: Partial<InsertFountain>): Promise<Fountain>;
  deleteFountain(id: string): Promise<void>;

  // Review operations
  getReviewsForFountain(fountainId: string): Promise<ReviewWithUser[]>;
  createReview(review: InsertReview): Promise<Review>;
  updateReview(id: string, review: Partial<InsertReview>): Promise<Review>;
  deleteReview(id: string): Promise<void>;
  getUserReviews(userId: string): Promise<ReviewWithUser[]>;
  getUserFountains(userId: string): Promise<FountainWithDetails[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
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
    return user;
  }

  // Fountain operations
  async getFountains(): Promise<FountainWithDetails[]> {
    const fountainsWithStats = await db
      .select({
        fountain: fountains,
        averageRating: avg(reviews.rating),
        reviewCount: count(reviews.id),
      })
      .from(fountains)
      .leftJoin(reviews, eq(fountains.id, reviews.fountainId))
      .groupBy(fountains.id)
      .orderBy(desc(fountains.createdAt));

    return fountainsWithStats.map(({ fountain, averageRating, reviewCount }) => ({
      ...fountain,
      averageRating: averageRating ? Number(averageRating) : 0,
      reviewCount: Number(reviewCount),
    }));
  }

  async getFountain(id: string): Promise<FountainWithDetails | undefined> {
    const [fountainWithStats] = await db
      .select({
        fountain: fountains,
        createdBy: users,
        averageRating: avg(reviews.rating),
        reviewCount: count(reviews.id),
      })
      .from(fountains)
      .leftJoin(users, eq(fountains.createdBy, users.id))
      .leftJoin(reviews, eq(fountains.id, reviews.fountainId))
      .where(eq(fountains.id, id))
      .groupBy(fountains.id, users.id);

    if (!fountainWithStats) return undefined;

    return {
      ...fountainWithStats.fountain,
      createdBy: fountainWithStats.createdBy || undefined,
      averageRating: fountainWithStats.averageRating ? Number(fountainWithStats.averageRating) : 0,
      reviewCount: Number(fountainWithStats.reviewCount),
    };
  }

  async createFountain(fountain: InsertFountain): Promise<Fountain> {
    const [newFountain] = await db.insert(fountains).values(fountain).returning();
    return newFountain;
  }

  async updateFountain(id: string, fountain: Partial<InsertFountain>): Promise<Fountain> {
    const [updatedFountain] = await db
      .update(fountains)
      .set({ ...fountain, updatedAt: new Date() })
      .where(eq(fountains.id, id))
      .returning();
    return updatedFountain;
  }

  async deleteFountain(id: string): Promise<void> {
    await db.delete(fountains).where(eq(fountains.id, id));
  }

  // Review operations
  async getReviewsForFountain(fountainId: string): Promise<ReviewWithUser[]> {
    const fountainReviews = await db
      .select({
        review: reviews,
        user: users,
      })
      .from(reviews)
      .leftJoin(users, eq(reviews.userId, users.id))
      .where(eq(reviews.fountainId, fountainId))
      .orderBy(desc(reviews.createdAt));

    return fountainReviews.map(({ review, user }) => ({
      ...review,
      user: user || undefined,
    }));
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    return newReview;
  }

  async updateReview(id: string, review: Partial<InsertReview>): Promise<Review> {
    const [updatedReview] = await db
      .update(reviews)
      .set({ ...review, updatedAt: new Date() })
      .where(eq(reviews.id, id))
      .returning();
    return updatedReview;
  }

  async deleteReview(id: string): Promise<void> {
    await db.delete(reviews).where(eq(reviews.id, id));
  }

  async getUserReviews(userId: string): Promise<ReviewWithUser[]> {
    const userReviews = await db
      .select({
        review: reviews,
        user: users,
      })
      .from(reviews)
      .leftJoin(users, eq(reviews.userId, users.id))
      .where(eq(reviews.userId, userId))
      .orderBy(desc(reviews.createdAt));

    return userReviews.map(({ review, user }) => ({
      ...review,
      user: user || undefined,
    }));
  }

  async getUserFountains(userId: string): Promise<FountainWithDetails[]> {
    const userFountains = await db
      .select({
        fountain: fountains,
        averageRating: avg(reviews.rating),
        reviewCount: count(reviews.id),
      })
      .from(fountains)
      .leftJoin(reviews, eq(fountains.id, reviews.fountainId))
      .where(eq(fountains.createdBy, userId))
      .groupBy(fountains.id)
      .orderBy(desc(fountains.createdAt));

    return userFountains.map(({ fountain, averageRating, reviewCount }) => ({
      ...fountain,
      averageRating: averageRating ? Number(averageRating) : null,
      reviewCount: Number(reviewCount) || 0,
    }));
  }
}

export const storage = new DatabaseStorage();
