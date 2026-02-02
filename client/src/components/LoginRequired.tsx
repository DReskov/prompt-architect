import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { LogIn, Sparkles, Shield, History, Heart } from "lucide-react";

interface LoginRequiredProps {
  isOpen: boolean;
  onClose: () => void;
}

const LOGIN_BENEFITS = [
  { icon: Sparkles, text: "Generate AI image prompts" },
  { icon: History, text: "Save your prompt history" },
  { icon: Heart, text: "Create favorites & presets" },
  { icon: Shield, text: "Access all features" },
];

export function LoginRequired({ isOpen, onClose }: LoginRequiredProps) {
  const handleLogin = () => {
    window.location.href = getLoginUrl();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <LogIn className="h-6 w-6 text-purple-500" />
            Sign In Required
          </DialogTitle>
          <DialogDescription>
            Create an account or sign in to start generating perfect prompts
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          {/* Benefits */}
          <div className="space-y-2">
            {LOGIN_BENEFITS.map((item, index) => (
              <div key={index} className="flex items-center gap-3 p-2 rounded-lg bg-secondary/50">
                <item.icon className="h-5 w-5 text-purple-500" />
                <span className="text-sm">{item.text}</span>
              </div>
            ))}
          </div>

          {/* Login Button */}
          <Button 
            onClick={handleLogin} 
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            size="lg"
          >
            <LogIn className="h-4 w-4 mr-2" />
            Sign In with Manus
          </Button>

          {/* Note */}
          <p className="text-xs text-muted-foreground text-center">
            Sign in with your Manus account. Google, GitHub, and other providers coming soon!
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Hook for requiring login
export function useLoginRequired() {
  const { isAuthenticated, loading } = useAuth();

  const requireLogin = (callback: () => void) => {
    if (!isAuthenticated) {
      return false;
    }
    callback();
    return true;
  };

  return {
    isAuthenticated,
    loading,
    requireLogin,
  };
}
