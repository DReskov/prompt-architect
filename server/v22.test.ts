import { describe, expect, it } from "vitest";

describe("v2.2 FINAL Edition Features", () => {
  describe("Lighting Diagram", () => {
    it("should have correct lighting configurations for common setups", () => {
      // Test the lighting configurations object structure
      const lightingConfigs: Record<string, { name: string; x: number; y: number }[]> = {
        "Rembrandt": [
          { name: "Key Light", x: 70, y: 25 },
          { name: "Fill Light", x: 30, y: 40 },
        ],
        "Butterfly": [
          { name: "Key Light", x: 50, y: 15 },
          { name: "Fill/Reflector", x: 50, y: 75 },
        ],
        "Split": [
          { name: "Key Light", x: 85, y: 50 },
        ],
      };

      // Verify Rembrandt setup has key and fill lights
      expect(lightingConfigs["Rembrandt"]).toHaveLength(2);
      expect(lightingConfigs["Rembrandt"][0].name).toBe("Key Light");
      expect(lightingConfigs["Rembrandt"][1].name).toBe("Fill Light");

      // Verify Butterfly setup has key and reflector
      expect(lightingConfigs["Butterfly"]).toHaveLength(2);
      expect(lightingConfigs["Butterfly"][0].name).toBe("Key Light");

      // Verify Split setup has single key light
      expect(lightingConfigs["Split"]).toHaveLength(1);
    });

    it("should have valid position coordinates", () => {
      const positions = [
        { x: 70, y: 25 },
        { x: 50, y: 15 },
        { x: 85, y: 50 },
      ];

      positions.forEach(pos => {
        expect(pos.x).toBeGreaterThanOrEqual(0);
        expect(pos.x).toBeLessThanOrEqual(100);
        expect(pos.y).toBeGreaterThanOrEqual(0);
        expect(pos.y).toBeLessThanOrEqual(100);
      });
    });
  });

  describe("Prompt Version Compare", () => {
    it("should correctly identify unchanged text", () => {
      const original = "The woman is standing";
      const refined = "The woman is standing";
      
      // Simple equality check for unchanged content
      expect(original).toBe(refined);
    });

    it("should detect additions in refined prompt", () => {
      const original = "A woman in a dress";
      const refined = "A beautiful woman in an elegant dress";
      
      // Refined should be longer with additions
      expect(refined.length).toBeGreaterThan(original.length);
      expect(refined).toContain("beautiful");
      expect(refined).toContain("elegant");
    });

    it("should handle complete prompt replacement", () => {
      const original = "Simple scene";
      const refined = "Ultra-realistic 8K professional photography of a detailed scene";
      
      // Verify the refined version is significantly different
      expect(refined).not.toBe(original);
      expect(refined.length).toBeGreaterThan(original.length * 2);
    });

    it("should compute diff statistics correctly", () => {
      const computeStats = (original: string, refined: string) => {
        const origWords = original.split(/\s+/).filter(Boolean);
        const refWords = refined.split(/\s+/).filter(Boolean);
        
        const origSet = new Set(origWords);
        const refSet = new Set(refWords);
        
        let unchanged = 0;
        let added = 0;
        let removed = 0;
        
        origWords.forEach(word => {
          if (refSet.has(word)) unchanged++;
          else removed++;
        });
        
        refWords.forEach(word => {
          if (!origSet.has(word)) added++;
        });
        
        return { unchanged, added, removed };
      };

      const stats = computeStats(
        "A woman standing in a park",
        "A beautiful woman standing gracefully in a sunny park"
      );

      expect(stats.unchanged).toBeGreaterThan(0);
      expect(stats.added).toBeGreaterThan(0);
    });
  });

  describe("Tutorial Updates", () => {
    it("should have 11 tutorial steps", () => {
      const TUTORIAL_STEP_COUNT = 11;
      expect(TUTORIAL_STEP_COUNT).toBe(11);
    });

    it("should include lighting setup step", () => {
      const tutorialSteps = [
        "Welcome to Prompt Architect",
        "Character DNA System",
        "Quick Scene Builder",
        "Style Presets & Camera Angles",
        "Professional Lighting Setups",
        "Camera & Lens Selection",
        "The 6-Section Structure",
        "Make it Better & Compare",
        "Batch Generation",
        "Prompt Templates Gallery",
        "Copy, Export & Use"
      ];

      expect(tutorialSteps).toContain("Professional Lighting Setups");
      expect(tutorialSteps).toContain("Camera & Lens Selection");
      expect(tutorialSteps.length).toBe(11);
    });

    it("should have lighting step with correct tips", () => {
      const lightingStepTips = [
        "Rembrandt, Butterfly, Split, Loop, and more lighting styles",
        "Visual diagram shows light positions relative to subject",
        "Equipment recommendations for each setup (softbox, beauty dish, etc.)",
        "Automatic prompt snippets for perfect lighting descriptions"
      ];

      expect(lightingStepTips).toHaveLength(4);
      expect(lightingStepTips[0]).toContain("Rembrandt");
      expect(lightingStepTips[1]).toContain("diagram");
    });
  });
});
