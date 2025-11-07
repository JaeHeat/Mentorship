import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Trophy, Sparkles, ArrowLeft, Check, X, Award, Clock, AlertCircle } from "lucide-react";
import { useLocation } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useCountdown, formatCountdown } from "@/hooks/useCountdown";
// @ts-ignore
import confetti from "canvas-confetti";

export default function WeeklyChallenge() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [attemptResult, setAttemptResult] = useState<any>(null);

  const { data: challenge, isLoading } = useQuery({
    queryKey: ['/api/weekly-challenge'],
    enabled: !!user,
  });

  const countdown = useCountdown(challenge?.endsAt);
  const isExpired = countdown.isExpired;
  const hasAttempted = challenge?.hasAttempted;

  const submitMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch('/api/weekly-challenge/attempt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to submit attempt');
      return await response.json();
    },
    onSuccess: (result) => {
      setAttemptResult(result);
      setShowResults(true);
      
      // Confetti for perfect score
      if (result.isPerfect) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
      
      // Invalidate stats to update XP
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
    },
  });

  const handleSubmit = () => {
    if (!challenge || !challenge.id || !challenge.questionIds) return;
    
    submitMutation.mutate({
      challengeId: challenge.id,
      questionIds: challenge.questionIds,
      answers,
    });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Skeleton className="h-12 w-64 mb-6" />
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-48" />
          </CardHeader>
          <CardContent className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!challenge) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Button
          variant="ghost"
          onClick={() => setLocation('/dashboard')}
          className="mb-6"
          data-testid="button-back"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>
        
        <Card data-testid="card-no-challenge-available">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-6 w-6 text-muted-foreground" />
              No Challenge Available
            </CardTitle>
            <CardDescription>
              Complete at least one chapter to unlock weekly challenges
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Weekly challenges are personalized based on your course progress. 
              They draw questions from the chapters you've already completed.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { questions, xpReward, bonusXPForPerfect, eligibleWeeks } = challenge || {};
  const totalXP = xpReward + bonusXPForPerfect;
  const answeredCount = Object.keys(answers).length;
  const totalQuestions = questions?.length || 0;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Button
        variant="ghost"
        onClick={() => setLocation('/dashboard')}
        className="mb-6"
        data-testid="button-back"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Dashboard
      </Button>

      {!showResults ? (
        <>
          <div className="mb-6">
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-3" data-testid="heading-weekly-challenge">
              <Trophy className="h-10 w-10 text-primary" />
              Weekly Challenge
            </h1>
            <p className="text-muted-foreground text-lg">
              Questions from weeks {eligibleWeeks?.join(', ')} • {totalXP.toLocaleString()} XP possible
            </p>
          </div>

          <Card className="mb-6 border-primary/20" data-testid="card-challenge-info">
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-muted-foreground">Progress</div>
                  <div className="text-2xl font-bold" data-testid="text-progress">
                    {answeredCount} / {totalQuestions}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-muted-foreground">Possible XP</div>
                  <div className="text-2xl font-bold flex items-center gap-1 text-primary">
                    <Sparkles className="h-5 w-5" />
                    {totalXP.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Countdown Timer */}
              <div 
                className={`flex items-center justify-between p-3 rounded-lg ${
                  isExpired ? 'bg-destructive/10' : 'bg-primary/10'
                }`}
                data-testid="container-countdown"
              >
                <div className="flex items-center gap-2">
                  <Clock className={`h-4 w-4 ${isExpired ? 'text-destructive' : 'text-primary'}`} />
                  <span className="text-sm font-medium">
                    {isExpired ? 'Challenge Expired' : 'Time Remaining'}
                  </span>
                </div>
                <span 
                  className={`font-mono font-bold ${isExpired ? 'text-destructive' : 'text-primary'}`}
                  data-testid="text-countdown"
                >
                  {formatCountdown(countdown)}
                </span>
              </div>

              {/* Already Attempted Warning */}
              {hasAttempted && (
                <div 
                  className="flex items-center gap-2 p-3 rounded-lg bg-amber-500/10"
                  data-testid="container-already-attempted"
                >
                  <AlertCircle className="h-4 w-4 text-amber-500" />
                  <span className="text-sm font-medium">
                    You have already completed this challenge. Viewing in read-only mode.
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="space-y-6">
            {questions?.map((question: any, index: number) => (
              <Card key={question.id} data-testid={`card-question-${index}`}>
                <CardHeader>
                  <CardTitle className="text-lg">
                    Question {index + 1}
                  </CardTitle>
                  <CardDescription>{question.question}</CardDescription>
                </CardHeader>
                <CardContent>
                  <RadioGroup
                    value={answers[question.id]?.toString()}
                    onValueChange={(value) => 
                      setAnswers(prev => ({ ...prev, [question.id]: parseInt(value) }))
                    }
                    data-testid={`radio-group-${index}`}
                  >
                    {question.options.map((option: string, optIndex: number) => (
                      <div key={optIndex} className="flex items-center space-x-2 p-3 rounded-lg hover-elevate">
                        <RadioGroupItem 
                          value={optIndex.toString()} 
                          id={`q${index}-opt${optIndex}`}
                          data-testid={`radio-option-${index}-${optIndex}`}
                        />
                        <Label 
                          htmlFor={`q${index}-opt${optIndex}`} 
                          className="flex-1 cursor-pointer"
                        >
                          {option}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-8 sticky bottom-4">
            <Button
              className="w-full"
              size="lg"
              onClick={handleSubmit}
              disabled={
                answeredCount < totalQuestions || 
                submitMutation.isPending || 
                isExpired || 
                hasAttempted
              }
              data-testid="button-submit-challenge"
            >
              {submitMutation.isPending 
                ? 'Submitting...' 
                : isExpired 
                  ? 'Challenge Expired' 
                  : hasAttempted 
                    ? 'Already Completed' 
                    : `Submit Challenge (${answeredCount}/${totalQuestions})`
              }
            </Button>
          </div>
        </>
      ) : (
        <div className="space-y-6">
          <Card className="border-primary/20" data-testid="card-results">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-3xl flex items-center gap-3">
                    {attemptResult?.isPerfect ? (
                      <Award className="h-8 w-8 text-primary" />
                    ) : (
                      <Trophy className="h-8 w-8 text-primary" />
                    )}
                    {attemptResult?.isPerfect ? 'Perfect Score!' : 'Challenge Complete!'}
                  </CardTitle>
                  <CardDescription className="text-lg mt-2">
                    You scored {attemptResult?.score} out of {attemptResult?.totalQuestions}
                  </CardDescription>
                </div>
                <div className="text-right">
                  <div className="text-sm text-muted-foreground">XP Earned</div>
                  <div className="text-4xl font-bold text-primary flex items-center gap-2">
                    <Sparkles className="h-8 w-8" />
                    {attemptResult?.xpEarned.toLocaleString()}
                  </div>
                </div>
              </div>
            </CardHeader>
          </Card>

          <div className="space-y-4">
            {questions?.map((question: any, index: number) => {
              const userAnswer = attemptResult?.answers[question.id];
              const isCorrect = userAnswer === question.correctOptionIndex;
              
              return (
                <Card key={question.id} className={isCorrect ? 'border-green-500/20' : 'border-red-500/20'} data-testid={`card-result-${index}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg flex items-center gap-2">
                          {isCorrect ? (
                            <Check className="h-5 w-5 text-green-500" />
                          ) : (
                            <X className="h-5 w-5 text-red-500" />
                          )}
                          Question {index + 1}
                        </CardTitle>
                        <CardDescription className="mt-2">{question.question}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {question.options.map((option: string, optIndex: number) => {
                      const isUserAnswer = userAnswer === optIndex;
                      const isCorrectAnswer = question.correctOptionIndex === optIndex;
                      
                      return (
                        <div
                          key={optIndex}
                          className={`p-3 rounded-lg border ${
                            isCorrectAnswer
                              ? 'bg-green-500/10 border-green-500/20'
                              : isUserAnswer
                              ? 'bg-red-500/10 border-red-500/20'
                              : 'bg-muted/50'
                          }`}
                          data-testid={`result-option-${index}-${optIndex}`}
                        >
                          <div className="flex items-center gap-2">
                            {isCorrectAnswer && <Check className="h-4 w-4 text-green-500" />}
                            {isUserAnswer && !isCorrectAnswer && <X className="h-4 w-4 text-red-500" />}
                            <span className={isCorrectAnswer ? 'font-medium' : ''}>{option}</span>
                          </div>
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Button
            className="w-full"
            size="lg"
            onClick={() => setLocation('/dashboard')}
            data-testid="button-back-to-dashboard"
          >
            Back to Dashboard
          </Button>
        </div>
      )}
    </div>
  );
}
