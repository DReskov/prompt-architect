import { publicProcedure } from "./_core/trpc";
import { z } from "zod";
import { invokeLLM } from "./_core/llm";

export const analyzeImageProcedure = publicProcedure
  .input(z.object({
    imageUrl: z.string().url("Invalid image URL"),
  }))
  .mutation(async ({ input }) => {
    try {
      const systemPrompt = `You are an expert at analyzing photographs for AI image generation prompts.

Analyze the provided image and extract the following details in JSON format:
{
  "scene": "Description of the scene/background/setting",
  "outfit": "Description of clothing and style",
  "lighting": "Description of lighting setup and quality",
  "accessories": "Description of visible accessories, jewelry, props",
  "pose": "Description of body position and pose"
}

Be specific and detailed. Focus on technical photography aspects.`;

      const response = await invokeLLM({
        messages: [
          {
            role: "system",
            content: systemPrompt,
          },
          {
            role: "user",
            content: [
              {
                type: "image_url",
                image_url: {
                  url: input.imageUrl,
                  detail: "high",
                },
              },
              {
                type: "text",
                text: "Analyze this image and extract the details in JSON format.",
              },
            ],
          },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "image_analysis",
            strict: true,
            schema: {
              type: "object",
              properties: {
                scene: { type: "string" },
                outfit: { type: "string" },
                lighting: { type: "string" },
                accessories: { type: "string" },
                pose: { type: "string" },
              },
              required: ["scene", "outfit", "lighting", "accessories", "pose"],
              additionalProperties: false,
            },
          },
        },
      });

      const content = response.choices[0]?.message?.content;
      if (!content || typeof content !== 'string') {
        throw new Error("No response from LLM");
      }

      const analysis = JSON.parse(content);
      return analysis;
    } catch (error) {
      console.error("Image analysis error:", error);
      throw new Error("Failed to analyze image. Please try again.");
    }
  });
