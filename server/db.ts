import { eq, desc, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, prompts, InsertPrompt, Prompt, characterReferences, promptVersions, batchJobs, batchScenes, teams, teamMembers, sharedLibraries, promptQualityScores, trendingPrompts, promptShares, templates, poses, Pose, Template, TrendingPrompt, PromptShare } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Prompt CRUD operations

export async function createPrompt(data: InsertPrompt): Promise<Prompt> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(prompts).values(data);
  const insertId = result[0].insertId;
  
  const [newPrompt] = await db.select().from(prompts).where(eq(prompts.id, insertId));
  return newPrompt;
}

export async function getUserPrompts(userId: number): Promise<Prompt[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return db.select().from(prompts).where(eq(prompts.userId, userId)).orderBy(desc(prompts.createdAt));
}

export async function getPromptById(id: number, userId: number): Promise<Prompt | undefined> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const [prompt] = await db.select().from(prompts).where(and(eq(prompts.id, id), eq(prompts.userId, userId)));
  return prompt;
}

export async function deletePrompt(id: number, userId: number): Promise<boolean> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.delete(prompts).where(and(eq(prompts.id, id), eq(prompts.userId, userId)));
  return result[0].affectedRows > 0;
}

export async function toggleFavorite(id: number, userId: number): Promise<Prompt | undefined> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const [prompt] = await db.select().from(prompts).where(and(eq(prompts.id, id), eq(prompts.userId, userId)));
  if (!prompt) return undefined;

  const newFavoriteStatus = prompt.isFavorite === 1 ? 0 : 1;
  await db.update(prompts).set({ isFavorite: newFavoriteStatus }).where(eq(prompts.id, id));

  const [updated] = await db.select().from(prompts).where(eq(prompts.id, id));
  return updated;
}


// Additional type imports are already included in the main import

// Pose operations

export async function getPoses(): Promise<Pose[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(poses);
}

export async function createPose(name: string, description?: string): Promise<Pose> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(poses).values({ name, description });
  const insertId = result[0].insertId;
  const [newPose] = await db.select().from(poses).where(eq(poses.id, insertId));
  return newPose;
}

// Template operations

export async function getTemplates(): Promise<Template[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(templates);
}

export async function getTemplatesByCategory(category: string): Promise<Template[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(templates).where(eq(templates.category, category));
}

// Trending prompts operations

export async function getTrendingPrompts(limit: number = 5): Promise<TrendingPrompt[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(trendingPrompts).orderBy(desc(trendingPrompts.viewCount)).limit(limit);
}

export async function recordPromptView(promptId: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await db.select().from(trendingPrompts).where(eq(trendingPrompts.promptId, promptId));
  if (existing.length > 0) {
    await db.update(trendingPrompts).set({ viewCount: existing[0].viewCount + 1 }).where(eq(trendingPrompts.promptId, promptId));
  } else {
    await db.insert(trendingPrompts).values({ promptId, viewCount: 1 });
  }
}

export async function recordPromptShare(promptId: number, userId?: number, platform?: string, shareUrl?: string): Promise<PromptShare> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(promptShares).values({ promptId, userId, platform, shareUrl });
  const insertId = result[0].insertId;
  const [newShare] = await db.select().from(promptShares).where(eq(promptShares.id, insertId));
  
  // Also update trending count
  const existing = await db.select().from(trendingPrompts).where(eq(trendingPrompts.promptId, promptId));
  if (existing.length > 0) {
    await db.update(trendingPrompts).set({ shareCount: existing[0].shareCount + 1 }).where(eq(trendingPrompts.promptId, promptId));
  } else {
    await db.insert(trendingPrompts).values({ promptId, shareCount: 1 });
  }
  
  return newShare;
}


// Character References
export async function saveCharacterReference(userId: number, name: string, imageUrl: string, description?: string, identityClause?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(characterReferences).values({
    userId,
    name,
    imageUrl,
    description,
    identityClause,
  });
  return result;
}

export async function getCharacterReferences(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(characterReferences).where(eq(characterReferences.userId, userId));
}

export async function getDefaultCharacterReference(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.select().from(characterReferences).where(
    and(eq(characterReferences.userId, userId), eq(characterReferences.isDefault, 1))
  ).limit(1);
  return result[0] || null;
}

