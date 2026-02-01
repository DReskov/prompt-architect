import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Dna, Sparkles, Save, Loader2 } from "lucide-react";

const FACE_SHAPES = ["Oval", "Round", "Square", "Heart", "Oblong", "Diamond"];
const SKIN_TONES = ["Fair", "Light", "Medium", "Olive", "Tan", "Brown", "Dark"];
const EYE_COLORS = ["Brown", "Blue", "Green", "Hazel", "Gray", "Amber"];
const EYE_SHAPES = ["Almond", "Round", "Hooded", "Monolid", "Downturned", "Upturned"];
const HAIR_COLORS = ["Black", "Brown", "Blonde", "Red", "Auburn", "Gray", "White"];
const HAIR_LENGTHS = ["Short", "Medium", "Long", "Very Long"];
const BODY_TYPES = ["Slim", "Athletic", "Average", "Curvy", "Plus Size"];

interface CharacterDNAEditorProps {
  onSave?: () => void;
  existingDNA?: {
    id: number;
    name: string;
    faceShape?: string | null;
    skinTone?: string | null;
    eyeColor?: string | null;
    eyeShape?: string | null;
    hairColor?: string | null;
    hairStyle?: string | null;
    hairLength?: string | null;
    bodyType?: string | null;
    height?: string | null;
    distinctiveFeatures?: string | null;
    isDefault?: number;
  };
}

