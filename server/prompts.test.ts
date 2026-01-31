import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the LLM module
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn().mockResolvedValue({
    choices: [
      {
        message: {
          content: `**The Core Scene:**
Ultra-realistic 8K professional photograph of a test scene.

**Identity Preservation Clause:**
Face, facial features, and hair must remain exactly identical to the uploaded reference photo.

**Outfit & Accessories:**
Test outfit description.

**Lighting & Atmosphere:**
Test lighting description.

**Background & Environment:**
Test background description.

**Technical Specifications:**
Maximum photorealism, 8K ultra-realistic quality.`,
        },
      },
    ],
  }),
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

describe("prompts.generate", () => {
  it("generates a structured prompt from scene description", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.prompts.generate({
      sceneDescription: "Woman walking in Manhattan",
      outfit: "Pink business suit",
      lighting: "Sunny day",
      accessories: "Gold watch",
    });

    expect(result.success).toBe(true);
    expect(result.generatedPrompt).toContain("The Core Scene");
    expect(result.generatedPrompt).toContain("Identity Preservation Clause");
    expect(result.generatedPrompt).toContain("Outfit & Accessories");
    expect(result.generatedPrompt).toContain("Lighting & Atmosphere");
    expect(result.generatedPrompt).toContain("Background & Environment");
    expect(result.generatedPrompt).toContain("Technical Specifications");
  });

  it("includes the input data in the response", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const input = {
      sceneDescription: "Test scene",
      outfit: "Test outfit",
    };

    const result = await caller.prompts.generate(input);

    expect(result.input.sceneDescription).toBe("Test scene");
    expect(result.input.outfit).toBe("Test outfit");
  });

  it("works with minimal input (only scene description)", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.prompts.generate({
      sceneDescription: "Simple scene",
    });

    expect(result.success).toBe(true);
    expect(result.generatedPrompt).toBeTruthy();
  });
});

describe("prompts.save", () => {
  it("requires authentication to save prompts", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.prompts.save({
        title: "Test Prompt",
        sceneDescription: "Test scene",
        generatedPrompt: "Test generated prompt",
      })
    ).rejects.toThrow();
  });
});

describe("prompts.list", () => {
  it("requires authentication to list prompts", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.prompts.list()).rejects.toThrow();
  });
});
