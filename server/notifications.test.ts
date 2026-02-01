import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the notification module
vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

function createAuthContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "test-user",
      email: "test@example.com",
      name: "Test User",
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("notifications.sendFeedback", () => {
  it("sends feedback notification with message", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.notifications.sendFeedback({
      message: "Great tool! Very helpful.",
      type: "feedback",
      email: "user@example.com",
    });

    expect(result.success).toBe(true);
    expect(result.message).toBe("Thank you for your feedback!");
  });

  it("sends bug report notification", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.notifications.sendFeedback({
      message: "Found a bug in the copy button",
      type: "bug",
    });

    expect(result.success).toBe(true);
  });

  it("sends feature request notification", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.notifications.sendFeedback({
      message: "Please add batch prompt generation",
      type: "feature",
      email: "user@example.com",
    });

    expect(result.success).toBe(true);
  });

  it("requires a non-empty message", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.notifications.sendFeedback({
        message: "",
        type: "feedback",
      })
    ).rejects.toThrow();
  });

  it("validates email format when provided", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.notifications.sendFeedback({
        message: "Test message",
        type: "feedback",
        email: "invalid-email",
      })
    ).rejects.toThrow();
  });
});

describe("notifications.notifyPromptGenerated", () => {
  it("requires authentication", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.notifications.notifyPromptGenerated({
        promptTitle: "Test Prompt",
        success: true,
      })
    ).rejects.toThrow();
  });

  it("sends success notification when prompt is generated", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.notifications.notifyPromptGenerated({
      promptTitle: "Manhattan Business Woman",
      success: true,
    });

    expect(result.success).toBe(true);
  });

  it("sends failure notification when prompt generation fails", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.notifications.notifyPromptGenerated({
      promptTitle: "Failed Prompt",
      success: false,
    });

    expect(result.success).toBe(true);
  });
});
