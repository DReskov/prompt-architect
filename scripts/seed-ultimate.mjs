import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('DATABASE_URL is not set');
  process.exit(1);
}

const STYLE_PRESETS = [
  {
    name: 'Cinematic',
    category: 'Film',
    description: 'Movie-like quality with dramatic lighting and composition',
    lightingStyle: 'Dramatic side lighting, deep shadows, cinematic color grading',
    colorGrading: 'Teal and orange, high contrast, film grain',
    moodKeywords: 'dramatic, epic, storytelling, atmospheric',
    technicalSettings: 'Anamorphic lens flare, shallow depth of field, 2.39:1 aspect ratio feel',
    examplePromptSnippet: 'cinematic lighting, movie-quality, dramatic shadows, film grain, anamorphic lens flare',
  },
  {
    name: 'Editorial',
    category: 'Fashion',
    description: 'High-fashion magazine style photography',
    lightingStyle: 'Clean, controlled studio lighting or dramatic natural light',
    colorGrading: 'High contrast, vibrant colors, sharp details',
    moodKeywords: 'sophisticated, elegant, high-fashion, editorial',
    technicalSettings: 'Sharp focus, clean backgrounds, professional retouching',
    examplePromptSnippet: 'editorial photography, high-fashion, magazine quality, sharp details, professional lighting',
  },
  {
    name: 'Street Style',
    category: 'Fashion',
    description: 'Urban, candid street photography aesthetic',
    lightingStyle: 'Natural daylight, urban shadows, golden hour',
    colorGrading: 'Slightly desaturated, urban tones, natural colors',
    moodKeywords: 'candid, urban, authentic, trendy',
    technicalSettings: 'Natural motion blur, environmental context, 35mm lens feel',
    examplePromptSnippet: 'street photography, candid shot, urban environment, natural lighting, authentic moment',
  },
  {
    name: 'Glamour',
    category: 'Portrait',
    description: 'Luxurious, polished beauty photography',
    lightingStyle: 'Soft, flattering light, beauty dish, rim lighting',
    colorGrading: 'Warm tones, smooth skin, luminous highlights',
    moodKeywords: 'luxurious, glamorous, polished, radiant',
    technicalSettings: 'Soft focus edges, perfect skin, catchlights in eyes',
    examplePromptSnippet: 'glamour photography, beauty lighting, flawless skin, luminous, luxurious',
  },
  {
    name: 'Lifestyle',
    category: 'Commercial',
    description: 'Natural, relatable everyday moments',
    lightingStyle: 'Soft natural light, window light, golden hour',
    colorGrading: 'Warm, inviting, natural colors',
    moodKeywords: 'authentic, relatable, warm, inviting',
    technicalSettings: 'Environmental portraits, natural poses, lifestyle context',
    examplePromptSnippet: 'lifestyle photography, natural moment, warm lighting, authentic, relatable',
  },
  {
    name: 'Moody Dark',
    category: 'Artistic',
    description: 'Dark, atmospheric, mysterious aesthetic',
    lightingStyle: 'Low key lighting, single light source, deep shadows',
    colorGrading: 'Dark tones, muted colors, high contrast',
    moodKeywords: 'mysterious, dramatic, moody, atmospheric',
    technicalSettings: 'Chiaroscuro lighting, selective focus, dark backgrounds',
    examplePromptSnippet: 'moody lighting, dark atmosphere, dramatic shadows, mysterious, low key',
  },
  {
    name: 'Bright & Airy',
    category: 'Lifestyle',
    description: 'Light, fresh, optimistic aesthetic',
    lightingStyle: 'Soft diffused light, overexposed highlights, minimal shadows',
    colorGrading: 'Bright, pastel tones, lifted shadows, soft contrast',
    moodKeywords: 'fresh, optimistic, light, dreamy',
    technicalSettings: 'High key lighting, soft focus, clean whites',
    examplePromptSnippet: 'bright and airy, soft lighting, pastel tones, fresh, optimistic',
  },
  {
    name: 'Vintage Film',
    category: 'Artistic',
    description: 'Retro film photography look',
    lightingStyle: 'Natural light, soft shadows, nostalgic feel',
    colorGrading: 'Faded colors, film grain, warm highlights, cool shadows',
    moodKeywords: 'nostalgic, retro, timeless, analog',
    technicalSettings: 'Film grain, light leaks, vintage color palette',
    examplePromptSnippet: 'vintage film look, analog photography, film grain, nostalgic, faded colors',
  },
];

