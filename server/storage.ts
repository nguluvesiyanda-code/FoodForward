import {
  users,
  foodListings,
  foodClaims,
  messages,
  type User,
  type UpsertUser,
  type FoodListing,
  type InsertFoodListing,
  type FoodClaim,
  type InsertFoodClaim,
  type Message,
  type InsertMessage,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, ilike, or } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Food listing operations
  createFoodListing(listing: InsertFoodListing): Promise<FoodListing>;
  getFoodListings(filters?: { 
    donorId?: string; 
    status?: string; 
    search?: string; 
    foodType?: string; 
    location?: string;
  }): Promise<FoodListing[]>;
  getFoodListing(id: string): Promise<FoodListing | undefined>;
  updateFoodListing(id: string, updates: Partial<FoodListing>): Promise<FoodListing>;
  deleteFoodListing(id: string): Promise<void>;
  
  // Food claim operations
  createFoodClaim(claim: InsertFoodClaim): Promise<FoodClaim>;
  getFoodClaims(filters?: { recipientId?: string; foodListingId?: string }): Promise<FoodClaim[]>;
  updateFoodClaim(id: string, updates: Partial<FoodClaim>): Promise<FoodClaim>;
  
  // Message operations
  createMessage(message: InsertMessage): Promise<Message>;
  getMessages(senderId: string, recipientId: string, foodListingId?: string): Promise<Message[]>;
  getConversations(userId: string): Promise<any[]>;
  markMessagesAsRead(userId: string, otherUserId: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations (mandatory for Replit Auth)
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

  // Food listing operations
  async createFoodListing(listingData: InsertFoodListing): Promise<FoodListing> {
    const [listing] = await db
      .insert(foodListings)
      .values(listingData)
      .returning();
    return listing;
  }

  async getFoodListings(filters?: { 
    donorId?: string; 
    status?: string; 
    search?: string; 
    foodType?: string; 
    location?: string;
  }): Promise<FoodListing[]> {
    let query = db.select().from(foodListings);
    
    const conditions = [];
    
    if (filters?.donorId) {
      conditions.push(eq(foodListings.donorId, filters.donorId));
    }
    
    if (filters?.status) {
      conditions.push(eq(foodListings.status, filters.status as any));
    }
    
    if (filters?.search) {
      conditions.push(
        or(
          ilike(foodListings.title, `%${filters.search}%`),
          ilike(foodListings.description, `%${filters.search}%`)
        )
      );
    }
    
    if (filters?.foodType) {
      conditions.push(ilike(foodListings.foodType, `%${filters.foodType}%`));
    }
    
    if (filters?.location) {
      conditions.push(ilike(foodListings.pickupLocation, `%${filters.location}%`));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(foodListings.createdAt));
  }

  async getFoodListing(id: string): Promise<FoodListing | undefined> {
    const [listing] = await db
      .select()
      .from(foodListings)
      .where(eq(foodListings.id, id));
    return listing;
  }

  async updateFoodListing(id: string, updates: Partial<FoodListing>): Promise<FoodListing> {
    const [listing] = await db
      .update(foodListings)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(foodListings.id, id))
      .returning();
    return listing;
  }

  async deleteFoodListing(id: string): Promise<void> {
    await db.delete(foodListings).where(eq(foodListings.id, id));
  }

  // Food claim operations
  async createFoodClaim(claimData: InsertFoodClaim): Promise<FoodClaim> {
    const [claim] = await db
      .insert(foodClaims)
      .values(claimData)
      .returning();
    return claim;
  }

  async getFoodClaims(filters?: { recipientId?: string; foodListingId?: string }): Promise<FoodClaim[]> {
    let query = db.select().from(foodClaims);
    
    const conditions = [];
    
    if (filters?.recipientId) {
      conditions.push(eq(foodClaims.recipientId, filters.recipientId));
    }
    
    if (filters?.foodListingId) {
      conditions.push(eq(foodClaims.foodListingId, filters.foodListingId));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(foodClaims.claimedAt));
  }

  async updateFoodClaim(id: string, updates: Partial<FoodClaim>): Promise<FoodClaim> {
    const [claim] = await db
      .update(foodClaims)
      .set(updates)
      .where(eq(foodClaims.id, id))
      .returning();
    return claim;
  }

  // Message operations
  async createMessage(messageData: InsertMessage): Promise<Message> {
    const [message] = await db
      .insert(messages)
      .values(messageData)
      .returning();
    return message;
  }

  async getMessages(senderId: string, recipientId: string, foodListingId?: string): Promise<Message[]> {
    const conditions = [
      or(
        and(eq(messages.senderId, senderId), eq(messages.recipientId, recipientId)),
        and(eq(messages.senderId, recipientId), eq(messages.recipientId, senderId))
      )
    ];
    
    if (foodListingId) {
      conditions.push(eq(messages.foodListingId, foodListingId));
    }
    
    return await db.select().from(messages)
      .where(and(...conditions))
      .orderBy(messages.createdAt);
  }

  async getConversations(userId: string): Promise<any[]> {
    const conversations = await db
      .select({
        otherUserId: users.id,
        otherUserName: users.firstName,
        otherUserEmail: users.email,
        lastMessage: messages.content,
        lastMessageTime: messages.createdAt,
        foodListingId: messages.foodListingId,
        foodListingTitle: foodListings.title,
      })
      .from(messages)
      .leftJoin(users, 
        or(
          eq(messages.senderId, users.id),
          eq(messages.recipientId, users.id)
        )
      )
      .leftJoin(foodListings, eq(messages.foodListingId, foodListings.id))
      .where(
        and(
          or(
            eq(messages.senderId, userId),
            eq(messages.recipientId, userId)
          ),
          or(
            eq(users.id, messages.senderId),
            eq(users.id, messages.recipientId)
          )
        )
      )
      .orderBy(desc(messages.createdAt));
    
    // Group by other user and return latest conversation
    const grouped = new Map();
    for (const conv of conversations) {
      if (conv.otherUserId !== userId && !grouped.has(conv.otherUserId)) {
        grouped.set(conv.otherUserId, conv);
      }
    }
    
    return Array.from(grouped.values());
  }

  async markMessagesAsRead(userId: string, otherUserId: string): Promise<void> {
    await db
      .update(messages)
      .set({ status: 'read' })
      .where(
        and(
          eq(messages.senderId, otherUserId),
          eq(messages.recipientId, userId)
        )
      );
  }
}

export const storage = new DatabaseStorage();
