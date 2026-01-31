import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Copy, Check, Trash2, Star, Sparkles, ArrowLeft, Library as LibraryIcon } from "lucide-react";
import { Link, useLocation } from "wouter";
import { getLoginUrl } from "@/const";

export default function Library() {
  const { user, isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();
  const [copied, setCopied] = useState<number | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [promptToDelete, setPromptToDelete] = useState<number | null>(null);

  const { data: prompts, isLoading, refetch } = trpc.prompts.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const deleteMutation = trpc.prompts.delete.useMutation({
    onSuccess: () => {
      toast.success("Prompt deleted");
      refetch();
      setDeleteDialogOpen(false);
    },
    onError: (error) => {
      toast.error("Failed to delete: " + error.message);
    },
  });

  const toggleFavoriteMutation = trpc.prompts.toggleFavorite.useMutation({
    onSuccess: () => {
      refetch();
    },
    onError: (error) => {
      toast.error("Failed to update favorite: " + error.message);
    },
  });

  const handleCopy = async (id: number, prompt: string) => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(id);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(null), 2000);
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  };

  const handleDelete = (id: number) => {
    setPromptToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (promptToDelete) {
      deleteMutation.mutate({ id: promptToDelete });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Sparkles className="h-12 w-12 mx-auto text-primary animate-pulse mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
          <div className="container flex h-16 items-center">
            <Link href="/" className="flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-primary" />
              <span className="text-xl font-bold gradient-text">Prompt Architect</span>
            </Link>
          </div>
        </header>
        <main className="container py-12">
          <div className="text-center max-w-md mx-auto">
            <LibraryIcon className="h-16 w-16 mx-auto text-muted-foreground mb-6" />
            <h1 className="text-2xl font-bold mb-4">Sign in to access your library</h1>
            <p className="text-muted-foreground mb-6">
              Save and organize your favorite prompts for quick access anytime.
            </p>
            <a href={getLoginUrl()}>
              <Button size="lg" className="glow-primary">
                Sign In
              </Button>
            </a>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold gradient-text">Prompt Architect</span>
          </Link>
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Generator
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-6 md:py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">My Prompt Library</h1>
          <p className="text-muted-foreground">
            Your saved prompts for quick access and reuse.
          </p>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <Sparkles className="h-12 w-12 mx-auto text-primary animate-pulse mb-4" />
            <p className="text-muted-foreground">Loading your prompts...</p>
          </div>
        ) : prompts && prompts.length > 0 ? (
          <div className="grid gap-4">
            {prompts.map((prompt) => (
              <Card key={prompt.id} className="bg-card border-border">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg truncate">{prompt.title}</CardTitle>
                      <CardDescription className="mt-1">
                        {prompt.sceneDescription.length > 100
                          ? prompt.sceneDescription.substring(0, 100) + "..."
                          : prompt.sceneDescription}
                      </CardDescription>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => toggleFavoriteMutation.mutate({ id: prompt.id })}
                        className="h-9 w-9"
                      >
                        <Star
                          className={`h-4 w-4 ${
                            prompt.isFavorite === 1
                              ? "fill-yellow-500 text-yellow-500"
                              : "text-muted-foreground"
                          }`}
                        />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleCopy(prompt.id, prompt.generatedPrompt)}
                        className="h-9 w-9"
                      >
                        {copied === prompt.id ? (
                          <Check className="h-4 w-4 text-green-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(prompt.id)}
                        className="h-9 w-9 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="bg-secondary/50 rounded-lg p-4 max-h-[200px] overflow-y-auto">
                    <pre className="whitespace-pre-wrap text-sm font-mono text-foreground">
                      {prompt.generatedPrompt}
                    </pre>
                  </div>
                  <p className="text-xs text-muted-foreground mt-3">
                    Created: {new Date(prompt.createdAt).toLocaleDateString()}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <LibraryIcon className="h-16 w-16 mx-auto text-muted-foreground mb-6" />
            <h2 className="text-xl font-semibold mb-2">No saved prompts yet</h2>
            <p className="text-muted-foreground mb-6">
              Generate a prompt and save it to build your library.
            </p>
            <Link href="/">
              <Button className="glow-primary">
                Create Your First Prompt
              </Button>
            </Link>
          </div>
        )}
      </main>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle>Delete Prompt</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this prompt? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
