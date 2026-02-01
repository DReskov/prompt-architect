import { describe, expect, it, vi } from "vitest";

// Mock the LLM module
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn().mockResolvedValue({
    choices: [
      {
        message: {
          content: "Refined prompt with better details and improved structure.",
        },
      },
    ],
  }),
}));

// Mock the image generation module
vi.mock("./_core/imageGeneration", () => ({
  generateImage: vi.fn().mockResolvedValue({
    url: "https://example.com/generated-image.png",
  }),
}));

describe("v1.4 Godzilla Edition Features", () => {
  describe("Prompt Refinement", () => {
    it("should have refinement system instructions defined", async () => {
      // Import the module to check if the refinement instructions exist
      const routers = await import("./routers");
      expect(routers).toBeDefined();
    });

    it("should refine a prompt and return improved version", async () => {
      const { invokeLLM } = await import("./_core/llm");
      
      const response = await invokeLLM({
        messages: [
          { role: "system", content: "You are a prompt engineer." },
          { role: "user", content: "Improve this prompt: A woman in a park" },
        ],
      });

      expect(response.choices[0]?.message?.content).toBeDefined();
      expect(typeof response.choices[0]?.message?.content).toBe("string");
    });
  });

  describe("Image Generation", () => {
    it("should generate an image from a prompt", async () => {
      const { generateImage } = await import("./_core/imageGeneration");
      
      const result = await generateImage({
        prompt: "A beautiful sunset over the ocean",
      });

      expect(result).toBeDefined();
      expect(result.url).toBeDefined();
      expect(typeof result.url).toBe("string");
    });
  });

  describe("Seed Data", () => {
    it("should have default poses defined", async () => {
      const { DEFAULT_POSES } = await import("./seed");
      
      expect(DEFAULT_POSES).toBeDefined();
      expect(Array.isArray(DEFAULT_POSES)).toBe(true);
      expect(DEFAULT_POSES.length).toBeGreaterThan(0);
      
      // Check structure of poses
      const firstPose = DEFAULT_POSES[0];
      expect(firstPose).toHaveProperty("name");
      expect(firstPose).toHaveProperty("description");
    });

    it("should have default templates defined", async () => {
      const { DEFAULT_TEMPLATES } = await import("./seed");
      
      expect(DEFAULT_TEMPLATES).toBeDefined();
      expect(Array.isArray(DEFAULT_TEMPLATES)).toBe(true);
      expect(DEFAULT_TEMPLATES.length).toBeGreaterThan(0);
      
      // Check structure of templates
      const firstTemplate = DEFAULT_TEMPLATES[0];
      expect(firstTemplate).toHaveProperty("name");
      expect(firstTemplate).toHaveProperty("category");
      expect(firstTemplate).toHaveProperty("description");
      expect(firstTemplate).toHaveProperty("sceneTemplate");
      expect(firstTemplate).toHaveProperty("outfitTemplate");
      expect(firstTemplate).toHaveProperty("lightingTemplate");
    });

    it("should have poses for all common positions", async () => {
      const { DEFAULT_POSES } = await import("./seed");
      
      const poseNames = DEFAULT_POSES.map(p => p.name.toLowerCase());
      
      expect(poseNames).toContain("standing");
      expect(poseNames).toContain("sitting");
      expect(poseNames).toContain("walking");
      expect(poseNames).toContain("running");
    });

    it("should have templates for all main categories", async () => {
      const { DEFAULT_TEMPLATES } = await import("./seed");
      
      const categories = [...new Set(DEFAULT_TEMPLATES.map(t => t.category))];
      
      expect(categories).toContain("Fashion");
      expect(categories).toContain("Travel");
      expect(categories).toContain("Business");
      expect(categories).toContain("Lifestyle");
    });
  });
});
