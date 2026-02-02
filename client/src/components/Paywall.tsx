import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Check, Crown, Sparkles, Zap, Camera, Lightbulb, Layers, Download, Users, BarChart3 } from "lucide-react";
import { Link, useLocation } from "wouter";

interface PaywallProps {
  isOpen: boolean;
  onClose: () => void;
  feature?: string;
  promptsUsed?: number;
  promptsLimit?: number;
}

const PRO_FEATURES = [
  { icon: Sparkles, text: "Unlimited prompt generation" },
  { icon: Camera, text: "All 8 cameras & 8 lenses" },
  { icon: Lightbulb, text: "All 16 lighting setups" },
  { icon: Layers, text: "Character DNA System" },
  { icon: Zap, text: "Batch prompt generation" },
  { icon: Download, text: "Export (PDF, JSON, CSV)" },
  { icon: Users, text: "Story Mode for campaigns" },
  { icon: BarChart3, text: "Analytics Dashboard" },
];

export function Paywall({ isOpen, onClose, feature, promptsUsed, promptsLimit }: PaywallProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleUpgrade = async () => {
    setIsLoading(true);
    // TODO: Integrate with Stripe
    // For now, show a message
    setTimeout(() => {
      setIsLoading(false);
      alert("Stripe integration coming soon! Contact the owner for PRO access.");
    }, 1000);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Crown className="h-6 w-6 text-yellow-500" />
            Upgrade to PRO
          </DialogTitle>
          <DialogDescription>
            {feature ? (
              <span>Unlock <strong>{feature}</strong> and all premium features</span>
            ) : promptsUsed !== undefined && promptsLimit !== undefined ? (
              <span>You've used {promptsUsed}/{promptsLimit} free prompts this month</span>
            ) : (
              <span>Get unlimited access to all features</span>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          {/* Pricing Card */}
          <Card className="border-2 border-purple-500/50 bg-gradient-to-br from-purple-500/10 to-pink-500/10">
            <CardContent className="pt-6">
              <div className="text-center mb-4">
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-4xl font-bold">€5</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
                <p className="text-sm text-muted-foreground mt-1">Cancel anytime</p>
              </div>

              {/* Features List */}
              <div className="space-y-2">
                {PRO_FEATURES.map((item, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="h-5 w-5 rounded-full bg-green-500/20 flex items-center justify-center">
                      <Check className="h-3 w-3 text-green-500" />
                    </div>
                    <item.icon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{item.text}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* CTA Button */}
          <Link href="/pricing" onClick={onClose}>
            <Button 
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              size="lg"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              Upgrade to PRO - €5/month
            </Button>
          </Link>

          {/* Free Tier Info */}
          <div className="text-center">
            <p className="text-xs text-muted-foreground">
              Free tier includes: 10 prompts/month, 1 camera, 1 lens, 3 lighting setups
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Hook for checking tier and showing paywall
export function useTierCheck() {
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [paywallFeature, setPaywallFeature] = useState<string | undefined>();

  const checkFeature = (feature: string, hasAccess: boolean) => {
    if (!hasAccess) {
      setPaywallFeature(feature);
      setPaywallOpen(true);
      return false;
    }
    return true;
  };

  const showPaywall = (feature?: string) => {
    setPaywallFeature(feature);
    setPaywallOpen(true);
  };

  const closePaywall = () => {
    setPaywallOpen(false);
    setPaywallFeature(undefined);
  };

  return {
    paywallOpen,
    paywallFeature,
    checkFeature,
    showPaywall,
    closePaywall,
  };
}
