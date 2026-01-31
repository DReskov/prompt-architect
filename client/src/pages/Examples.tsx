import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Copy, Check, Sparkles, ArrowLeft, ChevronDown, ChevronUp } from "lucide-react";
import { Link } from "wouter";

const EXAMPLE_PROMPTS = [
  {
    id: 1,
    title: "Manhattan Business Woman",
    input: "Woman in elegant pink business suit, walking down Manhattan street, sunny day",
    prompt: `**The Core Scene:**
Ultra-realistic 8K professional street-style photograph of an elegant woman walking confidently down a main street in Manhattan. She is captured mid-stride, body angled slightly toward the camera, with a determined and focused expression. The dynamic energy of New York City surrounds her.

**Identity Preservation Clause:**
Face, facial features, and hair must remain exactly identical to the uploaded reference photo — no changes to face shape, features, hair color, or length. Expression, skin tone, eyes, lips, brows, and hair must be fully preserved with maximum realism.

**Outfit & Accessories:**
She wears an elegant, sharply tailored business suit in a dusty rose or blush pink color. The blazer is single-breasted and fitted at the waist. The matching trousers are straight-leg or slightly flared. Underneath the blazer, a simple white silk or satin camisole is visible. She carries a structured leather tote bag in a neutral color (like beige or black) in the crook of her arm. On her wrist, a delicate gold watch.

**Lighting & Atmosphere:**
Bright, clear sunlight from a high angle, characteristic of a sunny day in the city. This creates sharp, defined shadows on the pavement and strong highlights on her suit, hair, and the surrounding vehicles. The mood is energetic, professional, and sophisticated.

**Background & Environment:**
A bustling Manhattan street, possibly 5th Avenue or a similar iconic location. Yellow New York City taxis are clearly visible in the traffic, some blurred with motion. Crowds of diverse people walk on the sidewalks in the background, creating a sense of a living, breathing city. The sky above is a clear, bright blue. The background has a natural depth of field (bokeh), keeping the focus firmly on the woman while maintaining the unmistakable NYC context.

**Technical Specifications:**
Maximum photorealism, 8K ultra-realistic quality, high gloss on reflective surfaces, and extreme sharpness. Shot to look like it was taken with a professional DSLR camera using a prime lens (e.g., 85mm, f/2.2). Rule: No cinematic filters, no artificial stylization, no distortions — true-to-life ultra-realism is the only goal.`,
  },
  {
    id: 2,
    title: "Tokyo Night Rider",
    input: "Woman in black leather jacket on a motorcycle, night Tokyo, neon lights",
    prompt: `**The Core Scene:**
Ultra-realistic 8K professional photograph of a confident woman seated straddling a powerful, sleek motorcycle. She is captured in a dynamic, slightly forward-leaning pose, ready for action, with a determined gaze and confident smile. She is the central focus of the image.

**Identity Preservation Clause:**
Face, facial features, and hair must remain exactly identical to the uploaded reference photo — no changes to face shape, features, hair color, or length. Expression, skin tone, eyes, lips, brows, and hair must be fully preserved with maximum realism.

**Outfit & Accessories:**
She is dressed in a rugged, form-fitting black leather motorcycle jacket with detailed stitching and metallic zippers, over a dark, fitted top. Complementing dark, durable motorcycle pants and sturdy, low-profile black boots. Small diamond stud earrings are visible.

**Lighting & Atmosphere:**
Dynamic urban nighttime lighting, dominated by the vibrant glow of neon signs and diverse streetlights, casting colorful reflections and strong contrasts. The atmosphere is energetic, slightly mysterious, and bustling, characteristic of a lively metropolis after dark.

**Background & Environment:**
A hyper-realistic, slightly depth-blurred background depicting a busy Tokyo street at night. Illuminated skyscrapers, traditional Japanese signage in neon lights, and streaks of vehicle lights indicate motion and a vibrant urban environment. The setting is clearly a modern, high-energy cityscape.

**Technical Specifications:**
Maximum photorealism, 8K ultra-realistic quality, high gloss on reflective surfaces (especially the motorcycle and leather), and extreme sharpness. Shot to look like it was taken with a professional DSLR camera using a prime lens (e.g., 85mm, f/2.2). Rule: No cinematic filters, no artificial stylization, no distortions — true-to-life ultra-realism is the only goal.`,
  },
  {
    id: 3,
    title: "Parisian Café Evening",
    input: "Woman in red dress sitting at a café terrace in Paris, evening, drinking coffee",
    prompt: `**The Core Scene:**
Ultra-realistic 8K professional photograph of an elegant woman sitting at a small, round café table on a Parisian terrace. She is holding a small espresso cup, looking slightly off-camera with a thoughtful, serene expression. The romantic atmosphere of Paris at dusk envelops the scene.

**Identity Preservation Clause:**
Face, facial features, and hair must remain exactly identical to the uploaded reference photo — no changes to face shape, features, hair color, or length. Expression, skin tone, eyes, lips, brows, and hair must be fully preserved with maximum realism.

**Outfit & Accessories:**
She wears a vibrant, deep red silk cocktail dress with thin straps that drapes elegantly. A delicate gold necklace with a small pendant is visible around her neck. A small, black clutch bag rests on the table beside her. Her nails are painted a classic red to match the dress.

**Lighting & Atmosphere:**
Soft, warm evening light, characteristic of a Parisian street at dusk (golden hour transitioning to blue hour). The mood is romantic, sophisticated, and calm. Subtle light sources from nearby street lamps and café interior create a beautiful rim-light effect on her hair and shoulders.

**Background & Environment:**
The background features a classic Parisian street with Haussmann-style buildings, ornate iron balconies, and a few blurred bistro chairs and tables. Perhaps a glimpse of the Eiffel Tower in the far distance, softly lit. The focus is firmly on the woman, with a natural depth of field (bokeh) blurring the background while maintaining the unmistakable Parisian ambiance.

**Technical Specifications:**
Maximum photorealism, 8K ultra-realistic quality, high gloss on reflective surfaces (like the coffee cup and silk dress), and extreme sharpness. Shot to look like it was taken with a professional DSLR camera using a prime lens (e.g., 85mm, f/1.8). Rule: No cinematic filters, no artificial stylization, no distortions — true-to-life ultra-realism is the only goal.`,
  },
  {
    id: 4,
    title: "Winter Fur Coat",
    input: "Woman in luxurious brown fur coat, snowy European street, winter morning",
    prompt: `**The Core Scene:**
Ultra-realistic 8K professional photograph of an elegant woman standing on a snow-covered European cobblestone street. She is captured in a relaxed yet poised stance, perhaps adjusting her coat or looking toward a shop window. Light snowflakes are gently falling around her.

**Identity Preservation Clause:**
Face, facial features, and hair must remain exactly identical to the uploaded reference photo — no changes to face shape, features, hair color, or length. Expression, skin tone, eyes, lips, brows, and hair must be fully preserved with maximum realism.

**Outfit & Accessories:**
A luxurious, full-length dark brown natural fur coat is draped elegantly over her shoulders, with visible texture and depth in the fur. Underneath, a cream-colored cashmere turtleneck sweater is visible. She wears fitted dark jeans tucked into knee-high brown leather boots. Black leather gloves protect her hands, and a matching leather handbag hangs from her arm.

**Lighting & Atmosphere:**
Soft, diffused winter morning light filtering through overcast skies. The light creates a gentle, even illumination with subtle shadows. The atmosphere is serene, elegant, and cozy despite the cold. Visible breath vapor adds to the winter realism.

**Background & Environment:**
A picturesque European street (reminiscent of Prague, Vienna, or Zurich) with historic architecture, snow-dusted rooftops, and warm lights glowing from shop windows. Fresh snow covers the ground and clings to window ledges. The background has a natural depth of field (bokeh), keeping the focus on the woman while establishing the winter wonderland setting.

**Technical Specifications:**
Maximum photorealism, 8K ultra-realistic quality, incredible detail in the fur texture, and extreme sharpness. Shot to look like it was taken with a professional DSLR camera using a prime lens (e.g., 85mm, f/2.0). Rule: No cinematic filters, no artificial stylization, no distortions — true-to-life ultra-realism is the only goal.`,
  },
];

