import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { invokeLLM } from "./_core/llm";
import { notifyOwner } from "./_core/notification";
import { createPrompt, getUserPrompts, deletePrompt, toggleFavorite, getPoses, getTemplates, getTemplatesByCategory, getTrendingPrompts, recordPromptView, recordPromptShare } from "./db";
import { generateImage } from "./_core/imageGeneration";
import { runAllSeeds } from "./seed";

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
