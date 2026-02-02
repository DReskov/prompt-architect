import { trpc } from "@/lib/trpc";
import { Crown, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface TierBadgeProps {
  className?: string;
  showUsage?: boolean;
}

export function TierBadge({ className, showUsage = false }: TierBadgeProps) {
  const { data: tierInfo, isLoading } = trpc.tier.getCurrent.useQuery();

  if (isLoading || !tierInfo) {
    return null;
  }

  const isPro = tierInfo.tier === "pro" || tierInfo.tier === "owner";
  const isOwner = tierInfo.tier === "owner";

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {isPro ? (
        <div className={cn(
          "flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium",
          isOwner 
            ? "bg-gradient-to-r from-amber-500/20 to-yellow-500/20 text-amber-500 border border-amber-500/30"
            : "bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-500 border border-purple-500/30"
        )}>
          <Crown className="h-3 w-3" />
          {isOwner ? "OWNER" : "PRO"}
        </div>
      ) : (
        <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-secondary text-muted-foreground">
          <Sparkles className="h-3 w-3" />
          FREE
        </div>
      )}
      
      {showUsage && !isPro && (
        <span className="text-xs text-muted-foreground">
          {tierInfo.promptsUsed}/{tierInfo.promptsLimit} prompts
        </span>
      )}
    </div>
  );
}

// Hook for tier information
export function useTier() {
  const { data: tierInfo, isLoading, refetch } = trpc.tier.getCurrent.useQuery();
  const { data: canGenerate } = trpc.tier.canGenerate.useQuery();

  const isPro = tierInfo?.tier === "pro" || tierInfo?.tier === "owner";
  const isOwner = tierInfo?.tier === "owner";
  const isFree = tierInfo?.tier === "free";

  return {
    tier: tierInfo?.tier || "free",
    isPro,
    isOwner,
    isFree,
    promptsUsed: tierInfo?.promptsUsed || 0,
    promptsLimit: tierInfo?.promptsLimit || 10,
    limits: tierInfo?.limits,
    canGenerate: canGenerate?.allowed ?? true,
    isLoading,
    refetch,
  };
}
