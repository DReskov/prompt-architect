import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronRight } from "lucide-react";

interface TemplateSelectorProps {
  onTemplateSelect: (category: string) => void;
}

const TEMPLATES = [
  {
    category: "Fashion",
    description: "Stylish outfits and fashion photoshoots",
    color: "from-pink-500 to-rose-500",
  },
  {
    category: "Travel",
    description: "Exotic locations and travel adventures",
    color: "from-blue-500 to-cyan-500",
  },
  {
    category: "Business",
    description: "Professional and corporate settings",
    color: "from-slate-500 to-gray-500",
  },
  {
    category: "Lifestyle",
    description: "Everyday moments and lifestyle content",
    color: "from-amber-500 to-orange-500",
  },
];

export default function TemplateSelector({ onTemplateSelect }: TemplateSelectorProps) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold mb-2">Quick Templates</h3>
        <p className="text-sm text-muted-foreground">Choose a template to get started faster</p>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {TEMPLATES.map((template) => (
          <button
            key={template.category}
            onClick={() => onTemplateSelect(template.category)}
            className="text-left"
          >
            <Card className="bg-card border-border hover:border-primary transition-colors cursor-pointer h-full">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base">{template.category}</CardTitle>
                    <CardDescription className="text-xs mt-1">
                      {template.description}
                    </CardDescription>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground mt-1" />
                </div>
              </CardHeader>
            </Card>
          </button>
        ))}
      </div>
    </div>
  );
}
