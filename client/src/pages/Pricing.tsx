import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { useTier } from "@/components/TierBadge";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { 
  Check, X, Crown, Sparkles, Zap, ArrowLeft, 
  Dna, Film, Camera, Download, BarChart3, Settings2,
  Infinity, Lock
} from "lucide-react";

const FREE_FEATURES = [
  { name: "10 prompts per month", included: true },
  { name: "Basic prompt generation", included: true },
  { name: "1 camera body", included: true },
  { name: "1 lens option", included: true },
  { name: "3 lighting setups", included: true },
  { name: "Pose selection", included: true },
  { name: "Character DNA System", included: false },
  { name: "Story Mode", included: false },
  { name: "Batch Generation", included: false },
  { name: "Export (PDF/JSON/CSV)", included: false },
  { name: "Preset Combos", included: false },
  { name: "Analytics Dashboard", included: false },
  { name: "All cameras & lenses", included: false },
  { name: "All 16 lighting setups", included: false },
];

const PRO_FEATURES = [
  { name: "Unlimited prompts", included: true, highlight: true },
  { name: "All prompt features", included: true },
  { name: "All 8 camera bodies", included: true, highlight: true },
  { name: "All 8 lens options", included: true, highlight: true },
  { name: "All 16 lighting setups", included: true, highlight: true },
  { name: "Pose selection", included: true },
  { name: "Character DNA System", included: true, highlight: true },
  { name: "Story Mode", included: true, highlight: true },
  { name: "Batch Generation", included: true, highlight: true },
  { name: "Export (PDF/JSON/CSV)", included: true },
  { name: "Preset Combos", included: true },
  { name: "Analytics Dashboard", included: true },
  { name: "Priority support", included: true },
  { name: "Early access to new features", included: true },
];

