import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Ban, Sparkles, Loader2, Copy, Check } from "lucide-react";
import { toast } from "sonner";

interface NegativePromptGeneratorProps {
  sceneDescription?: string;
  onGenerate?: (negativePrompt: string) => void;
}

export function NegativePromptGenerator({ sceneDescription, onGenerate }: NegativePromptGeneratorProps) {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([
    "Quality", "Anatomy", "Face", "Hands", "Style"
  ]);
  const [customNegative, setCustomNegative] = useState("");
  const [generatedNegative, setGeneratedNegative] = useState("");
  const [copied, setCopied] = useState(false);

  const { data: builtInNegatives } = trpc.negativePrompts.list.useQuery();
  const generateMutation = trpc.negativePrompts.generate.useMutation({
    onSuccess: (data) => {
      setGeneratedNegative(String(data.negativePrompt));
      onGenerate?.(String(data.negativePrompt));
      toast.success("Negative prompt generated!");
    },
    onError: () => {
      toast.error("Failed to generate negative prompt");
    },
  });

  const toggleCategory = (category: string) => {
    setSelectedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const buildNegativePrompt = () => {
    const parts: string[] = [];
    
    // Add selected built-in categories
    builtInNegatives?.forEach(neg => {
      if (selectedCategories.includes(neg.category || "")) {
        parts.push(neg.content);
      }
    });
    
    // Add custom negative
    if (customNegative.trim()) {
      parts.push(customNegative.trim());
    }
    
    const combined = parts.join(", ");
    setGeneratedNegative(combined);
    onGenerate?.(combined);
    toast.success("Negative prompt built!");
  };

  const handleAIGenerate = () => {
    if (!sceneDescription) {
      toast.error("Please provide a scene description first");
      return;
    }
    generateMutation.mutate({ sceneDescription });
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(generatedNegative);
    setCopied(true);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const categories = Array.from(new Set(builtInNegatives?.map(n => n.category).filter(Boolean) || []));

  return (
    <Card className="border-purple-500/30 bg-card/50 backdrop-blur">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Ban className="h-5 w-5 text-red-400" />
          Negative Prompt
        </CardTitle>
        <CardDescription>
          Specify what you do NOT want in your image
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Category Selection */}
        <div className="space-y-2">
          <Label className="text-sm">Include Categories:</Label>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <label
                key={category}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-border/50 bg-background/30 cursor-pointer hover:bg-purple-500/10 transition-colors"
              >
                <Checkbox
                  checked={selectedCategories.includes(category || "")}
                  onCheckedChange={() => toggleCategory(category || "")}
                />
                <span className="text-sm">{category}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Custom Negative */}
        <div className="space-y-2">
          <Label>Custom Exclusions:</Label>
          <Textarea
            value={customNegative}
            onChange={(e) => setCustomNegative(e.target.value)}
            placeholder="Add your own exclusions, comma-separated..."
            className="bg-background/50 min-h-[60px]"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button
            onClick={buildNegativePrompt}
            variant="outline"
            className="flex-1"
          >
            Build from Selection
          </Button>
          <Button
            onClick={handleAIGenerate}
            disabled={generateMutation.isPending || !sceneDescription}
            className="flex-1 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700"
          >
            {generateMutation.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="mr-2 h-4 w-4" />
            )}
            AI Generate
          </Button>
        </div>

        {/* Generated Result */}
        {generatedNegative && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Generated Negative Prompt:</Label>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopy}
                className="h-8"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-muted-foreground">
              {generatedNegative}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
