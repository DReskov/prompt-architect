import { useState } from "react";
import { useTier } from "./TierBadge";
import { Paywall } from "./Paywall";
import { Crown, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProFeatureGateProps {
  feature: string;
  featureKey?: "batch" | "characterDNA" | "export" | "storyMode" | "presetCombos" | "analytics";
  children: React.ReactNode;
  className?: string;
  showLockOverlay?: boolean;
}

/**
 * Wraps PRO-only features with a paywall gate.
 * If user is FREE tier, shows a lock overlay and opens paywall on click.
 * If user is PRO/OWNER tier, renders children normally.
 */
export function ProFeatureGate({ 
  feature, 
  featureKey,
  children, 
  className,
  showLockOverlay = true 
}: ProFeatureGateProps) {
  const { isPro, isOwner, limits } = useTier();
  const [showPaywall, setShowPaywall] = useState(false);

  // Check if this specific feature is allowed
  const isFeatureAllowed = () => {
    if (isPro || isOwner) return true;
    if (!featureKey || !limits) return false;
    
    const featureMap: Record<string, boolean> = {
      batch: limits.canUseBatch,
      characterDNA: limits.canUseCharacterDNA,
      export: limits.canExport,
      storyMode: limits.canUseStoryMode,
      presetCombos: limits.canUsePresetCombos,
      analytics: limits.canViewAnalytics,
    };
    
    return featureMap[featureKey] ?? false;
  };

  const allowed = isFeatureAllowed();

  if (allowed) {
    return <>{children}</>;
  }

  return (
    <>
      <div 
        className={cn("relative cursor-pointer group", className)}
        onClick={() => setShowPaywall(true)}
      >
        {/* Render children with reduced opacity */}
        <div className="opacity-50 pointer-events-none select-none">
          {children}
        </div>
        
        {/* Lock overlay */}
        {showLockOverlay && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/80 backdrop-blur-sm rounded-lg border border-primary/20">
            <div className="text-center p-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500/20 to-pink-500/20 flex items-center justify-center mx-auto mb-3">
                <Crown className="h-6 w-6 text-purple-500" />
              </div>
              <p className="font-semibold text-sm mb-1">PRO Feature</p>
              <p className="text-xs text-muted-foreground mb-3">{feature}</p>
              <div className="inline-flex items-center gap-1 text-xs text-primary">
                <Lock className="h-3 w-3" />
                Click to unlock
              </div>
            </div>
          </div>
        )}
      </div>

      <Paywall 
        isOpen={showPaywall} 
        onClose={() => setShowPaywall(false)} 
        feature={feature}
      />
    </>
  );
}

/**
 * Simple badge to indicate a PRO-only feature
 */
export function ProBadge({ className }: { className?: string }) {
  return (
    <span className={cn(
      "inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium",
      "bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-500",
      className
    )}>
      <Crown className="h-2.5 w-2.5" />
      PRO
    </span>
  );
}
