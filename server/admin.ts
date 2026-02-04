import { z } from "zod";
import { protectedProcedure } from "./_core/trpc";
import { getDb } from "./db";
import { users } from "../drizzle/schema";
import { eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

/**
 * Admin-only procedure that checks if user is OWNER
 */
export const adminProcedure = protectedProcedure.use(async ({ ctx, next }: any) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Only admins can access this resource",
    });
  }
  return next({ ctx });
});

/**
 * Get all users with their tier and usage info
 */
export const getAllUsers = adminProcedure.query(async ({ ctx }: any) => {
  const db = await getDb();
  if (!db) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Database not available",
    });
  }

  const allUsers = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      tier: users.subscriptionTier,
      promptsUsed: users.promptsUsedThisMonth,
      subscriptionExpiresAt: users.subscriptionExpiresAt,
      createdAt: users.createdAt,
    })
    .from(users);

  return allUsers;
});

/**
 * Get single user details
 */
export const getUserById = adminProcedure
  .input(z.object({ userId: z.string() }))
  .query(async ({ input }: { input: { userId: string } }) => {
    const db = await getDb();
    if (!db) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Database not available",
      });
    }

    const user = await db
      .select()
      .from(users)
      .where(eq(users.openId, input.userId))
      .limit(1);

    if (!user.length) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "User not found",
      });
    }

    return user[0];
  });

/**
 * Change user tier
 */
export const changeUserTier = adminProcedure
  .input(
    z.object({
      userId: z.string(),
      tier: z.enum(["free", "pro", "owner"]),
      expiresAt: z.date().optional(),
    })
  )
  .mutation(async ({ input }: { input: { userId: string; tier: "free" | "pro" | "owner"; expiresAt?: Date } }) => {
    const db = await getDb();
    if (!db) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Database not available",
      });
    }

    // Calculate subscription expiry
    let expiresAt = input.expiresAt;
    if (input.tier === "pro" && !expiresAt) {
      expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
    } else if (input.tier === "owner") {
      expiresAt = new Date("2099-12-31"); // Forever
    } else if (input.tier === "free") {
      expiresAt = undefined;
    }

    await db
      .update(users)
      .set({
        subscriptionTier: input.tier,
        subscriptionExpiresAt: expiresAt,
      })
      .where(eq(users.openId, input.userId));

    return { success: true };
  });

/**
 * Grant free PRO access to a friend
 */
export const grantProAccess = adminProcedure
  .input(
    z.object({
      userId: z.string(),
      durationDays: z.number().default(30),
    })
  )
  .mutation(async ({ input }: { input: { userId: string; durationDays: number } }) => {
    const db = await getDb();
    if (!db) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Database not available",
      });
    }

    const expiresAt = new Date(Date.now() + input.durationDays * 24 * 60 * 60 * 1000);

    await db
      .update(users)
      .set({
        subscriptionTier: "pro",
        subscriptionExpiresAt: expiresAt,
      })
      .where(eq(users.openId, input.userId));

    return { success: true };
  });

/**
 * Revoke PRO access (downgrade to FREE)
 */
export const revokeProAccess = adminProcedure
  .input(z.object({ userId: z.string() }))
  .mutation(async ({ input }: { input: { userId: string } }) => {
    const db = await getDb();
    if (!db) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Database not available",
      });
    }

    await db
      .update(users)
      .set({
        subscriptionTier: "free",
        subscriptionExpiresAt: undefined,
      })
      .where(eq(users.openId, input.userId));

    return { success: true };
  });

/**
 * Reset monthly prompt counter for a user
 */
export const resetPromptCounter = adminProcedure
  .input(z.object({ userId: z.string() }))
  .mutation(async ({ input }: { input: { userId: string } }) => {
    const db = await getDb();
    if (!db) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Database not available",
      });
    }

    await db
      .update(users)
      .set({ promptsUsedThisMonth: 0 })
      .where(eq(users.openId, input.userId));

    return { success: true };
  });
