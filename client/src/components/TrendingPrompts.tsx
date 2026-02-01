import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Share2, TrendingUp } from "lucide-react";
import { toast } from "sonner";

interface TrendingPrompt {
  id: number;
  title: string;
  viewCount: number;
  shareCount: number;
}

interface TrendingPromptsProps {
  prompts: TrendingPrompt[];
  isLoading?: boolean;
}

export default function TrendingPrompts({ prompts, isLoading }: TrendingPromptsProps) {
  const handleShare = (promptId: number) => {
    const shareUrl = `${window.location.origin}/shared/${promptId}`;
    navigator.clipboard.writeText(shareUrl);
    toast.success("Share link copied!");
  };

  if (isLoading) {
    return (
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Trending Prompts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 bg-secondary/50 rounded animate-pulse" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          Trending Prompts
        </CardTitle>
        <CardDescription>
          Most popular prompts from the community
        </CardDescription>
      </CardHeader>
      <CardContent>
        {prompts.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            No trending prompts yet. Be the first to create one!
          </p>
        ) : (
          <div className="space-y-3">
            {prompts.map((prompt, index) => (
              <div
                key={prompt.id}
                className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg hover:bg-secondary/70 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      #{index + 1}
                    </Badge>
                    <p className="text-sm font-medium truncate">
                      {prompt.title || `Prompt ${prompt.id}`}
                    </p>
                  </div>
                  <div className="flex gap-3 mt-1 text-xs text-muted-foreground">
                    <span>👁️ {prompt.viewCount} views</span>
                    <span>📤 {prompt.shareCount} shares</span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleShare(prompt.id)}
                  className="ml-2"
                >
                  <Share2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
