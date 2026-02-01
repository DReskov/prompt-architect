import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Upload, X, Loader2, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface CharacterReference {
  id: number;
  name: string;
  imageUrl: string;
  isDefault: boolean;
}

interface CharacterReferenceUploaderProps {
  characters?: CharacterReference[];
  onCharacterSelect?: (character: CharacterReference) => void;
  onCharacterUpload?: (name: string, imageUrl: string) => void;
}

export default function CharacterReferenceUploader({
  characters = [],
  onCharacterSelect,
  onCharacterUpload,
}: CharacterReferenceUploaderProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [characterName, setCharacterName] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = async () => {
    if (!characterName.trim() || !preview) {
      toast.error("Please enter a name and select an image");
      return;
    }

    setIsUploading(true);
    try {
      // Simulate upload
      await new Promise((resolve) => setTimeout(resolve, 1500));
      onCharacterUpload?.(characterName, preview);
      toast.success("Character reference saved!");
      setCharacterName("");
      setPreview(null);
      setDialogOpen(false);
    } catch (error) {
      toast.error("Failed to upload character reference");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Character References</h3>
          <p className="text-sm text-muted-foreground">
            Upload your AI character for automatic identity preservation
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Upload className="h-4 w-4 mr-2" />
              Upload Character
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border">
            <DialogHeader>
              <DialogTitle>Upload Character Reference</DialogTitle>
              <DialogDescription>
                Upload a photo of your AI character. This will be used for identity preservation.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="char-name">Character Name</Label>
                <Input
                  id="char-name"
                  placeholder="e.g., My AI Influencer"
                  value={characterName}
                  onChange={(e) => setCharacterName(e.target.value)}
                  className="bg-input border-border"
                />
              </div>

              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary transition-colors cursor-pointer"
              >
                {preview ? (
                  <div className="space-y-3">
                    <img
                      src={preview}
                      alt="Preview"
                      className="w-full h-40 object-cover rounded-lg"
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreview(null);
                      }}
                    >
                      <X className="h-4 w-4 mr-2" />
                      Change Image
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                    <p className="text-sm font-medium">Click to upload image</p>
                    <p className="text-xs text-muted-foreground">PNG, JPG up to 5MB</p>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileSelect(file);
                  }}
                  className="hidden"
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleUpload}
                disabled={isUploading || !preview || !characterName.trim()}
              >
                {isUploading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  "Save Character"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Characters Grid */}
      {characters.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {characters.map((character) => (
            <Card
              key={character.id}
              className="bg-card border-border cursor-pointer hover:border-primary transition-colors relative overflow-hidden group"
              onClick={() => onCharacterSelect?.(character)}
            >
              <div className="aspect-square overflow-hidden">
                <img
                  src={character.imageUrl}
                  alt={character.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Button size="sm" variant="secondary">
                  Use This
                </Button>
              </div>
              <div className="absolute top-2 right-2 flex gap-1">
                {character.isDefault && (
                  <Badge variant="secondary" className="gap-1">
                    <Star className="h-3 w-3" />
                    Default
                  </Badge>
                )}
              </div>
              <CardContent className="p-2">
                <p className="text-xs font-medium truncate">{character.name}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="bg-secondary/30 border-border">
          <CardContent className="py-8 text-center">
            <p className="text-sm text-muted-foreground">
              No character references yet. Upload one to get started!
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
