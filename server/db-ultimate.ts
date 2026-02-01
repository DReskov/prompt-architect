import { eq, and, desc } from "drizzle-orm";
import { getDb } from "./db";
import {
  characterDNA,
  brandKits,
  stories,
  storyScenes,
  outfitLibrary,
  stylePresets,
  cameraAngles,
  expressions,
  scheduledPosts,
  tutorialProgress,
  negativePrompts,
  favoritePoses,
  InsertCharacterDNA,
  InsertBrandKit,
  InsertStory,
  InsertStoryScene,
  InsertOutfitLibraryItem,
  InsertScheduledPost,
  InsertNegativePrompt,
} from "../drizzle/schema";

// ============================================
// CHARACTER DNA FUNCTIONS
// ============================================

export async function createCharacterDNA(data: InsertCharacterDNA) {
  const db = await getDb();
  if (!db) return null;
  
  // If this is set as default, unset other defaults first
  if (data.isDefault) {
    await db.update(characterDNA)
      .set({ isDefault: 0 })
      .where(eq(characterDNA.userId, data.userId));
  }
  
  const result = await db.insert(characterDNA).values(data);
  return result;
}

export async function getUserCharacterDNAs(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select()
    .from(characterDNA)
    .where(eq(characterDNA.userId, userId))
    .orderBy(desc(characterDNA.isDefault), desc(characterDNA.createdAt));
}

export async function getCharacterDNAById(id: number, userId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select()
    .from(characterDNA)
    .where(and(eq(characterDNA.id, id), eq(characterDNA.userId, userId)))
    .limit(1);
  
  return result[0] || null;
}

export async function getDefaultCharacterDNA(userId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select()
    .from(characterDNA)
    .where(and(eq(characterDNA.userId, userId), eq(characterDNA.isDefault, 1)))
    .limit(1);
  
  return result[0] || null;
}

export async function updateCharacterDNA(id: number, userId: number, data: Partial<InsertCharacterDNA>) {
  const db = await getDb();
  if (!db) return null;
  
  if (data.isDefault) {
    await db.update(characterDNA)
      .set({ isDefault: 0 })
      .where(eq(characterDNA.userId, userId));
  }
  
  await db.update(characterDNA)
    .set(data)
    .where(and(eq(characterDNA.id, id), eq(characterDNA.userId, userId)));
  
  return getCharacterDNAById(id, userId);
}

export async function deleteCharacterDNA(id: number, userId: number) {
  const db = await getDb();
  if (!db) return false;
  
  await db.delete(characterDNA)
    .where(and(eq(characterDNA.id, id), eq(characterDNA.userId, userId)));
  
  return true;
}

// ============================================
// BRAND KIT FUNCTIONS
// ============================================

export async function createBrandKit(data: InsertBrandKit) {
  const db = await getDb();
  if (!db) return null;
  
  if (data.isDefault) {
    await db.update(brandKits)
      .set({ isDefault: 0 })
      .where(eq(brandKits.userId, data.userId));
  }
  
  const result = await db.insert(brandKits).values(data);
  return result;
}

export async function getUserBrandKits(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select()
    .from(brandKits)
    .where(eq(brandKits.userId, userId))
    .orderBy(desc(brandKits.isDefault), desc(brandKits.createdAt));
}

export async function getDefaultBrandKit(userId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select()
    .from(brandKits)
    .where(and(eq(brandKits.userId, userId), eq(brandKits.isDefault, 1)))
    .limit(1);
  
  return result[0] || null;
}

// ============================================
// STORY/CAMPAIGN FUNCTIONS
// ============================================

export async function createStory(data: InsertStory) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.insert(stories).values(data);
  return result;
}

export async function getUserStories(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select()
    .from(stories)
    .where(eq(stories.userId, userId))
    .orderBy(desc(stories.createdAt));
}

export async function getStoryById(id: number, userId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select()
    .from(stories)
    .where(and(eq(stories.id, id), eq(stories.userId, userId)))
    .limit(1);
  
  return result[0] || null;
}

export async function addStoryScene(data: InsertStoryScene) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.insert(storyScenes).values(data);
  
  // Update scene count in story
  await db.update(stories)
    .set({ sceneCount: 1 })
    .where(eq(stories.id, data.storyId));
  
  return result;
}

export async function getStoryScenes(storyId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select()
    .from(storyScenes)
    .where(eq(storyScenes.storyId, storyId))
    .orderBy(storyScenes.sceneNumber);
}

// ============================================
// OUTFIT LIBRARY FUNCTIONS
// ============================================

export async function createOutfit(data: InsertOutfitLibraryItem) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.insert(outfitLibrary).values(data);
  return result;
}