const CAMERA_ANGLES = [
  { name: 'Eye Level', description: 'Camera at subject eye level, natural perspective', promptSnippet: 'shot at eye level, natural perspective, direct engagement', category: 'Standard' },
  { name: 'Low Angle', description: 'Camera below subject, looking up', promptSnippet: 'low angle shot, looking up at subject, powerful and dominant', category: 'Dynamic' },
  { name: 'High Angle', description: 'Camera above subject, looking down', promptSnippet: 'high angle shot, looking down at subject, diminutive perspective', category: 'Dynamic' },
  { name: 'Bird\'s Eye', description: 'Directly overhead view', promptSnippet: 'bird\'s eye view, directly overhead, top-down perspective', category: 'Creative' },
  { name: 'Dutch Angle', description: 'Tilted camera for dramatic effect', promptSnippet: 'dutch angle, tilted frame, dynamic and dramatic composition', category: 'Creative' },
  { name: 'Over the Shoulder', description: 'Shot from behind one subject', promptSnippet: 'over the shoulder shot, depth and context, conversational framing', category: 'Narrative' },
  { name: 'Close-up', description: 'Tight framing on face or detail', promptSnippet: 'close-up shot, tight framing, intimate detail, facial features prominent', category: 'Portrait' },
  { name: 'Medium Shot', description: 'Waist-up framing', promptSnippet: 'medium shot, waist-up framing, balanced composition', category: 'Standard' },
  { name: 'Full Body', description: 'Complete figure in frame', promptSnippet: 'full body shot, complete figure visible, head to toe framing', category: 'Standard' },
  { name: 'Wide Shot', description: 'Subject with environment context', promptSnippet: 'wide shot, environmental context, subject in setting', category: 'Environmental' },
  { name: 'Extreme Close-up', description: 'Very tight on specific detail', promptSnippet: 'extreme close-up, macro detail, specific feature focus', category: 'Detail' },
  { name: 'Three-Quarter', description: 'Subject at 45-degree angle', promptSnippet: 'three-quarter view, 45-degree angle, dimensional portrait', category: 'Portrait' },
];

const EXPRESSIONS = [
  { name: 'Confident Smile', description: 'Warm, self-assured smile', promptSnippet: 'confident smile, warm expression, self-assured, approachable', intensity: 'Medium' },
  { name: 'Subtle Smile', description: 'Gentle, mysterious smile', promptSnippet: 'subtle smile, gentle expression, hint of amusement, mysterious', intensity: 'Low' },
  { name: 'Joyful Laugh', description: 'Genuine, happy laughter', promptSnippet: 'joyful laugh, genuine happiness, bright eyes, natural joy', intensity: 'High' },
  { name: 'Serious', description: 'Thoughtful, intense expression', promptSnippet: 'serious expression, thoughtful gaze, intense, contemplative', intensity: 'Medium' },
  { name: 'Playful', description: 'Fun, mischievous expression', promptSnippet: 'playful expression, mischievous smile, fun energy, lighthearted', intensity: 'Medium' },
  { name: 'Sultry', description: 'Alluring, confident gaze', promptSnippet: 'sultry expression, alluring gaze, confident, captivating', intensity: 'Medium' },
  { name: 'Surprised', description: 'Genuine surprise or wonder', promptSnippet: 'surprised expression, wide eyes, genuine wonder, amazed', intensity: 'High' },
  { name: 'Determined', description: 'Focused, strong expression', promptSnippet: 'determined expression, focused gaze, strong, resolute', intensity: 'High' },
  { name: 'Relaxed', description: 'Calm, peaceful expression', promptSnippet: 'relaxed expression, calm demeanor, peaceful, at ease', intensity: 'Low' },
  { name: 'Pensive', description: 'Lost in thought', promptSnippet: 'pensive expression, lost in thought, reflective, introspective', intensity: 'Low' },
  { name: 'Fierce', description: 'Powerful, commanding presence', promptSnippet: 'fierce expression, powerful gaze, commanding presence, intense', intensity: 'High' },
  { name: 'Soft', description: 'Gentle, tender expression', promptSnippet: 'soft expression, gentle gaze, tender, vulnerable', intensity: 'Low' },
];

