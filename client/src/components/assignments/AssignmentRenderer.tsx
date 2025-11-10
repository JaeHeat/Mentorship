import { CalculatorAssignment } from "./CalculatorAssignment";
import { ChartAnnotation } from "./ChartAnnotation";
import { ProgressiveChallenges } from "./ProgressiveChallenges";
import { TradeJournalIntegration } from "./TradeJournalIntegration";
import { BacktestRequirement } from "./BacktestRequirement";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { AlertCircle, Send } from "lucide-react";
import { useState } from "react";
import type {
  Assignment,
  AssignmentSubmission,
  CalculatorConfig,
  ChartAnnotationConfig,
  ProgressiveChallengeConfig,
  TradeJournalIntegrationConfig,
} from "@shared/schema";

interface AssignmentRendererProps {
  assignment: Assignment & { submission?: AssignmentSubmission | null };
  onSubmit: (data: { content: string; answerData?: any; score?: number; maxScore?: number }) => void;
  isPending?: boolean;
}

export function AssignmentRenderer({
  assignment,
  onSubmit,
  isPending = false,
}: AssignmentRendererProps) {
  const [textContent, setTextContent] = useState(assignment.submission?.content || "");
  const isSubmitted = !!assignment.submission;

  const handleTextSubmit = () => {
    onSubmit({ content: textContent });
  };

  const handleInteractiveSubmit = (answerData: any, score: number, maxScore: number) => {
    onSubmit({
      content: JSON.stringify(answerData),
      answerData,
      score,
      maxScore,
    });
  };

  switch (assignment.type) {
    case "calculator":
      return (
        <CalculatorAssignment
          config={assignment.config as CalculatorConfig}
          onSubmit={handleInteractiveSubmit}
          existingAnswer={assignment.submission?.answerData as Record<string, number> | undefined}
          isSubmitted={isSubmitted}
        />
      );

    case "chart_annotation":
      return (
        <ChartAnnotation
          config={assignment.config as ChartAnnotationConfig}
          onSubmit={handleInteractiveSubmit}
          existingAnswer={assignment.submission?.answerData as { annotations: any[] } | undefined}
          isSubmitted={isSubmitted}
        />
      );

    case "progressive":
      return (
        <ProgressiveChallenges
          config={assignment.config as ProgressiveChallengeConfig}
          onSubmit={handleInteractiveSubmit}
          existingAnswer={assignment.submission?.answerData as Record<string, any> | undefined}
          isSubmitted={isSubmitted}
        />
      );

    case "trade_journal":
      return (
        <TradeJournalIntegration
          config={assignment.config as TradeJournalIntegrationConfig}
          onSubmit={handleInteractiveSubmit}
          isSubmitted={isSubmitted}
        />
      );

    case "backtest_requirement":
      return (
        <BacktestRequirement
          config={assignment.config as { minimumBacktests: number; description?: string }}
          existingAnswerData={assignment.submission?.answerData as { backtests: any[]; totalCompleted: number } | undefined}
          onSubmit={(data) => onSubmit(data)}
          isPending={isPending}
          isSubmitted={isSubmitted}
        />
      );

    case "text":
    default:
      // Traditional text assignment
      return (
        <Card className="glass-strong border-primary/20" data-testid="card-text-assignment">
          <CardContent className="pt-6 space-y-4">
            {assignment.instructions && (
              <div className="space-y-2">
                <h3 className="font-semibold text-sm flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-primary" />
                  Instructions
                </h3>
                <p className="text-sm text-muted-foreground whitespace-pre-line">
                  {assignment.instructions}
                </p>
              </div>
            )}

            {isSubmitted && assignment.submission ? (
              <div className="space-y-2">
                <h3 className="font-semibold text-sm">Your Submission</h3>
                <div className="glass p-4 rounded-lg border">
                  <p className="whitespace-pre-line text-muted-foreground">
                    {assignment.submission.content}
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <h3 className="font-semibold text-sm">Your Answer</h3>
                <Textarea
                  placeholder="Enter your assignment submission here..."
                  value={textContent}
                  onChange={(e) => setTextContent(e.target.value)}
                  rows={12}
                  className="resize-none"
                  data-testid="textarea-text-assignment"
                />
                <p className="text-xs text-muted-foreground">
                  Take your time and provide detailed answers. You can only submit once.
                </p>
                <Button
                  onClick={handleTextSubmit}
                  disabled={isPending || !textContent.trim()}
                  className="w-full glow-orange"
                  data-testid="button-submit-text"
                >
                  {isPending ? (
                    "Submitting..."
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      Submit Assignment
                    </>
                  )}
                </Button>
              </div>
            )}

            {assignment.submission?.feedback && (
              <div className="space-y-2">
                <h3 className="font-semibold text-sm">Instructor Feedback</h3>
                <div className="glass-strong p-4 rounded-lg border-l-4 border-l-primary">
                  <p className="whitespace-pre-line text-sm">
                    {assignment.submission.feedback}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      );
  }
}
