import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Lock, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CountdownTimer } from "@/components/CountdownTimer";

interface ChapterCardProps {
  week: number;
  title: string;
  description: string;
  status: "locked" | "available" | "completed";
  lessonCount: number;
  duration: string;
  unlockDate?: string | Date;
  lockReason?: string | null;
  lockDetails?: {
    previousChapterTitle: string;
    previousChapterWeek: number;
    remainingLessons: number;
    totalLessons: number;
    quizExists: boolean;
    quizPassed: boolean;
  } | null;
  onClick?: () => void;
}

export function ChapterCard({ 
  week, 
  title, 
  description, 
  status, 
  lessonCount,
  duration,
  unlockDate,
  lockReason,
  lockDetails,
  onClick 
}: ChapterCardProps) {
  return (
    <div 
      className={`glass p-6 rounded-xl border-glow ${status !== 'locked' ? 'hover-elevate cursor-pointer' : 'opacity-60'}`}
      onClick={status !== 'locked' ? onClick : undefined}
      data-testid={`card-chapter-${week}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${
            status === 'completed' ? 'bg-chart-3/10 glow-green' :
            status === 'locked' ? 'bg-muted/50' :
            'bg-primary/10 glow-orange'
          }`}>
            {status === 'completed' ? (
              <CheckCircle2 className="h-6 w-6 text-chart-3" />
            ) : status === 'locked' ? (
              <Lock className="h-6 w-6 text-muted-foreground" />
            ) : (
              <Play className="h-6 w-6 text-primary" />
            )}
          </div>
          <div>
            <Badge 
              variant={status === 'completed' ? 'default' : 'secondary'} 
              className={`mb-1 font-mono ${status === 'completed' ? 'bg-chart-3/20 text-chart-3' : ''}`}
            >
              Week {week}
            </Badge>
          </div>
        </div>
      </div>

      <h3 className="font-semibold text-lg mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{description}</p>

      <div className="flex items-center justify-between text-sm text-muted-foreground font-mono">
        <span>{lessonCount} lessons • {duration}</span>
        {status === 'locked' && unlockDate && (
          <CountdownTimer targetDate={unlockDate} compact showIcon data-testid={`countdown-chapter-${week}`} />
        )}
      </div>

      {status === 'locked' && lockReason === 'completion' && lockDetails && (
        <p className="text-xs text-orange-400 mt-2">
          {lockDetails.remainingLessons > 0 
            ? `Complete ${lockDetails.remainingLessons} lesson${lockDetails.remainingLessons !== 1 ? 's' : ''} in Week ${lockDetails.previousChapterWeek}`
            : ''}
          {lockDetails.remainingLessons > 0 && lockDetails.quizExists && !lockDetails.quizPassed ? ' and ' : ''}
          {lockDetails.quizExists && !lockDetails.quizPassed 
            ? `pass the Week ${lockDetails.previousChapterWeek} quiz`
            : ''}
        </p>
      )}

      {status === 'available' && (
        <Button className="w-full mt-4 glow-orange" data-testid={`button-start-${week}`}>
          <Play className="mr-2 h-4 w-4" />
          Start Chapter
        </Button>
      )}
    </div>
  );
}
