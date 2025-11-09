import { DashboardHeader } from "@/components/DashboardHeader";
import { StatsCard } from "@/components/StatsCard";
import { ProgressCircle } from "@/components/ProgressCircle";
import { ChapterCard } from "@/components/ChapterCard";
import { DiscordWidget } from "@/components/DiscordWidget";
import { WeeklyChallengeCard } from "@/components/WeeklyChallengeCard";
import { ProgressChart } from "@/components/ProgressChart";
import { ActivityHeatmap } from "@/components/ActivityHeatmap";
import { CountdownCard } from "@/components/CountdownTimer";
import { ActiveMultiplierBanner } from "@/components/ActiveMultiplierBanner";
import { QueryErrorState } from "@/components/QueryErrorState";
import { TrendingUp, CheckCircle2, Target, Award, Play, Loader2, Trophy, Flame, Unlock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import type { Enrollment, Chapter, UserStats } from "@shared/schema";

export default function Dashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: stats, isLoading: statsLoading, error: statsError, isError: isStatsError } = useQuery<{
    courseProgress: number;
    lessonsCompleted: number;
    totalLessons: number;
    quizScore: number;
    certificates: number;
    achievements: number;
  }>({
    queryKey: ['/api/dashboard/stats'],
    enabled: !!user,
    retry: 2,
    retryDelay: 1000,
  });

  const { data: enrollments, isLoading: enrollmentsLoading, error: enrollmentsError, isError: isEnrollmentsError } = useQuery<Enrollment[]>({
    queryKey: ['/api/enrollments'],
    enabled: !!user,
    retry: 2,
    retryDelay: 1000,
  });

  const { data: chapters, isLoading: chaptersLoading, error: chaptersError, isError: isChaptersError } = useQuery<Array<Chapter & { isUnlocked: boolean; unlockDate: Date }>>({
    queryKey: ['/api/courses', enrollments?.[0]?.courseId, 'chapters'],
    enabled: !!user && !!enrollments?.[0]?.courseId,
    retry: 2,
    retryDelay: 1000,
  });

  const { data: userStats } = useQuery<UserStats>({
    queryKey: ['/api/stats', user?.id],
    enabled: !!user,
  });

  const { data: percentileData } = useQuery<{ percentile: number; rank: number; totalStudents: number; userXP: number }>({
    queryKey: ['/api/stats', user?.id, 'percentile'],
    enabled: !!user,
  });

  const { data: weeklyChallenge } = useQuery({
    queryKey: ['/api/weekly-challenge'],
    enabled: !!user,
  });

  const isLoading = statsLoading || enrollmentsLoading || chaptersLoading;
  const isError = isStatsError || isEnrollmentsError || isChaptersError;
  const error = statsError || enrollmentsError || chaptersError;

  const handleRetry = () => {
    queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
    queryClient.invalidateQueries({ queryKey: ['/api/enrollments'] });
    queryClient.invalidateQueries({ queryKey: ['/api/courses'] });
  };

  // Find next locked chapter
  const nextLockedChapter = chapters?.find(ch => !ch.isUnlocked);

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Please log in to view your dashboard</h2>
          <Button onClick={() => setLocation('/')} data-testid="button-go-home">
            Go to Home
          </Button>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <QueryErrorState 
        error={error as Error | null}
        onRetry={handleRetry}
        title="Failed to load dashboard"
        description="We couldn't load your dashboard data. Please try again."
      />
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" data-testid="loader-dashboard" />
      </div>
    );
  }

  const userName = user.email?.split('@')[0] || 'Trader';

  return (
    <div className="min-h-screen bg-background bg-grid-pattern">
      <DashboardHeader />

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        <div>
          <h2 className="text-3xl font-serif font-bold mb-2">
            Welcome back, <span className="text-gradient-orange">{userName}</span>!
          </h2>
          <p className="text-muted-foreground">Continue your journey to trading mastery</p>
        </div>

        <ActiveMultiplierBanner />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Course Progress"
            value={`${stats?.courseProgress || 0}%`}
            icon={TrendingUp}
            description={`${Math.floor((stats?.courseProgress || 0) / 8.33)} of 12 chapters`}
            sparklineData={Array.from({ length: 7 }, (_, i) => Math.floor(((i + 1) / 7) * (stats?.courseProgress || 0)))}
            tooltip="Your progress over time"
          />
          <StatsCard
            title="Lessons Completed"
            value={`${stats?.lessonsCompleted || 0}`}
            icon={CheckCircle2}
            description={`Out of ${stats?.totalLessons || 60} total`}
            sparklineData={Array.from({ length: 7 }, (_, i) => Math.floor(((i + 1) / 7) * (stats?.lessonsCompleted || 0)))}
            tooltip="Lessons completed over time"
          />
          <StatsCard
            title="Percentile Rank"
            value={percentileData ? `${percentileData.percentile}%` : `--`}
            icon={Trophy}
            description={percentileData ? `${percentileData.percentile}th percentile · Rank #${percentileData.rank} of ${percentileData.totalStudents}` : 'Loading...'}
            animated={true}
            tooltip="Your percentile ranking among all students based on XP"
            data-testid="stats-percentile-rank"
          />
          <StatsCard
            title="Quiz Score"
            value={`${stats?.quizScore || 0}%`}
            icon={Target}
            description={`Average across all quizzes`}
            sparklineData={[75, 82, 78, 88, 85, 90, 83, stats?.quizScore || 0]}
            tooltip="Quiz performance trend"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-strong p-8 rounded-xl border-glow">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-6">
                <div className="flex-1">
                  <h3 className="text-2xl font-semibold mb-2">Current Progress</h3>
                  <p className="text-muted-foreground">
                    {stats?.courseProgress === 100 
                      ? "Congratulations! You've completed the course!" 
                      : "You're making great progress! Complete the remaining chapters to earn your certificate."}
                  </p>
                </div>
                <ProgressCircle percentage={stats?.courseProgress || 0} size={100} label="" />
              </div>
              <Button data-testid="button-continue-learning" className="glow-orange">
                <Play className="mr-2 h-5 w-5" />
                {stats?.courseProgress === 100 ? 'Review Course' : 'Continue Learning'}
              </Button>
            </div>

            <ProgressChart />
            
            <ActivityHeatmap />

            <div>
              <h3 className="text-2xl font-semibold mb-6">Your Chapters</h3>
              {chapters && chapters.length > 0 ? (
                <div className="space-y-4">
                  {chapters.slice(0, 5).map((chapter) => (
                    <ChapterCard
                      key={chapter.id}
                      week={chapter.weekNumber}
                      title={chapter.title}
                      description={chapter.description || ''}
                      status={chapter.isUnlocked ? 'available' : 'locked'}
                      lessonCount={5}
                      duration="50 min"
                      unlockDate={chapter.isUnlocked ? undefined : new Date(chapter.unlockDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      onClick={() => chapter.isUnlocked && setLocation(`/chapters/${chapter.id}`)}
                      data-testid={`chapter-card-${chapter.weekNumber}`}
                    />
                  ))}
                </div>
              ) : (
                <div className="glass p-8 rounded-xl text-center">
                  <p className="text-muted-foreground">No chapters available. Please enroll in a course to get started.</p>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            {nextLockedChapter && (
              <CountdownCard
                title="Next Chapter Unlocks"
                description={`Week ${nextLockedChapter.weekNumber}: ${nextLockedChapter.title}`}
                targetDate={nextLockedChapter.unlockDate}
                icon={Unlock}
              />
            )}

            <Card className="glass-strong border-glow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Flame className="w-5 h-5 text-orange-500" />
                  Your Streak
                </CardTitle>
                <CardDescription>Keep your momentum going!</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-4">
                  <div className="text-6xl font-bold text-gradient-orange mb-2">
                    {userStats?.currentStreak || 0}
                  </div>
                  <p className="text-muted-foreground mb-4">Day Streak</p>
                  {userStats?.longestStreak && userStats.longestStreak > 0 && (
                    <p className="text-sm text-muted-foreground">
                      Best: {userStats.longestStreak} days
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="glass-strong border-glow hover-elevate cursor-pointer" onClick={() => setLocation('/leaderboard')}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-primary" />
                  Leaderboard
                </CardTitle>
                <CardDescription>See how you rank against other traders</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full" variant="default" data-testid="button-view-leaderboard">
                  View Rankings
                </Button>
              </CardContent>
            </Card>

            <WeeklyChallengeCard challenge={weeklyChallenge} />

            <DiscordWidget />

            <div className="glass p-6 rounded-xl">
              <h3 className="font-semibold text-lg mb-4">Recent Activity</h3>
              <div className="space-y-4 text-sm">
                {[
                  { label: "Completed Quiz 7", time: "2 hours ago", active: true },
                  { label: "Watched \"Trading Psychology\"", time: "Yesterday", active: true },
                  { label: "Completed Chapter 6", time: "3 days ago", active: false }
                ].map((activity, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${activity.active ? 'bg-primary glow-orange' : 'bg-muted-foreground'}`} />
                    <div>
                      <p className="font-medium">{activity.label}</p>
                      <p className="text-muted-foreground font-mono text-xs">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
