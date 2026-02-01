import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Wand2, Copy, Check, Save, BookOpen, Sparkles, Menu, X, Library, Share2, Zap, Image, Loader2, Download } from "lucide-react";
import { Link } from "wouter";
import { getLoginUrl } from "@/const";
import PoseSelector from "@/components/PoseSelector";
import TemplateSelector from "@/components/TemplateSelector";
import ImageUploadAnalyzer from "@/components/ImageUploadAnalyzer";
import TrendingPrompts from "@/components/TrendingPrompts";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [sceneDescription, setSceneDescription] = useState("");
  const [outfit, setOutfit] = useState("");
  const [lighting, setLighting] = useState("");
  const [accessories, setAccessories] = useState("");
  const [pose, setPose] = useState<string | null>(null);
  const [generatedPrompt, setGeneratedPrompt] = useState("");
  const [copied, setCopied] = useState(false);
  const [saveTitle, setSaveTitle] = useState("");
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("manual");
  const [isRefining, setIsRefining] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);

  const generateMutation = trpc.prompts.generate.useMutation({
    onSuccess: (data) => {
      const prompt = typeof data.generatedPrompt === 'string' ? data.generatedPrompt : '';
      setGeneratedPrompt(prompt);
      toast.success("Prompt generated successfully!");
    },
    onError: (error) => {
      toast.error("Failed to generate prompt: " + error.message);
    },
  });

  const saveMutation = trpc.prompts.save.useMutation({
    onSuccess: () => {
      toast.success("Prompt saved to your library!");
      setSaveDialogOpen(false);
      setSaveTitle("");
    },
    onError: (error) => {
      toast.error("Failed to save prompt: " + error.message);
    },
  });

  const shareMutation = trpc.prompts.share.useMutation({
    onSuccess: (data) => {
      navigator.clipboard.writeText(data.shareUrl);
      toast.success("Share link copied to clipboard!");
    },
    onError: (error) => {
      toast.error("Failed to share prompt: " + error.message);
    },
  });

  const refineMutation = trpc.prompts.refine.useMutation({
    onSuccess: (data) => {
      const refined = typeof data.refinedPrompt === 'string' ? data.refinedPrompt : '';
      setGeneratedPrompt(refined);
      setIsRefining(false);
      toast.success("Prompt refined! It's now even better.");
    },
    onError: (error) => {
      setIsRefining(false);
      toast.error("Failed to refine prompt: " + error.message);
    },
  });

  const generateImageMutation = trpc.prompts.generateImage.useMutation({
    onSuccess: (data) => {
      if (data.success && data.imageUrl) {
        setGeneratedImageUrl(data.imageUrl);
        toast.success("Image generated successfully!");
      } else {
        toast.error(data.error || "Failed to generate image");
      }
      setIsGeneratingImage(false);
    },
    onError: (error) => {
      setIsGeneratingImage(false);
      toast.error("Failed to generate image: " + error.message);
    },
  });

  const handleGenerate = () => {
    if (!sceneDescription.trim()) {
      toast.error("Please enter a scene description");
      return;
    }
    generateMutation.mutate({
      sceneDescription,
      outfit: outfit || undefined,
      lighting: lighting || undefined,
      accessories: accessories || undefined,
      pose: pose || undefined,
    });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  };

  const handleSave = () => {
    if (!saveTitle.trim()) {
      toast.error("Please enter a title for your prompt");
      return;
    }
    saveMutation.mutate({
      title: saveTitle,
      sceneDescription,
      outfit: outfit || undefined,
      lighting: lighting || undefined,
      accessories: accessories || undefined,
      generatedPrompt,
    });
  };

  const handleShare = () => {
    if (generatedPrompt) {
      shareMutation.mutate({ promptId: 0 });
    }
  };

  const handleRefine = () => {
    if (!generatedPrompt) return;
    setIsRefining(true);
    refineMutation.mutate({ prompt: generatedPrompt });
  };

  const handleGenerateImage = () => {
    if (!generatedPrompt) return;
    setIsGeneratingImage(true);
    setGeneratedImageUrl(null);
    generateImageMutation.mutate({ prompt: generatedPrompt });
  };

  const handleDownloadImage = () => {
    if (!generatedImageUrl) return;
    const link = document.createElement('a');
    link.href = generatedImageUrl;
    link.download = 'generated-image.png';
    link.click();
  };

  const handleImageAnalyzed = (analysis: any) => {
    setSceneDescription(analysis.scene);
    setOutfit(analysis.outfit);
    setLighting(analysis.lighting);
    setAccessories(analysis.accessories);
    setPose(analysis.pose);
    setActiveTab("manual");
  };

  const handleTemplateSelect = (category: string) => {
    setSceneDescription(`A professional ${category.toLowerCase()} photoshoot`);
    toast.info(`Template "${category}" loaded. Customize the details below.`);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold gradient-text">Prompt Architect</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/examples" className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Examples
            </Link>
            {isAuthenticated ? (
              <Link href="/library" className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2">
                <Library className="h-4 w-4" />
                My Library
              </Link>
            ) : (
              <a href={getLoginUrl()} className="text-muted-foreground hover:text-foreground transition-colors">
                Sign In
              </a>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav className="md:hidden border-t border-border bg-background p-4 space-y-4">
            <Link
              href="/examples"
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors py-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              <BookOpen className="h-5 w-5" />
              Examples
            </Link>
            {isAuthenticated ? (
              <Link
                href="/library"
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Library className="h-5 w-5" />
                My Library
              </Link>
            ) : (
              <a
                href={getLoginUrl()}
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors py-2"
              >
                Sign In
              </a>
            )}
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="container py-6 md:py-10">
        {/* Hero Section */}
        <div className="text-center mb-8 md:mb-12">
          <h1 className="text-3xl md:text-5xl font-bold mb-4">
            Create <span className="gradient-text">Perfect Prompts</span> for AI Image Generation
          </h1>
          <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto">
            Transform simple ideas into detailed, structured prompts for AI image generation. 
            Optimized for Gemini 2.5 Flash (Nano Banana) and other AI image models.
          </p>
        </div>

        {/* SEO Keywords Section - Hidden but indexed */}
        <div className="sr-only">
          <h2>AI Prompt Generator for Image Creation</h2>
          <p>Prompt Architect is your ultimate tool for generating professional AI image prompts. Whether you are using Nano Banana, Gemini 2.5 Flash, or other AI image models, our structured prompt generator helps you create detailed, keyword-rich prompts that produce stunning results.</p>
          <p>Our prompt engineering tool uses a proven 6-section structure to ensure consistency and quality in every generated prompt. Perfect for content creators, influencers, and AI enthusiasts.</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Input Form with Tabs */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wand2 className="h-5 w-5 text-primary" />
                Scene Details
              </CardTitle>
              <CardDescription>
                Enter your scene details in Croatian or English. The output will always be in English.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-4">
                  <TabsTrigger value="manual" className="text-xs md:text-sm">Manual</TabsTrigger>
                  <TabsTrigger value="template" className="text-xs md:text-sm">Template</TabsTrigger>
                  <TabsTrigger value="upload" className="text-xs md:text-sm">Upload</TabsTrigger>
                </TabsList>

                <TabsContent value="manual" className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="scene" className="text-base font-medium">
                      Scene Description <span className="text-destructive">*</span>
                    </Label>
                    <Textarea
                      id="scene"
                      placeholder="e.g., Woman walking down a busy Manhattan street, confident pose..."
                      value={sceneDescription}
                      onChange={(e) => setSceneDescription(e.target.value)}
                      className="min-h-[120px] text-base bg-input border-border resize-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="outfit" className="text-base font-medium">
                      Outfit / Clothing
                    </Label>
                    <Textarea
                      id="outfit"
                      placeholder="e.g., Elegant pink business suit, white silk blouse..."
                      value={outfit}
                      onChange={(e) => setOutfit(e.target.value)}
                      className="min-h-[80px] text-base bg-input border-border resize-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="lighting" className="text-base font-medium">
                      Lighting / Time of Day
                    </Label>
                    <Input
                      id="lighting"
                      placeholder="e.g., Golden hour, bright sunny day, neon night lights..."
                      value={lighting}
                      onChange={(e) => setLighting(e.target.value)}
                      className="text-base bg-input border-border h-12"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="accessories" className="text-base font-medium">
                      Accessories (Optional)
                    </Label>
                    <Input
                      id="accessories"
                      placeholder="e.g., Designer handbag, gold watch, sunglasses..."
                      value={accessories}
                      onChange={(e) => setAccessories(e.target.value)}
                      className="text-base bg-input border-border h-12"
                    />
                  </div>

                  <PoseSelector selectedPose={pose} onPoseSelect={setPose} />

                  <Button
                    onClick={handleGenerate}
                    disabled={generateMutation.isPending || !sceneDescription.trim()}
                    className="w-full h-14 text-lg font-semibold glow-primary"
                    size="lg"
                  >
                    {generateMutation.isPending ? (
                      <>
                        <Wand2 className="mr-2 h-5 w-5 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Wand2 className="mr-2 h-5 w-5" />
                        Generate Prompt
                      </>
                    )}
                  </Button>
                </TabsContent>

                <TabsContent value="template">
                  <TemplateSelector onTemplateSelect={handleTemplateSelect} />
                </TabsContent>

                <TabsContent value="upload">
                  <ImageUploadAnalyzer onImageAnalyzed={handleImageAnalyzed} />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Output Display */}
          <div className="space-y-6">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    Generated Prompt
                  </span>
                  {generatedPrompt && (
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCopy}
                        className="h-9"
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
                        onClick={handleShare}
                        className="h-9"
                      >
                        <Share2 className="h-4 w-4" />
                      </Button>
                      {isAuthenticated && (
                        <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" className="h-9">
                              <Save className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="bg-card border-border">
                            <DialogHeader>
                              <DialogTitle>Save to Library</DialogTitle>
                              <DialogDescription>
                                Give your prompt a memorable title to find it later.
                              </DialogDescription>
                            </DialogHeader>
                            <div className="py-4">
                              <Label htmlFor="save-title">Title</Label>
                              <Input
                                id="save-title"
                                value={saveTitle}
                                onChange={(e) => setSaveTitle(e.target.value)}
                                placeholder="e.g., Manhattan Business Woman"
                                className="mt-2 bg-input border-border"
                              />
                            </div>
                            <DialogFooter>
                              <Button
                                onClick={handleSave}
                                disabled={saveMutation.isPending}
                              >
                                {saveMutation.isPending ? "Saving..." : "Save Prompt"}
                              </Button>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      )}
                    </div>
                  )}
                </CardTitle>
                <CardDescription>
                  Your structured prompt ready for Nano Banana / Gemini 2.5 Flash
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {generatedPrompt ? (
                  <>
                    <div className="bg-secondary/50 rounded-lg p-4 md:p-6 max-h-[400px] overflow-y-auto">
                      <pre className="whitespace-pre-wrap text-sm md:text-base font-mono leading-relaxed text-foreground">
                        {generatedPrompt}
                      </pre>
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-3">
                      <Button
                        onClick={handleRefine}
                        disabled={isRefining}
                        variant="outline"
                        className="flex-1 h-12"
                      >
                        {isRefining ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Refining...
                          </>
                        ) : (
                          <>
                            <Zap className="mr-2 h-4 w-4" />
                            Make it Better
                          </>
                        )}
                      </Button>
                      <Button
                        onClick={handleGenerateImage}
                        disabled={isGeneratingImage}
                        className="flex-1 h-12 glow-primary"
                      >
                        {isGeneratingImage ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Generating Image...
                          </>
                        ) : (
                          <>
                            <Image className="mr-2 h-4 w-4" />
                            Generate Image
                          </>
                        )}
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="bg-secondary/30 rounded-lg p-8 md:p-12 text-center">
                    <Wand2 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">
                      Enter your scene details and click "Generate Prompt" to create a structured prompt.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Generated Image Display */}
            {generatedImageUrl && (
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <Image className="h-5 w-5 text-primary" />
                      Generated Image
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleDownloadImage}
                      className="h-9"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </CardTitle>
                  <CardDescription>
                    Image generated from your prompt using AI
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg overflow-hidden border border-border">
                    <img
                      src={generatedImageUrl}
                      alt="Generated from prompt"
                      className="w-full h-auto"
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Trending Prompts */}
            <TrendingPrompts prompts={[]} />
          </div>
        </div>

        {/* Features Section */}
        <div className="mt-12 md:mt-16">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">Why Choose Prompt Architect?</h2>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="text-center p-6">
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                <Wand2 className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">6-Section Structure</h3>
              <p className="text-sm text-muted-foreground">
                Every prompt follows a proven structure for maximum quality and consistency.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Identity Preservation</h3>
              <p className="text-sm text-muted-foreground">
                Built-in clauses ensure your AI character's face remains consistent across scenes.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                <Copy className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">One-Click Copy</h3>
              <p className="text-sm text-muted-foreground">
                Instantly copy your generated prompt and paste it directly into Gemini.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-12">
        <div className="container py-6 text-center text-sm text-muted-foreground">
          <p>Prompt Architect — Create perfect prompts for AI image generation. Optimized for Nano Banana and Gemini 2.5 Flash models.</p>
          <p className="mt-2">Professional prompt engineering tool for AI image creators, influencers, and content creators.</p>
        </div>
      </footer>
    </div>
  );
}