export default function Pricing() {
  const { isAuthenticated } = useAuth();
  const { isPro, isOwner, tier, promptsUsed, promptsLimit } = useTier();
  const [isLoading, setIsLoading] = useState(false);

  const handleUpgrade = async () => {
    if (!isAuthenticated) {
      window.location.href = getLoginUrl();
      return;
    }

    setIsLoading(true);
    try {
      const { data } = await trpc.stripe.createCheckout.useMutation();
      if (data?.checkoutUrl) {
        window.open(data.checkoutUrl, "_blank");
        toast.success("Redirecting to checkout...");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to create checkout session");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
        <div className="container flex h-16 items-center">
          <Link href="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Back to App
          </Link>
        </div>
      </header>

      <main className="container py-12">
        {/* Hero */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Upgrade to <span className="gradient-text">PRO</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Unlock all features and create unlimited AI image prompts with professional tools.
          </p>
        </div>

        {/* Current Status */}
        {isAuthenticated && (
          <div className="max-w-md mx-auto mb-8">
            <Card className={isPro ? "border-purple-500/50 bg-purple-500/5" : "border-border"}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Your current plan</p>
                    <p className="text-lg font-semibold flex items-center gap-2">
                      {isOwner ? (
                        <>
                          <Crown className="h-5 w-5 text-amber-500" />
                          OWNER (Unlimited)
                        </>
                      ) : isPro ? (
                        <>
                          <Crown className="h-5 w-5 text-purple-500" />
                          PRO
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-5 w-5 text-muted-foreground" />
                          FREE
                        </>
                      )}
                    </p>
                  </div>
                  {!isPro && (
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Usage this month</p>
                      <p className="text-lg font-semibold">{promptsUsed}/{promptsLimit}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* FREE Plan */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                FREE
              </CardTitle>
              <CardDescription>Get started with basic features</CardDescription>
              <div className="mt-4">
                <span className="text-4xl font-bold">€0</span>
                <span className="text-muted-foreground">/month</span>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {FREE_FEATURES.map((feature, i) => (
                  <li key={i} className="flex items-center gap-2">
                    {feature.included ? (
                      <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                    ) : (
                      <X className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    )}
                    <span className={feature.included ? "" : "text-muted-foreground"}>
                      {feature.name}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              {!isAuthenticated ? (
                <Button variant="outline" className="w-full" asChild>
                  <a href={getLoginUrl()}>Sign Up Free</a>
                </Button>
              ) : !isPro ? (
                <Button variant="outline" className="w-full" disabled>
                  Current Plan
                </Button>
              ) : (
                <Button variant="outline" className="w-full" disabled>
                  <Check className="mr-2 h-4 w-4" />
                  Included in PRO
                </Button>
              )}
            </CardFooter>
          </Card>

          {/* PRO Plan */}
          <Card className="border-purple-500/50 bg-gradient-to-b from-purple-500/10 to-transparent relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
              RECOMMENDED
            </div>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Crown className="h-5 w-5 text-purple-500" />
                PRO
              </CardTitle>
              <CardDescription>Everything you need for professional AI content</CardDescription>
              <div className="mt-4">
                <span className="text-4xl font-bold">€5</span>
                <span className="text-muted-foreground">/month</span>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {PRO_FEATURES.map((feature, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <Check className={`h-4 w-4 flex-shrink-0 ${feature.highlight ? "text-purple-500" : "text-green-500"}`} />
                    <span className={feature.highlight ? "font-medium" : ""}>
                      {feature.name}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              {isOwner ? (
                <Button className="w-full" disabled>
                  <Crown className="mr-2 h-4 w-4" />
                  Owner Access (Free Forever)
                </Button>
              ) : isPro ? (
                <Button className="w-full" disabled>
                  <Check className="mr-2 h-4 w-4" />
                  Current Plan
                </Button>
              ) : (
                <Button 
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                  onClick={handleUpgrade}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    "Processing..."
                  ) : (
                    <>
                      <Zap className="mr-2 h-4 w-4" />
                      Upgrade to PRO
                    </>
                  )}
                </Button>
              )}
            </CardFooter>
          </Card>
        </div>

        {/* Feature Comparison */}
        <div className="mt-16 max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">Feature Comparison</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-4 px-4">Feature</th>
                  <th className="text-center py-4 px-4">FREE</th>
                  <th className="text-center py-4 px-4 bg-purple-500/10">PRO</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border">
                  <td className="py-3 px-4 flex items-center gap-2">
                    <Zap className="h-4 w-4 text-muted-foreground" />
                    Monthly Prompts
                  </td>
                  <td className="text-center py-3 px-4">10</td>
                  <td className="text-center py-3 px-4 bg-purple-500/10 font-medium">
                    <Infinity className="h-4 w-4 inline" />
                  </td>
                </tr>
                <tr className="border-b border-border">
                  <td className="py-3 px-4 flex items-center gap-2">
                    <Camera className="h-4 w-4 text-muted-foreground" />
                    Camera Bodies
                  </td>
                  <td className="text-center py-3 px-4">1</td>
                  <td className="text-center py-3 px-4 bg-purple-500/10 font-medium">8</td>
                </tr>
                <tr className="border-b border-border">
                  <td className="py-3 px-4 flex items-center gap-2">
                    <Camera className="h-4 w-4 text-muted-foreground" />
                    Lens Options
                  </td>
                  <td className="text-center py-3 px-4">1</td>
                  <td className="text-center py-3 px-4 bg-purple-500/10 font-medium">8</td>
                </tr>
                <tr className="border-b border-border">
                  <td className="py-3 px-4 flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-muted-foreground" />
                    Lighting Setups
                  </td>
                  <td className="text-center py-3 px-4">3</td>
                  <td className="text-center py-3 px-4 bg-purple-500/10 font-medium">16</td>
                </tr>
                <tr className="border-b border-border">
                  <td className="py-3 px-4 flex items-center gap-2">
                    <Dna className="h-4 w-4 text-muted-foreground" />
                    Character DNA
                  </td>
                  <td className="text-center py-3 px-4">
                    <X className="h-4 w-4 text-muted-foreground mx-auto" />
                  </td>
                  <td className="text-center py-3 px-4 bg-purple-500/10">
                    <Check className="h-4 w-4 text-green-500 mx-auto" />
                  </td>
                </tr>
                <tr className="border-b border-border">
                  <td className="py-3 px-4 flex items-center gap-2">
                    <Film className="h-4 w-4 text-muted-foreground" />
                    Story Mode
                  </td>
                  <td className="text-center py-3 px-4">
                    <X className="h-4 w-4 text-muted-foreground mx-auto" />
                  </td>
                  <td className="text-center py-3 px-4 bg-purple-500/10">
                    <Check className="h-4 w-4 text-green-500 mx-auto" />
                  </td>
                </tr>
                <tr className="border-b border-border">
                  <td className="py-3 px-4 flex items-center gap-2">
                    <Settings2 className="h-4 w-4 text-muted-foreground" />
                    Batch Generation
                  </td>
                  <td className="text-center py-3 px-4">
                    <X className="h-4 w-4 text-muted-foreground mx-auto" />
                  </td>
                  <td className="text-center py-3 px-4 bg-purple-500/10">
                    <Check className="h-4 w-4 text-green-500 mx-auto" />
                  </td>
                </tr>
                <tr className="border-b border-border">
                  <td className="py-3 px-4 flex items-center gap-2">
                    <Download className="h-4 w-4 text-muted-foreground" />
                    Export Options
                  </td>
                  <td className="text-center py-3 px-4">
                    <X className="h-4 w-4 text-muted-foreground mx-auto" />
                  </td>
                  <td className="text-center py-3 px-4 bg-purple-500/10">
                    <Check className="h-4 w-4 text-green-500 mx-auto" />
                  </td>
                </tr>
                <tr className="border-b border-border">
                  <td className="py-3 px-4 flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-muted-foreground" />
                    Analytics Dashboard
                  </td>
                  <td className="text-center py-3 px-4">
                    <X className="h-4 w-4 text-muted-foreground mx-auto" />
                  </td>
                  <td className="text-center py-3 px-4 bg-purple-500/10">
                    <Check className="h-4 w-4 text-green-500 mx-auto" />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-16 max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">Frequently Asked Questions</h2>
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold mb-2">Can I cancel anytime?</h3>
              <p className="text-muted-foreground">
                Yes! You can cancel your PRO subscription at any time. You'll continue to have access until the end of your billing period.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">What payment methods do you accept?</h3>
              <p className="text-muted-foreground">
                We accept all major credit cards through Stripe, including Visa, Mastercard, and American Express.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Do unused prompts roll over?</h3>
              <p className="text-muted-foreground">
                No, the FREE tier's 10 prompts reset each month. PRO users have unlimited prompts, so this doesn't apply.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Is there a free trial for PRO?</h3>
              <p className="text-muted-foreground">
                The FREE tier lets you try the basic features. When you're ready for more, upgrade to PRO for the full experience.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-16">
        <div className="container py-8 text-center text-sm text-muted-foreground">
          <p>Prompt Architect — Professional AI Prompt Generation</p>
        </div>
      </footer>
    </div>
  );
}
