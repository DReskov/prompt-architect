import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { toast } from "sonner";
import { 
  Wand2, Copy, Check, Save, BookOpen, Sparkles, Menu, X, Library, Share2, 
  Zap, Image, Loader2, Download, ChevronDown, Dna, Camera, Smile, Palette,
  Ban, Shuffle, Film, Settings2
} from "lucide-react";
import { Link } from "wouter";
import { getLoginUrl } from "@/const";

// Components
import PoseSelector from "@/components/PoseSelector";
import TemplateSelector from "@/components/TemplateSelector";
import ImageUploadAnalyzer from "@/components/ImageUploadAnalyzer";
import TrendingPrompts from "@/components/TrendingPrompts";
import { CharacterDNAEditor } from "@/components/CharacterDNAEditor";
import { QuickSceneBuilder } from "@/components/QuickSceneBuilder";
import { StylePresetSelector } from "@/components/StylePresetSelector";
import { CameraAngleSelector } from "@/components/CameraAngleSelector";
import { ExpressionSelector } from "@/components/ExpressionSelector";
import { NegativePromptGenerator } from "@/components/NegativePromptGenerator";
import { PromptVariations } from "@/components/PromptVariations";
import { StoryMode } from "@/components/StoryMode";
import { Tutorial, TutorialButton } from "@/components/Tutorial";
import { LightingSetupSelector } from "@/components/LightingSetupSelector";
import { CameraLensSelector } from "@/components/CameraLensSelector";
import { PromptTemplatesGallery } from "@/components/PromptTemplatesGallery";
import { PromptVersionCompare } from "@/components/PromptVersionCompare";
import { PresetCombos } from "@/components/PresetCombos";
import { AnalyticsDashboard } from "@/components/AnalyticsDashboard";
import { Paywall, useTierCheck } from "@/components/Paywall";
import { TierBadge, useTier } from "@/components/TierBadge";
import { LoginRequired } from "@/components/LoginRequired";
import { ProFeatureGate, ProBadge } from "@/components/ProFeatureGate";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  
  // Basic form state
  const [sceneDescription, setSceneDescription] = useState("");
  const [outfit, setOutfit] = useState("");
  const [lighting, setLighting] = useState("");
  const [accessories, setAccessories] = useState("");
  const [pose, setPose] = useState<string | null>(null);
  
  // Advanced options state
  const [selectedStylePreset, setSelectedStylePreset] = useState<string | undefined>();
  const [selectedCameraAngle, setSelectedCameraAngle] = useState<string | undefined>();
  const [selectedExpression, setSelectedExpression] = useState<string | undefined>();
  const [negativePrompt, setNegativePrompt] = useState("");
  const [stylePresetData, setStylePresetData] = useState<any>(null);
  const [cameraAngleData, setCameraAngleData] = useState<any>(null);
  const [expressionData, setExpressionData] = useState<any>(null);
  
  // Lighting & Camera state
  const [selectedLighting, setSelectedLighting] = useState<string | undefined>();
  const [lightingSnippet, setLightingSnippet] = useState("");
  const [selectedCameraLens, setSelectedCameraLens] = useState<string | undefined>();
  const [cameraSnippet, setCameraSnippet] = useState("");
  const [lensSnippet, setLensSnippet] = useState("");
  
  // UI state
  const [generatedPrompt, setGeneratedPrompt] = useState("");
  const [copied, setCopied] = useState(false);
  const [saveTitle, setSaveTitle] = useState("");
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("manual");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  
  // Image generation state
  const [isRefining, setIsRefining] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  
  // Prompt comparison state
  const [showComparison, setShowComparison] = useState(false);
  const [originalPromptForCompare, setOriginalPromptForCompare] = useState("");
  const [refinedPromptForCompare, setRefinedPromptForCompare] = useState("");
  
  // Tier and paywall state
  const { isPro, isOwner, promptsUsed, promptsLimit, canGenerate, refetch: refetchTier } = useTier();
  const { paywallOpen, paywallFeature, showPaywall, closePaywall } = useTierCheck();
  const [showLoginRequired, setShowLoginRequired] = useState(false);

  // Check if first visit for tutorial
  useEffect(() => {
    const hasSeenTutorial = localStorage.getItem("prompt-architect-tutorial-seen");
    if (!hasSeenTutorial) {
      setShowTutorial(true);
    }
  }, []);

  const handleTutorialComplete = () => {
    localStorage.setItem("prompt-architect-tutorial-seen", "true");
    setShowTutorial(false);
  };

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
      setRefinedPromptForCompare(refined);
      setIsRefining(false);
      setShowComparison(true);
      toast.info("Review the changes below");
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
    // Check if user is logged in
    if (!isAuthenticated) {
      setShowLoginRequired(true);
      return;
    }
    
    // Check if user can generate (tier limits)
    if (!canGenerate && !isPro) {
      showPaywall("Prompt Generation");
      return;
    }
    
    if (!sceneDescription.trim()) {
      toast.error("Please enter a scene description");
      return;
    }
    
    // Build enhanced scene description with advanced options
    let enhancedScene = sceneDescription;
    if (stylePresetData) {
      enhancedScene += `. Style: ${stylePresetData.name} - ${stylePresetData.lightingStyle}`;
    }
    if (cameraAngleData) {
      enhancedScene += `. Camera: ${cameraAngleData.promptSnippet}`;
    }
    if (expressionData) {
      enhancedScene += `. Expression: ${expressionData.promptSnippet}`;
    }
    if (lightingSnippet) {
      enhancedScene += `. Lighting: ${lightingSnippet}`;
    }
    if (cameraSnippet || lensSnippet) {
      enhancedScene += `. Technical: ${cameraSnippet} ${lensSnippet}`;
    }
    
    generateMutation.mutate({
      sceneDescription: enhancedScene,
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
    setOriginalPromptForCompare(generatedPrompt);
    refineMutation.mutate({ prompt: generatedPrompt });
  };

  const handleAcceptRefinement = (refinedPrompt: string) => {
    setGeneratedPrompt(refinedPrompt);
    setShowComparison(false);
    toast.success("Refined prompt accepted!");
  };

  const handleRevertRefinement = () => {
    setGeneratedPrompt(originalPromptForCompare);
    setShowComparison(false);
    toast.info("Reverted to original prompt");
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

  const handleQuickSceneBuild = (scene: any) => {
    let description = "";
    if (scene.location) description += scene.location;
    if (scene.timeOfDay) description += `. ${scene.timeOfDay}`;
    if (scene.atmosphere) description += `. ${scene.atmosphere}`;
    if (scene.colorScheme) description += `. ${scene.colorScheme}`;
    setSceneDescription(description);
    setLighting(scene.timeOfDay || "");
    toast.success("Scene built! Customize further if needed.");
  };

  const handleStylePresetSelect = (preset: any) => {
    setSelectedStylePreset(preset.name);
    setStylePresetData(preset);
    toast.info(`Style "${preset.name}" selected`);
  };

  const handleCameraAngleSelect = (angle: any) => {
    setSelectedCameraAngle(angle.name);
    setCameraAngleData(angle);
  };

  const handleExpressionSelect = (expression: any) => {
    setSelectedExpression(expression.name);
    setExpressionData(expression);
  };

  const handleVariationSelect = (variation: string) => {
    setGeneratedPrompt(variation);
    toast.success("Variation selected!");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Tutorial Modal */}
      {showTutorial && (
        <Tutorial 
          onComplete={handleTutorialComplete} 
          onDismiss={handleTutorialComplete} 
        />
      )}

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold gradient-text">Prompt Architect</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-4">
            <TutorialButton onClick={() => setShowTutorial(true)} />
            <Link href="/examples" className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Examples
            </Link>
            <Link href="/pricing" className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2">
              <Zap className="h-4 w-4" />
              Pricing
            </Link>
            {isAuthenticated ? (
              <>
                <div onClick={() => !isPro && showPaywall("PRO Features")} className="cursor-pointer">
                  <TierBadge showUsage />
                </div>
                <Link href="/library" className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2">
                  <Library className="h-4 w-4" />
                  My Library
                </Link>
                {isOwner && (
                  <Link href="/admin" className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2">
                    <Settings2 className="h-4 w-4" />
                    Admin
                  </Link>
                )}
              </>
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
            {isAuthenticated && (
              <div className="flex items-center justify-between py-2 border-b border-border pb-4 mb-2">
                <TierBadge showUsage />
                {!isPro && (
                  <Button 
                    size="sm" 
                    onClick={() => { showPaywall("PRO Features"); setMobileMenuOpen(false); }}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                  >
                    Upgrade to PRO
                  </Button>
                )}
              </div>
            )}
            <button
              onClick={() => { setShowTutorial(true); setMobileMenuOpen(false); }}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors py-2 w-full"
            >
              <BookOpen className="h-5 w-5" />
              Tutorial
            </button>
            <Link
              href="/examples"
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors py-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              <BookOpen className="h-5 w-5" />
              Examples
            </Link>
            <Link
              href="/pricing"
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors py-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Zap className="h-5 w-5" />
              Pricing
            </Link>
            {isAuthenticated ? (
              <>
                <Link
                  href="/library"
                  className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors py-2"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Library className="h-5 w-5" />
                  My Library
                </Link>
                {isOwner && (
                  <Link
                    href="/admin"
                    className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors py-2"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Settings2 className="h-5 w-5" />
                    Admin Panel
                  </Link>
                )}
              </>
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
      <main className="w-full px-4 sm:px-6 md:px-8 py-4 sm:py-6 md:py-10 max-w-7xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-6 sm:mb-8 md:mb-12">
          <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-3 sm:mb-4">
            <span className="gradient-text">Prompt Godzilla</span> Ultimate Edition
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base md:text-lg lg:text-xl max-w-2xl mx-auto px-2">
            The most powerful prompt generator for AI image creation. 
            Character DNA, Story Mode, Style Presets, and more.
          </p>
        </div>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4 sm:space-y-6">
          <TabsList className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 w-full max-w-full sm:max-w-2xl mx-auto overflow-x-auto">
            <TabsTrigger value="manual" className="gap-2">
              <Wand2 className="h-4 w-4" />
              <span className="hidden sm:inline">Create</span>
            </TabsTrigger>
            <TabsTrigger value="quick" className="gap-2">
              <Zap className="h-4 w-4" />
              <span className="hidden sm:inline">Quick</span>
            </TabsTrigger>
            <TabsTrigger value="upload" className="gap-2">
              <Image className="h-4 w-4" />
              <span className="hidden sm:inline">Upload</span>
            </TabsTrigger>
            <TabsTrigger value="story" className="gap-2 relative">
              <Film className="h-4 w-4" />
              <span className="hidden sm:inline">Story</span>
              {!isPro && <ProBadge className="absolute -top-1 -right-1 scale-75" />}
            </TabsTrigger>
            <TabsTrigger value="dna" className="gap-2 hidden md:flex relative">
              <Dna className="h-4 w-4" />
              <span className="hidden sm:inline">DNA</span>
              {!isPro && <ProBadge className="absolute -top-1 -right-1 scale-75" />}
            </TabsTrigger>
          </TabsList>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Left Column - Input */}
            <div className="space-y-6">
              {/* Manual Creation Tab */}
              <TabsContent value="manual" className="mt-0 space-y-6">
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Wand2 className="h-5 w-5 text-primary" />
                      Create Your Prompt
                    </CardTitle>
                    <CardDescription>
                      Fill in the details to generate a perfect prompt
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Template Selector */}
                    <TemplateSelector onTemplateSelect={handleTemplateSelect} />

                    {/* Scene Description */}
                    <div className="space-y-2">
                      <Label htmlFor="scene">Scene Description *</Label>
                      <Textarea
                        id="scene"
                        placeholder="Describe the scene... e.g., Woman walking on a busy Manhattan street"
                        value={sceneDescription}
                        onChange={(e) => setSceneDescription(e.target.value)}
                        className="min-h-[100px] bg-background/50"
                      />
                    </div>

                    {/* Outfit */}
                    <div className="space-y-2">
                      <Label htmlFor="outfit">Outfit / Clothing</Label>
                      <Input
                        id="outfit"
                        placeholder="e.g., Elegant pink business suit with white silk blouse"
                        value={outfit}
                        onChange={(e) => setOutfit(e.target.value)}
                        className="bg-background/50"
                      />
                    </div>

                    {/* Lighting */}
                    <div className="space-y-2">
                      <Label htmlFor="lighting">Lighting / Time of Day</Label>
                      <Input
                        id="lighting"
                        placeholder="e.g., Golden hour, warm sunlight"
                        value={lighting}
                        onChange={(e) => setLighting(e.target.value)}
                        className="bg-background/50"
                      />
                    </div>

                    {/* Accessories */}
                    <div className="space-y-2">
                      <Label htmlFor="accessories">Accessories (Optional)</Label>
                      <Input
                        id="accessories"
                        placeholder="e.g., Diamond earrings, designer handbag"
                        value={accessories}
                        onChange={(e) => setAccessories(e.target.value)}
                        className="bg-background/50"
                      />
                    </div>

                    {/* Pose Selector */}
                    <PoseSelector selectedPose={pose} onPoseSelect={(p) => setPose(p)} />

                    {/* Advanced Options Collapsible */}
                    <Collapsible open={showAdvanced} onOpenChange={setShowAdvanced}>
                      <CollapsibleTrigger asChild>
                        <Button variant="outline" className="w-full justify-between">
                          <span className="flex items-center gap-2">
                            <Settings2 className="h-4 w-4" />
                            Advanced Options
                          </span>
                          <ChevronDown className={`h-4 w-4 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
                        </Button>
                      </CollapsibleTrigger>
                      <CollapsibleContent className="space-y-4 pt-4">
                        {/* Style Preset */}
                        <StylePresetSelector 
                          onSelect={handleStylePresetSelect}
                          selectedPreset={selectedStylePreset}
                        />
                        
                        {/* Camera Angle */}
                        <CameraAngleSelector
                          onSelect={handleCameraAngleSelect}
                          selectedAngle={selectedCameraAngle}
                        />
                        
                        {/* Expression */}
                        <ExpressionSelector
                          onSelect={handleExpressionSelect}
                          selectedExpression={selectedExpression}
                        />
                        
                        {/* Negative Prompt */}
                        <NegativePromptGenerator
                          sceneDescription={sceneDescription}
                          onGenerate={setNegativePrompt}
                        />
                        
                        {/* Lighting Setup */}
                        <LightingSetupSelector
                          onSelect={(snippet, name) => {
                            setLightingSnippet(snippet);
                            setSelectedLighting(name);
                          }}
                          selectedSetup={selectedLighting}
                        />
                        
                        {/* Camera & Lens */}
                        <CameraLensSelector
                          onSelect={(camSnippet, lensSnip, combinedName) => {
                            setCameraSnippet(camSnippet);
                            setLensSnippet(lensSnip);
                            setSelectedCameraLens(combinedName);
                          }}
                          selectedCombination={selectedCameraLens}
                        />
                      </CollapsibleContent>
                    </Collapsible>

                    {/* Generate Button */}
                    <Button
                      onClick={handleGenerate}
                      disabled={generateMutation.isPending}
                      className="w-full h-12 text-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                    >
                      {generateMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Sparkles className="mr-2 h-5 w-5" />
                          Generate Prompt
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Quick Scene Builder Tab */}
              <TabsContent value="quick" className="mt-0">
                <QuickSceneBuilder onBuild={handleQuickSceneBuild} />
              </TabsContent>

              {/* Image Upload Tab */}
              <TabsContent value="upload" className="mt-0">
                <ImageUploadAnalyzer onImageAnalyzed={handleImageAnalyzed} />
              </TabsContent>

              {/* Story Mode Tab */}
              <TabsContent value="story" className="mt-0">
                <ProFeatureGate feature="Story Mode" featureKey="storyMode">
                  <StoryMode />
                </ProFeatureGate>
              </TabsContent>

              {/* Character DNA Tab */}
              <TabsContent value="dna" className="mt-0">
                <ProFeatureGate feature="Character DNA" featureKey="characterDNA">
                  <CharacterDNAEditor />
                </ProFeatureGate>
              </TabsContent>
            </div>

            {/* Right Column - Output */}
            <div className="space-y-6">
              {/* Generated Prompt Display */}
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
                        {isAuthenticated && (
                          <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
                            <DialogTrigger asChild>
                              <Button variant="outline" size="sm" className="h-9">
                                <Save className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Save Prompt</DialogTitle>
                                <DialogDescription>
                                  Give your prompt a title to save it to your library.
                                </DialogDescription>
                              </DialogHeader>
                              <Input
                                placeholder="Enter a title..."
                                value={saveTitle}
                                onChange={(e) => setSaveTitle(e.target.value)}
                              />
                              <DialogFooter>
                                <Button onClick={handleSave} disabled={saveMutation.isPending}>
                                  {saveMutation.isPending ? (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  ) : (
                                    <Save className="mr-2 h-4 w-4" />
                                  )}
                                  Save
                                </Button>
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleShare}
                          className="h-9"
                        >
                          <Share2 className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </CardTitle>
                  <CardDescription>
                    Your AI-optimized prompt ready to use
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {generatedPrompt ? (
                    <div className="space-y-4">
                      <div className="p-4 rounded-lg bg-muted/50 border border-border text-sm whitespace-pre-wrap max-h-[400px] overflow-y-auto">
                        {generatedPrompt}
                      </div>
                      
                      {/* Negative Prompt Display */}
                      {negativePrompt && (
                        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30">
                          <Label className="text-xs text-red-400 mb-1 block">Negative Prompt:</Label>
                          <p className="text-sm text-muted-foreground">{negativePrompt}</p>
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="grid grid-cols-2 gap-3">
                        <Button
                          onClick={handleRefine}
                          disabled={isRefining}
                          variant="outline"
                          className="h-11"
                        >
                          {isRefining ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : (
                            <Zap className="mr-2 h-4 w-4" />
                          )}
                          Make it Better
                        </Button>
                        <Button
                          onClick={handleGenerateImage}
                          disabled={isGeneratingImage}
                          className="h-11 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                        >
                          {isGeneratingImage ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : (
                            <Image className="mr-2 h-4 w-4" />
                          )}
                          Generate Image
                        </Button>
                      </div>

                      {/* Prompt Comparison View */}
                      {showComparison && (
                        <PromptVersionCompare
                          originalPrompt={originalPromptForCompare}
                          refinedPrompt={refinedPromptForCompare}
                          onAccept={handleAcceptRefinement}
                          onRevert={handleRevertRefinement}
                          onClose={() => setShowComparison(false)}
                        />
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">
                      <Wand2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>
                        Enter your scene details and click "Generate Prompt" to create a structured prompt.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Prompt Variations */}
              {generatedPrompt && (
                <PromptVariations 
                  basePrompt={generatedPrompt} 
                  onSelectVariation={handleVariationSelect}
                />
              )}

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

              {/* Prompt Templates Gallery */}
              <PromptTemplatesGallery 
                onUseTemplate={(prompt) => {
                  setGeneratedPrompt(prompt);
                  toast.success("Template loaded! Customize it as needed.");
                }}
              />

              {/* Trending Prompts */}
              <TrendingPrompts prompts={[]} />
            </div>
          </div>
        </Tabs>

        {/* Features Section */}
        <div className="mt-12 md:mt-16">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">Ultimate Edition Features</h2>
          <div className="grid gap-6 md:grid-cols-4">
            <div className="text-center p-6">
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                <Dna className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Character DNA</h3>
              <p className="text-sm text-muted-foreground">
                Save your character's features for consistent identity across all images.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                <Film className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Story Mode</h3>
              <p className="text-sm text-muted-foreground">
                Create content series with consistent style and character.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                <Palette className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Style Presets</h3>
              <p className="text-sm text-muted-foreground">
                Apply professional photography styles with one click.
              </p>
            </div>
            <div className="text-center p-6">
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
                <Shuffle className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Variations</h3>
              <p className="text-sm text-muted-foreground">
                Generate multiple variations of your prompt instantly.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-12">
        <div className="container py-6 text-center text-sm text-muted-foreground">
          <p>Prompt Architect Ultimate Edition — The most powerful AI prompt generator.</p>
          <p className="mt-2">Character DNA • Story Mode • Style Presets • Batch Generation</p>
        </div>
      </footer>

      {/* Modals */}
      <Paywall 
        isOpen={paywallOpen} 
        onClose={closePaywall} 
        feature={paywallFeature}
        promptsUsed={promptsUsed}
        promptsLimit={promptsLimit}
      />
      <LoginRequired 
        isOpen={showLoginRequired} 
        onClose={() => setShowLoginRequired(false)} 
      />
    </div>
  );
}
