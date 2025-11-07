import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

interface CountdownTimerProps {
  targetDate: Date;
  onComplete?: () => void;
}

export function CountdownTimer({ targetDate, onComplete }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  function calculateTimeLeft() {
    const difference = targetDate.getTime() - new Date().getTime();
    
    if (difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isComplete: true };
    }

    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
      isComplete: false
    };
  }

  useEffect(() => {
    const timer = setInterval(() => {
      const newTimeLeft = calculateTimeLeft();
      setTimeLeft(newTimeLeft);
      
      if (newTimeLeft.isComplete && onComplete) {
        onComplete();
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate, onComplete]);

  if (timeLeft.isComplete) {
    return (
      <div className="flex items-center gap-2 text-green-400">
        <Clock className="h-4 w-4" />
        <span className="text-sm font-medium">Unlocked!</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2" data-testid="countdown-timer">
      <Clock className="h-4 w-4 text-muted-foreground" />
      <div className="flex gap-1 font-mono text-sm">
        {timeLeft.days > 0 && (
          <span className="text-foreground">
            {timeLeft.days}d
          </span>
        )}
        <span className="text-foreground">{String(timeLeft.hours).padStart(2, '0')}h</span>
        <span className="text-muted-foreground">:</span>
        <span className="text-foreground">{String(timeLeft.minutes).padStart(2, '0')}m</span>
        <span className="text-muted-foreground">:</span>
        <span className="text-foreground">{String(timeLeft.seconds).padStart(2, '0')}s</span>
      </div>
    </div>
  );
}
