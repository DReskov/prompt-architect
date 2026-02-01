import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  GitCompare, 
  Check, 
  X, 
  ArrowRight, 
  Plus, 
  Minus,
  Copy,
  RotateCcw
} from "lucide-react";
import { toast } from "sonner";

interface PromptVersionCompareProps {
  originalPrompt: string;
  refinedPrompt: string;
  onAccept: (prompt: string) => void;
  onRevert: () => void;
  onClose?: () => void;
}

interface DiffSegment {
  type: "unchanged" | "added" | "removed";
  text: string;
}

// Simple diff algorithm to find differences between two texts
function computeDiff(original: string, refined: string): DiffSegment[] {
  const originalWords = original.split(/(\s+)/);
  const refinedWords = refined.split(/(\s+)/);
  const segments: DiffSegment[] = [];
  
  let i = 0;
  let j = 0;
  
  while (i < originalWords.length || j < refinedWords.length) {
    if (i >= originalWords.length) {
      // Remaining words in refined are additions
      segments.push({ type: "added", text: refinedWords.slice(j).join("") });
      break;
    }
    if (j >= refinedWords.length) {
      // Remaining words in original are removals
      segments.push({ type: "removed", text: originalWords.slice(i).join("") });
      break;
    }
    
    if (originalWords[i] === refinedWords[j]) {
      // Words match
      if (segments.length > 0 && segments[segments.length - 1].type === "unchanged") {
        segments[segments.length - 1].text += originalWords[i];
      } else {
        segments.push({ type: "unchanged", text: originalWords[i] });
      }
      i++;
      j++;
    } else {
      // Words differ - look ahead to find next match
      let foundMatch = false;
      
      // Check if original word appears later in refined (addition in refined)
      for (let k = j + 1; k < Math.min(j + 10, refinedWords.length); k++) {
        if (originalWords[i] === refinedWords[k]) {
          // Words from j to k-1 are additions
          segments.push({ type: "added", text: refinedWords.slice(j, k).join("") });
          j = k;
          foundMatch = true;
          break;
        }
      }
      
      if (!foundMatch) {
        // Check if refined word appears later in original (removal from original)
        for (let k = i + 1; k < Math.min(i + 10, originalWords.length); k++) {
          if (originalWords[k] === refinedWords[j]) {
            // Words from i to k-1 are removals
            segments.push({ type: "removed", text: originalWords.slice(i, k).join("") });
            i = k;
            foundMatch = true;
            break;
          }
        }
      }
      
      if (!foundMatch) {
        // No match found - treat as replacement
        segments.push({ type: "removed", text: originalWords[i] });
        segments.push({ type: "added", text: refinedWords[j] });
        i++;
        j++;
      }
    }
  }
  
  // Merge consecutive segments of same type
  const merged: DiffSegment[] = [];
  for (const segment of segments) {
    if (merged.length > 0 && merged[merged.length - 1].type === segment.type) {
      merged[merged.length - 1].text += segment.text;
    } else if (segment.text.trim()) {
      merged.push(segment);
    }
  }
  
  return merged;
}

export function PromptVersionCompare({ 
  originalPrompt, 
  refinedPrompt, 
  onAccept, 
  onRevert,
  onClose 
}: PromptVersionCompareProps) {
  const [viewMode, setViewMode] = useState<"diff" | "side-by-side">("diff");
  
  const diffSegments = useMemo(() => 
    computeDiff(originalPrompt, refinedPrompt), 
    [originalPrompt, refinedPrompt]
  );
  
  const stats = useMemo(() => {
    const added = diffSegments.filter(s => s.type === "added").reduce((acc, s) => acc + s.text.split(/\s+/).filter(Boolean).length, 0);
    const removed = diffSegments.filter(s => s.type === "removed").reduce((acc, s) => acc + s.text.split(/\s+/).filter(Boolean).length, 0);
    const unchanged = diffSegments.filter(s => s.type === "unchanged").reduce((acc, s) => acc + s.text.split(/\s+/).filter(Boolean).length, 0);
    return { added, removed, unchanged };
  }, [diffSegments]);

  const handleCopyRefined = async () => {
    try {
      await navigator.clipboard.writeText(refinedPrompt);
      toast.success("Refined prompt copied!");
    } catch {
      toast.error("Failed to copy");
    }
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <GitCompare className="h-5 w-5 text-primary" />
            Prompt Comparison
          </CardTitle>
          {onClose && (
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
        <CardDescription>
          Review the changes made by AI refinement
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Stats */}
        <div className="flex items-center gap-4 text-sm">
          <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/30">
            <Plus className="h-3 w-3 mr-1" />
            {stats.added} added
          </Badge>
          <Badge variant="outline" className="bg-red-500/10 text-red-400 border-red-500/30">
            <Minus className="h-3 w-3 mr-1" />
            {stats.removed} removed
          </Badge>
          <Badge variant="outline" className="text-muted-foreground">
            {stats.unchanged} unchanged
          </Badge>
        </div>

        {/* View Mode Tabs */}
        <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as "diff" | "side-by-side")}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="diff">Unified Diff</TabsTrigger>
            <TabsTrigger value="side-by-side">Side by Side</TabsTrigger>
          </TabsList>

          {/* Unified Diff View */}
          <TabsContent value="diff" className="mt-4">
            <ScrollArea className="h-[300px] rounded-lg border border-border bg-muted/30 p-4">
              <div className="text-sm leading-relaxed">
                {diffSegments.map((segment, index) => (
                  <span
                    key={index}
                    className={
                      segment.type === "added"
                        ? "bg-green-500/20 text-green-300 px-0.5 rounded"
                        : segment.type === "removed"
                        ? "bg-red-500/20 text-red-300 line-through px-0.5 rounded"
                        : ""
                    }
                  >
                    {segment.text}
                  </span>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* Side by Side View */}
          <TabsContent value="side-by-side" className="mt-4">
            <div className="grid grid-cols-2 gap-4">
              {/* Original */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-red-400 border-red-500/30">
                    Original
                  </Badge>
                </div>
                <ScrollArea className="h-[250px] rounded-lg border border-red-500/20 bg-red-500/5 p-3">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {originalPrompt}
                  </p>
                </ScrollArea>
              </div>

              {/* Refined */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-green-400 border-green-500/30">
                    Refined
                  </Badge>
                  <ArrowRight className="h-3 w-3 text-muted-foreground" />
                </div>
                <ScrollArea className="h-[250px] rounded-lg border border-green-500/20 bg-green-500/5 p-3">
                  <p className="text-sm text-foreground leading-relaxed">
                    {refinedPrompt}
                  </p>
                </ScrollArea>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-2 border-t border-border">
          <Button
            variant="outline"
            onClick={onRevert}
            className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
          >
            <RotateCcw className="h-4 w-4 mr-2" />
            Revert to Original
          </Button>
          
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleCopyRefined}>
              <Copy className="h-4 w-4 mr-2" />
              Copy Refined
            </Button>
            <Button 
              onClick={() => onAccept(refinedPrompt)}
              className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
            >
              <Check className="h-4 w-4 mr-2" />
              Accept Changes
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