export function CharacterDNAEditor({ onSave, existingDNA }: CharacterDNAEditorProps) {
  const [name, setName] = useState(existingDNA?.name || "");
  const [faceShape, setFaceShape] = useState(existingDNA?.faceShape || "");
  const [skinTone, setSkinTone] = useState(existingDNA?.skinTone || "");
  const [eyeColor, setEyeColor] = useState(existingDNA?.eyeColor || "");
  const [eyeShape, setEyeShape] = useState(existingDNA?.eyeShape || "");
  const [hairColor, setHairColor] = useState(existingDNA?.hairColor || "");
  const [hairStyle, setHairStyle] = useState(existingDNA?.hairStyle || "");
  const [hairLength, setHairLength] = useState(existingDNA?.hairLength || "");
  const [bodyType, setBodyType] = useState(existingDNA?.bodyType || "");
  const [height, setHeight] = useState(existingDNA?.height || "");
  const [distinctiveFeatures, setDistinctiveFeatures] = useState(existingDNA?.distinctiveFeatures || "");
  const [isDefault, setIsDefault] = useState(existingDNA?.isDefault === 1);

  const createMutation = trpc.characterDNA.create.useMutation({
    onSuccess: (data) => {
      toast.success("Character DNA created!", {
        description: "Your character's identity has been saved.",
      });
      onSave?.();
    },
    onError: (error) => {
      toast.error("Failed to create Character DNA", {
        description: error.message,
      });
    },
  });

  const handleSubmit = () => {
    if (!name.trim()) {
      toast.error("Please enter a name for this character");
      return;
    }

    createMutation.mutate({
      name,
      faceShape: faceShape || undefined,
      skinTone: skinTone || undefined,
      eyeColor: eyeColor || undefined,
      eyeShape: eyeShape || undefined,
      hairColor: hairColor || undefined,
      hairStyle: hairStyle || undefined,
      hairLength: hairLength || undefined,
      bodyType: bodyType || undefined,
      height: height || undefined,
      distinctiveFeatures: distinctiveFeatures || undefined,
      isDefault,
    });
  };

  return (
    <Card className="border-purple-500/30 bg-card/50 backdrop-blur">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Dna className="h-5 w-5 text-purple-400" />
          Character DNA Editor
        </CardTitle>
        <CardDescription>
          Define your character's unique features for consistent image generation
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Name */}
        <div className="space-y-2">
          <Label htmlFor="name">Character Name *</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Sofia, My AI Influencer"
            className="bg-background/50"
          />
        </div>

        {/* Face Features */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-muted-foreground">Face Features</h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Face Shape</Label>
              <Select value={faceShape} onValueChange={setFaceShape}>
                <SelectTrigger className="bg-background/50">
                  <SelectValue placeholder="Select..." />
                </SelectTrigger>
                <SelectContent>
                  {FACE_SHAPES.map((shape) => (
                    <SelectItem key={shape} value={shape}>{shape}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Skin Tone</Label>
              <Select value={skinTone} onValueChange={setSkinTone}>
                <SelectTrigger className="bg-background/50">
                  <SelectValue placeholder="Select..." />
                </SelectTrigger>
                <SelectContent>
                  {SKIN_TONES.map((tone) => (
                    <SelectItem key={tone} value={tone}>{tone}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Eye Color</Label>
              <Select value={eyeColor} onValueChange={setEyeColor}>
                <SelectTrigger className="bg-background/50">
                  <SelectValue placeholder="Select..." />
                </SelectTrigger>
                <SelectContent>
                  {EYE_COLORS.map((color) => (
                    <SelectItem key={color} value={color}>{color}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Eye Shape</Label>
              <Select value={eyeShape} onValueChange={setEyeShape}>
                <SelectTrigger className="bg-background/50">
                  <SelectValue placeholder="Select..." />
                </SelectTrigger>
                <SelectContent>
                  {EYE_SHAPES.map((shape) => (
                    <SelectItem key={shape} value={shape}>{shape}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Hair Features */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-muted-foreground">Hair Features</h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Hair Color</Label>
              <Select value={hairColor} onValueChange={setHairColor}>
                <SelectTrigger className="bg-background/50">
                  <SelectValue placeholder="Select..." />
                </SelectTrigger>
                <SelectContent>
                  {HAIR_COLORS.map((color) => (
                    <SelectItem key={color} value={color}>{color}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Hair Length</Label>
              <Select value={hairLength} onValueChange={setHairLength}>
                <SelectTrigger className="bg-background/50">
                  <SelectValue placeholder="Select..." />
                </SelectTrigger>
                <SelectContent>
                  {HAIR_LENGTHS.map((length) => (
                    <SelectItem key={length} value={length}>{length}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Hair Style</Label>
            <Input
              value={hairStyle}
              onChange={(e) => setHairStyle(e.target.value)}
              placeholder="e.g., High ponytail, Loose waves, Sleek straight"
              className="bg-background/50"
            />
          </div>
        </div>

        {/* Body Features */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-muted-foreground">Body Features</h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Body Type</Label>
              <Select value={bodyType} onValueChange={setBodyType}>
                <SelectTrigger className="bg-background/50">
                  <SelectValue placeholder="Select..." />
                </SelectTrigger>
                <SelectContent>
                  {BODY_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Height</Label>
              <Input
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                placeholder="e.g., 170cm, 5 feet 7 inches"
                className="bg-background/50"
              />
            </div>
          </div>
        </div>

        {/* Distinctive Features */}
        <div className="space-y-2">
          <Label>Distinctive Features</Label>
          <Textarea
            value={distinctiveFeatures}
            onChange={(e) => setDistinctiveFeatures(e.target.value)}
            placeholder="e.g., Small mole on left cheek, dimples when smiling, beauty mark above lip"
            className="bg-background/50 min-h-[80px]"
          />
        </div>

        {/* Default Toggle */}
        <div className="flex items-center justify-between rounded-lg border border-border/50 p-4">
          <div className="space-y-0.5">
            <Label>Set as Default Character</Label>
            <p className="text-sm text-muted-foreground">
              This character's DNA will be automatically used in all prompts
            </p>
          </div>
          <Switch checked={isDefault} onCheckedChange={setIsDefault} />
        </div>

        {/* Submit Button */}
        <Button
          onClick={handleSubmit}
          disabled={createMutation.isPending}
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
        >
          {createMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating DNA...
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-4 w-4" />
              Create Character DNA
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
