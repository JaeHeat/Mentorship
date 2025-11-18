import { useState, useEffect, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from './useAuth';
import type { UserStats } from '@shared/schema';

interface LevelUpEvent {
  newLevel: number;
  oldLevel: number;
  xpGained: number;
}

export function useLevelUp() {
  const { user } = useAuth();
  const [levelUpEvent, setLevelUpEvent] = useState<LevelUpEvent | null>(null);
  const [previousLevel, setPreviousLevel] = useState<number | null>(null);
  const [previousTotalXP, setPreviousTotalXP] = useState<number | null>(null);

  const { data: userStats } = useQuery<UserStats>({
    queryKey: ['/api/stats', user?.id],
    enabled: !!user,
    refetchInterval: 30000, // Poll every 30 seconds to detect level changes
  });

  useEffect(() => {
    if (!userStats) return;

    const currentLevel = userStats.currentLevel;
    const currentTotalXP = userStats.totalXP;

    // Initialize previous values on first load
    if (previousLevel === null || previousTotalXP === null) {
      setPreviousLevel(currentLevel);
      setPreviousTotalXP(currentTotalXP);
      return;
    }

    // Detect level up
    if (currentLevel > previousLevel) {
      const xpGained = currentTotalXP - previousTotalXP;
      
      setLevelUpEvent({
        newLevel: currentLevel,
        oldLevel: previousLevel,
        xpGained: xpGained > 0 ? xpGained : 0,
      });
      setPreviousLevel(currentLevel);
    }

    // Update previous XP tracker
    if (currentTotalXP !== previousTotalXP) {
      setPreviousTotalXP(currentTotalXP);
    }
  }, [userStats, previousLevel, previousTotalXP]);

  const clearLevelUpEvent = useCallback(() => {
    setLevelUpEvent(null);
  }, []);

  return {
    levelUpEvent,
    clearLevelUpEvent,
    currentLevel: userStats?.currentLevel || 1,
    totalXP: userStats?.totalXP || 0,
  };
}
