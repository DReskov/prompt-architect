import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Save, Zap, Trash2, Share2, Lock } from "lucide-react";

interface PresetCombosProps {
  currentSettings: {
    lightingSetupId?: number;
    cameraBodyId?: number;
    lensId?: number;
    stylePresetId?: number;
    cameraAngleId?: number;
    expressionId?: number;
    poseId?: number;
    aperture?: string;
    aspectRatio?: string;
  };
  onApplyPreset: (preset: any) => void;
  isPro: boolean;
}

export function PresetCombos({ currentSettings, onApplyPreset, isPro }: PresetCombosProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [newPresetName, setNewPresetName] = useState("");
  const [newPresetDescription, setNewPresetDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);

  const { data: userPresets, refetch: refetchUserPresets } = trpc.presetCombos.getUserPresets.useQuery(
    undefined,
    { enabled: isPro }
  );
  const { data: publicPresets } = trpc.presetCombos.getPublicPresets.useQuery();

  const createPreset = trpc.presetCombos.create.useMutation({
    onSuccess: () => {
      toast.success("Preset saved successfully!");
      setIsOpen(false);
      setNewPresetName("");
      setNewPresetDescription("");
      refetchUserPresets();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const deletePreset = trpc.presetCombos.delete.useMutation({
    onSuccess: () => {
      toast.success("Preset deleted");
      refetchUserPresets();
    },
  });

  const applyPreset = trpc.presetCombos.usePreset.useMutation({
    onSuccess: (data: any) => {
      onApplyPreset(data);
      toast.success("Preset applied!");
    },
  });

  const handleSavePreset = () => {
    if (!newPresetName.trim()) {
      toast.error("Please enter a preset name");
      return;
    }

    createPreset.mutate({
      name: newPresetName,
      description: newPresetDescription,
      isPublic,
      ...currentSettings,
    });
  };

  const handleApplyPreset = (presetId: number) => {
    applyPreset.mutate({ id: presetId });
  };

  if (!isPro) {
    return (
      <Card className="border-yellow-500/30 bg-yellow-500/5">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Lock className="h-5 w-5 text-yellow-500" />
            Preset Combos
            <span className="text-xs bg-yellow-500/20 text-yellow-500 px-2 py-0.5 rounded-full">PRO</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-3">
            Save your favorite combinations of lighting, camera, and style settings for instant access.
          </p>
          <Button variant="outline" className="w-full border-yellow-500/50 text-yellow-500 hover:bg-yellow-500/10">
            Upgrade to PRO to unlock
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Zap className="h-5 w-5 text-purple-500" />
            Preset Combos
          </CardTitle>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline">
                <Save className="h-4 w-4 mr-2" />
                Save Current
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Save Preset Combo</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <Label>Preset Name</Label>
                  <Input
                    value={newPresetName}
                    onChange={(e) => setNewPresetName(e.target.value)}
                    placeholder="e.g., Studio Portrait Setup"
                  />
                </div>
                <div>
                  <Label>Description (optional)</Label>
                  <Textarea
                    value={newPresetDescription}
                    onChange={(e) => setNewPresetDescription(e.target.value)}
                    placeholder="Describe when to use this preset..."
                    rows={2}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Switch checked={isPublic} onCheckedChange={setIsPublic} />
                  <Label>Share with community</Label>
                </div>
                <Button onClick={handleSavePreset} className="w-full" disabled={createPreset.isPending}>
                  {createPreset.isPending ? "Saving..." : "Save Preset"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* User's Presets */}
        {userPresets && userPresets.length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-2 text-muted-foreground">Your Presets</h4>
            <div className="space-y-2">
              {userPresets.map((preset) => (
                <div
                  key={preset.id}
                  className="flex items-center justify-between p-2 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{preset.name}</p>
                    {preset.description && (
                      <p className="text-xs text-muted-foreground truncate">{preset.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 ml-2">
                    {preset.isPublic === 1 && <Share2 className="h-3 w-3 text-muted-foreground" />}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleApplyPreset(preset.id)}
                      disabled={applyPreset.isPending}
                    >
                      <Zap className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      onClick={() => deletePreset.mutate({ id: preset.id })}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Community Presets */}
        {publicPresets && publicPresets.length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-2 text-muted-foreground">Community Presets</h4>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {publicPresets.slice(0, 5).map((preset) => (
                <div
                  key={preset.id}
                  className="flex items-center justify-between p-2 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{preset.name}</p>
                    <p className="text-xs text-muted-foreground">Used {preset.useCount} times</p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleApplyPreset(preset.id)}
                    disabled={applyPreset.isPending}
                  >
                    <Zap className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {(!userPresets || userPresets.length === 0) && (!publicPresets || publicPresets.length === 0) && (
          <p className="text-sm text-muted-foreground text-center py-4">
            No presets yet. Save your current settings to create your first preset!
          </p>
        )}
      </CardContent>
    </Card>
  );
}
