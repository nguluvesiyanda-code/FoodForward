import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  insertFoodListingSchema, 
  insertFoodClaimSchema, 
  insertMessageSchema 
} from "@shared/schema";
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

  // Update user profile
  app.patch('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const updates = req.body;
      
      const user = await storage.upsertUser({
        id: userId,
        ...updates,
      });
      
      res.json(user);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  // Food listing routes
  app.post('/api/food-listings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const listingData = insertFoodListingSchema.parse({
        ...req.body,
        donorId: userId,
      });

      const listing = await storage.createFoodListing(listingData);
      res.json(listing);
    } catch (error) {
      console.error("Error creating food listing:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create food listing" });
      }
    }
  });

  app.get('/api/food-listings', async (req, res) => {
    try {
      const { donorId, status, search, foodType, location } = req.query;
      
      const listings = await storage.getFoodListings({
        donorId: donorId as string,
        status: status as string,
        search: search as string,
        foodType: foodType as string,
        location: location as string,
      });
      
      res.json(listings);
    } catch (error) {
      console.error("Error fetching food listings:", error);
      res.status(500).json({ message: "Failed to fetch food listings" });
    }
  });

  app.get('/api/food-listings/:id', async (req, res) => {
    try {
      const listing = await storage.getFoodListing(req.params.id);
      if (!listing) {
        return res.status(404).json({ message: "Food listing not found" });
      }
      res.json(listing);
    } catch (error) {
      console.error("Error fetching food listing:", error);
      res.status(500).json({ message: "Failed to fetch food listing" });
    }
  });

  app.patch('/api/food-listings/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const listingId = req.params.id;
      
      // Verify ownership
      const existing = await storage.getFoodListing(listingId);
      if (!existing || existing.donorId !== userId) {
        return res.status(403).json({ message: "Not authorized to update this listing" });
      }
      
      const listing = await storage.updateFoodListing(listingId, req.body);
      res.json(listing);
    } catch (error) {
      console.error("Error updating food listing:", error);
      res.status(500).json({ message: "Failed to update food listing" });
    }
  });

  app.delete('/api/food-listings/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const listingId = req.params.id;
      
      // Verify ownership
      const existing = await storage.getFoodListing(listingId);
      if (!existing || existing.donorId !== userId) {
        return res.status(403).json({ message: "Not authorized to delete this listing" });
      }
      
      await storage.deleteFoodListing(listingId);
      res.json({ message: "Food listing deleted successfully" });
    } catch (error) {
      console.error("Error deleting food listing:", error);
      res.status(500).json({ message: "Failed to delete food listing" });
    }
  });

  // Food claim routes
  app.post('/api/food-claims', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const claimData = insertFoodClaimSchema.parse({
        ...req.body,
        recipientId: userId,
      });

      const claim = await storage.createFoodClaim(claimData);
      
      // Update food listing status to claimed
      await storage.updateFoodListing(claimData.foodListingId, { status: 'claimed' });
      
      res.json(claim);
    } catch (error) {
      console.error("Error creating food claim:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create food claim" });
      }
    }
  });

  app.get('/api/food-claims', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { foodListingId } = req.query;
      
      const claims = await storage.getFoodClaims({
        recipientId: userId,
        foodListingId: foodListingId as string,
      });
      
      res.json(claims);
    } catch (error) {
      console.error("Error fetching food claims:", error);
      res.status(500).json({ message: "Failed to fetch food claims" });
    }
  });

  app.patch('/api/food-claims/:id', isAuthenticated, async (req: any, res) => {
    try {
      const claimId = req.params.id;
      const updates = req.body;
      
      const claim = await storage.updateFoodClaim(claimId, updates);
      res.json(claim);
    } catch (error) {
      console.error("Error updating food claim:", error);
      res.status(500).json({ message: "Failed to update food claim" });
    }
  });

  // Message routes
  app.post('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const messageData = insertMessageSchema.parse({
        ...req.body,
        senderId: userId,
      });

      const message = await storage.createMessage(messageData);
      res.json(message);
    } catch (error) {
      console.error("Error creating message:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create message" });
      }
    }
  });

  app.get('/api/messages/:userId', isAuthenticated, async (req: any, res) => {
    try {
      const currentUserId = req.user.claims.sub;
      const otherUserId = req.params.userId;
      const { foodListingId } = req.query;
      
      const messages = await storage.getMessages(
        currentUserId, 
        otherUserId, 
        foodListingId as string
      );
      
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.get('/api/conversations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const conversations = await storage.getConversations(userId);
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ message: "Failed to fetch conversations" });
    }
  });

  app.post('/api/messages/:userId/read', isAuthenticated, async (req: any, res) => {
    try {
      const currentUserId = req.user.claims.sub;
      const otherUserId = req.params.userId;
      
      await storage.markMessagesAsRead(currentUserId, otherUserId);
      res.json({ message: "Messages marked as read" });
    } catch (error) {
      console.error("Error marking messages as read:", error);
      res.status(500).json({ message: "Failed to mark messages as read" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
