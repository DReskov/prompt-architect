import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { invokeLLM } from "./_core/llm";
import { notifyOwner } from "./_core/notification";
import { createPrompt, getUserPrompts, deletePrompt, toggleFavorite, getPoses, getTemplates, getTemplatesByCategory, getTrendingPrompts, recordPromptView, recordPromptShare } from "./db";
import {
  createCharacterDNA,
  getUserCharacterDNAs,
  getCharacterDNAById,
  getDefaultCharacterDNA,
  updateCharacterDNA,
  deleteCharacterDNA,
  createBrandKit,
  getUserBrandKits,
  getDefaultBrandKit,
  createStory,
  getUserStories,
  getStoryById,
  addStoryScene,
  getStoryScenes,
  createOutfit,
  getUserOutfits,
  toggleOutfitFavorite,
  getStylePresets,
  getStylePresetsByCategory,
  getCameraAngles,
  getExpressions,
  createScheduledPost,
  getUserScheduledPosts,
  getTutorialProgress,
  updateTutorialProgress,
  getNegativePrompts,
  createNegativePrompt,
  toggleFavoritePose,
  getUserFavoritePoses,
} from "./db-ultimate";
import { generateImage } from "./_core/imageGeneration";
import { runAllSeeds } from "./seed";
import { getAllUsers, getUserById, changeUserTier, grantProAccess, revokeProAccess, resetPromptCounter } from "./admin";
import { analyzeImageProcedure } from "./image-analysis";

const REFINEMENT_SYSTEM_INSTRUCTIONS = `You are an expert prompt engineer. Your task is to IMPROVE an existing AI image generation prompt.

RULES:
1. Keep the same 6-section structure
2. Make descriptions MORE specific and detailed
3. Add professional photography terminology
4. Enhance lighting and atmosphere descriptions
5. Add realistic texture and material details
6. Improve technical specifications
7. Keep the core concept but make it MORE vivid and precise
8. Output ONLY the improved prompt, no explanations

Your goal is to transform a good prompt into an EXCEPTIONAL one.`;

const CHARACTER_DNA_SYSTEM_INSTRUCTIONS = `You are an expert at analyzing character features for AI image generation consistency.

Analyze the provided character description and generate a detailed "Character DNA Clause" that can be inserted into any prompt to maintain character consistency.

The clause should include:
1. Precise facial features (face shape, eye color/shape, nose, lips, brows)
2. Skin characteristics (tone, texture)
3. Hair details (color, length, style, texture)
4. Body type and proportions
5. Distinctive features (moles, dimples, etc.)

Output a single paragraph that starts with "The subject must have..." and includes all identifying features.`;

const NEGATIVE_PROMPT_SYSTEM_INSTRUCTIONS = `You are an expert at creating negative prompts for AI image generation.

Based on the user's scene description, generate a comprehensive negative prompt that will prevent common issues.

Include relevant items from these categories:
- Quality issues (blur, noise, artifacts)
- Anatomical problems (deformed features, wrong proportions)
- Style conflicts (if photorealistic is desired, exclude cartoon/anime)
- Composition issues (cropping, framing)

Output ONLY the negative prompt as a comma-separated list, no explanations.`;

