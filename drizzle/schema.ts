import { int, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";
import { mysqlEnum } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Prompts table for storing generated prompts in user's library
 */
export const prompts = mysqlTable("prompts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  sceneDescription: text("sceneDescription").notNull(),
  outfit: text("outfit"),
  lighting: text("lighting"),
  accessories: text("accessories"),
  generatedPrompt: text("generatedPrompt").notNull(),
  isFavorite: int("isFavorite").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Prompt = typeof prompts.$inferSelect;
export type InsertPrompt = typeof prompts.$inferInsert;

/**
 * Pose options for character positioning
 */
export const poses = mysqlTable("poses", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 50 }).notNull().unique(),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Pose = typeof poses.$inferSelect;
export type InsertPose = typeof poses.$inferInsert;

/**
 * Prompt templates for quick generation
 */
export const templates = mysqlTable("templates", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  category: varchar("category", { length: 50 }).notNull(),
  description: text("description"),
  sceneTemplate: text("sceneTemplate").notNull(),
  outfitTemplate: text("outfitTemplate"),
  lightingTemplate: text("lightingTemplate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Template = typeof templates.$inferSelect;
export type InsertTemplate = typeof templates.$inferInsert;

/**
 * Trending prompts for analytics
 */
export const trendingPrompts = mysqlTable("trendingPrompts", {
  id: int("id").autoincrement().primaryKey(),
  promptId: int("promptId").notNull(),
  userId: int("userId"),
  viewCount: int("viewCount").default(0).notNull(),
  shareCount: int("shareCount").default(0).notNull(),
  shareUrl: varchar("shareUrl", { length: 255 }).unique(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TrendingPrompt = typeof trendingPrompts.$inferSelect;
export type InsertTrendingPrompt = typeof trendingPrompts.$inferInsert;

/**
 * Prompt shares for tracking social shares
 */
export const promptShares = mysqlTable("promptShares", {
  id: int("id").autoincrement().primaryKey(),
  promptId: int("promptId").notNull(),
  userId: int("userId"),
  platform: varchar("platform", { length: 50 }),
  shareUrl: varchar("shareUrl", { length: 255 }).unique(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PromptShare = typeof promptShares.$inferSelect;
export type InsertPromptShare = typeof promptShares.$inferInsert;
