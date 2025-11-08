import { DashboardHeader } from "@/components/DashboardHeader";
import { SkillTree } from "@/components/SkillTree";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Loader2 } from "lucide-react";
import type { UserStats, Chapter } from "@shared/schema";

export default function Skills() {
  const { user } = useAuth();

  const { data: userStats, isLoading: statsLoading } = useQuery<UserStats>({
    queryKey: ['/api/stats', user?.id],
    enabled: !!user,
  });

  const { data: chapters, isLoading: chaptersLoading } = useQuery<Array<Chapter & { isUnlocked: boolean; isCompleted?: boolean }>>({
    queryKey: ['/api/courses', 'chapters-all'],
    enabled: !!user,
  });

  const isLoading = statsLoading || chaptersLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" data-testid="loader-skills" />
      </div>
    );
  }

  const completedChapters = chapters?.filter(ch => ch.isCompleted).length || 0;

  return (
    <div className="min-h-screen bg-background bg-grid-pattern">
      <DashboardHeader />

      <main className="max-w-7xl mx-auto px-6 py-8">
        <SkillTree 
          userLevel={userStats?.currentLevel || 1}
          completedChapters={completedChapters}
        />
      </main>
    </div>
  );
}