const NEGATIVE_PROMPTS = [
  { category: 'Quality', content: 'blurry, low quality, pixelated, grainy, noisy, jpeg artifacts, compression artifacts', isBuiltIn: 1 },
  { category: 'Anatomy', content: 'deformed, distorted, disfigured, bad anatomy, wrong proportions, extra limbs, missing limbs, floating limbs, disconnected limbs, mutation, mutated, ugly, disgusting', isBuiltIn: 1 },
  { category: 'Face', content: 'bad face, ugly face, deformed face, asymmetrical face, cross-eyed, lazy eye, bad teeth, crooked teeth', isBuiltIn: 1 },
  { category: 'Hands', content: 'bad hands, wrong fingers, too many fingers, missing fingers, fused fingers, deformed hands, mutated hands', isBuiltIn: 1 },
  { category: 'Style', content: 'cartoon, anime, 3d render, cgi, illustration, painting, drawing, sketch, digital art, unrealistic', isBuiltIn: 1 },
  { category: 'Composition', content: 'cropped, out of frame, cut off, poorly framed, bad composition, watermark, signature, text, logo', isBuiltIn: 1 },
  { category: 'Lighting', content: 'overexposed, underexposed, bad lighting, harsh shadows, flat lighting, unnatural lighting', isBuiltIn: 1 },
  { category: 'General', content: 'nsfw, nude, naked, explicit, inappropriate, offensive, disturbing', isBuiltIn: 1 },
];

async function seed() {
  console.log('🦖 Starting Ultimate Edition seed...');
  
  const connection = await mysql.createConnection(DATABASE_URL);
  
  try {
    // Seed style presets
    console.log('🎨 Seeding style presets...');
    for (const preset of STYLE_PRESETS) {
      await connection.execute(
        'INSERT IGNORE INTO stylePresets (name, category, description, lightingStyle, colorGrading, moodKeywords, technicalSettings, examplePromptSnippet, isBuiltIn) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)',
        [preset.name, preset.category, preset.description, preset.lightingStyle, preset.colorGrading, preset.moodKeywords, preset.technicalSettings, preset.examplePromptSnippet]
      );
    }
    console.log(`✅ Seeded ${STYLE_PRESETS.length} style presets`);

    // Seed camera angles
    console.log('📷 Seeding camera angles...');
    for (const angle of CAMERA_ANGLES) {
      await connection.execute(
        'INSERT IGNORE INTO cameraAngles (name, description, promptSnippet, category) VALUES (?, ?, ?, ?)',
        [angle.name, angle.description, angle.promptSnippet, angle.category]
      );
    }
    console.log(`✅ Seeded ${CAMERA_ANGLES.length} camera angles`);

    // Seed expressions
    console.log('😊 Seeding expressions...');
    for (const expr of EXPRESSIONS) {
      await connection.execute(
        'INSERT IGNORE INTO expressions (name, description, promptSnippet, intensity) VALUES (?, ?, ?, ?)',
        [expr.name, expr.description, expr.promptSnippet, expr.intensity]
      );
    }
    console.log(`✅ Seeded ${EXPRESSIONS.length} expressions`);

    // Seed negative prompts
    console.log('🚫 Seeding negative prompts...');
    for (const neg of NEGATIVE_PROMPTS) {
      await connection.execute(
        'INSERT IGNORE INTO negativePrompts (category, content, isBuiltIn) VALUES (?, ?, ?)',
        [neg.category, neg.content, neg.isBuiltIn]
      );
    }
    console.log(`✅ Seeded ${NEGATIVE_PROMPTS.length} negative prompts`);

    console.log('🎉 Ultimate Edition seed complete!');
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  } finally {
    await connection.end();
  }

  process.exit(0);
}

seed();
