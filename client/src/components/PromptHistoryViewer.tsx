import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { History, Copy, Check, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

interface PromptVersion {
  id: number;
  version: number;
  generatedPrompt: string;
  changes?: string;
  createdAt: Date;
}

interface PromptHistoryViewerProps {
  versions?: PromptVersion[];
  onVersionSelect?: (version: PromptVersion) => void;
  onVersionDelete?: (versionId: number) => void;
}

export default function PromptHistoryViewer({
  versions = [],
  onVersionSelect,
  onVersionDelete,
}: PromptHistoryViewerProps) {
  const [selectedVersion, setSelectedVersion] = useState<PromptVersion | null>(
    versions[0] || null
  );
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!selectedVersion) return;
    try {
      await navigator.clipboard.writeText(selectedVersion.generatedPrompt);
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const handleDelete = (versionId: number) => {
    onVersionDelete?.(versionId);
    toast.success("Version deleted");
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full">
          <History className="h-4 w-4 mr-2" />
          View History & Versions
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto bg-card border-border">
        <DialogHeader>
          <DialogTitle>Prompt History</DialogTitle>
          <DialogDescription>
            View all versions of your prompts and compare changes
          </DialogDescription>
        </DialogHeader>

        {versions.length === 0 ? (
          <Card className="bg-secondary/30 border-border">
            <CardContent className="py-8 text-center">
              <p className="text-sm text-muted-foreground">
                No prompt versions yet. Start generating prompts to build history.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {/* Versions List */}
            <div className="col-span-1 space-y-2 max-h-[400px] overflow-y-auto">
              <p className="text-sm font-medium text-muted-foreground px-2">
                {versions.length} Version{versions.length !== 1 ? "s" : ""}
              </p>
              {versions.map((version) => (
                <button
                  key={version.id}
                  onClick={() => setSelectedVersion(version)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${
                    selectedVersion?.id === version.id
                      ? "bg-primary/20 border-primary"
                      : "bg-secondary/50 border-border hover:border-primary"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">v{version.version}</span>
                    <Badge variant="outline" className="text-xs">
                      {formatDistanceToNow(new Date(version.createdAt), {
                        addSuffix: true,
                      })}
                    </Badge>
                  </div>
                  {version.changes && (
                    <p className="text-xs text-muted-foreground mt-1 truncate">
                      {version.changes}
                    </p>
                  )}
                </button>
              ))}
            </div>

            {/* Version Details */}
            <div className="col-span-2 space-y-4">
              {selectedVersion ? (
                <>
                  <Card className="bg-secondary/50 border-border">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">
                          Version {selectedVersion.version}
                        </CardTitle>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleCopy}
                          >
                            {copied ? (
                              <Check className="h-4 w-4 text-green-500" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(selectedVersion.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <CardDescription>
                        Created{" "}
                        {formatDistanceToNow(new Date(selectedVersion.createdAt), {
                          addSuffix: true,
                        })}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="bg-background rounded-lg p-4 max-h-[300px] overflow-y-auto">
                        <pre className="whitespace-pre-wrap text-xs font-mono leading-relaxed text-foreground">
                          {selectedVersion.generatedPrompt}
                        </pre>
                      </div>
                    </CardContent>
                  </Card>

                  {selectedVersion.changes && (
                    <Card className="bg-secondary/30 border-border">
                      <CardHeader>
                        <CardTitle className="text-sm">Changes Made</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground">
                          {selectedVersion.changes}
                        </p>
                      </CardContent>
                    </Card>
                  )}

                  <Button
                    onClick={() => onVersionSelect?.(selectedVersion)}
                    className="w-full"
                  >
                    Use This Version
                  </Button>
                </>
              ) : (
                <Card className="bg-secondary/30 border-border">
                  <CardContent className="py-8 text-center">
                    <p className="text-sm text-muted-foreground">
                      Select a version to view details
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
