import { describe, it, expect } from "vitest";

describe("v3.0 Tier System", () => {
  describe("TIER_LIMITS configuration", () => {
    it("should have correct FREE tier limits", async () => {
      const { TIER_LIMITS } = await import("./db");
      
      expect(TIER_LIMITS.free).toBeDefined();
      expect(TIER_LIMITS.free.promptsPerMonth).toBe(10);
      expect(TIER_LIMITS.free.cameras).toBe(1);
      expect(TIER_LIMITS.free.lenses).toBe(1);
      expect(TIER_LIMITS.free.lightingSetups).toBe(3);
      expect(TIER_LIMITS.free.canUseBatch).toBe(false);
      expect(TIER_LIMITS.free.canUseCharacterDNA).toBe(false);
      expect(TIER_LIMITS.free.canExport).toBe(false);
      expect(TIER_LIMITS.free.canUseStoryMode).toBe(false);
    });

    it("should have correct PRO tier limits", async () => {
      const { TIER_LIMITS } = await import("./db");
      
      expect(TIER_LIMITS.pro).toBeDefined();
      expect(TIER_LIMITS.pro.promptsPerMonth).toBeNull(); // Unlimited (null = no limit)
      expect(TIER_LIMITS.pro.cameras).toBeNull(); // All cameras
      expect(TIER_LIMITS.pro.lenses).toBeNull(); // All lenses
      expect(TIER_LIMITS.pro.lightingSetups).toBeNull(); // All setups
      expect(TIER_LIMITS.pro.canUseBatch).toBe(true);
      expect(TIER_LIMITS.pro.canUseCharacterDNA).toBe(true);
      expect(TIER_LIMITS.pro.canExport).toBe(true);
      expect(TIER_LIMITS.pro.canUseStoryMode).toBe(true);
    });

    it("should have correct OWNER tier limits (same as PRO)", async () => {
      const { TIER_LIMITS } = await import("./db");
      
      expect(TIER_LIMITS.owner).toBeDefined();
      expect(TIER_LIMITS.owner.promptsPerMonth).toBeNull(); // Unlimited (null = no limit)
      expect(TIER_LIMITS.owner.cameras).toBeNull(); // All cameras
      expect(TIER_LIMITS.owner.lenses).toBeNull(); // All lenses
      expect(TIER_LIMITS.owner.lightingSetups).toBeNull(); // All setups
      expect(TIER_LIMITS.owner.canUseBatch).toBe(true);
      expect(TIER_LIMITS.owner.canUseCharacterDNA).toBe(true);
      expect(TIER_LIMITS.owner.canExport).toBe(true);
      expect(TIER_LIMITS.owner.canUseStoryMode).toBe(true);
    });
  });

  describe("Tier determination", () => {
    it("should have getUserTier function", async () => {
      const db = await import("./db");
      expect(typeof db.getUserTier).toBe("function");
    });
  });

  describe("Prompt generation limits", () => {
    it("should have canUserGeneratePrompt function", async () => {
      const db = await import("./db");
      expect(typeof db.canUserGeneratePrompt).toBe("function");
    });

    it("should have getUserPromptsUsedThisMonth function", async () => {
      const db = await import("./db");
      expect(typeof db.getUserPromptsUsedThisMonth).toBe("function");
    });
  });

  describe("Preset Combos", () => {
    it("should have createPresetCombo function", async () => {
      const db = await import("./db");
      expect(typeof db.createPresetCombo).toBe("function");
    });

    it("should have getUserPresetCombos function", async () => {
      const db = await import("./db");
      expect(typeof db.getUserPresetCombos).toBe("function");
    });

    it("should have getPublicPresetCombos function", async () => {
      const db = await import("./db");
      expect(typeof db.getPublicPresetCombos).toBe("function");
    });
  });

  describe("Analytics", () => {
    it("should have trackUsage function", async () => {
      const db = await import("./db");
      expect(typeof db.trackUsage).toBe("function");
    });

    it("should have getAnalyticsSummary function", async () => {
      const db = await import("./db");
      expect(typeof db.getAnalyticsSummary).toBe("function");
    });

    it("should have getUserAnalytics function", async () => {
      const db = await import("./db");
      expect(typeof db.getUserAnalytics).toBe("function");
    });
  });
});