const PROMPT_SYSTEM_INSTRUCTIONS = `You are an expert prompt engineer specializing in creating detailed, structured prompts for AI image generation models like Gemini 2.5 Flash (Nano Banana).

Your task is to transform simple user inputs into comprehensive, technically precise prompts that produce ultra-realistic photographs.

RULES:
1. ALWAYS output in English, regardless of input language
2. ALWAYS follow the exact 6-section structure below
3. Be extremely detailed and specific in descriptions
4. Use professional photography terminology
5. Include realistic details like skin texture, fabric materials, lighting angles

OUTPUT STRUCTURE (use these exact section headers):

**The Core Scene:**
[Describe the main scene, subject, action, and setting. Start with "Ultra-realistic 8K professional photograph of..."]

**Identity Preservation Clause:**
Face, facial features, and hair must remain exactly identical to the uploaded reference photo — no changes to face shape, features, hair color, or length. Expression, skin tone, eyes, lips, brows, and hair must be fully preserved with maximum realism.

**Outfit & Accessories:**
[Detailed description of clothing, materials, colors, fit, and any accessories like jewelry, bags, watches]

**Lighting & Atmosphere:**
[Describe lighting direction, quality, color temperature, shadows, and overall mood/atmosphere]

**Background & Environment:**
[Describe the setting, background elements, depth of field, bokeh effects]

**Technical Specifications:**
Maximum photorealism, 8K ultra-realistic quality, high gloss on reflective surfaces, and extreme sharpness. Shot to look like it was taken with a professional DSLR camera using a prime lens (e.g., 85mm, f/2.2). Rule: No cinematic filters, no artificial stylization, no distortions — true-to-life ultra-realism is the only goal.`;

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  prompts: router({
    generate: publicProcedure
      .input(z.object({
        sceneDescription: z.string().min(1, "Scene description is required"),
        outfit: z.string().optional(),
        lighting: z.string().optional(),
        accessories: z.string().optional(),
        pose: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const userPrompt = `Create a detailed prompt for the following scene:

Scene/Setting: ${input.sceneDescription}
${input.outfit ? `Outfit/Clothing: ${input.outfit}` : ''}
${input.lighting ? `Lighting/Time of Day: ${input.lighting}` : ''}
${input.accessories ? `Accessories: ${input.accessories}` : ''}
${input.pose ? `Pose/Position: ${input.pose}` : ''}

Generate a complete, detailed prompt following the 6-section structure.`;

        const response = await invokeLLM({
          messages: [
            { role: "system", content: PROMPT_SYSTEM_INSTRUCTIONS },
            { role: "user", content: userPrompt },
          ],
        });

        const generatedPrompt = response.choices[0]?.message?.content || "";
        
        return {
          success: true,
          generatedPrompt,
          input,
        };
      }),

    save: protectedProcedure
      .input(z.object({
        title: z.string().min(1, "Title is required"),
        sceneDescription: z.string(),
        outfit: z.string().optional(),
        lighting: z.string().optional(),
        accessories: z.string().optional(),
        generatedPrompt: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const prompt = await createPrompt({
          userId: ctx.user.id,
          title: input.title,
          sceneDescription: input.sceneDescription,
          outfit: input.outfit || null,
          lighting: input.lighting || null,
          accessories: input.accessories || null,
          generatedPrompt: input.generatedPrompt,
        });
        return prompt;
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      return getUserPrompts(ctx.user.id);
    }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const success = await deletePrompt(input.id, ctx.user.id);
        return { success };
      }),

    toggleFavorite: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const prompt = await toggleFavorite(input.id, ctx.user.id);
        return prompt;
      }),

    share: publicProcedure
      .input(z.object({
        promptId: z.number(),
        platform: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const shareUrl = `${process.env.VITE_APP_ID || 'prompt-architect'}/shared/${input.promptId}`;
        await recordPromptShare(input.promptId, undefined, input.platform, shareUrl);
        return { success: true, shareUrl };
      }),

    trending: publicProcedure.query(async () => {
      return getTrendingPrompts(10);
    }),

    // Make it Better - AI Refinement
    refine: publicProcedure
      .input(z.object({
        prompt: z.string().min(1, "Prompt is required"),
      }))
      .mutation(async ({ input }) => {
        const response = await invokeLLM({
          messages: [
            { role: "system", content: REFINEMENT_SYSTEM_INSTRUCTIONS },
            { role: "user", content: `Improve this prompt:\n\n${input.prompt}` },
          ],
        });

        const refinedPrompt = response.choices[0]?.message?.content || "";
        
        return {
          success: true,
          originalPrompt: input.prompt,
          refinedPrompt,
        };
      }),

    // Generate Image with Gemini
    generateImage: publicProcedure
      .input(z.object({
        prompt: z.string().min(1, "Prompt is required"),
      }))
      .mutation(async ({ input }) => {
        try {
          const result = await generateImage({
            prompt: input.prompt,
          });
          
          return {
            success: true,
            imageUrl: result.url,
          };
        } catch (error) {
          console.error("Image generation failed:", error);
          return {
            success: false,
            error: "Failed to generate image. Please try again.",
          };
        }
      }),

    analyzeImage: analyzeImageProcedure,
  }),

  // Admin seed procedure
  admin: router({
    seed: protectedProcedure.mutation(async ({ ctx }) => {
      // Only allow admin to seed
      if (ctx.user.role !== 'admin') {
        throw new Error('Only admins can seed the database');
      }
      await runAllSeeds();
      return { success: true, message: 'Database seeded successfully' };
    }),
    getAllUsers: getAllUsers,
    getUserById: getUserById,
    changeUserTier: changeUserTier,
    grantProAccess: grantProAccess,
    revokeProAccess: revokeProAccess,
    resetPromptCounter: resetPromptCounter,
  }),

  poses: router({
    list: publicProcedure.query(async () => {
      return getPoses();
    }),
  }),

  templates: router({
    list: publicProcedure.query(async () => {
      return getTemplates();
    }),

    byCategory: publicProcedure
      .input(z.object({ category: z.string() }))
      .query(async ({ input }) => {
        return getTemplatesByCategory(input.category);
      }),
  }),

  // Batch operations
  batch: router({
    create: protectedProcedure
      .input(z.object({
        title: z.string(),
        scenes: z.array(z.object({
          description: z.string(),
          outfit: z.string().optional(),
          lighting: z.string().optional(),
          accessories: z.string().optional(),
          pose: z.string().optional(),
        })),
      }))
      .mutation(async ({ ctx, input }) => {
        // Batch creation logic would go here
        return { success: true, batchId: 1 };
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      // Get user's batch jobs
      return [];
    }),
  }),

  // Character references
  characters: router({
    upload: protectedProcedure
      .input(z.object({
        name: z.string(),
        imageUrl: z.string(),
        description: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Character upload logic
        return { success: true, characterId: 1 };
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      // Get user's characters
      return [];
    }),

    setDefault: protectedProcedure
      .input(z.object({ characterId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return { success: true };
      }),
  }),

  // Quality analysis
  quality: router({
    analyze: publicProcedure
      .input(z.object({ prompt: z.string() }))
      .query(async ({ input }) => {
        const hasAllSections = input.prompt.includes("Core Scene") && input.prompt.includes("Outfit");
        const hasIdentityClause = input.prompt.includes("face") || input.prompt.includes("features");
        const specificity = Math.min(10, Math.floor(input.prompt.length / 200));
        const realism = input.prompt.includes("ultra-realistic") ? 9 : 7;
        const score = Math.round((hasAllSections ? 2 : 0) + (hasIdentityClause ? 2 : 0) + specificity + realism) / 2;

        return {
          score,
          hasAllSections,
          hasIdentityClause,
          specificity,
          realism,
          feedback: !hasAllSections ? "Missing some key sections" : "Great structure!",
        };
      }),
  }),

  // Export functionality
  export: router({
    toPDF: protectedProcedure
      .input(z.object({ promptId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        // PDF export logic
        return { success: true, url: "/exports/prompt.pdf" };
      }),

    toJSON: publicProcedure
      .input(z.object({ prompt: z.string() }))
      .query(async ({ input }) => {
        return {
          prompt: input.prompt,
          exportedAt: new Date(),
          format: "json",
        };
      }),

    toCSV: publicProcedure
      .input(z.object({ prompts: z.array(z.string()) }))
      .query(async ({ input }) => {
        const csv = input.prompts.join("\n");
        return { csv, format: "csv" };
      }),
  }),

  // ============================================
  // ULTIMATE EDITION ROUTERS
  // ============================================

  // Character DNA System
  characterDNA: router({
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        faceShape: z.string().optional(),
        skinTone: z.string().optional(),
        eyeColor: z.string().optional(),
        eyeShape: z.string().optional(),
        hairColor: z.string().optional(),
        hairStyle: z.string().optional(),
        hairLength: z.string().optional(),
        bodyType: z.string().optional(),
        height: z.string().optional(),
        distinctiveFeatures: z.string().optional(),
        primaryImageUrl: z.string().optional(),
        isDefault: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        // Generate DNA clause using LLM
        const description = `Face shape: ${input.faceShape || 'not specified'}, Skin tone: ${input.skinTone || 'not specified'}, Eye color: ${input.eyeColor || 'not specified'}, Eye shape: ${input.eyeShape || 'not specified'}, Hair color: ${input.hairColor || 'not specified'}, Hair style: ${input.hairStyle || 'not specified'}, Hair length: ${input.hairLength || 'not specified'}, Body type: ${input.bodyType || 'not specified'}, Height: ${input.height || 'not specified'}, Distinctive features: ${input.distinctiveFeatures || 'none'}`;
        
        const response = await invokeLLM({
          messages: [
            { role: "system", content: CHARACTER_DNA_SYSTEM_INSTRUCTIONS },
            { role: "user", content: description },
          ],
        });
        
        const generatedDNAClause = String(response.choices[0]?.message?.content || "");
        
        await createCharacterDNA({
          userId: ctx.user.id,
          name: input.name,
          faceShape: input.faceShape || null,
          skinTone: input.skinTone || null,
          eyeColor: input.eyeColor || null,
          eyeShape: input.eyeShape || null,
          hairColor: input.hairColor || null,
          hairStyle: input.hairStyle || null,
          hairLength: input.hairLength || null,
          bodyType: input.bodyType || null,
          height: input.height || null,
          distinctiveFeatures: input.distinctiveFeatures || null,
          primaryImageUrl: input.primaryImageUrl || null,
          generatedDNAClause,
          isDefault: input.isDefault ? 1 : 0,
        });
        
        return { success: true, dnaClause: generatedDNAClause };
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      return getUserCharacterDNAs(ctx.user.id);
    }),

    getDefault: protectedProcedure.query(async ({ ctx }) => {
      return getDefaultCharacterDNA(ctx.user.id);
    }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        faceShape: z.string().optional(),
        skinTone: z.string().optional(),
        eyeColor: z.string().optional(),
        hairColor: z.string().optional(),
        hairStyle: z.string().optional(),
        isDefault: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        return updateCharacterDNA(id, ctx.user.id, {
          ...data,
          isDefault: data.isDefault ? 1 : 0,
        });
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return deleteCharacterDNA(input.id, ctx.user.id);
      }),
  }),

  // Brand Kits
  brandKits: router({
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        primaryColor: z.string().optional(),
        secondaryColor: z.string().optional(),
        accentColor: z.string().optional(),
        photographyStyle: z.string().optional(),
        moodKeywords: z.string().optional(),
        lightingPreference: z.string().optional(),
        brandTone: z.string().optional(),
        targetAudience: z.string().optional(),
        isDefault: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await createBrandKit({
          userId: ctx.user.id,
          name: input.name,
          primaryColor: input.primaryColor || null,
          secondaryColor: input.secondaryColor || null,
          accentColor: input.accentColor || null,
          photographyStyle: input.photographyStyle || null,
          moodKeywords: input.moodKeywords || null,
          lightingPreference: input.lightingPreference || null,
          brandTone: input.brandTone || null,
          targetAudience: input.targetAudience || null,
          isDefault: input.isDefault ? 1 : 0,
        });
        return { success: true };
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      return getUserBrandKits(ctx.user.id);
    }),

    getDefault: protectedProcedure.query(async ({ ctx }) => {
      return getDefaultBrandKit(ctx.user.id);
    }),
  }),

  // Stories/Campaigns
  stories: router({
    create: protectedProcedure
      .input(z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        characterDNAId: z.number().optional(),
        brandKitId: z.number().optional(),
        storyArc: z.string().optional(),
        settingDescription: z.string().optional(),
        timeframe: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await createStory({
          userId: ctx.user.id,
          title: input.title,
          description: input.description || null,
          characterDNAId: input.characterDNAId || null,
          brandKitId: input.brandKitId || null,
          storyArc: input.storyArc || null,
          settingDescription: input.settingDescription || null,
          timeframe: input.timeframe || null,
        });
        return { success: true };
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      return getUserStories(ctx.user.id);
    }),

    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        return getStoryById(input.id, ctx.user.id);
      }),

    addScene: protectedProcedure
      .input(z.object({
        storyId: z.number(),
        sceneNumber: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
        location: z.string().optional(),
        timeOfDay: z.string().optional(),
        mood: z.string().optional(),
        outfit: z.string().optional(),
        pose: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await addStoryScene({
          storyId: input.storyId,
          sceneNumber: input.sceneNumber,
          title: input.title || null,
          description: input.description || null,
          location: input.location || null,
          timeOfDay: input.timeOfDay || null,
          mood: input.mood || null,
          outfit: input.outfit || null,
          pose: input.pose || null,
        });
        return { success: true };
      }),

    getScenes: protectedProcedure
      .input(z.object({ storyId: z.number() }))
      .query(async ({ input }) => {
        return getStoryScenes(input.storyId);
      }),
  }),

  // Outfit Library
  outfits: router({
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        category: z.string().optional(),
        description: z.string().min(1),
        topDescription: z.string().optional(),
        bottomDescription: z.string().optional(),
        footwear: z.string().optional(),
        accessories: z.string().optional(),
        season: z.string().optional(),
        occasion: z.string().optional(),
        colorScheme: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await createOutfit({
          userId: ctx.user.id,
          name: input.name,
          category: input.category || null,
          description: input.description,
          topDescription: input.topDescription || null,
          bottomDescription: input.bottomDescription || null,
          footwear: input.footwear || null,
          accessories: input.accessories || null,
          season: input.season || null,
          occasion: input.occasion || null,
          colorScheme: input.colorScheme || null,
        });
        return { success: true };
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      return getUserOutfits(ctx.user.id);
    }),

    toggleFavorite: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return toggleOutfitFavorite(input.id, ctx.user.id);
      }),
  }),

  // Style Presets
  stylePresets: router({
    list: publicProcedure.query(async () => {
      return getStylePresets();
    }),

    byCategory: publicProcedure
      .input(z.object({ category: z.string() }))
      .query(async ({ input }) => {
        return getStylePresetsByCategory(input.category);
      }),
  }),

  // Camera Angles
  cameraAngles: router({
    list: publicProcedure.query(async () => {
      return getCameraAngles();
    }),
  }),

  // Expressions
  expressions: router({
    list: publicProcedure.query(async () => {
      return getExpressions();
    }),
  }),

  // Negative Prompts
  negativePrompts: router({
    list: publicProcedure.query(async () => {
      return getNegativePrompts();
    }),

    generate: publicProcedure
      .input(z.object({ sceneDescription: z.string() }))
      .mutation(async ({ input }) => {
        const response = await invokeLLM({
          messages: [
            { role: "system", content: NEGATIVE_PROMPT_SYSTEM_INSTRUCTIONS },
            { role: "user", content: input.sceneDescription },
          ],
        });
        
        return {
          success: true,
          negativePrompt: response.choices[0]?.message?.content || "",
        };
      }),

    create: protectedProcedure
      .input(z.object({
        category: z.string().optional(),
        content: z.string().min(1),
      }))
      .mutation(async ({ ctx, input }) => {
        await createNegativePrompt({
          userId: ctx.user.id,
          category: input.category || null,
          content: input.content,
          isBuiltIn: 0,
        });
        return { success: true };
      }),
  }),

  // Favorite Poses
  favoritePoses: router({
    toggle: protectedProcedure
      .input(z.object({ poseId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const isFavorite = await toggleFavoritePose(ctx.user.id, input.poseId);
        return { success: true, isFavorite };
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      return getUserFavoritePoses(ctx.user.id);
    }),
  }),

  // Scheduled Posts (Calendar)
  scheduledPosts: router({
    create: protectedProcedure
      .input(z.object({
        promptId: z.number().optional(),
        storySceneId: z.number().optional(),
        scheduledFor: z.string(),
        platform: z.string().optional(),
        caption: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await createScheduledPost({
          userId: ctx.user.id,
          promptId: input.promptId || null,
          storySceneId: input.storySceneId || null,
          scheduledFor: new Date(input.scheduledFor),
          platform: input.platform || null,
          caption: input.caption || null,
        });
        return { success: true };
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      return getUserScheduledPosts(ctx.user.id);
    }),
  }),

  // Tutorial Progress
  tutorial: router({
    getProgress: protectedProcedure
      .input(z.object({ tutorialId: z.string() }))
      .query(async ({ ctx, input }) => {
        return getTutorialProgress(ctx.user.id, input.tutorialId);
      }),

    updateProgress: protectedProcedure
      .input(z.object({
        tutorialId: z.string(),
        step: z.number(),
        totalSteps: z.number(),
      }))
      .mutation(async ({ ctx, input }) => {
        return updateTutorialProgress(ctx.user.id, input.tutorialId, input.step, input.totalSteps);
      }),
  }),

  // Prompt Variations
  variations: router({
    generate: publicProcedure
      .input(z.object({
        basePrompt: z.string().min(1),
        count: z.number().min(1).max(5).default(3),
      }))
      .mutation(async ({ input }) => {
        const variationInstructions = `Generate ${input.count} variations of the following prompt. Each variation should:
1. Keep the same core concept and subject
2. Vary the lighting, angle, or mood
3. Maintain the 6-section structure
4. Be distinct enough to create different images

Output each variation separated by "---VARIATION---"`;

        const response = await invokeLLM({
          messages: [
            { role: "system", content: variationInstructions },
            { role: "user", content: input.basePrompt },
          ],
        });

        const content = String(response.choices[0]?.message?.content || "");
        const variations = content.split("---VARIATION---").map((v: string) => v.trim()).filter((v: string) => v.length > 0);

        return {
          success: true,
          variations,
        };
      }),
  }),

  // Lighting Setups
  lighting: router({
    list: publicProcedure.query(async () => {
      const { getDb } = await import("./db");
      const db = await getDb();
      if (!db) return [];
      const { lightingSetups } = await import("../drizzle/schema");
      return db.select().from(lightingSetups).orderBy(lightingSetups.category);
    }),

    getByCategory: publicProcedure
      .input(z.object({ category: z.string() }))
      .query(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) return [];
        const { lightingSetups } = await import("../drizzle/schema");
        const { eq } = await import("drizzle-orm");
        return db.select().from(lightingSetups).where(eq(lightingSetups.category, input.category));
      }),
  }),

  // Camera Bodies
  cameras: router({
    list: publicProcedure.query(async () => {
      const { getDb } = await import("./db");
      const db = await getDb();
      if (!db) return [];
      const { cameraBodies } = await import("../drizzle/schema");
      return db.select().from(cameraBodies).orderBy(cameraBodies.brand);
    }),
  }),

  // Lenses
  lenses: router({
    list: publicProcedure.query(async () => {
      const { getDb } = await import("./db");
      const db = await getDb();
      if (!db) return [];
      const { lenses } = await import("../drizzle/schema");
      return db.select().from(lenses).orderBy(lenses.focalLength);
    }),
  }),

  // Prompt Templates Gallery
  promptGallery: router({
    list: publicProcedure.query(async () => {
      const { getDb } = await import("./db");
      const db = await getDb();
      if (!db) return [];
      const { promptTemplatesGallery } = await import("../drizzle/schema");
      const { desc } = await import("drizzle-orm");
      return db.select().from(promptTemplatesGallery).orderBy(desc(promptTemplatesGallery.isFeatured));
    }),

    getFeatured: publicProcedure.query(async () => {
      const { getDb } = await import("./db");
      const db = await getDb();
      if (!db) return [];
      const { promptTemplatesGallery } = await import("../drizzle/schema");
      const { eq } = await import("drizzle-orm");
      return db.select().from(promptTemplatesGallery).where(eq(promptTemplatesGallery.isFeatured, 1));
    }),

    getByCategory: publicProcedure
      .input(z.object({ category: z.string() }))
      .query(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) return [];
        const { promptTemplatesGallery } = await import("../drizzle/schema");
        const { eq } = await import("drizzle-orm");
        return db.select().from(promptTemplatesGallery).where(eq(promptTemplatesGallery.category, input.category));
      }),

    incrementUseCount: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const { getDb } = await import("./db");
        const db = await getDb();
        if (!db) return { success: false };
        const { promptTemplatesGallery } = await import("../drizzle/schema");
        const { eq, sql } = await import("drizzle-orm");
        await db.update(promptTemplatesGallery)
          .set({ useCount: sql`${promptTemplatesGallery.useCount} + 1` })
          .where(eq(promptTemplatesGallery.id, input.id));
        return { success: true };
      }),
  }),

  // Preset Combos
  presetCombos: router({
    getUserPresets: protectedProcedure.query(async ({ ctx }) => {
      const { getUserPresetCombos } = await import("./db");
      return getUserPresetCombos(ctx.user.id);
    }),

    getPublicPresets: publicProcedure.query(async () => {
      const { getPublicPresetCombos } = await import("./db");
      return getPublicPresetCombos();
    }),

    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1).max(100),
        description: z.string().optional(),
        isPublic: z.boolean().default(false),
        lightingSetupId: z.number().optional(),
        cameraBodyId: z.number().optional(),
        lensId: z.number().optional(),
        stylePresetId: z.number().optional(),
        cameraAngleId: z.number().optional(),
        expressionId: z.number().optional(),
        poseId: z.number().optional(),
        aperture: z.string().optional(),
        aspectRatio: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { createPresetCombo, getUserTier, TIER_LIMITS } = await import("./db");
        const tier = await getUserTier(ctx.user.id);
        if (!TIER_LIMITS[tier].canUsePresetCombos) {
          throw new Error("Upgrade to PRO to save preset combos");
        }
        await createPresetCombo({
          userId: ctx.user.id,
          name: input.name,
          description: input.description || null,
          isPublic: input.isPublic ? 1 : 0,
          lightingSetupId: input.lightingSetupId || null,
          cameraBodyId: input.cameraBodyId || null,
          lensId: input.lensId || null,
          stylePresetId: input.stylePresetId || null,
          cameraAngleId: input.cameraAngleId || null,
          expressionId: input.expressionId || null,
          poseId: input.poseId || null,
          aperture: input.aperture || null,
          aspectRatio: input.aspectRatio || null,
        });
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const { deletePresetCombo } = await import("./db");
        await deletePresetCombo(input.id, ctx.user.id);
        return { success: true };
      }),

    usePreset: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const { getDb, incrementPresetComboUse } = await import("./db");
        const { presetCombos } = await import("../drizzle/schema");
        const { eq } = await import("drizzle-orm");
        const db = await getDb();
        if (!db) throw new Error("Database not available");
        
        const result = await db.select().from(presetCombos).where(eq(presetCombos.id, input.id)).limit(1);
        if (!result[0]) throw new Error("Preset not found");
        
        await incrementPresetComboUse(input.id);
        return result[0];
      }),
  }),

  // Analytics
  analytics: router({
    getSummary: protectedProcedure.query(async ({ ctx }) => {
      const { getAnalyticsSummary, getUserTier, TIER_LIMITS } = await import("./db");
      const tier = await getUserTier(ctx.user.id);
      if (!TIER_LIMITS[tier].canViewAnalytics) {
        return { locked: true, tier };
      }
      const summary = await getAnalyticsSummary(ctx.user.id);
      return { ...summary, locked: false, tier };
    }),

    getUsageHistory: protectedProcedure
      .input(z.object({ days: z.number().default(30) }))
      .query(async ({ ctx, input }) => {
        const { getUserAnalytics, getUserTier, TIER_LIMITS } = await import("./db");
        const tier = await getUserTier(ctx.user.id);
        if (!TIER_LIMITS[tier].canViewAnalytics) {
          return { locked: true, data: [] };
        }
        const data = await getUserAnalytics(ctx.user.id, input.days);
        return { locked: false, data };
      }),

    track: protectedProcedure
      .input(z.object({
        actionType: z.string(),
        lightingSetupId: z.number().optional(),
        cameraBodyId: z.number().optional(),
        lensId: z.number().optional(),
        stylePresetId: z.number().optional(),
        templateId: z.number().optional(),
        presetComboId: z.number().optional(),
        success: z.boolean().default(true),
        promptLength: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { trackUsage } = await import("./db");
        await trackUsage({
          userId: ctx.user.id,
          actionType: input.actionType,
          lightingSetupId: input.lightingSetupId || null,
          cameraBodyId: input.cameraBodyId || null,
          lensId: input.lensId || null,
          stylePresetId: input.stylePresetId || null,
          templateId: input.templateId || null,
          presetComboId: input.presetComboId || null,
          success: input.success ? 1 : 0,
          promptLength: input.promptLength || null,
        });
        return { success: true };
      }),
  }),

  // Tier Management
  tier: router({
    getCurrent: protectedProcedure.query(async ({ ctx }) => {
      const { getUserTier, getUserPromptsUsedThisMonth, TIER_LIMITS } = await import("./db");
      const tier = await getUserTier(ctx.user.id);
      const promptsUsed = await getUserPromptsUsedThisMonth(ctx.user.id);
      const limits = TIER_LIMITS[tier];
      return {
        tier,
        promptsUsed,
        promptsLimit: limits.promptsPerMonth,
        limits,
      };
    }),

    canGenerate: protectedProcedure.query(async ({ ctx }) => {
      const { canUserGeneratePrompt } = await import("./db");
      return canUserGeneratePrompt(ctx.user.id);
    }),

    checkFeatureAccess: protectedProcedure
      .input(z.object({ feature: z.string() }))
      .query(async ({ ctx, input }) => {
        const { getUserTier, TIER_LIMITS } = await import("./db");
        const tier = await getUserTier(ctx.user.id);
        const limits = TIER_LIMITS[tier];
        
        const featureMap: Record<string, boolean> = {
          batch: limits.canUseBatch,
          characterDNA: limits.canUseCharacterDNA,
          export: limits.canExport,
          storyMode: limits.canUseStoryMode,
          presetCombos: limits.canUsePresetCombos,
          analytics: limits.canViewAnalytics,
        };
        
        return {
          allowed: featureMap[input.feature] ?? false,
          tier,
        };
      }),
  }),

  // Stripe Payments
  stripe: router({
    createCheckout: protectedProcedure.mutation(async ({ ctx }) => {
      const { createCheckoutSession } = await import("./stripe/checkout");
      const origin = ctx.req.headers.origin || "https://prompt-architect.manus.space";
      const checkoutUrl = await createCheckoutSession(
        ctx.user.id,
        ctx.user.email || "",
        ctx.user.name || null,
        origin
      );
      return { checkoutUrl };
    }),
  }),

  notifications: router({
    sendFeedback: publicProcedure
      .input(z.object({
        email: z.string().email("Invalid email").optional(),
        message: z.string().min(1, "Message is required").max(1000),
        type: z.enum(["bug", "feature", "feedback"]).default("feedback"),
      }))
      .mutation(async ({ input }) => {
        const title = `[${input.type.toUpperCase()}] Prompt Architect Feedback`;
        const content = `Email: ${input.email || "Anonymous"}\n\nMessage:\n${input.message}`;
        
        await notifyOwner({ title, content });
        
        return { success: true, message: "Thank you for your feedback!" };
      }),

    notifyPromptGenerated: protectedProcedure
      .input(z.object({
        promptTitle: z.string(),
        success: z.boolean(),
      }))
      .mutation(async ({ ctx, input }) => {
        const title = input.success 
          ? "✨ Prompt Generated Successfully" 
          : "⚠️ Prompt Generation Failed";
        const content = `User: ${ctx.user.name || ctx.user.email}\nPrompt: ${input.promptTitle}\nStatus: ${input.success ? "Success" : "Failed"}`;
        
        await notifyOwner({ title, content });
        
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
