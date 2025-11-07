import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trophy, Sparkles, Calendar, Target, Clock, CheckCircle } from "lucide-react";
import { useLocation } from "wouter";
import { useCountdown, formatCountdown } from "@/hooks/useCountdown";

interface WeeklyChallengeCardProps {
  challenge: any;
}

export function WeeklyChallengeCard({ challenge }: WeeklyChallengeCardProps) {
  const [, setLocation] = useLocation();
  const countdown = useCountdown(challenge?.endsAt);

  if (!challenge) {
    return (
      <Card data-testid="card-no-challenge">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-muted-foreground" />
            Weekly Challenge
          </CardTitle>
          <CardDescription>Complete past chapters to unlock challenges</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Weekly challenges become available once you've completed at least one chapter.
          </p>
        </CardContent>
      </Card>
    );
  }

  const { xpReward, bonusXPForPerfect, eligibleWeeks, questionIds, hasAttempted, attemptScore, attemptXP } = challenge;
  const totalXP = xpReward + bonusXPForPerfect;
  const questionCount = questionIds?.length || 10;
  const isExpired = countdown.isExpired;
  const canAttempt = !hasAttempted && !isExpired;

  return (
    <Card className="border-primary/20" data-testid="card-weekly-challenge">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-primary" />
              Weekly Challenge
            </CardTitle>
            <CardDescription>Test your knowledge from past weeks</CardDescription>
          </div>
          <div className="flex items-center gap-1 text-primary">
            <Sparkles className="h-4 w-4" />
            <span className="font-mono font-bold">{totalXP.toLocaleString()} XP</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Target className="h-4 w-4" />
              Questions
            </div>
            <div className="text-2xl font-bold" data-testid="text-question-count">{questionCount}</div>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              From Weeks
            </div>
            <div className="text-2xl font-bold" data-testid="text-eligible-weeks">
              {eligibleWeeks?.join(', ') || 'N/A'}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Base reward:</span>
            <span className="font-mono" data-testid="text-base-reward">{xpReward.toLocaleString()} XP</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Perfect score bonus:</span>
            <span className="font-mono text-primary" data-testid="text-bonus-reward">
              +{bonusXPForPerfect.toLocaleString()} XP
            </span>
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

        {/* Already Attempted State */}
        {hasAttempted && (
          <div 
            className="flex items-center justify-between p-3 rounded-lg bg-green-500/10"
            data-testid="container-completed"
          >
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span className="text-sm font-medium">Completed</span>
            </div>
            <div className="text-right">
              <div className="text-sm text-muted-foreground">
                Score: <span className="font-bold" data-testid="text-attempt-score">{attemptScore}/{questionCount}</span>
              </div>
              <div className="text-sm text-green-500">
                +<span className="font-mono" data-testid="text-attempt-xp">{attemptXP.toLocaleString()}</span> XP
              </div>
            </div>
          </div>
        )}

        <Button 
          className="w-full" 
          onClick={() => setLocation('/weekly-challenge')}
          disabled={!canAttempt}
          data-testid="button-start-challenge"
        >
          <Trophy className="h-4 w-4 mr-2" />
          {hasAttempted ? 'View Results' : isExpired ? 'Challenge Expired' : 'Start Challenge'}
        </Button>
      </CardContent>
    </Card>
  );
}
