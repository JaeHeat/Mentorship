import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, Lock, ChevronRight, Target } from "lucide-react";
import type { ProgressiveChallengeConfig } from "@shared/schema";

interface ProgressiveChallengesProps {
  config: ProgressiveChallengeConfig;
  onSubmit: (data: Record<string, any>, score: number, maxScore: number) => void;
  existingAnswer?: Record<string, any>;
  isSubmitted?: boolean;
}

export function ProgressiveChallenges({
  config,
  onSubmit,
  existingAnswer,
  isSubmitted = false,
}: ProgressiveChallengesProps) {
  const [answers, setAnswers] = useState<Record<string, string>>(existingAnswer || {});
  const [activePart, setActivePart] = useState<string>(config.parts[0].id);

  const isPartUnlocked = (partId: string): boolean => {
    const part = config.parts.find((p) => p.id === partId);
    if (!part) return false;
    if (!part.unlockAfter) return true;
    return !!answers[part.unlockAfter];
  };

  const completedParts = config.parts.filter((part) => !!answers[part.id]).length;
  const progress = (completedParts / config.parts.length) * 100;
  const isAllComplete = completedParts === config.parts.length;

  const handlePartSubmit = (partId: string, content: string) => {
    setAnswers({ ...answers, [partId]: content });
    
    // Auto-advance to next unlocked part
    const currentIndex = config.parts.findIndex((p) => p.id === partId);
    if (currentIndex < config.parts.length - 1) {
      const nextPart = config.parts[currentIndex + 1];
      if (isPartUnlocked(nextPart.id)) {
        setActivePart(nextPart.id);
      }
    }
  };

  const handleFinalSubmit = () => {
    const score = (completedParts / config.parts.length) * 10;
    onSubmit(answers, score, 10);
  };

  return (
    <Card className="glass-strong border-primary/20" data-testid="card-progressive-challenges">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Target className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <CardTitle className="text-xl">Progressive Challenge</CardTitle>
            <CardDescription>Complete each part to unlock the next</CardDescription>
          </div>
          <Badge variant="outline" className="font-mono" data-testid="badge-progress">
            {completedParts}/{config.parts.length}
          </Badge>
        </div>
        <Progress value={progress} className="mt-4 h-2" data-testid="progress-parts" />
      </CardHeader>
      <CardContent className="space-y-4">
        {config.parts.map((part, index) => {
          const isUnlocked = isPartUnlocked(part.id);
          const isCompleted = !!answers[part.id];
          const isActive = activePart === part.id;

          return (
            <Card
              key={part.id}
              className={`transition-all ${
                isActive ? "border-primary shadow-lg" : "border-border"
              } ${!isUnlocked ? "opacity-50" : ""}`}
              data-testid={`card-part-${part.id}`}
            >
              <CardHeader>
                <div className="flex items-start gap-3">
                  <div className="mt-1">
                    {isCompleted ? (
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                    ) : isUnlocked ? (
                      <div className="h-5 w-5 rounded-full border-2 border-primary flex items-center justify-center text-xs font-bold text-primary">
                        {index + 1}
                      </div>
                    ) : (
                      <Lock className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-base">{part.title}</CardTitle>
                    <CardDescription className="mt-1">{part.description}</CardDescription>
                  </div>
                  {isUnlocked && !isCompleted && !isActive && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setActivePart(part.id)}
                      data-testid={`button-start-${part.id}`}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardHeader>
              {isActive && !isCompleted && !isSubmitted && (
                <CardContent className="space-y-3">
                  <Textarea
                    placeholder="Enter your answer..."
                    value={answers[part.id] || ""}
                    onChange={(e) =>
                      setAnswers({ ...answers, [part.id]: e.target.value })
                    }
                    rows={6}
                    className="resize-none"
                    data-testid={`textarea-${part.id}`}
                  />
                  <Button
                    onClick={() => handlePartSubmit(part.id, answers[part.id] || "")}
                    disabled={!answers[part.id]?.trim()}
                    className="glow-orange"
                    data-testid={`button-submit-${part.id}`}
                  >
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    Complete Part {index + 1}
                  </Button>
                </CardContent>
              )}
              {isCompleted && (
                <CardContent>
                  <div className="glass p-4 rounded-lg border">
                    <p className="text-sm text-muted-foreground whitespace-pre-line">
                      {answers[part.id]}
                    </p>
                  </div>
                </CardContent>
              )}
            </Card>
          );
        })}

        {isAllComplete && !isSubmitted && (
          <Button
            onClick={handleFinalSubmit}
            className="w-full glow-orange mt-6"
            data-testid="button-submit-all-parts"
          >
            <CheckCircle2 className="mr-2 h-4 w-4" />
            Submit Complete Assignment
          </Button>
        )}

        {isSubmitted && (
          <div className="text-center py-6 text-sm text-muted-foreground">
            <CheckCircle2 className="h-6 w-6 mx-auto mb-2 text-green-500" />
            <p>All parts submitted successfully</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
