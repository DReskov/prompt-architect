import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart3, TrendingUp, Camera, Lightbulb, Lock, Sparkles } from "lucide-react";

interface AnalyticsDashboardProps {
  isPro: boolean;
  onUpgrade?: () => void;
}

export function AnalyticsDashboard({ isPro, onUpgrade }: AnalyticsDashboardProps) {
  const { data: summary, isLoading } = trpc.analytics.getSummary.useQuery(undefined, {
    enabled: isPro,
  });

  if (!isPro) {
    return (
      <Card className="border-yellow-500/30 bg-yellow-500/5">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Lock className="h-5 w-5 text-yellow-500" />
            Analytics Dashboard
            <span className="text-xs bg-yellow-500/20 text-yellow-500 px-2 py-0.5 rounded-full">PRO</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Track your prompt generation statistics, see which combinations work best, and optimize your workflow.
          </p>
          <div className="grid grid-cols-2 gap-3 mb-4 opacity-50">
            <div className="p-3 rounded-lg bg-secondary/50 text-center">
              <p className="text-2xl font-bold">--</p>
              <p className="text-xs text-muted-foreground">Total Prompts</p>
            </div>
            <div className="p-3 rounded-lg bg-secondary/50 text-center">
              <p className="text-2xl font-bold">--</p>
              <p className="text-xs text-muted-foreground">This Month</p>
            </div>
          </div>
          <Button 
            variant="outline" 
            className="w-full border-yellow-500/50 text-yellow-500 hover:bg-yellow-500/10"
            onClick={onUpgrade}
          >
            <Sparkles className="h-4 w-4 mr-2" />
            Upgrade to PRO to unlock
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-purple-500" />
            Analytics Dashboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            <div className="h-16 bg-secondary/50 rounded-lg"></div>
            <div className="h-16 bg-secondary/50 rounded-lg"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!summary || summary.locked || !('totalPrompts' in summary)) {
    return null;
  }

  const stats = summary as {
    totalPrompts: number;
    thisMonth: number;
    favoriteCamera: string | null;
    favoriteLighting: string | null;
    locked: boolean;
    tier: string;
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-purple-500" />
          Analytics Dashboard
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-lg bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="h-4 w-4 text-purple-500" />
              <p className="text-xs text-muted-foreground">Total Prompts</p>
            </div>
            <p className="text-2xl font-bold">{stats.totalPrompts || 0}</p>
          </div>
          <div className="p-3 rounded-lg bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20">
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="h-4 w-4 text-blue-500" />
              <p className="text-xs text-muted-foreground">This Month</p>
            </div>
            <p className="text-2xl font-bold">{stats.thisMonth || 0}</p>
          </div>
        </div>

        {/* Favorites */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-muted-foreground">Most Used Settings</h4>
          <div className="space-y-2">
            {stats.favoriteCamera && (
              <div className="flex items-center gap-2 p-2 rounded-lg bg-secondary/50">
                <Camera className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Favorite Camera: #{stats.favoriteCamera}</span>
              </div>
            )}
            {stats.favoriteLighting && (
              <div className="flex items-center gap-2 p-2 rounded-lg bg-secondary/50">
                <Lightbulb className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Favorite Lighting: #{stats.favoriteLighting}</span>
              </div>
            )}
            {!stats.favoriteCamera && !stats.favoriteLighting && (
              <p className="text-sm text-muted-foreground text-center py-2">
                Generate more prompts to see your usage patterns!
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
