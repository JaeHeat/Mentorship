import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

interface CountdownTimerProps {
  targetDate: Date | string;
  onComplete?: () => void;
  compact?: boolean;
  showIcon?: boolean;
  className?: string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isComplete: boolean;
}

export function CountdownTimer({ 
  targetDate, 
  onComplete,
  compact = false,
  showIcon = true,
  className = ""
}: CountdownTimerProps) {
  const target = typeof targetDate === 'string' ? new Date(targetDate) : targetDate;
  
  function calculateTimeLeft(): TimeLeft {
    const difference = target.getTime() - new Date().getTime();
    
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

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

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
  }, [target, onComplete]);

  if (timeLeft.isComplete) {
    return (
      <div className={`flex items-center gap-2 text-chart-3 ${className}`}>
        {showIcon && <Clock className="h-4 w-4" />}
        <span className="text-sm font-medium">Unlocked!</span>
      </div>
    );
  }

  if (compact) {
    const display = timeLeft.days > 0 
      ? `${timeLeft.days}d ${timeLeft.hours}h` 
      : timeLeft.hours > 0 
      ? `${timeLeft.hours}h ${timeLeft.minutes}m`
      : `${timeLeft.minutes}m ${timeLeft.seconds}s`;
    
    return (
      <span className={`inline-flex items-center gap-1.5 font-mono text-xs text-primary ${className}`} data-testid="countdown-timer-compact">
        {showIcon && <Clock className="w-3 h-3" />}
        {display}
      </span>
    );
  }

  return (
    <div className={`flex items-center gap-2 ${className}`} data-testid="countdown-timer">
      {showIcon && <Clock className="h-4 w-4 text-muted-foreground" />}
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

export function CountdownCard({
  title,
  description,
  targetDate,
  icon: Icon,
  className = ""
}: {
  title: string;
  description?: string;
  targetDate: Date | string;
  icon?: React.ElementType;
  className?: string;
}) {
  const target = typeof targetDate === 'string' ? new Date(targetDate) : targetDate;
  
  function calculateTimeLeft(): TimeLeft {
    const difference = target.getTime() - new Date().getTime();
    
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

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [target]);

  if (timeLeft.isComplete) {
    return null;
  }

  return (
    <div className={`glass-strong p-6 rounded-xl border-glow ${className}`} data-testid="countdown-card">
      <div className="flex items-center gap-3 mb-4">
        {Icon && (
          <div className="w-12 h-12 rounded-lg bg-primary/10 glow-orange flex items-center justify-center">
            <Icon className="w-6 h-6 text-primary" />
          </div>
        )}
        <div className="flex-1">
          <h3 className="font-semibold text-lg">{title}</h3>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="text-center">
          <div className="text-3xl font-bold text-gradient-orange font-mono">
            {timeLeft.days}
          </div>
          <div className="text-xs text-muted-foreground mt-1">Days</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold text-gradient-orange font-mono">
            {String(timeLeft.hours).padStart(2, '0')}
          </div>
          <div className="text-xs text-muted-foreground mt-1">Hours</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold text-gradient-orange font-mono">
            {String(timeLeft.minutes).padStart(2, '0')}
          </div>
          <div className="text-xs text-muted-foreground mt-1">Minutes</div>
        </div>
        <div className="text-center">
          <div className="text-3xl font-bold text-gradient-orange font-mono">
            {String(timeLeft.seconds).padStart(2, '0')}
          </div>
          <div className="text-xs text-muted-foreground mt-1">Seconds</div>
        </div>
      </div>
    </div>
  );
}
