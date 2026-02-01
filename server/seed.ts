import { getDb } from "./db";
import { poses, templates } from "../drizzle/schema";

// Default poses for AI image generation
const DEFAULT_POSES = [
  { name: "Standing", description: "Standing upright, confident posture, feet shoulder-width apart" },
  { name: "Sitting", description: "Seated position, relaxed or formal depending on context" },
  { name: "Lying", description: "Lying down, reclining on a surface" },
  { name: "Walking", description: "Mid-stride walking motion, natural movement" },
  { name: "Running", description: "Dynamic running pose, athletic movement" },
  { name: "Leaning", description: "Leaning against a wall, railing, or surface" },
  { name: "Crouching", description: "Low crouching position, knees bent" },
  { name: "Dancing", description: "Dynamic dance pose, expressive movement" },
  { name: "Sitting Cross-legged", description: "Seated with legs crossed, casual or meditative" },
  { name: "Arms Crossed", description: "Standing with arms crossed, confident or contemplative" },
  { name: "Hands on Hips", description: "Standing with hands on hips, assertive pose" },
  { name: "Looking Over Shoulder", description: "Turned partially, looking back over shoulder" },
];

// Default templates for quick prompt generation
const DEFAULT_TEMPLATES = [
  {
    name: "Street Fashion",
    category: "Fashion",
    description: "Urban street style photography",
    sceneTemplate: "Woman walking down a busy city street",
    outfitTemplate: "Trendy streetwear outfit with designer accessories",
    lightingTemplate: "Natural daylight with urban shadows",
  },
  {
    name: "Business Professional",
    category: "Business",
    description: "Corporate and professional settings",
    sceneTemplate: "Woman in a modern office environment or business district",
    outfitTemplate: "Elegant business suit or professional attire",
    lightingTemplate: "Clean, bright office lighting or golden hour outdoor",
  },
  {
    name: "Beach Vacation",
    category: "Travel",
    description: "Tropical beach and resort settings",
    sceneTemplate: "Woman on a pristine tropical beach with crystal clear water",
    outfitTemplate: "Stylish swimwear or flowing beach dress",
    lightingTemplate: "Warm sunset or bright midday sun with ocean reflections",
  },
  {
    name: "Café Lifestyle",
    category: "Lifestyle",
    description: "Cozy café and coffee shop vibes",
    sceneTemplate: "Woman sitting in a charming European-style café",
    outfitTemplate: "Casual chic outfit, comfortable yet stylish",
    lightingTemplate: "Warm indoor lighting with natural window light",
  },
  {
    name: "Night City",
    category: "Fashion",
    description: "Nighttime urban photography with neon lights",
    sceneTemplate: "Woman in a vibrant city at night with neon signs",
    outfitTemplate: "Glamorous evening wear or edgy night-out outfit",
    lightingTemplate: "Colorful neon lights with dramatic shadows",
  },
  {
    name: "Mountain Adventure",
    category: "Travel",
    description: "Outdoor mountain and hiking scenes",
    sceneTemplate: "Woman on a scenic mountain trail or viewpoint",
    outfitTemplate: "Stylish outdoor/hiking wear with practical accessories",
    lightingTemplate: "Golden hour mountain light with misty atmosphere",
  },
  {
    name: "Luxury Hotel",
    category: "Lifestyle",
    description: "High-end hotel and resort interiors",
    sceneTemplate: "Woman in a luxurious hotel suite or lobby",
    outfitTemplate: "Elegant loungewear or sophisticated dress",
    lightingTemplate: "Soft, warm ambient lighting with natural accents",
  },
  {
    name: "Fitness Studio",
    category: "Lifestyle",
    description: "Gym and fitness photography",
    sceneTemplate: "Woman in a modern fitness studio or gym",
    outfitTemplate: "Athletic wear, sports bra and leggings",
    lightingTemplate: "Bright, energetic studio lighting",
  },
  {
    name: "Parisian Streets",
    category: "Travel",
    description: "Classic Paris street photography",
    sceneTemplate: "Woman walking along charming Parisian streets with Eiffel Tower visible",
    outfitTemplate: "Chic French-inspired outfit with beret or scarf",
    lightingTemplate: "Soft overcast light or romantic golden hour",
  },
  {
    name: "Red Carpet",
    category: "Fashion",
    description: "Glamorous red carpet and gala events",
    sceneTemplate: "Woman posing on a red carpet at a prestigious event",
    outfitTemplate: "Stunning designer gown with statement jewelry",
    lightingTemplate: "Dramatic spotlight with camera flashes",
  },
];

export async function seedPoses() {
  const db = await getDb();
  if (!db) {
    console.warn("[Seed] Database not available, skipping poses seed");
    return;
  }

  try {
    // Check if poses already exist
    const existingPoses = await db.select().from(poses);
    if (existingPoses.length > 0) {
      console.log("[Seed] Poses already seeded, skipping...");
      return;
    }

    // Insert default poses
    for (const pose of DEFAULT_POSES) {
      await db.insert(poses).values(pose);
    }
    console.log(`[Seed] Successfully seeded ${DEFAULT_POSES.length} poses`);
  } catch (error) {
    console.error("[Seed] Failed to seed poses:", error);
  }
}

export async function seedTemplates() {
  const db = await getDb();
  if (!db) {
    console.warn("[Seed] Database not available, skipping templates seed");
    return;
  }

  try {
    // Check if templates already exist
    const existingTemplates = await db.select().from(templates);
    if (existingTemplates.length > 0) {
      console.log("[Seed] Templates already seeded, skipping...");
      return;
    }

    // Insert default templates
    for (const template of DEFAULT_TEMPLATES) {
      await db.insert(templates).values(template);
    }
    console.log(`[Seed] Successfully seeded ${DEFAULT_TEMPLATES.length} templates`);
  } catch (error) {
    console.error("[Seed] Failed to seed templates:", error);
  }
}

export async function runAllSeeds() {
  console.log("[Seed] Starting database seeding...");
  await seedPoses();
  await seedTemplates();
  console.log("[Seed] Database seeding complete!");
}

// Export for direct execution
export { DEFAULT_POSES, DEFAULT_TEMPLATES };
