import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { BookOpen, Plus, Loader2, Film, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface Scene {
  sceneNumber: number;
  title: string;
  description: string;
  location: string;
  timeOfDay: string;
  mood: string;
  outfit: string;
  pose: string;
}

interface StoryModeProps {
  characterDNAId?: number;
  brandKitId?: number;
  onGeneratePrompts?: (scenes: Scene[]) => void;
}

export function StoryMode({ characterDNAId, brandKitId, onGeneratePrompts }: StoryModeProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [storyArc, setStoryArc] = useState("");
  const [scenes, setScenes] = useState<Scene[]>([
    { sceneNumber: 1, title: "", description: "", location: "", timeOfDay: "", mood: "", outfit: "", pose: "" }
  ]);

  const createStoryMutation = trpc.stories.create.useMutation({
    onSuccess: () => {
      toast.success("Story created successfully!");
    },
    onError: () => {
      toast.error("Failed to create story");
    },
  });

  const addScene = () => {
    setScenes([
      ...scenes,
      {
        sceneNumber: scenes.length + 1,
        title: "",
        description: "",
        location: "",
        timeOfDay: "",
        mood: "",
        outfit: "",
        pose: ""
      }
    ]);
  };

  const removeScene = (index: number) => {
    if (scenes.length > 1) {
      const newScenes = scenes.filter((_, i) => i !== index).map((scene, i) => ({
        ...scene,
        sceneNumber: i + 1
      }));
      setScenes(newScenes);
    }
  };

  const updateScene = (index: number, field: keyof Scene, value: string) => {
    const newScenes = [...scenes];
    newScenes[index] = { ...newScenes[index], [field]: value };
    setScenes(newScenes);
  };

  const handleCreate = () => {
    if (!title.trim()) {
      toast.error("Please enter a story title");
      return;
    }

    createStoryMutation.mutate({
      title,
      description: description || undefined,
      characterDNAId,
      brandKitId,
      storyArc: storyArc || undefined,
    });
  };

  const handleGenerateAll = () => {
    onGeneratePrompts?.(scenes);
  };

  return (
    <Card className="border-purple-500/30 bg-card/50 backdrop-blur">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Film className="h-5 w-5 text-purple-400" />
          Story Mode
        </CardTitle>
        <CardDescription>
          Create a content series or campaign with consistent character and style
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Story Info */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Story/Campaign Title *</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Summer in Paris, Business Week Series"
              className="bg-background/50"
            />
          </div>

          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of your content series..."
              className="bg-background/50 min-h-[60px]"
            />
          </div>

          <div className="space-y-2">
            <Label>Story Arc / Theme</Label>
            <Select value={storyArc} onValueChange={setStoryArc}>
              <SelectTrigger className="bg-background/50">
                <SelectValue placeholder="Select a theme..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="day-in-life">A Day in the Life</SelectItem>
                <SelectItem value="travel">Travel Journey</SelectItem>
                <SelectItem value="transformation">Transformation</SelectItem>
                <SelectItem value="seasonal">Seasonal Collection</SelectItem>
                <SelectItem value="behind-scenes">Behind the Scenes</SelectItem>
                <SelectItem value="product-launch">Product Launch</SelectItem>
                <SelectItem value="lifestyle">Lifestyle Series</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Scenes */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label className="text-base">Scenes ({scenes.length})</Label>
            <Button variant="outline" size="sm" onClick={addScene}>
              <Plus className="mr-2 h-4 w-4" />
              Add Scene
            </Button>
          </div>

          <div className="space-y-4">
            {scenes.map((scene, index) => (
              <div
                key={index}
                className="p-4 rounded-lg border border-border/50 bg-background/30 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Scene {scene.sceneNumber}</h4>
                  {scenes.length > 1 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeScene(index)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Scene Title</Label>
                    <Input
                      value={scene.title}
                      onChange={(e) => updateScene(index, "title", e.target.value)}
                      placeholder="Morning Coffee"
                      className="bg-background/50 h-9"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Location</Label>
                    <Input
                      value={scene.location}
                      onChange={(e) => updateScene(index, "location", e.target.value)}
                      placeholder="Parisian café"
                      className="bg-background/50 h-9"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Time of Day</Label>
                    <Input
                      value={scene.timeOfDay}
                      onChange={(e) => updateScene(index, "timeOfDay", e.target.value)}
                      placeholder="Golden hour"
                      className="bg-background/50 h-9"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Mood</Label>
                    <Input
                      value={scene.mood}
                      onChange={(e) => updateScene(index, "mood", e.target.value)}
                      placeholder="Relaxed, elegant"
                      className="bg-background/50 h-9"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Outfit</Label>
                    <Input
                      value={scene.outfit}
                      onChange={(e) => updateScene(index, "outfit", e.target.value)}
                      placeholder="Cream blazer, white top"
                      className="bg-background/50 h-9"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Pose</Label>
                    <Input
                      value={scene.pose}
                      onChange={(e) => updateScene(index, "pose", e.target.value)}
                      placeholder="Sitting, holding coffee"
                      className="bg-background/50 h-9"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Scene Description</Label>
                  <Textarea
                    value={scene.description}
                    onChange={(e) => updateScene(index, "description", e.target.value)}
                    placeholder="Describe what's happening in this scene..."
                    className="bg-background/50 min-h-[60px]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Button
            onClick={handleCreate}
            disabled={createStoryMutation.isPending}
            variant="outline"
            className="flex-1"
          >
            {createStoryMutation.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <BookOpen className="mr-2 h-4 w-4" />
            )}
            Save Story
          </Button>
          <Button
            onClick={handleGenerateAll}
            className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
          >
            <Film className="mr-2 h-4 w-4" />
            Generate All Prompts
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
