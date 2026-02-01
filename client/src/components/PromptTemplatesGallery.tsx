import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BookOpen, Star, Copy, Check, Sparkles, ExternalLink } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface PromptTemplatesGalleryProps {
  onUseTemplate: (prompt: string) => void;
}

const categoryColors: Record<string, string> = {
  Fashion: "bg-pink-500/20 text-pink-400 border-pink-500/30",
  Travel: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  Business: "bg-slate-500/20 text-slate-400 border-slate-500/30",
  Lifestyle: "bg-green-500/20 text-green-400 border-green-500/30",
  Fitness: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  Seasonal: "bg-amber-500/20 text-amber-400 border-amber-500/30",
};

export function PromptTemplatesGallery({ onUseTemplate }: PromptTemplatesGalleryProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [customFields, setCustomFields] = useState<Record<string, string>>({});
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [activeCategory, setActiveCategory] = useState("all");

  const { data: templates, isLoading } = trpc.promptGallery.list.useQuery();
  const incrementUse = trpc.promptGallery.incrementUseCount.useMutation();

  const categories = templates ? Array.from(new Set(templates.map((t: any) => t.category))) as string[] : [];
  const filteredTemplates = activeCategory === "all" 
    ? templates 
    : templates?.filter((t: any) => t.category === activeCategory);

  const featuredTemplates = templates?.filter((t: any) => t.isFeatured === 1);

  const handleUseTemplate = (template: any) => {
    let finalPrompt = template.fullPrompt;
    
    // Replace customizable fields
    if (template.customizableFields) {
      const fields = JSON.parse(template.customizableFields);
      fields.forEach((field: string) => {
        const value = customFields[field] || `[${field}]`;
        finalPrompt = finalPrompt.replace(`[${field}]`, value);
      });
    }

    onUseTemplate(finalPrompt);
    incrementUse.mutate({ id: template.id });
    toast.success("Template applied! You can now customize it further.");
    setSelectedTemplate(null);
    setCustomFields({});
  };

  const handleCopyPrompt = async (template: any) => {
    await navigator.clipboard.writeText(template.fullPrompt);
    setCopiedId(template.id);
    setTimeout(() => setCopiedId(null), 2000);
    toast.success("Template copied to clipboard!");
  };

  const openGemini = (template: any) => {
    let finalPrompt = template.fullPrompt;
    if (template.customizableFields) {
      const fields = JSON.parse(template.customizableFields);
      fields.forEach((field: string) => {
        const value = customFields[field] || `[${field}]`;
        finalPrompt = finalPrompt.replace(`[${field}]`, value);
      });
    }
    const encodedPrompt = encodeURIComponent(finalPrompt);
    window.open(`https://gemini.google.com/app?q=${encodedPrompt}`, '_blank');
    incrementUse.mutate({ id: template.id });
  };

  if (isLoading) {
    return (
      <Card className="bg-card/50 backdrop-blur">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <BookOpen className="h-5 w-5 text-purple-500" />
            Prompt Templates Gallery
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-pulse text-muted-foreground">Loading templates...</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card/50 backdrop-blur">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <BookOpen className="h-5 w-5 text-purple-500" />
          Prompt Templates Gallery
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Featured Section */}
        {featuredTemplates && featuredTemplates.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
              Featured Templates
            </h4>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {featuredTemplates.slice(0, 4).map((template: any) => (
                <div
                  key={template.id}
                  className="shrink-0 w-48 p-3 rounded-lg border border-yellow-500/30 bg-yellow-500/5 cursor-pointer hover:bg-yellow-500/10 transition-colors"
                  onClick={() => setSelectedTemplate(template)}
                >
                  <p className="font-medium text-sm truncate">{template.title}</p>
                  <Badge variant="outline" className={cn("mt-1 text-xs", categoryColors[template.category])}>
                    {template.category}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Category Filter */}
        <ScrollArea className="w-full">
          <div className="flex gap-2 pb-2">
            <Button
              variant={activeCategory === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveCategory("all")}
              className="shrink-0"
            >
              All
            </Button>
            {categories.map(cat => (
              <Button
                key={cat}
                variant={activeCategory === cat ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveCategory(cat)}
                className="shrink-0"
              >
                {cat}
              </Button>
            ))}
          </div>
        </ScrollArea>

        {/* Templates List */}
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-3">
            {filteredTemplates?.map((template: any) => (
              <div
                key={template.id}
                className="rounded-lg border p-4 hover:border-primary/50 hover:bg-accent/50 transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-semibold">{template.title}</h4>
                      {template.isFeatured === 1 && (
                        <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                      )}
                      <Badge variant="outline" className={categoryColors[template.category]}>
                        {template.category}
                      </Badge>
                      {template.subcategory && (
                        <Badge variant="secondary" className="text-xs">
                          {template.subcategory}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {template.description}
                    </p>
                    {template.tags && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {JSON.parse(template.tags).map((tag: string, i: number) => (
                          <Badge key={i} variant="outline" className="text-xs">
                            #{tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    {template.estimatedQuality && (
                      <Badge variant="secondary" className="text-xs">
                        {template.estimatedQuality}/10
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="flex gap-2 mt-3">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button 
                        size="sm" 
                        variant="default"
                        onClick={() => setSelectedTemplate(template)}
                      >
                        <Sparkles className="h-4 w-4 mr-1" />
                        Use Template
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>{template.title}</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <p className="text-sm text-muted-foreground">{template.description}</p>
                        
                        {template.customizableFields && JSON.parse(template.customizableFields).length > 0 && (
                          <div className="space-y-3">
                            <h4 className="font-medium">Customize Fields:</h4>
                            {JSON.parse(template.customizableFields).map((field: string) => (
                              <div key={field} className="space-y-1">
                                <Label htmlFor={field}>{field}</Label>
                                <Input
                                  id={field}
                                  placeholder={`Enter ${field.toLowerCase()}...`}
                                  value={customFields[field] || ""}
                                  onChange={(e) => setCustomFields(prev => ({
                                    ...prev,
                                    [field]: e.target.value
                                  }))}
                                />
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="space-y-2">
                          <h4 className="font-medium">Preview:</h4>
                          <div className="bg-muted/50 p-3 rounded-lg text-sm max-h-48 overflow-y-auto">
                            {(() => {
                              let preview = template.fullPrompt;
                              if (template.customizableFields) {
                                JSON.parse(template.customizableFields).forEach((field: string) => {
                                  const value = customFields[field] || `[${field}]`;
                                  preview = preview.replace(`[${field}]`, value);
                                });
                              }
                              return preview;
                            })()}
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button onClick={() => handleUseTemplate(template)} className="flex-1">
                            <Sparkles className="h-4 w-4 mr-1" />
                            Apply to Generator
                          </Button>
                          <Button variant="outline" onClick={() => openGemini(template)}>
                            <ExternalLink className="h-4 w-4 mr-1" />
                            Open in Gemini
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>

                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleCopyPrompt(template)}
                  >
                    {copiedId === template.id ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>

                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => openGemini(template)}
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
