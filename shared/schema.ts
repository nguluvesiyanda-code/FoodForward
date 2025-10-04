import { sql, relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User types enum
export const userTypeEnum = pgEnum('user_type', ['donor', 'recipient']);

// Food status enum
export const foodStatusEnum = pgEnum('food_status', ['available', 'claimed', 'completed', 'expired']);

// Message status enum
export const messageStatusEnum = pgEnum('message_status', ['sent', 'delivered', 'read']);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  userType: userTypeEnum("user_type"),
  location: varchar("location"),
  organizationName: varchar("organization_name"),
  phone: varchar("phone"),
  verified: boolean("verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Food listings table
export const foodListings = pgTable("food_listings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  donorId: varchar("donor_id").notNull().references(() => users.id),
  title: varchar("title").notNull(),
  description: text("description"),
  foodType: varchar("food_type").notNull(),
  quantity: varchar("quantity").notNull(),
  expirationDate: timestamp("expiration_date"),
  pickupLocation: text("pickup_location").notNull(),
  photoUrl: varchar("photo_url"),
  status: foodStatusEnum("status").default('available'),
  dietaryInfo: text("dietary_info"),
  servingSize: varchar("serving_size"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Food claims table
export const foodClaims = pgTable("food_claims", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  foodListingId: varchar("food_listing_id").notNull().references(() => foodListings.id),
  recipientId: varchar("recipient_id").notNull().references(() => users.id),
  message: text("message"),
  status: varchar("status").default('pending'), // pending, accepted, rejected, completed
  claimedAt: timestamp("claimed_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

// Messages table
export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  senderId: varchar("sender_id").notNull().references(() => users.id),
  recipientId: varchar("recipient_id").notNull().references(() => users.id),
  foodListingId: varchar("food_listing_id").references(() => foodListings.id),
  content: text("content").notNull(),
  status: messageStatusEnum("status").default('sent'),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  donatedFood: many(foodListings),
  claims: many(foodClaims),
  sentMessages: many(messages, { relationName: "sender" }),
  receivedMessages: many(messages, { relationName: "recipient" }),
}));

export const foodListingsRelations = relations(foodListings, ({ one, many }) => ({
  donor: one(users, {
    fields: [foodListings.donorId],
    references: [users.id],
  }),
  claims: many(foodClaims),
  messages: many(messages),
}));

export const foodClaimsRelations = relations(foodClaims, ({ one }) => ({
  foodListing: one(foodListings, {
    fields: [foodClaims.foodListingId],
    references: [foodListings.id],
  }),
  recipient: one(users, {
    fields: [foodClaims.recipientId],
    references: [users.id],
  }),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  sender: one(users, {
    fields: [messages.senderId],
    references: [users.id],
    relationName: "sender",
  }),
  recipient: one(users, {
    fields: [messages.recipientId],
    references: [users.id],
    relationName: "recipient",
  }),
  foodListing: one(foodListings, {
    fields: [messages.foodListingId],
    references: [foodListings.id],
  }),
}));

// Insert schemas
export const upsertUserSchema = createInsertSchema(users);
export const insertFoodListingSchema = createInsertSchema(foodListings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export const insertFoodClaimSchema = createInsertSchema(foodClaims).omit({
  id: true,
  claimedAt: true,
  completedAt: true,
});
export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type User = typeof users.$inferSelect;
export type FoodListing = typeof foodListings.$inferSelect;
export type InsertFoodListing = z.infer<typeof insertFoodListingSchema>;
export type FoodClaim = typeof foodClaims.$inferSelect;
export type InsertFoodClaim = z.infer<typeof insertFoodClaimSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