export default function Examples() {
  const [copied, setCopied] = useState<number | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);

  const handleCopy = async (id: number, prompt: string) => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(id);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(null), 2000);
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  };

  const toggleExpand = (id: number) => {
    setExpanded(expanded === id ? null : id);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold gradient-text">Prompt Architect</span>
          </Link>
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Generator
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-6 md:py-10">
        <div className="mb-8 text-center">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            Example <span className="gradient-text">Prompts</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            See how simple inputs transform into detailed, structured prompts that produce stunning results with Nano Banana.
          </p>
        </div>

        <div className="grid gap-6">
          {EXAMPLE_PROMPTS.map((example) => (
            <Card key={example.id} className="bg-card border-border overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <CardTitle className="text-xl mb-2">{example.title}</CardTitle>
                    <CardDescription className="text-base">
                      <span className="font-medium text-foreground">Input:</span> {example.input}
                    </CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopy(example.id, example.prompt)}
                    className="flex-shrink-0"
                  >
                    {copied === example.id ? (
                      <>
                        <Check className="h-4 w-4 mr-2 text-green-500" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 mr-2" />
                        Copy
                      </>
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-secondary/50 rounded-lg overflow-hidden">
                  <div
                    className={`p-4 md:p-6 transition-all duration-300 ${
                      expanded === example.id ? "max-h-none" : "max-h-[200px] overflow-hidden"
                    }`}
                  >
                    <pre className="whitespace-pre-wrap text-sm md:text-base font-mono leading-relaxed text-foreground">
                      {example.prompt}
                    </pre>
                  </div>
                  <button
                    onClick={() => toggleExpand(example.id)}
                    className="w-full py-3 px-4 bg-secondary/80 hover:bg-secondary transition-colors flex items-center justify-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
                  >
                    {expanded === example.id ? (
                      <>
                        <ChevronUp className="h-4 w-4" />
                        Show Less
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-4 w-4" />
                        Show Full Prompt
                      </>
                    )}
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* CTA Section */}
        <div className="mt-12 text-center">
          <Card className="bg-gradient-to-r from-primary/20 to-accent/20 border-primary/30">
            <CardContent className="py-8">
              <h2 className="text-2xl font-bold mb-4">Ready to create your own?</h2>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                Transform your ideas into perfect prompts with just a few words.
              </p>
              <Link href="/">
                <Button size="lg" className="glow-primary">
                  <Sparkles className="h-5 w-5 mr-2" />
                  Start Creating
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-12">
        <div className="container py-6 text-center text-sm text-muted-foreground">
          <p>Prompt Architect — Create perfect prompts for AI image generation</p>
        </div>
      </footer>
    </div>
  );
}
