import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Smile, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ExpressionSelectorProps {
  onSelect: (expression: { name: string; promptSnippet: string }) => void;
  selectedExpression?: string;
}

export function ExpressionSelector({ onSelect, selectedExpression }: ExpressionSelectorProps) {
  const { data: expressions, isLoading } = trpc.expressions.list.useQuery();

  if (isLoading) {
    return (
      <Card className="border-purple-500/30 bg-card/50 backdrop-blur">
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-purple-400" />
        </CardContent>
      </Card>
    );
  }

  // Group by intensity
  const grouped = expressions?.reduce((acc, expr) => {
    const intensity = expr.intensity || "Medium";
    if (!acc[intensity]) acc[intensity] = [];
    acc[intensity].push(expr);
    return acc;
  }, {} as Record<string, typeof expressions>);

  return (
    <Card className="border-purple-500/30 bg-card/50 backdrop-blur">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Smile className="h-5 w-5 text-purple-400" />
          Expression
        </CardTitle>
        <CardDescription>
          Choose the facial expression for your subject
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {grouped && Object.entries(grouped).map(([intensity, exprs]) => (
          <div key={intensity} className="space-y-2">
            <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {intensity} Intensity
            </h4>
            <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
              {exprs?.map((expr) => (
                <button
                  key={expr.id}
                  onClick={() => onSelect({
                    name: expr.name,
                    promptSnippet: expr.promptSnippet || "",
                  })}
                  className={cn(
                    "relative p-2 rounded-lg border text-center transition-all",
                    "hover:border-purple-500/50 hover:bg-purple-500/10",
                    selectedExpression === expr.name
                      ? "border-purple-500 bg-purple-500/20"
                      : "border-border/50 bg-background/30"
                  )}
                >
                  {selectedExpression === expr.name && (
                    <div className="absolute top-1 right-1">
                      <Check className="h-3 w-3 text-purple-400" />
                    </div>
                  )}
                  <span className="text-sm">{expr.name}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
