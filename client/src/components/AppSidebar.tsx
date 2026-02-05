import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { 
  Menu, X, Wand2, Zap, Image, Film, Dna, BookOpen, Library, Settings2, 
  LogOut, ChevronDown, Sparkles, BarChart3, Palette, Camera
} from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { TierBadge, useTier } from "./TierBadge";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

interface AppSidebarProps {
  onNavigate?: () => void;
}

export function AppSidebar({ onNavigate }: AppSidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const { isOwner } = useTier();
  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      toast.success("Logged out successfully");
      window.location.href = "/";
    },
  });

  const handleNavigate = () => {
    onNavigate?.();
    setIsOpen(false);
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  return (
    <>
      {/* Mobile Hamburger Button */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-40 md:hidden"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </Button>

      {/* Sidebar Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen w-64 bg-background border-r border-border transform transition-transform duration-300 z-40 overflow-y-auto
          ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
          md:relative md:w-72 md:border-r`}
      >
        {/* Logo */}
        <div className="p-4 border-b border-border">
          <Link href="/" className="flex items-center gap-2" onClick={handleNavigate}>
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="text-lg font-bold gradient-text">Prompt Architect</span>
          </Link>
        </div>

        {/* User Info */}
        {isAuthenticated && (
          <div className="p-4 border-b border-border space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium truncate">{user?.name}</p>
                <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
              </div>
              <TierBadge />
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="p-4 space-y-2">
          {/* Main Features */}
          <Collapsible defaultOpen>
            <CollapsibleTrigger className="flex items-center justify-between w-full px-3 py-2 rounded-lg hover:bg-accent transition-colors">
              <div className="flex items-center gap-2">
                <Wand2 className="h-4 w-4" />
                <span className="font-medium">Create Prompt</span>
              </div>
              <ChevronDown className="h-4 w-4 transition-transform" />
            </CollapsibleTrigger>
            <CollapsibleContent className="pl-6 space-y-2 mt-2">
              <button
                onClick={handleNavigate}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
              >
                <Palette className="h-4 w-4" />
                Quick Templates
              </button>
              <button
                onClick={handleNavigate}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
              >
                <Camera className="h-4 w-4" />
                Camera & Lighting
              </button>
              <button
                onClick={handleNavigate}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
              >
                <Zap className="h-4 w-4" />
                Advanced Options
              </button>
            </CollapsibleContent>
          </Collapsible>

          {/* Upload & Analysis */}
          <Collapsible>
            <CollapsibleTrigger className="flex items-center justify-between w-full px-3 py-2 rounded-lg hover:bg-accent transition-colors">
              <div className="flex items-center gap-2">
                <Image className="h-4 w-4" />
                <span className="font-medium">Upload & Analyze</span>
              </div>
              <ChevronDown className="h-4 w-4 transition-transform" />
            </CollapsibleTrigger>
            <CollapsibleContent className="pl-6 space-y-2 mt-2">
              <button
                onClick={handleNavigate}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
              >
                <Image className="h-4 w-4" />
                Photo Analysis
              </button>
              <button
                onClick={handleNavigate}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
              >
                <Zap className="h-4 w-4" />
                Quick Scene Builder
              </button>
            </CollapsibleContent>
          </Collapsible>

          {/* Pro Features */}
          <Collapsible>
            <CollapsibleTrigger className="flex items-center justify-between w-full px-3 py-2 rounded-lg hover:bg-accent transition-colors">
              <div className="flex items-center gap-2">
                <Dna className="h-4 w-4" />
                <span className="font-medium">PRO Features</span>
              </div>
              <ChevronDown className="h-4 w-4 transition-transform" />
            </CollapsibleTrigger>
            <CollapsibleContent className="pl-6 space-y-2 mt-2">
              <button
                onClick={handleNavigate}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
              >
                <Dna className="h-4 w-4" />
                Character DNA
              </button>
              <button
                onClick={handleNavigate}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
              >
                <Film className="h-4 w-4" />
                Story Mode
              </button>
              <button
                onClick={handleNavigate}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
              >
                <Palette className="h-4 w-4" />
                Preset Combos
              </button>
            </CollapsibleContent>
          </Collapsible>

          {/* Library & Analytics */}
          <Collapsible>
            <CollapsibleTrigger className="flex items-center justify-between w-full px-3 py-2 rounded-lg hover:bg-accent transition-colors">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                <span className="font-medium">Library & Stats</span>
              </div>
              <ChevronDown className="h-4 w-4 transition-transform" />
            </CollapsibleTrigger>
            <CollapsibleContent className="pl-6 space-y-2 mt-2">
              <Link
                href="/library"
                onClick={handleNavigate}
                className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
              >
                <Library className="h-4 w-4" />
                My Library
              </Link>
              <button
                onClick={handleNavigate}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
              >
                <BarChart3 className="h-4 w-4" />
                Analytics
              </button>
            </CollapsibleContent>
          </Collapsible>

          {/* Help & Settings */}
          <Collapsible>
            <CollapsibleTrigger className="flex items-center justify-between w-full px-3 py-2 rounded-lg hover:bg-accent transition-colors">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                <span className="font-medium">Help & More</span>
              </div>
              <ChevronDown className="h-4 w-4 transition-transform" />
            </CollapsibleTrigger>
            <CollapsibleContent className="pl-6 space-y-2 mt-2">
              <Link
                href="/examples"
                onClick={handleNavigate}
                className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
              >
                <BookOpen className="h-4 w-4" />
                Examples
              </Link>
              <Link
                href="/pricing"
                onClick={handleNavigate}
                className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
              >
                <Sparkles className="h-4 w-4" />
                Pricing
              </Link>
              {isOwner && (
                <Link
                  href="/admin"
                  onClick={handleNavigate}
                  className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
                >
                  <Settings2 className="h-4 w-4" />
                  Admin Panel
                </Link>
              )}
            </CollapsibleContent>
          </Collapsible>
        </nav>

        {/* Footer */}
        {isAuthenticated && (
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-border">
            <Button
              variant="outline"
              className="w-full justify-start gap-2"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        )}
      </aside>
    </>
  );
}