// Prompt Versions
export async function createPromptVersion(promptId: number, generatedPrompt: string, changes?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const versions = await db.select().from(promptVersions).where(eq(promptVersions.promptId, promptId));
  const nextVersion = versions.length + 1;
  
  return db.insert(promptVersions).values({
    promptId,
    version: nextVersion,
    generatedPrompt,
    changes,
  });
}

export async function getPromptVersions(promptId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(promptVersions).where(eq(promptVersions.promptId, promptId)).orderBy(desc(promptVersions.version));
}

// Batch Jobs
export async function createBatchJob(userId: number, title: string, totalScenes: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(batchJobs).values({
    userId,
    title,
    totalScenes,
  });
  return result;
}

export async function getBatchJobs(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(batchJobs).where(eq(batchJobs.userId, userId)).orderBy(desc(batchJobs.createdAt));
}

export async function getBatchJob(batchJobId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.select().from(batchJobs).where(eq(batchJobs.id, batchJobId));
  return result[0] || null;
}

export async function updateBatchJobStatus(batchJobId: number, status: 'pending' | 'processing' | 'completed' | 'failed', completedScenes?: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const updates: any = { status };
  if (completedScenes !== undefined) updates.completedScenes = completedScenes;
  if (status === 'completed') updates.completedAt = new Date();
  
  return db.update(batchJobs).set(updates).where(eq(batchJobs.id, batchJobId));
}

// Batch Scenes
export async function createBatchScene(batchJobId: number, sceneDescription: string, outfit?: string, lighting?: string, accessories?: string, pose?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.insert(batchScenes).values({
    batchJobId,
    sceneDescription,
    outfit,
    lighting,
    accessories,
    pose,
  });
}

export async function getBatchScenes(batchJobId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(batchScenes).where(eq(batchScenes.batchJobId, batchJobId));
}

export async function updateBatchScene(batchSceneId: number, generatedPrompt: string, status: 'pending' | 'completed' | 'failed' = 'completed') {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.update(batchScenes).set({ generatedPrompt, status }).where(eq(batchScenes.id, batchSceneId));
}

// Teams
export async function createTeam(ownerId: number, name: string, description?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(teams).values({
    ownerId,
    name,
    description,
  });
  return result;
}

export async function getUserTeams(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(teams).where(eq(teams.ownerId, userId));
}

export async function addTeamMember(teamId: number, userId: number, role: 'owner' | 'editor' | 'viewer' = 'viewer') {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(teamMembers).values({ teamId, userId, role });
}

export async function getTeamMembers(teamId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(teamMembers).where(eq(teamMembers.teamId, teamId));
}

// Shared Libraries
export async function addToSharedLibrary(teamId: number, promptId: number, addedBy: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.insert(sharedLibraries).values({ teamId, promptId, addedBy });
}

export async function getSharedLibraryPrompts(teamId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return db.select().from(sharedLibraries).where(eq(sharedLibraries.teamId, teamId));
}

// Prompt Quality Scores
export async function calculateAndSaveQualityScore(promptId: number, generatedPrompt: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const hasAllSections = generatedPrompt.includes("Core Scene") && generatedPrompt.includes("Outfit") && generatedPrompt.includes("Lighting") ? 1 : 0;
  const hasIdentityClause = generatedPrompt.includes("face") || generatedPrompt.includes("features") ? 1 : 0;
  const specificity = Math.min(10, Math.floor(generatedPrompt.length / 200));
  const realism = generatedPrompt.includes("ultra-realistic") || generatedPrompt.includes("photorealism") ? 9 : 7;
  
  const score = Math.round((hasAllSections * 2 + hasIdentityClause * 2 + specificity + realism) / 2);
  
  const feedback = [];
  if (!hasAllSections) feedback.push("Missing some key sections");
  if (!hasIdentityClause) feedback.push("Consider adding identity preservation details");
  if (specificity < 5) feedback.push("Add more specific details for better results");
  
  return db.insert(promptQualityScores).values({
    promptId,
    score,
    hasAllSections,
    hasIdentityClause,
    specificity,
    realism,
    feedback: feedback.join("; "),
  });
}

export async function getPromptQualityScore(promptId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.select().from(promptQualityScores).where(eq(promptQualityScores.promptId, promptId)).orderBy(desc(promptQualityScores.createdAt)).limit(1);
  return result[0] || null;
}
