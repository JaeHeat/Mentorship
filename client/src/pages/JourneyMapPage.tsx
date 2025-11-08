import { DashboardHeader } from "@/components/DashboardHeader";
import { JourneyMap } from "@/components/JourneyMap";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Loader2 } from "lucide-react";
import type { Enrollment, Chapter } from "@shared/schema";

export default function JourneyMapPage() {
  const { user } = useAuth();

  const { data: enrollments, isLoading: enrollmentsLoading } = useQuery<Enrollment[]>({
    queryKey: ['/api/enrollments'],
    enabled: !!user,
  });

  const { data: chapters, isLoading: chaptersLoading } = useQuery<Array<Chapter & { isUnlocked: boolean; unlockDate: Date; isCompleted?: boolean }>>({
    queryKey: ['/api/courses', enrollments?.[0]?.courseId, 'chapters'],
    enabled: !!user && !!enrollments?.[0]?.courseId,
  });

  const isLoading = enrollmentsLoading || chaptersLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" data-testid="loader-journey-map" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background bg-grid-pattern">
      <DashboardHeader />

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        <div>
          <h1 className="text-4xl font-serif font-bold mb-2">
            <span className="text-gradient-orange">Journey Map</span>
          </h1>
          <p className="text-muted-foreground text-lg">
            Visualize your complete 90-day crypto trading bootcamp
          </p>
        </div>

        <JourneyMap chapters={chapters || []} />

        {/* Progress Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass p-6 rounded-xl border-glow text-center">
            <div className="text-4xl font-bold text-gradient-orange mb-2">
              {chapters?.filter(ch => ch.isCompleted).length || 0}/{chapters?.length || 12}
            </div>
            <p className="text-muted-foreground">Chapters Completed</p>
          </div>

          <div className="glass p-6 rounded-xl border-glow text-center">
            <div className="text-4xl font-bold text-gradient-orange mb-2">
              {chapters?.filter(ch => ch.isUnlocked && !ch.isCompleted).length || 0}
            </div>
            <p className="text-muted-foreground">Chapters Available</p>
          </div>

          <div className="glass p-6 rounded-xl border-glow text-center">
            <div className="text-4xl font-bold text-gradient-orange mb-2">
              {chapters?.filter(ch => !ch.isUnlocked).length || 0}
            </div>
            <p className="text-muted-foreground">Chapters Locked</p>
          </div>
        </div>
      </main>
    </div>
  );
}
