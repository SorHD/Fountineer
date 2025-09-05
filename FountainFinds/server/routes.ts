import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertFountainSchema, insertReviewSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Config routes
  app.get('/api/config', (req, res) => {
    res.json({
      googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY,
    });
  });

  // Fountain routes
  app.get('/api/fountains', async (req, res) => {
    try {
      const fountains = await storage.getFountains();
      res.json(fountains);
    } catch (error) {
      console.error("Error fetching fountains:", error);
      res.status(500).json({ message: "Failed to fetch fountains" });
    }
  });

  app.get('/api/fountains/:id', async (req, res) => {
    try {
      const fountain = await storage.getFountain(req.params.id);
      if (!fountain) {
        return res.status(404).json({ message: "Fountain not found" });
      }
      res.json(fountain);
    } catch (error) {
      console.error("Error fetching fountain:", error);
      res.status(500).json({ message: "Failed to fetch fountain" });
    }
  });

  app.post('/api/fountains', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const fountainData = insertFountainSchema.parse({
        ...req.body,
        createdBy: userId,
      });
      
      const fountain = await storage.createFountain(fountainData);
      res.status(201).json(fountain);
    } catch (error) {
      console.error("Error creating fountain:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid fountain data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create fountain" });
    }
  });

  // Review routes
  app.get('/api/fountains/:fountainId/reviews', async (req, res) => {
    try {
      const reviews = await storage.getReviewsForFountain(req.params.fountainId);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  app.post('/api/fountains/:fountainId/reviews', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      console.log(req.body)
      const reviewData = insertReviewSchema.parse({
        ...req.body,
        fountainId: req.params.fountainId,
        userId: userId,
      });
      
      const review = await storage.createReview(reviewData);
      res.status(201).json(review);
    } catch (error) {
      console.error("Error creating review:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid review data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create review" });
    }
  });

  app.get('/api/users/:userId/reviews', isAuthenticated, async (req: any, res) => {
    try {
      const requestedUserId = req.params.userId;
      const currentUserId = req.user.claims.sub;
      
      // Users can only view their own reviews
      if (requestedUserId !== currentUserId) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      const reviews = await storage.getUserReviews(requestedUserId);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching user reviews:", error);
      res.status(500).json({ message: "Failed to fetch user reviews" });
    }
  });

  app.get('/api/users/:userId/fountains', isAuthenticated, async (req: any, res) => {
    try {
      const requestedUserId = req.params.userId;
      const currentUserId = req.user.claims.sub;
      
      // Users can only view their own fountains
      if (requestedUserId !== currentUserId) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      const fountains = await storage.getUserFountains(requestedUserId);
      res.json(fountains);
    } catch (error) {
      console.error("Error fetching user fountains:", error);
      res.status(500).json({ message: "Failed to fetch user fountains" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
