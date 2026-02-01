import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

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

describe("poses.list", () => {
  it("returns list of available poses", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const poses = await caller.poses.list();
    
    expect(Array.isArray(poses)).toBe(true);
  });
});

describe("templates.list", () => {
  it("returns list of all templates", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const templates = await caller.templates.list();
    
    expect(Array.isArray(templates)).toBe(true);
  });
});

describe("templates.byCategory", () => {
  it("returns templates filtered by category", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const templates = await caller.templates.byCategory({ category: "Fashion" });
    
    expect(Array.isArray(templates)).toBe(true);
  });
});

describe("prompts.trending", () => {
  it("returns trending prompts", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const trending = await caller.prompts.trending();
    
    expect(Array.isArray(trending)).toBe(true);
  });
});

describe("prompts.share", () => {
  it("generates share URL for a prompt", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.prompts.share({ promptId: Math.floor(Math.random() * 10000) });
    
    expect(result.success).toBe(true);
    expect(result.shareUrl).toBeDefined();
    expect(result.shareUrl).toContain("shared");
  });
});
