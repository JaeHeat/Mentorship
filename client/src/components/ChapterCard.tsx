import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Lock, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ChapterCardProps {
  week: number;
  title: string;
  description: string;
  status: "locked" | "available" | "completed";
  lessonCount: number;
  duration: string;
  unlockDate?: string;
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
  onClick 
}: ChapterCardProps) {
  return (
    <Card 
      className={`p-6 ${status !== 'locked' ? 'hover-elevate cursor-pointer' : ''}`}
      onClick={status !== 'locked' ? onClick : undefined}
      data-testid={`card-chapter-${week}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
            {status === 'completed' ? (
              <CheckCircle2 className="h-6 w-6 text-primary" />
            ) : status === 'locked' ? (
              <Lock className="h-6 w-6 text-muted-foreground" />
            ) : (
              <Play className="h-6 w-6 text-primary" />
            )}
          </div>
          <div>
            <Badge variant={status === 'completed' ? 'default' : 'secondary'} className="mb-1">
              Week {week}
            </Badge>
          </div>
        </div>
      </div>

      <h3 className="font-semibold text-lg mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{description}</p>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{lessonCount} lessons • {duration}</span>
        {status === 'locked' && unlockDate && (
          <span className="text-xs">Unlocks {unlockDate}</span>
        )}
      </div>

      {status === 'available' && (
        <Button className="w-full mt-4" data-testid={`button-start-${week}`}>
          Start Chapter
        </Button>
      )}
    </Card>
  );
}
