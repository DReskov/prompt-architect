import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle2, TrendingUp } from "lucide-react";

interface QualityScore {
  score: number;
  hasAllSections: boolean;
  hasIdentityClause: boolean;
  specificity: number;
  realism: number;
  feedback: string;
}

interface PromptQualityAnalyzerProps {
  qualityScore?: QualityScore;
  isAnalyzing?: boolean;
}

export default function PromptQualityAnalyzer({
  qualityScore,
  isAnalyzing = false,
}: PromptQualityAnalyzerProps) {
  if (!qualityScore && !isAnalyzing) {
    return null;
  }

  const getScoreColor = (score: number) => {
    if (score >= 8) return "text-green-500";
    if (score >= 6) return "text-yellow-500";
    return "text-red-500";
  };

  const getScoreBadge = (score: number) => {
    if (score >= 8) return "bg-green-500/20 text-green-700";
    if (score >= 6) return "bg-yellow-500/20 text-yellow-700";
    return "bg-red-500/20 text-red-700";
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            <CardTitle className="text-base">Prompt Quality Score</CardTitle>
          </div>
          {qualityScore && (
            <Badge className={`text-lg px-3 py-1 ${getScoreBadge(qualityScore.score)}`}>
              {qualityScore.score}/10
            </Badge>
          )}
        </div>
        <CardDescription>
          Analysis of your prompt structure and quality
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isAnalyzing ? (
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Analyzing prompt quality...</p>
            <Progress value={60} className="h-2" />
          </div>
        ) : qualityScore ? (
          <>
            {/* Score Breakdown */}
            <div className="space-y-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span>Overall Quality</span>
                  <span className={`font-semibold ${getScoreColor(qualityScore.score)}`}>
                    {qualityScore.score}/10
                  </span>
                </div>
                <Progress value={qualityScore.score * 10} className="h-2" />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span>Specificity</span>
                  <span className="font-semibold">{qualityScore.specificity}/10</span>
                </div>
                <Progress value={qualityScore.specificity * 10} className="h-2" />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span>Realism</span>
                  <span className="font-semibold">{qualityScore.realism}/10</span>
                </div>
                <Progress value={qualityScore.realism * 10} className="h-2" />
              </div>
            </div>

            {/* Checklist */}
            <div className="space-y-2 pt-2 border-t border-border">
              <div className="flex items-center gap-2 text-sm">
                {qualityScore.hasAllSections ? (
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-yellow-500" />
                )}
                <span>All 6 sections included</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                {qualityScore.hasIdentityClause ? (
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-yellow-500" />
                )}
                <span>Identity preservation clause</span>
              </div>
            </div>

            {/* Feedback */}
            {qualityScore.feedback && (
              <div className="bg-secondary/50 rounded-lg p-3 border border-border">
                <p className="text-xs font-medium text-muted-foreground mb-1">Suggestions:</p>
                <p className="text-sm">{qualityScore.feedback}</p>
              </div>
            )}

            {/* Recommendation */}
            {qualityScore.score >= 8 && (
              <div className="bg-green-500/10 rounded-lg p-3 border border-green-500/20">
                <p className="text-sm text-green-700">
                  ✨ Excellent prompt! Ready to use with Nano Banana.
                </p>
              </div>
            )}
            {qualityScore.score >= 6 && qualityScore.score < 8 && (
              <div className="bg-yellow-500/10 rounded-lg p-3 border border-yellow-500/20">
                <p className="text-sm text-yellow-700">
                  👍 Good prompt. Consider adding more specific details for better results.
                </p>
              </div>
            )}
            {qualityScore.score < 6 && (
              <div className="bg-red-500/10 rounded-lg p-3 border border-red-500/20">
                <p className="text-sm text-red-700">
                  ⚠️ Needs improvement. Add more details and ensure all sections are present.
                </p>
              </div>
            )}
          </>
        ) : null}
      </CardContent>
    </Card>
  );
}
