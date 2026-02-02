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
  // Subscription tier: free, pro, or owner (owner = permanent PRO)
  subscriptionTier: mysqlEnum("subscriptionTier", ["free", "pro", "owner"]).default("free").notNull(),
  // Number of prompts used this month (resets monthly)
  promptsUsedThisMonth: int("promptsUsedThisMonth").default(0).notNull(),
  // When the monthly counter was last reset
  monthlyResetDate: timestamp("monthlyResetDate").defaultNow().notNull(),
  // When PRO subscription expires (null for free/owner)
  subscriptionExpiresAt: timestamp("subscriptionExpiresAt"),
  // Stripe customer ID for payment management
  stripeCustomerId: varchar("stripeCustomerId", { length: 255 }),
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


// ============================================
// v2.0 - PROMPT GODZILLA ULTIMATE EDITION
// ============================================

/**
 * Character DNA - Core identity features for consistent character generation
 */
export const characterDNA = mysqlTable("characterDNA", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  // Physical features
  faceShape: varchar("faceShape", { length: 100 }),
  skinTone: varchar("skinTone", { length: 100 }),
  eyeColor: varchar("eyeColor", { length: 50 }),
  eyeShape: varchar("eyeShape", { length: 100 }),
  hairColor: varchar("hairColor", { length: 100 }),
  hairStyle: varchar("hairStyle", { length: 255 }),
  hairLength: varchar("hairLength", { length: 100 }),
  // Body features
  bodyType: varchar("bodyType", { length: 100 }),
  height: varchar("height", { length: 50 }),
  // Distinctive features
  distinctiveFeatures: text("distinctiveFeatures"),
  // Reference images
  primaryImageUrl: varchar("primaryImageUrl", { length: 512 }),
  additionalImages: text("additionalImages"), // JSON array of URLs
  // Generated identity clause
  generatedDNAClause: text("generatedDNAClause"),
  // Settings
  isDefault: int("isDefault").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CharacterDNA = typeof characterDNA.$inferSelect;
export type InsertCharacterDNA = typeof characterDNA.$inferInsert;

/**
 * Brand Kits - Consistent styling across all prompts
 */
export const brandKits = mysqlTable("brandKits", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  // Colors
  primaryColor: varchar("primaryColor", { length: 20 }),
  secondaryColor: varchar("secondaryColor", { length: 20 }),
  accentColor: varchar("accentColor", { length: 20 }),
  colorPalette: text("colorPalette"), // JSON array of colors
  // Style
  photographyStyle: varchar("photographyStyle", { length: 100 }),
  moodKeywords: text("moodKeywords"),
  lightingPreference: varchar("lightingPreference", { length: 255 }),
  // Tone
  brandTone: varchar("brandTone", { length: 100 }),
  targetAudience: varchar("targetAudience", { length: 255 }),
  // Settings
  isDefault: int("isDefault").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type BrandKit = typeof brandKits.$inferSelect;
export type InsertBrandKit = typeof brandKits.$inferInsert;

/**
 * Stories/Campaigns - Group prompts for narrative consistency
 */
export const stories = mysqlTable("stories", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  // Story settings
  characterDNAId: int("characterDNAId"),
  brandKitId: int("brandKitId"),
  // Narrative
  storyArc: text("storyArc"),
  settingDescription: text("settingDescription"),
  timeframe: varchar("timeframe", { length: 100 }),
  // Status
  status: mysqlEnum("status", ["draft", "active", "completed"]).default("draft").notNull(),
  sceneCount: int("sceneCount").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Story = typeof stories.$inferSelect;
export type InsertStory = typeof stories.$inferInsert;

/**
 * Story Scenes - Individual scenes within a story
 */
export const storyScenes = mysqlTable("storyScenes", {
  id: int("id").autoincrement().primaryKey(),
  storyId: int("storyId").notNull(),
  sceneNumber: int("sceneNumber").notNull(),
  title: varchar("title", { length: 255 }),
  description: text("description"),
  // Scene details
  location: varchar("location", { length: 255 }),
  timeOfDay: varchar("timeOfDay", { length: 50 }),
  mood: varchar("mood", { length: 100 }),
  outfit: text("outfit"),
  pose: varchar("pose", { length: 100 }),
  // Generated content
  generatedPrompt: text("generatedPrompt"),
  generatedImageUrl: varchar("generatedImageUrl", { length: 512 }),
  // Consistency
  consistencyScore: int("consistencyScore"),
  consistencyNotes: text("consistencyNotes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type StoryScene = typeof storyScenes.$inferSelect;
export type InsertStoryScene = typeof storyScenes.$inferInsert;

/**
 * Outfit Library - Saved outfits for quick access
 */
export const outfitLibrary = mysqlTable("outfitLibrary", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  category: varchar("category", { length: 100 }),
  description: text("description").notNull(),
  // Outfit details
  topDescription: text("topDescription"),
  bottomDescription: text("bottomDescription"),
  footwear: text("footwear"),
  accessories: text("accessories"),
  // Metadata
  season: varchar("season", { length: 50 }),
  occasion: varchar("occasion", { length: 100 }),
  colorScheme: varchar("colorScheme", { length: 255 }),
  isFavorite: int("isFavorite").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type OutfitLibraryItem = typeof outfitLibrary.$inferSelect;
export type InsertOutfitLibraryItem = typeof outfitLibrary.$inferInsert;

/**
 * Style Presets - Predefined photography styles
 */
export const stylePresets = mysqlTable("stylePresets", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  category: varchar("category", { length: 50 }).notNull(),
  description: text("description"),
  // Style settings
  lightingStyle: text("lightingStyle"),
  colorGrading: text("colorGrading"),
  moodKeywords: text("moodKeywords"),
  technicalSettings: text("technicalSettings"),
  // Example
  examplePromptSnippet: text("examplePromptSnippet"),
  isBuiltIn: int("isBuiltIn").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type StylePreset = typeof stylePresets.$inferSelect;
export type InsertStylePreset = typeof stylePresets.$inferInsert;

/**
 * Camera Angles - Predefined camera angle options
 */
export const cameraAngles = mysqlTable("cameraAngles", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  promptSnippet: text("promptSnippet").notNull(),
  category: varchar("category", { length: 50 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type CameraAngle = typeof cameraAngles.$inferSelect;
export type InsertCameraAngle = typeof cameraAngles.$inferInsert;

/**
 * Expressions - Facial expression options
 */
export const expressions = mysqlTable("expressions", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  promptSnippet: text("promptSnippet").notNull(),
  intensity: varchar("intensity", { length: 50 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Expression = typeof expressions.$inferSelect;
export type InsertExpression = typeof expressions.$inferInsert;

/**
 * Scheduled Posts - Calendar integration for planned content
 */
export const scheduledPosts = mysqlTable("scheduledPosts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  promptId: int("promptId"),
  storySceneId: int("storySceneId"),
  // Scheduling
  scheduledFor: timestamp("scheduledFor").notNull(),
  platform: varchar("platform", { length: 50 }),
  caption: text("caption"),
  // Status
  status: mysqlEnum("status", ["scheduled", "posted", "cancelled"]).default("scheduled").notNull(),
  postedAt: timestamp("postedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ScheduledPost = typeof scheduledPosts.$inferSelect;
export type InsertScheduledPost = typeof scheduledPosts.$inferInsert;

/**
 * User Tutorial Progress - Track tutorial completion
 */
export const tutorialProgress = mysqlTable("tutorialProgress", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  tutorialId: varchar("tutorialId", { length: 100 }).notNull(),
  stepCompleted: int("stepCompleted").default(0).notNull(),
  totalSteps: int("totalSteps").notNull(),
  isCompleted: int("isCompleted").default(0).notNull(),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TutorialProgress = typeof tutorialProgress.$inferSelect;
export type InsertTutorialProgress = typeof tutorialProgress.$inferInsert;

/**
 * Negative Prompts - What NOT to include in images
 */
export const negativePrompts = mysqlTable("negativePrompts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId"),
  category: varchar("category", { length: 100 }),
  content: text("content").notNull(),
  isBuiltIn: int("isBuiltIn").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type NegativePrompt = typeof negativePrompts.$inferSelect;
export type InsertNegativePrompt = typeof negativePrompts.$inferInsert;

/**
 * Favorite Poses - User's favorite poses for quick access
 */
export const favoritePoses = mysqlTable("favoritePoses", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  poseId: int("poseId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type FavoritePose = typeof favoritePoses.$inferSelect;
export type InsertFavoritePose = typeof favoritePoses.$inferInsert;


// ============================================
// v2.1 - GODZILLA FINAL CUT
// ============================================

/**
 * Lighting Setups - Professional photography lighting patterns
 */
export const lightingSetups = mysqlTable("lightingSetups", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  category: varchar("category", { length: 50 }).notNull(), // rembrandt, butterfly, split, loop, clamshell, etc.
  description: text("description"),
  // Equipment needed
  equipment: text("equipment"), // JSON array of equipment items
  // Setup details
  keyLightPosition: varchar("keyLightPosition", { length: 100 }),
  fillLightPosition: varchar("fillLightPosition", { length: 100 }),
  modifiers: text("modifiers"), // softbox, beauty dish, umbrella, etc.
  // Effect
  effectDescription: text("effectDescription"),
  bestFor: text("bestFor"), // use cases
  // Prompt generation
  promptSnippet: text("promptSnippet").notNull(),
  // Metadata
  difficulty: varchar("difficulty", { length: 20 }), // beginner, intermediate, advanced
  isBuiltIn: int("isBuiltIn").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type LightingSetup = typeof lightingSetups.$inferSelect;
export type InsertLightingSetup = typeof lightingSetups.$inferInsert;

/**
 * Camera Bodies - Professional camera recommendations
 */
export const cameraBodies = mysqlTable("cameraBodies", {
  id: int("id").autoincrement().primaryKey(),
  brand: varchar("brand", { length: 50 }).notNull(), // Sony, Canon, Nikon, Fujifilm, Hasselblad
  model: varchar("model", { length: 100 }).notNull(),
  sensorType: varchar("sensorType", { length: 50 }), // full-frame, APS-C, medium-format
  resolution: varchar("resolution", { length: 20 }), // e.g., "61MP"
  // Best for
  bestFor: text("bestFor"), // portraits, fashion, events, etc.
  keyFeatures: text("keyFeatures"),
  // Prompt generation
  promptSnippet: text("promptSnippet").notNull(),
  isBuiltIn: int("isBuiltIn").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type CameraBody = typeof cameraBodies.$inferSelect;
export type InsertCameraBody = typeof cameraBodies.$inferInsert;

/**
 * Lenses - Professional lens recommendations
 */
export const lenses = mysqlTable("lenses", {
  id: int("id").autoincrement().primaryKey(),
  focalLength: varchar("focalLength", { length: 50 }).notNull(), // 50mm, 85mm, 135mm, 70-200mm
  maxAperture: varchar("maxAperture", { length: 20 }).notNull(), // f/1.4, f/1.8, f/2.8
  lensType: varchar("lensType", { length: 50 }), // prime, zoom
  // Characteristics
  description: text("description"),
  characteristics: text("characteristics"), // compression, bokeh quality, etc.
  bestFor: text("bestFor"), // headshots, full-body, environmental, etc.
  // Aperture guide
  apertureGuide: text("apertureGuide"), // JSON with recommended apertures by use case
  // Prompt generation
  promptSnippet: text("promptSnippet").notNull(),
  isBuiltIn: int("isBuiltIn").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Lens = typeof lenses.$inferSelect;
export type InsertLens = typeof lenses.$inferInsert;

/**
 * Prompt Templates Gallery - Curated collection of proven prompts
 */
export const promptTemplatesGallery = mysqlTable("promptTemplatesGallery", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  category: varchar("category", { length: 100 }).notNull(), // Fashion Week, Beach, Business, Travel, etc.
  subcategory: varchar("subcategory", { length: 100 }),
  description: text("description"),
  // Template content
  fullPrompt: text("fullPrompt").notNull(),
  // Customizable fields
  customizableFields: text("customizableFields"), // JSON array of fields user can modify
  // Metadata
  difficulty: varchar("difficulty", { length: 20 }),
  estimatedQuality: int("estimatedQuality"), // 1-10 rating
  tags: text("tags"), // JSON array of tags
  // Usage stats
  useCount: int("useCount").default(0).notNull(),
  // Settings
  isBuiltIn: int("isBuiltIn").default(1).notNull(),
  isFeatured: int("isFeatured").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PromptTemplateGallery = typeof promptTemplatesGallery.$inferSelect;
export type InsertPromptTemplateGallery = typeof promptTemplatesGallery.$inferInsert;

/**
 * User favorite lighting setups
 */
export const userFavoriteLighting = mysqlTable("userFavoriteLighting", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  lightingSetupId: int("lightingSetupId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type UserFavoriteLighting = typeof userFavoriteLighting.$inferSelect;
export type InsertUserFavoriteLighting = typeof userFavoriteLighting.$inferInsert;

/**
 * User favorite camera/lens combinations
 */
export const userFavoriteCameraLens = mysqlTable("userFavoriteCameraLens", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  cameraBodyId: int("cameraBodyId"),
  lensId: int("lensId"),
  combinationName: varchar("combinationName", { length: 255 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type UserFavoriteCameraLens = typeof userFavoriteCameraLens.$inferSelect;
export type InsertUserFavoriteCameraLens = typeof userFavoriteCameraLens.$inferInsert;


/**
 * Preset Combos - Save favorite combinations of settings
 */
export const presetCombos = mysqlTable("presetCombos", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  // Settings stored as JSON
  lightingSetupId: int("lightingSetupId"),
  cameraBodyId: int("cameraBodyId"),
  lensId: int("lensId"),
  stylePresetId: int("stylePresetId"),
  cameraAngleId: int("cameraAngleId"),
  expressionId: int("expressionId"),
  poseId: int("poseId"),
  // Additional settings
  aperture: varchar("aperture", { length: 20 }),
  aspectRatio: varchar("aspectRatio", { length: 20 }),
  // Sharing
  isPublic: int("isPublic").default(0).notNull(),
  useCount: int("useCount").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PresetCombo = typeof presetCombos.$inferSelect;
export type InsertPresetCombo = typeof presetCombos.$inferInsert;

/**
 * Usage Analytics - Track user activity
 */
export const usageAnalytics = mysqlTable("usageAnalytics", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  actionType: varchar("actionType", { length: 50 }).notNull(), // generate, refine, batch, export, etc.
  // What was used
  lightingSetupId: int("lightingSetupId"),
  cameraBodyId: int("cameraBodyId"),
  lensId: int("lensId"),
  stylePresetId: int("stylePresetId"),
  templateId: int("templateId"),
  presetComboId: int("presetComboId"),
  // Result
  success: int("success").default(1).notNull(),
  promptLength: int("promptLength"),
  // Metadata
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type UsageAnalytics = typeof usageAnalytics.$inferSelect;
export type InsertUsageAnalytics = typeof usageAnalytics.$inferInsert;

/**
 * Subscription History - Track subscription changes
 */
export const subscriptionHistory = mysqlTable("subscriptionHistory", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  previousTier: varchar("previousTier", { length: 20 }).notNull(),
  newTier: varchar("newTier", { length: 20 }).notNull(),
  reason: varchar("reason", { length: 100 }), // upgrade, downgrade, expired, cancelled
  stripePaymentId: varchar("stripePaymentId", { length: 255 }),
  amount: int("amount"), // in cents
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SubscriptionHistory = typeof subscriptionHistory.$inferSelect;
export type InsertSubscriptionHistory = typeof subscriptionHistory.$inferInsert;

/**
 * Feature Access - Define what each tier can access
 */
export const featureAccess = mysqlTable("featureAccess", {
  id: int("id").autoincrement().primaryKey(),
  featureName: varchar("featureName", { length: 100 }).notNull().unique(),
  freeLimit: int("freeLimit"), // null = not available, 0 = unlimited, >0 = limited
  proLimit: int("proLimit"), // null = not available, 0 = unlimited
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type FeatureAccess = typeof featureAccess.$inferSelect;
export type InsertFeatureAccess = typeof featureAccess.$inferInsert;
