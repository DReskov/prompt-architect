import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Lightbulb, Star, Info, ChevronDown, ChevronUp } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { LightingDiagram } from "./LightingDiagram";
import { cn } from "@/lib/utils";

interface LightingSetupSelectorProps {
  onSelect: (promptSnippet: string, setupName: string) => void;
  selectedSetup?: string;
}

const categoryLabels: Record<string, string> = {
  rembrandt: "Rembrandt",
  butterfly: "Butterfly/Clamshell",
  loop: "Loop",
  split: "Split",
  broad: "Broad",
  short: "Short",
  highkey: "High Key",
  lowkey: "Low Key",
  rim: "Rim/Edge",
  threepoint: "Three-Point",
  natural: "Natural Light",
  creative: "Creative/Colored",
};

const categoryIcons: Record<string, string> = {
  rembrandt: "🎨",
  butterfly: "🦋",
  loop: "🔄",
  split: "◐",
  broad: "☀️",
  short: "🌓",
  highkey: "⬜",
  lowkey: "⬛",
  rim: "✨",
  threepoint: "🔺",
  natural: "🌅",
  creative: "🌈",
};

export function LightingSetupSelector({ onSelect, selectedSetup }: LightingSetupSelectorProps) {
  const [expandedSetup, setExpandedSetup] = useState<number | null>(null);
  const [activeCategory, setActiveCategory] = useState("all");
  
  const { data: setups, isLoading } = trpc.lighting.list.useQuery();

  if (isLoading) {
    return (
      <Card className="bg-card/50 backdrop-blur">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Lightbulb className="h-5 w-5 text-yellow-500" />
            Lighting Setup
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-pulse text-muted-foreground">Loading lighting setups...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const categories = setups ? Array.from(new Set(setups.map((s: any) => s.category))) as string[] : [];
  const filteredSetups = activeCategory === "all" 
    ? setups 
    : setups?.filter((s: any) => s.category === activeCategory);

  const getDifficultyColor = (difficulty: string | null) => {
    switch (difficulty) {
      case "beginner": return "bg-green-500/20 text-green-400 border-green-500/30";
      case "intermediate": return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
      case "advanced": return "bg-red-500/20 text-red-400 border-red-500/30";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <Card className="bg-card/50 backdrop-blur">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Lightbulb className="h-5 w-5 text-yellow-500" />
          Lighting Setup
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Category Tabs */}
        <ScrollArea className="w-full">
          <div className="flex gap-2 pb-2">
            <Button
              variant={activeCategory === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveCategory("all")}
              className="shrink-0"
            >
              All
            </Button>
            {categories.map(cat => (
              <Button
                key={cat}
                variant={activeCategory === cat ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveCategory(cat)}
                className="shrink-0"
              >
                {categoryIcons[cat]} {categoryLabels[cat] || cat}
              </Button>
            ))}
          </div>
        </ScrollArea>

        {/* Setups List */}
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-3">
            {filteredSetups?.map((setup: any) => (
              <div
                key={setup.id}
                className={cn(
                  "rounded-lg border p-4 transition-all cursor-pointer",
                  selectedSetup === setup.name
                    ? "border-primary bg-primary/10"
                    : "border-border hover:border-primary/50 hover:bg-accent/50"
                )}
                onClick={() => onSelect(setup.promptSnippet, setup.name)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xl">{categoryIcons[setup.category]}</span>
                      <h4 className="font-semibold">{setup.name}</h4>
                      {setup.difficulty && (
                        <Badge variant="outline" className={getDifficultyColor(setup.difficulty)}>
                          {setup.difficulty}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                      {setup.description}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="shrink-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      setExpandedSetup(expandedSetup === setup.id ? null : setup.id);
                    }}
                  >
                    {expandedSetup === setup.id ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </Button>
                </div>

                {/* Expanded Details */}
                {expandedSetup === setup.id && (
                  <div className="mt-4 pt-4 border-t border-border/50 space-y-3 text-sm">
                    {setup.effectDescription && (
                      <div>
                        <span className="font-medium text-primary">Effect:</span>
                        <p className="text-muted-foreground">{setup.effectDescription}</p>
                      </div>
                    )}
                    
                    {setup.equipment && (
                      <div>
                        <span className="font-medium text-primary">Equipment:</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {JSON.parse(setup.equipment).map((item: string, i: number) => (
                            <Badge key={i} variant="secondary" className="text-xs">
                              {item}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {setup.keyLightPosition && (
                      <div>
                        <span className="font-medium text-primary">Key Light:</span>
                        <p className="text-muted-foreground">{setup.keyLightPosition}</p>
                      </div>
                    )}

                    {setup.fillLightPosition && (
                      <div>
                        <span className="font-medium text-primary">Fill Light:</span>
                        <p className="text-muted-foreground">{setup.fillLightPosition}</p>
                      </div>
                    )}

                    {setup.modifiers && (
                      <div>
                        <span className="font-medium text-primary">Modifiers:</span>
                        <p className="text-muted-foreground">{setup.modifiers}</p>
                      </div>
                    )}

                    {setup.bestFor && (
                      <div>
                        <span className="font-medium text-primary">Best For:</span>
                        <p className="text-muted-foreground">{setup.bestFor}</p>
                      </div>
                    )}

                    <div className="pt-2">
                      <span className="font-medium text-primary">Prompt Snippet:</span>
                      <p className="text-xs text-muted-foreground bg-muted/50 p-2 rounded mt-1 font-mono">
                        {setup.promptSnippet}
                      </p>
                    </div>

                    {/* Lighting Diagram */}
                    <div className="pt-3">
                      <LightingDiagram 
                        setupName={setup.name} 
                        description={setup.effectDescription}
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </ScrollArea>

        {selectedSetup && (
          <div className="pt-2 border-t">
            <p className="text-sm text-muted-foreground">
              Selected: <span className="text-primary font-medium">{selectedSetup}</span>
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
