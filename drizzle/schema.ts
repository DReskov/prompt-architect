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


/**
 * Character references for identity preservation
 */
export const characterReferences = mysqlTable("characterReferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  imageUrl: varchar("imageUrl", { length: 512 }).notNull(),
  description: text("description"),
  identityClause: text("identityClause"),
  isDefault: int("isDefault").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CharacterReference = typeof characterReferences.$inferSelect;
export type InsertCharacterReference = typeof characterReferences.$inferInsert;

/**
 * Prompt versions for history and versioning
 */
export const promptVersions = mysqlTable("promptVersions", {
  id: int("id").autoincrement().primaryKey(),
  promptId: int("promptId").notNull(),
  version: int("version").notNull(),
  generatedPrompt: text("generatedPrompt").notNull(),
  changes: text("changes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PromptVersion = typeof promptVersions.$inferSelect;
export type InsertPromptVersion = typeof promptVersions.$inferInsert;

/**
 * Batch jobs for multiple prompt generation
 */
export const batchJobs = mysqlTable("batchJobs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  status: mysqlEnum("status", ["pending", "processing", "completed", "failed"]).default("pending").notNull(),
  totalScenes: int("totalScenes").notNull(),
  completedScenes: int("completedScenes").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  completedAt: timestamp("completedAt"),
});

export type BatchJob = typeof batchJobs.$inferSelect;
export type InsertBatchJob = typeof batchJobs.$inferInsert;

/**
 * Batch scenes for individual items in a batch job
 */
export const batchScenes = mysqlTable("batchScenes", {
  id: int("id").autoincrement().primaryKey(),
  batchJobId: int("batchJobId").notNull(),
  sceneDescription: text("sceneDescription").notNull(),
  outfit: text("outfit"),
  lighting: text("lighting"),
  accessories: text("accessories"),
  pose: varchar("pose", { length: 100 }),
  generatedPrompt: text("generatedPrompt"),
  status: mysqlEnum("status", ["pending", "completed", "failed"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type BatchScene = typeof batchScenes.$inferSelect;
export type InsertBatchScene = typeof batchScenes.$inferInsert;

/**
 * Team collaborations
 */
export const teams = mysqlTable("teams", {
  id: int("id").autoincrement().primaryKey(),
  ownerId: int("ownerId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Team = typeof teams.$inferSelect;
export type InsertTeam = typeof teams.$inferInsert;

/**
 * Team members
 */
export const teamMembers = mysqlTable("teamMembers", {
  id: int("id").autoincrement().primaryKey(),
  teamId: int("teamId").notNull(),
  userId: int("userId").notNull(),
  role: mysqlEnum("role", ["owner", "editor", "viewer"]).default("viewer").notNull(),
  joinedAt: timestamp("joinedAt").defaultNow().notNull(),
});

export type TeamMember = typeof teamMembers.$inferSelect;
export type InsertTeamMember = typeof teamMembers.$inferInsert;

/**
 * Shared prompt libraries for teams
 */
export const sharedLibraries = mysqlTable("sharedLibraries", {
  id: int("id").autoincrement().primaryKey(),
  teamId: int("teamId").notNull(),
  promptId: int("promptId").notNull(),
  addedBy: int("addedBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SharedLibrary = typeof sharedLibraries.$inferSelect;
export type InsertSharedLibrary = typeof sharedLibraries.$inferInsert;

/**
 * Prompt quality scores
 */
export const promptQualityScores = mysqlTable("promptQualityScores", {
  id: int("id").autoincrement().primaryKey(),
  promptId: int("promptId").notNull(),
  score: int("score").notNull(),
  hasAllSections: int("hasAllSections").default(0).notNull(),
  hasIdentityClause: int("hasIdentityClause").default(0).notNull(),
  specificity: int("specificity").notNull(),
  realism: int("realism").notNull(),
  feedback: text("feedback"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PromptQualityScore = typeof promptQualityScores.$inferSelect;
export type InsertPromptQualityScore = typeof promptQualityScores.$inferInsert;