export async function getUserOutfits(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select()
    .from(outfitLibrary)
    .where(eq(outfitLibrary.userId, userId))
    .orderBy(desc(outfitLibrary.isFavorite), desc(outfitLibrary.createdAt));
}

export async function toggleOutfitFavorite(id: number, userId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const outfit = await db.select()
    .from(outfitLibrary)
    .where(and(eq(outfitLibrary.id, id), eq(outfitLibrary.userId, userId)))
    .limit(1);
  
  if (!outfit[0]) return null;
  
  await db.update(outfitLibrary)
    .set({ isFavorite: outfit[0].isFavorite ? 0 : 1 })
    .where(eq(outfitLibrary.id, id));
  
  return { ...outfit[0], isFavorite: outfit[0].isFavorite ? 0 : 1 };
}

// ============================================
// STYLE PRESETS FUNCTIONS
// ============================================

export async function getStylePresets() {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(stylePresets).orderBy(stylePresets.category, stylePresets.name);
}

export async function getStylePresetsByCategory(category: string) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select()
    .from(stylePresets)
    .where(eq(stylePresets.category, category));
}

// ============================================
// CAMERA ANGLES FUNCTIONS
// ============================================

export async function getCameraAngles() {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(cameraAngles).orderBy(cameraAngles.category, cameraAngles.name);
}

// ============================================
// EXPRESSIONS FUNCTIONS
// ============================================

export async function getExpressions() {
  const db = await getDb();
  if (!db) return [];
  
  return db.select().from(expressions).orderBy(expressions.name);
}

// ============================================
// SCHEDULED POSTS FUNCTIONS
// ============================================

export async function createScheduledPost(data: InsertScheduledPost) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.insert(scheduledPosts).values(data);
  return result;
}

export async function getUserScheduledPosts(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select()
    .from(scheduledPosts)
    .where(eq(scheduledPosts.userId, userId))
    .orderBy(scheduledPosts.scheduledFor);
}

// ============================================
// TUTORIAL PROGRESS FUNCTIONS
// ============================================

export async function getTutorialProgress(userId: number, tutorialId: string) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.select()
    .from(tutorialProgress)
    .where(and(
      eq(tutorialProgress.userId, userId),
      eq(tutorialProgress.tutorialId, tutorialId)
    ))
    .limit(1);
  
  return result[0] || null;
}

export async function updateTutorialProgress(userId: number, tutorialId: string, step: number, totalSteps: number) {
  const db = await getDb();
  if (!db) return null;
  
  const existing = await getTutorialProgress(userId, tutorialId);
  
  if (existing) {
    const isCompleted = step >= totalSteps ? 1 : 0;
    await db.update(tutorialProgress)
      .set({
        stepCompleted: step,
        isCompleted,
        completedAt: isCompleted ? new Date() : null,
      })
      .where(and(
        eq(tutorialProgress.userId, userId),
        eq(tutorialProgress.tutorialId, tutorialId)
      ));
  } else {
    await db.insert(tutorialProgress).values({
      userId,
      tutorialId,
      stepCompleted: step,
      totalSteps,
      isCompleted: step >= totalSteps ? 1 : 0,
      completedAt: step >= totalSteps ? new Date() : null,
    });
  }
  
  return getTutorialProgress(userId, tutorialId);
}

// ============================================
// NEGATIVE PROMPTS FUNCTIONS
// ============================================

export async function getNegativePrompts(userId?: number) {
  const db = await getDb();
  if (!db) return [];
  
  if (userId) {
    return db.select()
      .from(negativePrompts)
      .where(eq(negativePrompts.userId, userId));
  }
  
  return db.select()
    .from(negativePrompts)
    .where(eq(negativePrompts.isBuiltIn, 1));
}

export async function createNegativePrompt(data: InsertNegativePrompt) {
  const db = await getDb();
  if (!db) return null;
  
  const result = await db.insert(negativePrompts).values(data);
  return result;
}

// ============================================
// FAVORITE POSES FUNCTIONS
// ============================================

export async function toggleFavoritePose(userId: number, poseId: number) {
  const db = await getDb();
  if (!db) return false;
  
  const existing = await db.select()
    .from(favoritePoses)
    .where(and(eq(favoritePoses.userId, userId), eq(favoritePoses.poseId, poseId)))
    .limit(1);
  
  if (existing[0]) {
    await db.delete(favoritePoses)
      .where(and(eq(favoritePoses.userId, userId), eq(favoritePoses.poseId, poseId)));
    return false; // Unfavorited
  } else {
    await db.insert(favoritePoses).values({ userId, poseId });
    return true; // Favorited
  }
}

export async function getUserFavoritePoses(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return db.select()
    .from(favoritePoses)
    .where(eq(favoritePoses.userId, userId));
}
