import { Progress } from "@/components/ui/progress";
import { Sparkles } from "lucide-react";
import { LEVEL_THRESHOLDS, getLevelTitle } from "@shared/schema";

interface XPProgressProps {
  totalXP: number;
  currentLevel: number;
  size?: "sm" | "md" | "lg";
  showTitle?: boolean;
}

export function XPProgress({ 
  totalXP, 
  currentLevel,
  size = "md",
  showTitle = false 
}: XPProgressProps) {
  const currentLevelThreshold = LEVEL_THRESHOLDS[currentLevel - 1] || 0;
  const nextLevelThreshold = LEVEL_THRESHOLDS[currentLevel] || LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1];
  
  // Guard against stale level metadata by capping totalXP at next level threshold
  const cappedTotalXP = Math.min(totalXP, nextLevelThreshold);
  const xpInCurrentLevel = Math.max(cappedTotalXP - currentLevelThreshold, 0);
  const xpNeededForNextLevel = Math.max(nextLevelThreshold - currentLevelThreshold, 1);
  const progressPercent = Math.min((xpInCurrentLevel / xpNeededForNextLevel) * 100, 100);
  
  const isMaxLevel = currentLevel >= LEVEL_THRESHOLDS.length;
  const levelTitle = getLevelTitle(currentLevel);

  const sizeClasses = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-base"
  };

  const iconSizes = {
    sm: "w-3 h-3",
    md: "w-4 h-4",
    lg: "w-5 h-5"
  };

  return (
    <div className="space-y-1.5" data-testid="xp-progress-container">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Sparkles className={`${iconSizes[size]} text-primary`} data-testid="icon-sparkles" />
          <span className={`${sizeClasses[size]} font-semibold`} data-testid="text-level">
            Level {currentLevel}
          </span>
          {showTitle && (
            <span className={`${sizeClasses[size]} text-muted-foreground`} data-testid="text-level-title">
              · {levelTitle}
            </span>
          )}
        </div>
        <span className={`${sizeClasses[size]} text-muted-foreground font-mono`} data-testid="text-xp-count">
          {totalXP.toLocaleString()} XP
        </span>
      </div>
      
      {!isMaxLevel && (
        <>
          <Progress value={progressPercent} className="h-2" data-testid="progress-bar-xp" />
          <div className="flex justify-between">
            <span className="text-xs text-muted-foreground" data-testid="text-xp-current">
              {xpInCurrentLevel.toLocaleString()} XP
            </span>
            <span className="text-xs text-muted-foreground" data-testid="text-xp-next-level">
              {xpNeededForNextLevel.toLocaleString()} XP to Level {currentLevel + 1}
            </span>
          </div>
        </>
      )}
      
      {isMaxLevel && (
        <div className="text-xs text-primary font-semibold" data-testid="text-max-level">
          Max Level Reached!
        </div>
      )}
    </div>
  );
}
