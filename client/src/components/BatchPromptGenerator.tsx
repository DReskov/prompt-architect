import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, X, Loader2, Download } from "lucide-react";
import { toast } from "sonner";

interface Scene {
  id: string;
  description: string;
  outfit?: string;
  lighting?: string;
  accessories?: string;
}

interface BatchPromptGeneratorProps {
  onBatchGenerate?: (scenes: Scene[]) => void;
}

export default function BatchPromptGenerator({ onBatchGenerate }: BatchPromptGeneratorProps) {
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [currentScene, setCurrentScene] = useState<Scene>({
    id: Date.now().toString(),
    description: "",
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const addScene = () => {
    if (!currentScene.description.trim()) {
      toast.error("Please enter a scene description");
      return;
    }

    setScenes([...scenes, currentScene]);
    setCurrentScene({
      id: Date.now().toString(),
      description: "",
    });
    toast.success("Scene added to batch");
  };

  const removeScene = (id: string) => {
    setScenes(scenes.filter((s) => s.id !== id));
    toast.success("Scene removed");
  };

  const handleGenerate = async () => {
    if (scenes.length === 0) {
      toast.error("Add at least one scene");
      return;
    }

    setIsGenerating(true);
    try {
      // Simulate batch generation
      await new Promise((resolve) => setTimeout(resolve, 2000));
      onBatchGenerate?.(scenes);
      toast.success(`Generated ${scenes.length} prompts!`);
      setScenes([]);
      setDialogOpen(false);
    } catch (error) {
      toast.error("Failed to generate batch");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExport = () => {
    const csv = scenes
      .map((s) => `"${s.description}","${s.outfit || ""}","${s.lighting || ""}","${s.accessories || ""}"`)
      .join("\n");

    const header = '"Scene Description","Outfit","Lighting","Accessories"\n';
    const blob = new Blob([header + csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "batch-scenes.csv";
    a.click();
    toast.success("Exported to CSV");
  };

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full">
          <Plus className="h-4 w-4 mr-2" />
          Batch Generate (Multiple Scenes)
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto bg-card border-border">
        <DialogHeader>
          <DialogTitle>Batch Prompt Generator</DialogTitle>
          <DialogDescription>
            Add multiple scenes and generate all prompts at once. Perfect for planning content.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Add Scene Form */}
          <Card className="bg-secondary/50 border-border">
            <CardHeader>
              <CardTitle className="text-base">Add Scene</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="batch-scene" className="text-sm">
                  Scene Description <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="batch-scene"
                  placeholder="e.g., Woman in a coffee shop..."
                  value={currentScene.description}
                  onChange={(e) => setCurrentScene({ ...currentScene, description: e.target.value })}
                  className="min-h-[80px] text-sm bg-input border-border resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="batch-outfit" className="text-sm">
                    Outfit
                  </Label>
                  <Input
                    id="batch-outfit"
                    placeholder="e.g., Casual dress..."
                    value={currentScene.outfit || ""}
                    onChange={(e) => setCurrentScene({ ...currentScene, outfit: e.target.value })}
                    className="text-sm bg-input border-border h-10"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="batch-lighting" className="text-sm">
                    Lighting
                  </Label>
                  <Input
                    id="batch-lighting"
                    placeholder="e.g., Warm indoor..."
                    value={currentScene.lighting || ""}
                    onChange={(e) => setCurrentScene({ ...currentScene, lighting: e.target.value })}
                    className="text-sm bg-input border-border h-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="batch-accessories" className="text-sm">
                  Accessories
                </Label>
                <Input
                  id="batch-accessories"
                  placeholder="e.g., Coffee cup, sunglasses..."
                  value={currentScene.accessories || ""}
                  onChange={(e) => setCurrentScene({ ...currentScene, accessories: e.target.value })}
                  className="text-sm bg-input border-border h-10"
                />
              </div>

              <Button onClick={addScene} className="w-full" variant="secondary">
                <Plus className="h-4 w-4 mr-2" />
                Add to Batch
              </Button>
            </CardContent>
          </Card>

          {/* Scenes List */}
          {scenes.length > 0 && (
            <Card className="bg-secondary/30 border-border">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">
                    Scenes in Batch ({scenes.length})
                  </CardTitle>
                  <Badge variant="outline">{scenes.length} scenes</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2 max-h-[300px] overflow-y-auto">
                {scenes.map((scene, index) => (
                  <div key={scene.id} className="p-3 bg-background rounded-lg border border-border flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">Scene {index + 1}</p>
                      <p className="text-xs text-muted-foreground truncate">{scene.description}</p>
                      {(scene.outfit || scene.lighting || scene.accessories) && (
                        <div className="flex gap-2 mt-1 flex-wrap">
                          {scene.outfit && <Badge variant="secondary" className="text-xs">{scene.outfit}</Badge>}
                          {scene.lighting && <Badge variant="secondary" className="text-xs">{scene.lighting}</Badge>}
                          {scene.accessories && <Badge variant="secondary" className="text-xs">{scene.accessories}</Badge>}
                        </div>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeScene(scene.id)}
                      className="ml-2 h-8 w-8 p-0"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Export Option */}
          {scenes.length > 0 && (
            <Button variant="outline" onClick={handleExport} className="w-full">
              <Download className="h-4 w-4 mr-2" />
              Export as CSV
            </Button>
          )}
        </div>

        <DialogFooter className="flex gap-2">
          <Button variant="outline" onClick={() => setDialogOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleGenerate}
            disabled={isGenerating || scenes.length === 0}
            className="flex-1"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating {scenes.length} Prompts...
              </>
            ) : (
              <>Generate All ({scenes.length})</>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
