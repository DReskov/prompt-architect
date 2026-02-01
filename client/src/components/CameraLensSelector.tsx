import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Camera, CircleDot, ChevronDown, ChevronUp, Check } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";

interface CameraLensSelectorProps {
  onSelect: (cameraSnippet: string, lensSnippet: string, combinedName: string) => void;
  selectedCombination?: string;
}

export function CameraLensSelector({ onSelect, selectedCombination }: CameraLensSelectorProps) {
  const [selectedCamera, setSelectedCamera] = useState<any>(null);
  const [selectedLens, setSelectedLens] = useState<any>(null);
  const [expandedCamera, setExpandedCamera] = useState<number | null>(null);
  const [expandedLens, setExpandedLens] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState("cameras");

  const { data: cameras, isLoading: camerasLoading } = trpc.cameras.list.useQuery();
  const { data: lenses, isLoading: lensesLoading } = trpc.lenses.list.useQuery();

  const handleCameraSelect = (camera: any) => {
    setSelectedCamera(camera);
    if (selectedLens) {
      const combinedName = `${camera.brand} ${camera.model} + ${selectedLens.focalLength} ${selectedLens.maxAperture}`;
      onSelect(camera.promptSnippet, selectedLens.promptSnippet, combinedName);
    }
  };

  const handleLensSelect = (lens: any) => {
    setSelectedLens(lens);
    if (selectedCamera) {
      const combinedName = `${selectedCamera.brand} ${selectedCamera.model} + ${lens.focalLength} ${lens.maxAperture}`;
      onSelect(selectedCamera.promptSnippet, lens.promptSnippet, combinedName);
    }
  };

  const getSensorBadgeColor = (sensorType: string | null) => {
    switch (sensorType) {
      case "full-frame": return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "medium-format": return "bg-purple-500/20 text-purple-400 border-purple-500/30";
      case "APS-C": return "bg-green-500/20 text-green-400 border-green-500/30";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const getLensTypeBadge = (lensType: string | null) => {
    return lensType === "prime" 
      ? "bg-amber-500/20 text-amber-400 border-amber-500/30"
      : "bg-cyan-500/20 text-cyan-400 border-cyan-500/30";
  };

  if (camerasLoading || lensesLoading) {
    return (
      <Card className="bg-card/50 backdrop-blur">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Camera className="h-5 w-5 text-blue-500" />
            Camera & Lens
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-pulse text-muted-foreground">Loading equipment...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card/50 backdrop-blur">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Camera className="h-5 w-5 text-blue-500" />
          Camera & Lens
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="cameras" className="flex items-center gap-2">
              <Camera className="h-4 w-4" />
              Cameras
              {selectedCamera && <Check className="h-3 w-3 text-green-500" />}
            </TabsTrigger>
            <TabsTrigger value="lenses" className="flex items-center gap-2">
              <CircleDot className="h-4 w-4" />
              Lenses
              {selectedLens && <Check className="h-3 w-3 text-green-500" />}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="cameras" className="mt-4">
            <ScrollArea className="h-[350px] pr-4">
              <div className="space-y-3">
                {cameras?.map((camera: any) => (
                  <div
                    key={camera.id}
                    className={cn(
                      "rounded-lg border p-4 transition-all cursor-pointer",
                      selectedCamera?.id === camera.id
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/50 hover:bg-accent/50"
                    )}
                    onClick={() => handleCameraSelect(camera)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-semibold">{camera.brand} {camera.model}</h4>
                          <Badge variant="outline" className={getSensorBadgeColor(camera.sensorType)}>
                            {camera.sensorType}
                          </Badge>
                          <Badge variant="secondary">{camera.resolution}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                          {camera.bestFor}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="shrink-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedCamera(expandedCamera === camera.id ? null : camera.id);
                        }}
                      >
                        {expandedCamera === camera.id ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </Button>
                    </div>

                    {expandedCamera === camera.id && (
                      <div className="mt-4 pt-4 border-t border-border/50 space-y-3 text-sm">
                        {camera.keyFeatures && (
                          <div>
                            <span className="font-medium text-primary">Key Features:</span>
                            <p className="text-muted-foreground">{camera.keyFeatures}</p>
                          </div>
                        )}
                        <div className="pt-2">
                          <span className="font-medium text-primary">Prompt Snippet:</span>
                          <p className="text-xs text-muted-foreground bg-muted/50 p-2 rounded mt-1 font-mono">
                            {camera.promptSnippet}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="lenses" className="mt-4">
            <ScrollArea className="h-[350px] pr-4">
              <div className="space-y-3">
                {lenses?.map((lens: any) => (
                  <div
                    key={lens.id}
                    className={cn(
                      "rounded-lg border p-4 transition-all cursor-pointer",
                      selectedLens?.id === lens.id
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/50 hover:bg-accent/50"
                    )}
                    onClick={() => handleLensSelect(lens)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-semibold">{lens.focalLength} {lens.maxAperture}</h4>
                          <Badge variant="outline" className={getLensTypeBadge(lens.lensType)}>
                            {lens.lensType}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {lens.description}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="shrink-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedLens(expandedLens === lens.id ? null : lens.id);
                        }}
                      >
                        {expandedLens === lens.id ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </Button>
                    </div>

                    {expandedLens === lens.id && (
                      <div className="mt-4 pt-4 border-t border-border/50 space-y-3 text-sm">
                        {lens.characteristics && (
                          <div>
                            <span className="font-medium text-primary">Characteristics:</span>
                            <p className="text-muted-foreground">{lens.characteristics}</p>
                          </div>
                        )}
                        {lens.bestFor && (
                          <div>
                            <span className="font-medium text-primary">Best For:</span>
                            <p className="text-muted-foreground">{lens.bestFor}</p>
                          </div>
                        )}
                        {lens.apertureGuide && (
                          <div>
                            <span className="font-medium text-primary">Aperture Guide:</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {Object.entries(JSON.parse(lens.apertureGuide)).map(([use, aperture]: [string, any]) => (
                                <Badge key={use} variant="secondary" className="text-xs">
                                  {use}: {aperture}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                        <div className="pt-2">
                          <span className="font-medium text-primary">Prompt Snippet:</span>
                          <p className="text-xs text-muted-foreground bg-muted/50 p-2 rounded mt-1 font-mono">
                            {lens.promptSnippet}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>

        {(selectedCamera || selectedLens) && (
          <div className="pt-2 border-t space-y-1">
            {selectedCamera && (
              <p className="text-sm text-muted-foreground">
                Camera: <span className="text-primary font-medium">{selectedCamera.brand} {selectedCamera.model}</span>
              </p>
            )}
            {selectedLens && (
              <p className="text-sm text-muted-foreground">
                Lens: <span className="text-primary font-medium">{selectedLens.focalLength} {selectedLens.maxAperture}</span>
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
