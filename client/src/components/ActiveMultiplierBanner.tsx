import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Zap, Clock, Trophy, BookOpen, Award } from "lucide-react";
import { useEffect, useState } from "react";

interface XPMultiplier {
  id: number;
  multiplier: number;
  type: 'global' | 'lesson' | 'quiz' | 'challenge';
  startTime: string;
  endTime: string;
  description: string | null;
  isActive: boolean;
}

export function ActiveMultiplierBanner() {
  const { data: multipliers } = useQuery<XPMultiplier[]>({
    queryKey: ['/api/multipliers'],
    refetchInterval: 60000,
  });

  const [timeLeft, setTimeLeft] = useState<Record<number, string>>({});

  const activeMultipliers = multipliers?.filter(m => m.isActive) || [];

  useEffect(() => {
    if (activeMultipliers.length === 0) return;

    const interval = setInterval(() => {
      const newTimeLeft: Record<number, string> = {};
      
      activeMultipliers.forEach(m => {
        const endTime = new Date(m.endTime);
        const now = new Date();
        const diff = endTime.getTime() - now.getTime();
        
        if (diff <= 0) {
          newTimeLeft[m.id] = 'Expired';
        } else {
          const hours = Math.floor(diff / (1000 * 60 * 60));
          const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          const seconds = Math.floor((diff % (1000 * 60)) / 1000);
          
          if (hours > 0) {
            newTimeLeft[m.id] = `${hours}h ${minutes}m`;
          } else if (minutes > 0) {
            newTimeLeft[m.id] = `${minutes}m ${seconds}s`;
          } else {
            newTimeLeft[m.id] = `${seconds}s`;
          }
        }
      });
      
      setTimeLeft(newTimeLeft);
    }, 1000);

    return () => clearInterval(interval);
  }, [activeMultipliers]);

  if (activeMultipliers.length === 0) return null;

  const getIcon = (type: string) => {
    switch (type) {
      case 'global':
        return Zap;
      case 'lesson':
        return BookOpen;
      case 'quiz':
        return Award;
      case 'challenge':
        return Trophy;
      default:
        return Zap;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'global':
        return 'All Activities';
      case 'lesson':
        return 'Lessons';
      case 'quiz':
        return 'Quizzes';
      case 'challenge':
        return 'Challenges';
      default:
        return type;
    }
  };

  return (
    <div className="space-y-3" data-testid="multiplier-banner">
      {activeMultipliers.map((multiplier) => {
        const Icon = getIcon(multiplier.type);
        
        return (
          <Card 
            key={multiplier.id}
            className="relative overflow-hidden border-accent bg-gradient-to-r from-accent/10 via-accent/5 to-transparent"
            data-testid={`multiplier-card-${multiplier.id}`}
          >
            <div className="absolute inset-0 bg-grid-pattern opacity-5" />
            <div className="relative flex items-center justify-between p-4">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-md bg-accent/20 border border-accent/30">
                  <Icon className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-accent" data-testid={`multiplier-value-${multiplier.id}`}>
                      {multiplier.multiplier}x XP
                    </span>
                    <span className="text-sm text-muted-foreground">•</span>
                    <span className="text-sm font-medium text-foreground" data-testid={`multiplier-type-${multiplier.id}`}>
                      {getTypeLabel(multiplier.type)}
                    </span>
                  </div>
                  {multiplier.description && (
                    <p className="text-sm text-muted-foreground mt-1" data-testid={`multiplier-description-${multiplier.id}`}>
                      {multiplier.description}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="font-mono font-medium" data-testid={`multiplier-countdown-${multiplier.id}`}>
                  {timeLeft[multiplier.id] || 'Calculating...'}
                </span>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
