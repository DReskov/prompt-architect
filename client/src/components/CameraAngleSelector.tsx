import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Camera, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface CameraAngleSelectorProps {
  onSelect: (angle: { name: string; promptSnippet: string }) => void;
  selectedAngle?: string;
}

export function CameraAngleSelector({ onSelect, selectedAngle }: CameraAngleSelectorProps) {
  const { data: angles, isLoading } = trpc.cameraAngles.list.useQuery();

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
          <Camera className="h-5 w-5 text-purple-400" />
          Camera Angle
        </CardTitle>
        <CardDescription>
          Select the camera perspective for your shot
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {angles?.map((angle) => (
            <button
              key={angle.id}
              onClick={() => onSelect({
                name: angle.name,
                promptSnippet: angle.promptSnippet || "",
              })}
              className={cn(
                "relative p-3 rounded-lg border text-left transition-all",
                "hover:border-purple-500/50 hover:bg-purple-500/10",
                selectedAngle === angle.name
                  ? "border-purple-500 bg-purple-500/20"
                  : "border-border/50 bg-background/30"
              )}
            >
              {selectedAngle === angle.name && (
                <div className="absolute top-2 right-2">
                  <Check className="h-3 w-3 text-purple-400" />
                </div>
              )}
              <div className="space-y-0.5">
                <h4 className="font-medium text-sm">{angle.name}</h4>
                <p className="text-xs text-muted-foreground line-clamp-1">
                  {angle.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
