import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { 
  BookOpen, ChevronRight, ChevronLeft, X, 
  Sparkles, Dna, Wand2, Camera, Palette, 
  Copy, Image, Layers, CheckCircle2, Lightbulb, GitCompare, Aperture
} from "lucide-react";
import { cn } from "@/lib/utils";

interface TutorialStep {
  id: number;
  title: string;
  description: string;
  icon: React.ReactNode;
  tips: string[];
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    id: 1,
    title: "Welcome to Prompt Architect",
    description: "This powerful tool helps you create perfect prompts for AI image generation. Let's walk through the key features!",
    icon: <Sparkles className="h-8 w-8 text-purple-400" />,
    tips: [
      "All prompts are automatically formatted in English for best results",
      "You can input in Croatian or English - the output is always English",
      "Save your favorite prompts to the Library for quick access"
    ]
  },
  {
    id: 2,
    title: "Character DNA System",
    description: "Create a 'DNA profile' for your character to maintain consistency across all generated images.",
    icon: <Dna className="h-8 w-8 text-purple-400" />,
    tips: [
      "Define facial features, skin tone, hair color and style",
      "Set one character as 'default' to auto-include in all prompts",
      "The AI generates an Identity Preservation Clause automatically"
    ]
  },
  {
    id: 3,
    title: "Quick Scene Builder",
    description: "Build scenes visually by selecting location, time of day, atmosphere, and color scheme from dropdowns.",
    icon: <Wand2 className="h-8 w-8 text-purple-400" />,
    tips: [
      "Choose from 12 pre-defined locations",
      "Select lighting conditions (Golden Hour, Blue Hour, etc.)",
      "Pick an atmosphere that matches your vision"
    ]
  },
  {
    id: 4,
    title: "Style Presets & Camera Angles",
    description: "Apply professional photography styles and camera angles with one click.",
    icon: <Camera className="h-8 w-8 text-purple-400" />,
    tips: [
      "8 style presets: Cinematic, Editorial, Street Style, Glamour...",
      "12 camera angles: Eye Level, Low Angle, Dutch Angle...",
      "12 facial expressions to choose from"
    ]
  },
  {
    id: 5,
    title: "Professional Lighting Setups",
    description: "Choose from 16 professional lighting patterns used by photographers worldwide.",
    icon: <Lightbulb className="h-8 w-8 text-yellow-400" />,
    tips: [
      "Rembrandt, Butterfly, Split, Loop, and more lighting styles",
      "Visual diagram shows light positions relative to subject",
      "Equipment recommendations for each setup (softbox, beauty dish, etc.)",
      "Automatic prompt snippets for perfect lighting descriptions"
    ]
  },
  {
    id: 6,
    title: "Camera & Lens Selection",
    description: "Select professional cameras and lenses for authentic photography look.",
    icon: <Aperture className="h-8 w-8 text-blue-400" />,
    tips: [
      "8 professional cameras: Sony A7R V, Canon R5, Hasselblad X2D...",
      "8 lens options: 24mm wide to 135mm portrait",
      "Aperture recommendations for different scenarios",
      "Technical specs automatically added to your prompt"
    ]
  },
  {
    id: 7,
    title: "The 6-Section Structure",
    description: "Every prompt follows our proven structure for maximum quality and consistency.",
    icon: <Layers className="h-8 w-8 text-purple-400" />,
    tips: [
      "1. Core Scene - Main action and setting",
      "2. Identity Preservation - Character consistency",
      "3. Outfit & Accessories - Detailed clothing",
      "4. Lighting & Atmosphere - Mood and light",
      "5. Background & Environment - Setting details",
      "6. Technical Specs - Camera and quality settings"
    ]
  },
  {
    id: 8,
    title: "Make it Better & Compare",
    description: "Refine your prompts with AI and see exactly what changed.",
    icon: <GitCompare className="h-8 w-8 text-green-400" />,
    tips: [
      "Click 'Make it Better' to enhance any prompt",
      "Side-by-side comparison shows additions in green, removals in red",
      "Accept or revert changes with one click",
      "Generate 3-5 variations of the same concept"
    ]
  },
  {
    id: 9,
    title: "Batch Generation",
    description: "Create multiple prompts at once for planning content series or campaigns.",
    icon: <Image className="h-8 w-8 text-purple-400" />,
    tips: [
      "Enter up to 10 scenes at once",
      "All prompts maintain character consistency",
      "Perfect for planning Instagram content"
    ]
  },
  {
    id: 10,
    title: "Prompt Templates Gallery",
    description: "Browse curated, proven prompts organized by category.",
    icon: <Palette className="h-8 w-8 text-pink-400" />,
    tips: [
      "Fashion Week, Beach Vacation, Business Meeting templates",
      "One-click to use any template as starting point",
      "All templates follow the 6-section structure"
    ]
  },
  {
    id: 11,
    title: "Copy, Export & Use",
    description: "Copy your generated prompt and use it anywhere.",
    icon: <Copy className="h-8 w-8 text-purple-400" />,
    tips: [
      "One-click copy to clipboard",
      "'Open in Gemini' button for direct use",
      "Save prompts to your Library",
      "Export as PDF, JSON, or CSV"
    ]
  }
];

interface TutorialProps {
  onComplete?: () => void;
  onDismiss?: () => void;
}

export function Tutorial({ onComplete, onDismiss }: TutorialProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  const step = TUTORIAL_STEPS[currentStep];
  const progress = ((currentStep + 1) / TUTORIAL_STEPS.length) * 100;
  const isLastStep = currentStep === TUTORIAL_STEPS.length - 1;

  const handleNext = () => {
    if (isLastStep) {
      onComplete?.();
      setIsVisible(false);
    } else {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleDismiss = () => {
    onDismiss?.();
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <Card className="w-full max-w-lg border-purple-500/30 bg-card/95 backdrop-blur">
        <CardHeader className="relative">
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-4 top-4"
            onClick={handleDismiss}
          >
            <X className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-full bg-purple-500/20">
              {step.icon}
            </div>
            <div>
              <CardTitle className="text-lg">{step.title}</CardTitle>
              <CardDescription>Step {currentStep + 1} of {TUTORIAL_STEPS.length}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress value={progress} className="h-2" />
          
          <p className="text-muted-foreground">
            {step.description}
          </p>

          <div className="space-y-2">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-purple-400" />
              Tips:
            </h4>
            <ul className="space-y-2">
              {step.tips.map((tip, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex justify-between pt-4">
            <Button
              variant="outline"
              onClick={handlePrev}
              disabled={currentStep === 0}
            >
              <ChevronLeft className="mr-2 h-4 w-4" />
              Previous
            </Button>
            <Button
              onClick={handleNext}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              {isLastStep ? (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Get Started
                </>
              ) : (
                <>
                  Next
                  <ChevronRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </div>

          {/* Step Indicators */}
          <div className="flex justify-center gap-1.5 pt-2">
            {TUTORIAL_STEPS.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentStep(index)}
                className={cn(
                  "w-2 h-2 rounded-full transition-all",
                  index === currentStep
                    ? "bg-purple-500 w-4"
                    : index < currentStep
                    ? "bg-purple-500/50"
                    : "bg-muted"
                )}
              />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Compact tutorial button for header
export function TutorialButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={onClick}
      className="gap-2"
    >
      <BookOpen className="h-4 w-4" />
      <span className="hidden sm:inline">Tutorial</span>
    </Button>
  );
}
