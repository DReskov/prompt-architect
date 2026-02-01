import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Palette, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface StylePresetSelectorProps {
  onSelect: (preset: {
    name: string;
    lightingStyle: string;
    colorGrading: string;
    moodKeywords: string;
    technicalSettings: string;
    examplePromptSnippet: string;
  }) => void;
  selectedPreset?: string;
}

export function StylePresetSelector({ onSelect, selectedPreset }: StylePresetSelectorProps) {
  const { data: presets, isLoading } = trpc.stylePresets.list.useQuery();

  if (isLoading) {
    return (
      <Card className="border-purple-500/30 bg-card/50 backdrop-blur">
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-purple-400" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-purple-500/30 bg-card/50 backdrop-blur">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Palette className="h-5 w-5 text-purple-400" />
          Style Presets
        </CardTitle>
        <CardDescription>
          Choose a photography style for your image
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {presets?.map((preset) => (
            <button
              key={preset.id}
              onClick={() => onSelect({
                name: preset.name,
                lightingStyle: preset.lightingStyle || "",
                colorGrading: preset.colorGrading || "",
                moodKeywords: preset.moodKeywords || "",
                technicalSettings: preset.technicalSettings || "",
                examplePromptSnippet: preset.examplePromptSnippet || "",
              })}
              className={cn(
                "relative p-4 rounded-lg border text-left transition-all",
                "hover:border-purple-500/50 hover:bg-purple-500/10",
                selectedPreset === preset.name
                  ? "border-purple-500 bg-purple-500/20"
                  : "border-border/50 bg-background/30"
              )}
            >
              {selectedPreset === preset.name && (
                <div className="absolute top-2 right-2">
                  <Check className="h-4 w-4 text-purple-400" />
                </div>
              )}
              <div className="space-y-1">
                <h4 className="font-medium text-sm">{preset.name}</h4>
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {preset.description}
                </p>
                <span className="inline-block text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300">
                  {preset.category}
                </span>
              </div>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
