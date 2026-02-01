// Seed script for v2.1 - Godzilla FINAL CUT
// Run with: node scripts/seed-final-cut.mjs

import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

async function seed() {
  const connection = await mysql.createConnection(DATABASE_URL);
  
  console.log('🦖 Seeding Godzilla FINAL CUT data...\n');

  // ============================================
  // LIGHTING SETUPS
  // ============================================
  console.log('💡 Seeding Lighting Setups...');
  
  const lightingSetups = [
    // Rembrandt Variations
    {
      name: 'Rembrandt with Softbox',
      category: 'rembrandt',
      description: 'Classic Rembrandt lighting with a softbox. Creates the iconic triangle of light on the shadowed cheek.',
      equipment: JSON.stringify(['One strobe', 'One lightstand', '60x90cm softbox']),
      keyLightPosition: '45 degrees to the side, slightly above eye level',
      fillLightPosition: null,
      modifiers: 'Softbox',
      effectDescription: 'Creates dramatic, painterly look with defined shadows and a triangle highlight on the cheek',
      bestFor: 'Classic portraits, dramatic headshots, artistic photography',
      promptSnippet: 'Rembrandt lighting with softbox, dramatic side lighting, triangle shadow on cheek, chiaroscuro effect, classic portrait lighting, single key light at 45 degrees',
      difficulty: 'beginner',
      isBuiltIn: 1
    },
    {
      name: 'Rembrandt with Beauty Dish',
      category: 'rembrandt',
      description: 'Rembrandt pattern using a beauty dish for slightly harder, more defined shadows.',
      equipment: JSON.stringify(['One strobe', 'One lightstand', 'Beauty dish with grid']),
      keyLightPosition: '45 degrees to the side, above eye level',
      fillLightPosition: null,
      modifiers: 'Beauty dish',
      effectDescription: 'More contrasty than softbox, with crisper shadow edges',
      bestFor: 'Fashion portraits, editorial, beauty photography',
      promptSnippet: 'Rembrandt lighting with beauty dish, defined shadows, contrasty portrait lighting, fashion editorial style, dramatic facial modeling',
      difficulty: 'intermediate',
      isBuiltIn: 1
    },
    // Butterfly Lighting
    {
      name: 'Butterfly (Paramount) Lighting',
      category: 'butterfly',
      description: 'Classic Hollywood glamour lighting. Light positioned directly above and in front of the subject.',
      equipment: JSON.stringify(['One strobe', 'One lightstand', 'Beauty dish or softbox']),
      keyLightPosition: 'Directly above camera, pointing down at 45 degrees',
      fillLightPosition: null,
      modifiers: 'Beauty dish or large softbox',
      effectDescription: 'Creates butterfly-shaped shadow under nose, flattering for most face shapes',
      bestFor: 'Beauty photography, glamour shots, fashion headshots',
      promptSnippet: 'Butterfly lighting, beauty dish above camera, glamour lighting, shadow under nose, even facial illumination, Hollywood glamour style, fashion photography lighting',
      difficulty: 'beginner',
      isBuiltIn: 1
    },
    {
      name: 'Clamshell Lighting',
      category: 'butterfly',
      description: 'Two-light setup with main light above and fill below, creating virtually shadow-free beauty lighting.',
      equipment: JSON.stringify(['Two strobes', 'Two lightstands', 'Two softboxes or beauty dishes']),
      keyLightPosition: 'Above camera, pointing down',
      fillLightPosition: 'Below camera, pointing up (at lower power)',
      modifiers: 'Two softboxes or beauty dish + reflector',
      effectDescription: 'Nearly shadow-free, wraps light around face beautifully',
      bestFor: 'Beauty photography, cosmetic ads, fashion editorials',
      promptSnippet: 'Clamshell lighting, beauty photography setup, soft wraparound light, above and below key lights, fashion editorial lighting, flawless skin illumination',
      difficulty: 'intermediate',
      isBuiltIn: 1
    },
    // Loop Lighting
    {
      name: 'Loop Lighting',
      category: 'loop',
      description: 'Versatile, flattering lighting with light at 30-45 degrees creating a small nose shadow.',
      equipment: JSON.stringify(['One strobe', 'One lightstand', 'Softbox or umbrella']),
      keyLightPosition: '30-45 degrees to the side, slightly above eye level',
      fillLightPosition: null,
      modifiers: 'Softbox or shoot-through umbrella',
      effectDescription: 'Creates small shadow from nose that loops toward the cheek without touching it',
      bestFor: 'General portraits, corporate headshots, family photos',
      promptSnippet: 'Loop lighting, soft shadows, natural portrait lighting, 30-degree key light angle, flattering facial lighting, professional headshot quality',
      difficulty: 'beginner',
      isBuiltIn: 1
    },
    // Split Lighting
    {
      name: 'Split Lighting',
      category: 'split',
      description: 'Dramatic lighting with light at 90 degrees, illuminating exactly half the face.',
      equipment: JSON.stringify(['One strobe', 'One lightstand', 'Any modifier']),
      keyLightPosition: '90 degrees to the side (directly beside subject)',
      fillLightPosition: null,
      modifiers: 'Softbox, grid, or bare bulb',
      effectDescription: 'Half the face lit, half in complete shadow - very dramatic',
      bestFor: 'Dramatic portraits, artistic shots, moody photography, film noir style',
      promptSnippet: 'Split lighting, half face illuminated, dramatic shadows, 90-degree side lighting, moody atmosphere, noir style, artistic portrait lighting',
      difficulty: 'beginner',
      isBuiltIn: 1
    },
    // Broad & Short Lighting
    {
      name: 'Broad Lighting',
      category: 'broad',
      description: 'Light falls on the side of face closest to camera, making face appear wider.',
      equipment: JSON.stringify(['One strobe', 'One lightstand', 'Softbox']),
      keyLightPosition: 'On the side of face turned toward camera',
      fillLightPosition: null,
      modifiers: 'Softbox',
      effectDescription: 'Illuminates the broader side of face, can make thin faces appear fuller',
      bestFor: 'Subjects with narrow faces, adding visual weight',
      promptSnippet: 'Broad lighting, illuminated near side of face, flattering for narrow faces, soft key light, professional portrait technique',
      difficulty: 'intermediate',
      isBuiltIn: 1
    },
    {
      name: 'Short Lighting',
      category: 'short',
      description: 'Light falls on the side of face turned away from camera, creating a slimming effect.',
      equipment: JSON.stringify(['One strobe', 'One lightstand', 'Softbox']),
      keyLightPosition: 'On the side of face turned away from camera',
      fillLightPosition: null,
      modifiers: 'Softbox',
      effectDescription: 'Creates more shadows on the face, slimming effect',
      bestFor: 'Subjects with round faces, creating depth and dimension',
      promptSnippet: 'Short lighting, shadowed near side of face, slimming portrait lighting, dimensional facial modeling, professional technique',
      difficulty: 'intermediate',
      isBuiltIn: 1
    },
    // High Key & Low Key
    {
      name: 'High Key Lighting',
      category: 'highkey',
      description: 'Bright, airy lighting with minimal shadows and often a white background.',
      equipment: JSON.stringify(['Two-four strobes', 'Multiple lightstands', 'Large softboxes', 'White backdrop']),
      keyLightPosition: 'Front, slightly above',
      fillLightPosition: 'Opposite side for fill, background lights',
      modifiers: 'Large softboxes, reflectors',
      effectDescription: 'Bright, clean, minimal shadows, overexposed background',
      bestFor: 'Commercial photography, beauty ads, fashion catalogs, clean aesthetic',
      promptSnippet: 'High key lighting, bright white background, minimal shadows, overexposed background, clean airy atmosphere, commercial photography style',
      difficulty: 'advanced',
      isBuiltIn: 1
    },
    {
      name: 'Low Key Lighting',
      category: 'lowkey',
      description: 'Dark, moody lighting with deep shadows and minimal fill.',
      equipment: JSON.stringify(['One strobe', 'One lightstand', 'Grid or snoot', 'Black backdrop']),
      keyLightPosition: 'Side or above, focused beam',
      fillLightPosition: 'None or minimal',
      modifiers: 'Grid, snoot, or barn doors',
      effectDescription: 'Dark, dramatic, lots of shadow, mysterious mood',
      bestFor: 'Artistic portraits, dramatic headshots, film noir, moody photography',
      promptSnippet: 'Low key lighting, dark dramatic shadows, single light source, moody atmosphere, artistic portrait, film noir style, chiaroscuro',
      difficulty: 'intermediate',
      isBuiltIn: 1
    },
    // Rim & Hair Light
    {
      name: 'Rim Lighting',
      category: 'rim',
      description: 'Backlight that creates a glowing outline around the subject.',
      equipment: JSON.stringify(['One-two strobes', 'Lightstands', 'Grids or barn doors']),
      keyLightPosition: 'Behind subject, pointing toward camera',
      fillLightPosition: 'Optional front fill',
      modifiers: 'Grid to control spill',
      effectDescription: 'Creates glowing edge/outline around subject, separates from background',
      bestFor: 'Dramatic portraits, fitness photography, silhouettes with detail',
      promptSnippet: 'Rim lighting, backlit subject, glowing outline, edge lighting, separation from background, dramatic backlighting effect',
      difficulty: 'intermediate',
      isBuiltIn: 1
    },
    {
      name: 'Three-Point Lighting',
      category: 'threepoint',
      description: 'Classic setup with key, fill, and hair/back light.',
      equipment: JSON.stringify(['Three strobes', 'Three lightstands', 'Softbox', 'Reflector or second softbox', 'Grid for hair light']),
      keyLightPosition: '45 degrees to one side',
      fillLightPosition: 'Opposite side, lower power',
      modifiers: 'Key: softbox, Fill: reflector or softbox, Hair: grid',
      effectDescription: 'Balanced, professional look with depth and separation',
      bestFor: 'Corporate headshots, professional portraits, video interviews',
      promptSnippet: 'Three-point lighting setup, key fill and hair light, professional portrait lighting, balanced illumination, corporate headshot quality, dimensional lighting',
      difficulty: 'intermediate',
      isBuiltIn: 1
    },
    // Natural Light
    {
      name: 'Golden Hour Natural Light',
      category: 'natural',
      description: 'Warm, soft natural light during the hour after sunrise or before sunset.',
      equipment: JSON.stringify(['Reflector (optional)']),
      keyLightPosition: 'Sun low on horizon',
      fillLightPosition: 'Reflector for fill if needed',
      modifiers: 'Natural diffusion from atmosphere',
      effectDescription: 'Warm, golden tones, soft shadows, magical quality',
      bestFor: 'Outdoor portraits, lifestyle photography, romantic shots',
      promptSnippet: 'Golden hour lighting, warm natural sunlight, soft golden tones, magic hour photography, romantic atmosphere, natural outdoor lighting',
      difficulty: 'beginner',
      isBuiltIn: 1
    },
    {
      name: 'Window Light',
      category: 'natural',
      description: 'Soft, directional natural light from a window.',
      equipment: JSON.stringify(['Large window', 'Reflector or white board (optional)']),
      keyLightPosition: 'Window to one side of subject',
      fillLightPosition: 'Reflector on opposite side',
      modifiers: 'Sheer curtains for diffusion',
      effectDescription: 'Soft, natural, painterly quality with gentle gradation',
      bestFor: 'Indoor portraits, lifestyle, intimate photography',
      promptSnippet: 'Window light portrait, soft natural illumination, painterly quality, gentle shadow gradation, indoor natural lighting, intimate atmosphere',
      difficulty: 'beginner',
      isBuiltIn: 1
    },
    // Creative/Colored
    {
      name: 'Colored Gel Lighting',
      category: 'creative',
      description: 'Using colored gels on lights for creative, artistic effects.',
      equipment: JSON.stringify(['Two strobes', 'Two lightstands', 'Color gels (typically complementary colors)']),
      keyLightPosition: 'One side',
      fillLightPosition: 'Opposite side with different color',
      modifiers: 'Color gels (e.g., blue and orange, purple and teal)',
      effectDescription: 'Dual-tone creative lighting, artistic color effects',
      bestFor: 'Creative portraits, music/band photography, artistic editorials',
      promptSnippet: 'Colored gel lighting, creative color effects, dual tone lighting, neon accent lights, artistic color grading, vibrant creative portrait',
      difficulty: 'intermediate',
      isBuiltIn: 1
    },
    {
      name: 'Ring Light',
      category: 'creative',
      description: 'Circular light that wraps around camera lens for even, shadow-free lighting.',
      equipment: JSON.stringify(['Ring light', 'Camera mount']),
      keyLightPosition: 'Around camera lens',
      fillLightPosition: null,
      modifiers: 'Built-in diffusion',
      effectDescription: 'Even, flat lighting with distinctive circular catchlights in eyes',
      bestFor: 'Beauty photography, makeup tutorials, social media content',
      promptSnippet: 'Ring light illumination, even facial lighting, circular catchlights in eyes, beauty photography style, shadow-free portrait, social media aesthetic',
      difficulty: 'beginner',
      isBuiltIn: 1
    }
  ];

  for (const setup of lightingSetups) {
    try {
      await connection.execute(
        `INSERT INTO lightingSetups (name, category, description, equipment, keyLightPosition, fillLightPosition, modifiers, effectDescription, bestFor, promptSnippet, difficulty, isBuiltIn) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE name=name`,
        [setup.name, setup.category, setup.description, setup.equipment, setup.keyLightPosition, setup.fillLightPosition, setup.modifiers, setup.effectDescription, setup.bestFor, setup.promptSnippet, setup.difficulty, setup.isBuiltIn]
      );
    } catch (e) {
      // Ignore duplicates
    }
  }
  console.log(`   ✅ ${lightingSetups.length} lighting setups seeded`);

  // ============================================
  // CAMERA BODIES
  // ============================================
  console.log('📷 Seeding Camera Bodies...');
  
  const cameraBodies = [
    {
      brand: 'Sony',
      model: 'A7R V',
      sensorType: 'full-frame',
      resolution: '61MP',
      bestFor: 'High-resolution portraits, commercial photography, fine detail work',
      keyFeatures: 'AI autofocus, incredible detail, excellent dynamic range',
      promptSnippet: 'shot with Sony A7R V, 61 megapixel resolution, exceptional detail, professional full-frame quality',
      isBuiltIn: 1
    },
    {
      brand: 'Sony',
      model: 'A7 IV',
      sensorType: 'full-frame',
      resolution: '33MP',
      bestFor: 'Versatile portraits, hybrid photo/video, events',
      keyFeatures: 'Great value, reliable autofocus, excellent low light',
      promptSnippet: 'shot with Sony A7 IV, full-frame sensor, professional quality, versatile imaging',
      isBuiltIn: 1
    },
    {
      brand: 'Canon',
      model: 'EOS R5',
      sensorType: 'full-frame',
      resolution: '45MP',
      bestFor: 'All-around excellence, portraits, fashion, events',
      keyFeatures: 'Fast autofocus, beautiful colors, excellent build',
      promptSnippet: 'shot with Canon EOS R5, 45 megapixel, stunning color science, professional mirrorless quality',
      isBuiltIn: 1
    },
    {
      brand: 'Canon',
      model: 'EOS R6 II',
      sensorType: 'full-frame',
      resolution: '24.2MP',
      bestFor: 'Low light photography, events, action portraits',
      keyFeatures: 'Excellent ISO performance, fast burst, reliable AF',
      promptSnippet: 'shot with Canon EOS R6 II, exceptional low light performance, fast professional camera',
      isBuiltIn: 1
    },
    {
      brand: 'Nikon',
      model: 'Z8',
      sensorType: 'full-frame',
      resolution: '45.7MP',
      bestFor: 'Professional portraits, commercial work, landscapes',
      keyFeatures: 'Excellent dynamic range, robust build, great colors',
      promptSnippet: 'shot with Nikon Z8, 45.7 megapixel, excellent dynamic range, professional Nikon quality',
      isBuiltIn: 1
    },
    {
      brand: 'Fujifilm',
      model: 'GFX 100S II',
      sensorType: 'medium-format',
      resolution: '102MP',
      bestFor: 'Fashion, commercial, fine art, maximum quality',
      keyFeatures: 'Incredible detail, beautiful color science, medium format depth',
      promptSnippet: 'shot with Fujifilm GFX 100S II, medium format sensor, 102 megapixel, exceptional detail and color depth',
      isBuiltIn: 1
    },
    {
      brand: 'Hasselblad',
      model: 'X2D 100C',
      sensorType: 'medium-format',
      resolution: '100MP',
      bestFor: 'Luxury fashion, fine art, highest quality commercial',
      keyFeatures: 'Legendary color, exceptional build, ultimate quality',
      promptSnippet: 'shot with Hasselblad X2D, medium format, 100 megapixel, legendary Hasselblad color science, ultimate image quality',
      isBuiltIn: 1
    },
    {
      brand: 'Leica',
      model: 'Q3',
      sensorType: 'full-frame',
      resolution: '60MP',
      bestFor: 'Street photography, documentary, lifestyle',
      keyFeatures: 'Fixed 28mm lens, exceptional build, classic rendering',
      promptSnippet: 'shot with Leica Q3, 60 megapixel, Leica rendering, documentary style, exceptional clarity',
      isBuiltIn: 1
    }
  ];

  for (const camera of cameraBodies) {
    try {
      await connection.execute(
        `INSERT INTO cameraBodies (brand, model, sensorType, resolution, bestFor, keyFeatures, promptSnippet, isBuiltIn) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE model=model`,
        [camera.brand, camera.model, camera.sensorType, camera.resolution, camera.bestFor, camera.keyFeatures, camera.promptSnippet, camera.isBuiltIn]
      );
    } catch (e) {
      // Ignore duplicates
    }
  }
  console.log(`   ✅ ${cameraBodies.length} camera bodies seeded`);

  // ============================================
  // LENSES
  // ============================================
  console.log('🔭 Seeding Lenses...');
  
  const lenses = [
    {
      focalLength: '24mm',
      maxAperture: 'f/1.4',
      lensType: 'prime',
      description: 'Ultra-wide prime for environmental and creative portraits',
      characteristics: 'Wide field of view, dramatic perspective, can distort features up close',
      bestFor: 'Environmental portraits, creative/artistic shots, architecture + person',
      apertureGuide: JSON.stringify({ 'environmental': 'f/2.8-4', 'artistic': 'f/1.4-2', 'group': 'f/5.6-8' }),
      promptSnippet: 'shot with 24mm wide angle lens, dramatic perspective, environmental context, creative wide-angle portrait',
      isBuiltIn: 1
    },
    {
      focalLength: '35mm',
      maxAperture: 'f/1.4',
      lensType: 'prime',
      description: 'Versatile wide prime for environmental and lifestyle portraits',
      characteristics: 'Natural perspective, shows context, great for storytelling',
      bestFor: 'Street photography, lifestyle, environmental portraits, documentary',
      apertureGuide: JSON.stringify({ 'street': 'f/2.8-5.6', 'lifestyle': 'f/1.8-2.8', 'environmental': 'f/4-8' }),
      promptSnippet: 'shot with 35mm lens, natural perspective, environmental portrait, street photography style, contextual storytelling',
      isBuiltIn: 1
    },
    {
      focalLength: '50mm',
      maxAperture: 'f/1.2',
      lensType: 'prime',
      description: 'The classic "nifty fifty" - natural perspective similar to human eye',
      characteristics: 'Natural field of view, versatile, affordable, slight perspective distortion up close',
      bestFor: 'General portraits, full-body shots, environmental portraits, beginners',
      apertureGuide: JSON.stringify({ 'headshot': 'f/1.8-2.8', 'full-body': 'f/2.8-4', 'environmental': 'f/4-8' }),
      promptSnippet: 'shot with 50mm lens, natural perspective, classic portrait focal length, versatile framing',
      isBuiltIn: 1
    },
    {
      focalLength: '85mm',
      maxAperture: 'f/1.4',
      lensType: 'prime',
      description: 'The "Portrait King" - ideal focal length for headshots and beauty',
      characteristics: 'Perfect compression, flattering perspective, beautiful bokeh, comfortable working distance',
      bestFor: 'Headshots, beauty photography, fashion portraits, professional portraits',
      apertureGuide: JSON.stringify({ 'headshot': 'f/1.4-2', 'beauty': 'f/1.8-2.8', 'fashion': 'f/2-4' }),
      promptSnippet: 'shot with 85mm f/1.4 lens, shallow depth of field, creamy bokeh, portrait compression, professional headshot quality',
      isBuiltIn: 1
    },
    {
      focalLength: '105mm',
      maxAperture: 'f/1.4',
      lensType: 'prime',
      description: 'Slightly longer portrait lens with excellent compression',
      characteristics: 'More compression than 85mm, excellent subject isolation, smooth bokeh',
      bestFor: 'Headshots, beauty, fashion close-ups',
      apertureGuide: JSON.stringify({ 'headshot': 'f/1.4-2', 'beauty': 'f/2-2.8', 'detail': 'f/2.8-4' }),
      promptSnippet: 'shot with 105mm lens, telephoto portrait compression, excellent subject isolation, smooth background blur',
      isBuiltIn: 1
    },
    {
      focalLength: '135mm',
      maxAperture: 'f/1.8',
      lensType: 'prime',
      description: 'The "Compression Master" - maximum background separation',
      characteristics: 'Strong compression, extreme bokeh, can flatten features, requires distance',
      bestFor: 'Fashion editorials, beauty close-ups, telephoto portraits',
      apertureGuide: JSON.stringify({ 'fashion': 'f/1.8-2.8', 'beauty': 'f/2-2.8', 'editorial': 'f/2.8-4' }),
      promptSnippet: 'shot with 135mm f/1.8 lens, telephoto compression, extremely shallow depth of field, smooth bokeh, fashion editorial style',
      isBuiltIn: 1
    },
    {
      focalLength: '70-200mm',
      maxAperture: 'f/2.8',
      lensType: 'zoom',
      description: 'Professional workhorse zoom for versatile portrait work',
      characteristics: 'Flexible focal range, consistent aperture, great compression at 200mm',
      bestFor: 'Events, weddings, sports portraits, variable distance shooting',
      apertureGuide: JSON.stringify({ 'events': 'f/2.8-4', 'portraits': 'f/2.8', 'groups': 'f/4-5.6' }),
      promptSnippet: 'shot with 70-200mm f/2.8 zoom lens, professional versatility, variable compression, event photography quality',
      isBuiltIn: 1
    },
    {
      focalLength: '200mm',
      maxAperture: 'f/2',
      lensType: 'prime',
      description: 'Extreme telephoto for maximum compression and isolation',
      characteristics: 'Maximum compression, extreme background blur, requires significant distance',
      bestFor: 'Fashion runway, sports portraits, wildlife-style portraits',
      apertureGuide: JSON.stringify({ 'fashion': 'f/2-2.8', 'sports': 'f/2.8-4', 'isolation': 'f/2' }),
      promptSnippet: 'shot with 200mm f/2 lens, extreme telephoto compression, maximum background blur, professional sports/fashion quality',
      isBuiltIn: 1
    }
  ];

  for (const lens of lenses) {
    try {
      await connection.execute(
        `INSERT INTO lenses (focalLength, maxAperture, lensType, description, characteristics, bestFor, apertureGuide, promptSnippet, isBuiltIn) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE focalLength=focalLength`,
        [lens.focalLength, lens.maxAperture, lens.lensType, lens.description, lens.characteristics, lens.bestFor, lens.apertureGuide, lens.promptSnippet, lens.isBuiltIn]
      );
    } catch (e) {
      // Ignore duplicates
    }
  }
  console.log(`   ✅ ${lenses.length} lenses seeded`);

  // ============================================
  // PROMPT TEMPLATES GALLERY
  // ============================================
  console.log('📚 Seeding Prompt Templates Gallery...');
  
  const promptTemplates = [
    {
      title: 'Fashion Week Street Style',
      category: 'Fashion',
      subcategory: 'Street Style',
      description: 'Capture the essence of Fashion Week with this street style template',
      fullPrompt: 'Ultra-realistic 8K professional street-style photography of the woman from the reference photo. She is walking confidently outside a major fashion show venue, wearing [OUTFIT]. The scene captures the energy of Fashion Week with photographers in the background, other stylish attendees, and luxury vehicles. Shot with Canon EOS R5 and 85mm f/1.4 lens, shallow depth of field, natural daylight with slight overcast for soft shadows. The woman maintains her exact facial features, skin tone, and expression from the reference. Professional fashion photography quality, editorial style, Vogue-worthy composition.',
      customizableFields: JSON.stringify(['OUTFIT']),
      difficulty: 'intermediate',
      estimatedQuality: 9,
      tags: JSON.stringify(['fashion', 'street style', 'editorial', 'urban']),
      isBuiltIn: 1,
      isFeatured: 1
    },
    {
      title: 'Tropical Beach Paradise',
      category: 'Travel',
      subcategory: 'Beach',
      description: 'Perfect for vacation and lifestyle content on tropical beaches',
      fullPrompt: 'Ultra-realistic 8K professional travel photography of the woman from the reference photo on a pristine tropical beach. She is [POSE] wearing [OUTFIT], with crystal-clear turquoise water and white sand in the background. Palm trees sway gently, and the golden hour sunlight creates warm, flattering tones. Shot with Sony A7R V and 35mm f/1.4 lens for environmental context. Natural golden hour lighting, slight lens flare from sun. The woman maintains her exact facial features and natural expression. Travel magazine quality, aspirational lifestyle aesthetic.',
      customizableFields: JSON.stringify(['POSE', 'OUTFIT']),
      difficulty: 'beginner',
      estimatedQuality: 9,
      tags: JSON.stringify(['travel', 'beach', 'tropical', 'lifestyle', 'vacation']),
      isBuiltIn: 1,
      isFeatured: 1
    },
    {
      title: 'Corporate Executive Portrait',
      category: 'Business',
      subcategory: 'Corporate',
      description: 'Professional corporate headshot for LinkedIn and business profiles',
      fullPrompt: 'Ultra-realistic 8K professional corporate portrait of the woman from the reference photo. She is seated in a modern executive office, wearing [OUTFIT], with a confident, approachable smile. The background shows subtle bokeh of a high-rise office with city views. Three-point lighting setup with soft key light, professional studio quality. Shot with Canon EOS R5 and 85mm f/1.8 lens at f/2.8 for sharp focus on face with gentle background blur. The woman maintains her exact facial features. LinkedIn-ready, Fortune 500 executive aesthetic.',
      customizableFields: JSON.stringify(['OUTFIT']),
      difficulty: 'beginner',
      estimatedQuality: 8,
      tags: JSON.stringify(['business', 'corporate', 'professional', 'headshot', 'linkedin']),
      isBuiltIn: 1,
      isFeatured: 1
    },
    {
      title: 'Cozy Coffee Shop Lifestyle',
      category: 'Lifestyle',
      subcategory: 'Cafe',
      description: 'Warm, inviting coffee shop scene for lifestyle content',
      fullPrompt: 'Ultra-realistic 8K lifestyle photography of the woman from the reference photo in a cozy, aesthetic coffee shop. She is [POSE] wearing [OUTFIT], holding a beautifully crafted latte. Warm ambient lighting from Edison bulbs, exposed brick walls, and plants in the background. Shot with Sony A7 IV and 50mm f/1.4 lens, shallow depth of field creating dreamy bokeh. Natural window light mixed with warm interior lighting. The woman maintains her exact facial features with a relaxed, genuine smile. Instagram-worthy, lifestyle blogger aesthetic.',
      customizableFields: JSON.stringify(['POSE', 'OUTFIT']),
      difficulty: 'beginner',
      estimatedQuality: 8,
      tags: JSON.stringify(['lifestyle', 'coffee', 'cozy', 'instagram', 'casual']),
      isBuiltIn: 1,
      isFeatured: 0
    },
    {
      title: 'Luxury Hotel Suite',
      category: 'Lifestyle',
      subcategory: 'Luxury',
      description: 'Glamorous hotel suite setting for luxury lifestyle content',
      fullPrompt: 'Ultra-realistic 8K luxury lifestyle photography of the woman from the reference photo in an opulent five-star hotel suite. She is [POSE] wearing [OUTFIT], surrounded by elegant furnishings, marble surfaces, and floor-to-ceiling windows with city skyline views. Soft, diffused natural light from large windows, supplemented by warm ambient lighting. Shot with Hasselblad X2D and 80mm f/1.9 lens for medium format quality. The woman maintains her exact facial features with an elegant, sophisticated expression. Luxury travel magazine quality, aspirational wealth aesthetic.',
      customizableFields: JSON.stringify(['POSE', 'OUTFIT']),
      difficulty: 'intermediate',
      estimatedQuality: 9,
      tags: JSON.stringify(['luxury', 'hotel', 'travel', 'glamour', 'lifestyle']),
      isBuiltIn: 1,
      isFeatured: 1
    },
    {
      title: 'Urban Night Portrait',
      category: 'Fashion',
      subcategory: 'Night',
      description: 'Dramatic nighttime urban portrait with city lights',
      fullPrompt: 'Ultra-realistic 8K urban night photography of the woman from the reference photo on a vibrant city street at night. She is [POSE] wearing [OUTFIT], illuminated by colorful neon signs, streetlights, and passing car lights creating light trails. Shot with Sony A7S III and 85mm f/1.4 lens at ISO 3200 for clean low-light performance. Rembrandt lighting from street lights, with colorful reflections on wet pavement. The woman maintains her exact facial features with a confident, mysterious expression. Cinematic night photography, Blade Runner aesthetic.',
      customizableFields: JSON.stringify(['POSE', 'OUTFIT']),
      difficulty: 'advanced',
      estimatedQuality: 9,
      tags: JSON.stringify(['night', 'urban', 'neon', 'cinematic', 'fashion']),
      isBuiltIn: 1,
      isFeatured: 1
    },
    {
      title: 'Fitness Studio Power Shot',
      category: 'Fitness',
      subcategory: 'Gym',
      description: 'Dynamic fitness portrait showcasing strength and athleticism',
      fullPrompt: 'Ultra-realistic 8K fitness photography of the woman from the reference photo in a modern, high-end gym. She is [POSE] wearing [OUTFIT], with professional gym equipment visible in the background. Dramatic rim lighting highlighting muscle definition, with a dark, moody atmosphere. Shot with Canon EOS R5 and 70-200mm f/2.8 at 135mm for compression. The woman maintains her exact facial features with a determined, powerful expression. Nike/Adidas campaign quality, athletic and empowering aesthetic.',
      customizableFields: JSON.stringify(['POSE', 'OUTFIT']),
      difficulty: 'intermediate',
      estimatedQuality: 8,
      tags: JSON.stringify(['fitness', 'gym', 'athletic', 'powerful', 'health']),
      isBuiltIn: 1,
      isFeatured: 0
    },
    {
      title: 'Autumn Park Portrait',
      category: 'Seasonal',
      subcategory: 'Fall',
      description: 'Warm autumn colors in a beautiful park setting',
      fullPrompt: 'Ultra-realistic 8K autumn portrait photography of the woman from the reference photo in a picturesque park during peak fall foliage. She is [POSE] wearing [OUTFIT], surrounded by vibrant orange, red, and golden leaves. Soft, diffused golden hour sunlight filtering through the trees creates a warm, magical atmosphere. Shot with Nikon Z8 and 85mm f/1.4 lens, shallow depth of field with beautiful bokeh of colorful leaves. The woman maintains her exact facial features with a warm, genuine smile. Seasonal editorial quality, cozy autumn aesthetic.',
      customizableFields: JSON.stringify(['POSE', 'OUTFIT']),
      difficulty: 'beginner',
      estimatedQuality: 9,
      tags: JSON.stringify(['autumn', 'fall', 'seasonal', 'nature', 'warm']),
      isBuiltIn: 1,
      isFeatured: 0
    },
    {
      title: 'Rooftop Sunset Glamour',
      category: 'Fashion',
      subcategory: 'Sunset',
      description: 'Stunning rooftop portrait with dramatic sunset backdrop',
      fullPrompt: 'Ultra-realistic 8K rooftop fashion photography of the woman from the reference photo on a luxury rooftop terrace at sunset. She is [POSE] wearing [OUTFIT], with a dramatic city skyline and vibrant sunset colors (orange, pink, purple) in the background. Golden hour backlighting creates a glowing rim light effect. Shot with Sony A7R V and 135mm f/1.8 lens for maximum compression and bokeh. The woman maintains her exact facial features with a confident, glamorous expression. High fashion editorial quality, aspirational lifestyle aesthetic.',
      customizableFields: JSON.stringify(['POSE', 'OUTFIT']),
      difficulty: 'intermediate',
      estimatedQuality: 10,
      tags: JSON.stringify(['sunset', 'rooftop', 'glamour', 'fashion', 'golden hour']),
      isBuiltIn: 1,
      isFeatured: 1
    },
    {
      title: 'Minimalist Studio Portrait',
      category: 'Fashion',
      subcategory: 'Studio',
      description: 'Clean, minimalist studio portrait with focus on the subject',
      fullPrompt: 'Ultra-realistic 8K minimalist studio portrait of the woman from the reference photo against a clean, seamless white/gray background. She is [POSE] wearing [OUTFIT]. Professional clamshell lighting setup with beauty dish above and reflector below for flawless, even illumination. Shot with Fujifilm GFX 100S II and 110mm f/2 lens for medium format quality. The woman maintains her exact facial features with [EXPRESSION]. High-end fashion campaign quality, clean minimalist aesthetic, focus entirely on subject.',
      customizableFields: JSON.stringify(['POSE', 'OUTFIT', 'EXPRESSION']),
      difficulty: 'beginner',
      estimatedQuality: 9,
      tags: JSON.stringify(['studio', 'minimalist', 'clean', 'fashion', 'professional']),
      isBuiltIn: 1,
      isFeatured: 0
    }
  ];

  for (const template of promptTemplates) {
    try {
      await connection.execute(
        `INSERT INTO promptTemplatesGallery (title, category, subcategory, description, fullPrompt, customizableFields, difficulty, estimatedQuality, tags, isBuiltIn, isFeatured) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE title=title`,
        [template.title, template.category, template.subcategory, template.description, template.fullPrompt, template.customizableFields, template.difficulty, template.estimatedQuality, template.tags, template.isBuiltIn, template.isFeatured]
      );
    } catch (e) {
      // Ignore duplicates
    }
  }
  console.log(`   ✅ ${promptTemplates.length} prompt templates seeded`);

  await connection.end();
  console.log('\n🦖 Godzilla FINAL CUT seeding complete! 🎬');
}

seed().catch(console.error);
