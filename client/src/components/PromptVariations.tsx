import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { Shuffle, Loader2, Copy, Check, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface PromptVariationsProps {
  basePrompt: string;
  onSelectVariation?: (variation: string) => void;
}

export function PromptVariations({ basePrompt, onSelectVariation }: PromptVariationsProps) {
  const [count, setCount] = useState(3);
  const [variations, setVariations] = useState<string[]>([]);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const generateMutation = trpc.variations.generate.useMutation({
    onSuccess: (data) => {
      setVariations(data.variations);
      toast.success(`Generated ${data.variations.length} variations!`);
    },
    onError: () => {
      toast.error("Failed to generate variations");
    },
  });

  const handleGenerate = () => {
    if (!basePrompt.trim()) {
      toast.error("Please generate a base prompt first");
      return;
    }
    generateMutation.mutate({ basePrompt, count });
  };

  const handleCopy = async (index: number, variation: string) => {
    await navigator.clipboard.writeText(variation);
    setCopiedIndex(index);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <Card className="border-purple-500/30 bg-card/50 backdrop-blur">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shuffle className="h-5 w-5 text-purple-400" />
          Prompt Variations
        </CardTitle>
        <CardDescription>
          Generate multiple variations of your prompt
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Count Slider */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>Number of Variations</Label>
            <span className="text-sm font-medium text-purple-400">{count}</span>
          </div>
          <Slider
            value={[count]}
            onValueChange={([value]) => setCount(value)}
            min={2}
            max={5}
            step={1}
            className="w-full"
          />
        </div>

        {/* Generate Button */}
        <Button
          onClick={handleGenerate}
          disabled={generateMutation.isPending || !basePrompt}
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
        >
          {generateMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating {count} Variations...
            </>
          ) : (
            <>
              <Shuffle className="mr-2 h-4 w-4" />
              Generate {count} Variations
            </>
          )}
        </Button>

        {/* Variations List */}
        {variations.length > 0 && (
          <div className="space-y-3 pt-2">
            <Label>Generated Variations:</Label>
            {variations.map((variation, index) => (
              <div
                key={index}
                className={cn(
                  "rounded-lg border transition-all",
                  expandedIndex === index
                    ? "border-purple-500/50 bg-purple-500/10"
                    : "border-border/50 bg-background/30"
                )}
              >
                <div className="flex items-center justify-between p-3">
                  <button
                    onClick={() => setExpandedIndex(expandedIndex === index ? null : index)}
                    className="flex items-center gap-2 text-left flex-1"
                  >
                    <span className="w-6 h-6 rounded-full bg-purple-500/20 flex items-center justify-center text-xs font-medium">
                      {index + 1}
                    </span>
                    <span className="text-sm font-medium">Variation {index + 1}</span>
                    {expandedIndex === index ? (
                      <ChevronUp className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    )}
                  </button>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopy(index, variation)}
                    >
                      {copiedIndex === index ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onSelectVariation?.(variation)}
                    >
                      Use This
                    </Button>
                  </div>
                </div>
                {expandedIndex === index && (
                  <div className="px-3 pb-3">
                    <div className="p-3 rounded bg-background/50 text-sm text-muted-foreground whitespace-pre-wrap">
                      {variation}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
