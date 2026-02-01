import { eq, desc, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, prompts, InsertPrompt, Prompt } from "../drizzle/schema";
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


// Import additional types
import { Pose, Template, TrendingPrompt, PromptShare, poses, templates, trendingPrompts, promptShares } from "../drizzle/schema";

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
