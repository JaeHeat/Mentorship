import { useState, useEffect } from "react";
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
import { TrendingUp, CheckCircle2, Target, Award, Play, Loader2, Trophy, Flame, Unlock, X, BookOpen, FileQuestion, FileText, GraduationCap, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import type { Enrollment, Chapter, UserStats } from "@shared/schema";

function formatTimeAgo(timestamp: string | Date): string {
  const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minute${Math.floor(seconds / 60) !== 1 ? 's' : ''} ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hour${Math.floor(seconds / 3600) !== 1 ? 's' : ''} ago`;
  
  const days = Math.floor(seconds / 86400);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} week${Math.floor(days / 7) !== 1 ? 's' : ''} ago`;
  if (days < 365) return `${Math.floor(days / 30)} month${Math.floor(days / 30) !== 1 ? 's' : ''} ago`;
  
  return `${Math.floor(days / 365)} year${Math.floor(days / 365) !== 1 ? 's' : ''} ago`;
}

function isActivityFromToday(timestamp: string | Date): boolean {
  const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
  const today = new Date();
  return date.toDateString() === today.toDateString();
}

function getActivityIcon(type: string) {
  switch (type.toLowerCase()) {
    case 'lesson':
      return BookOpen;
    case 'quiz':
      return FileQuestion;
    case 'assignment':
      return FileText;
    default:
      return BookOpen;
  }
}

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

  const { data: chapters, isLoading: chaptersLoading, error: chaptersError, isError: isChaptersError } = useQuery<Array<Chapter & { isUnlocked: boolean; unlockDate: Date; lockReason?: string | null; lockDetails?: { previousChapterTitle: string; previousChapterWeek: number; remainingLessons: number; totalLessons: number; quizExists: boolean; quizPassed: boolean; } | null }>>({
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

  const { data: continueData } = useQuery<{ nextLesson: any; chapter: any } | null>({
    queryKey: ['/api/continue-learning'],
    enabled: !!user,
  });

  const { data: recentActivities, isLoading: activitiesLoading, isError: isActivitiesError } = useQuery<Array<{ type: string; label: string; timestamp: string }>>({
    queryKey: ['/api/activity/recent'],
    enabled: !!user,
    retry: 1,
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

  const [newUnlockedChapter, setNewUnlockedChapter] = useState<any>(null);
  const [showWelcome, setShowWelcome] = useState(false);

  useEffect(() => {
    if (!chapters || !user) return;
    const seenChaptersKey = `seen_unlocked_chapters_${user.id}`;
    const seenRaw = localStorage.getItem(seenChaptersKey);
    const seenIds: string[] = seenRaw ? JSON.parse(seenRaw) : [];
    
    const unlockedChapters = chapters.filter(ch => ch.isUnlocked);
    const newlyUnlocked = unlockedChapters.find(ch => !seenIds.includes(ch.id));
    
    if (newlyUnlocked) {
      setNewUnlockedChapter(newlyUnlocked);
    }
    
    const allUnlockedIds = unlockedChapters.map(ch => ch.id);
    localStorage.setItem(seenChaptersKey, JSON.stringify(allUnlockedIds));
  }, [chapters, user]);

  useEffect(() => {
    if (stats && user && stats.courseProgress === 0 && stats.lessonsCompleted === 0) {
      const hasSeenWelcome = localStorage.getItem(`has_seen_welcome_${user.id}`);
      if (!hasSeenWelcome) {
        setShowWelcome(true);
      }
    }
  }, [stats, user]);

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

        {showWelcome && (
          <Card className="border-primary/30" data-testid="card-welcome">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold mb-2">Welcome to the 90-Day Trading Bootcamp!</h3>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <p>Here's how to get started:</p>
                    <div className="space-y-1.5 ml-1">
                      <p className="flex items-center gap-2">
                        <Play className="h-4 w-4 text-primary flex-shrink-0" />
                        Start with Week 1 - new chapters unlock each week
                      </p>
                      <p className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
                        Complete lessons and quizzes to progress
                      </p>
                      <p className="flex items-center gap-2">
                        <Trophy className="h-4 w-4 text-yellow-500 flex-shrink-0" />
                        Earn XP, badges, and climb the leaderboard
                      </p>
                    </div>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon"
                  onClick={() => {
                    setShowWelcome(false);
                    localStorage.setItem(`has_seen_welcome_${user?.id}`, 'true');
                  }}
                  data-testid="button-dismiss-welcome"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {stats?.courseProgress === 100 && (
          <Card className="border-primary/40 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent" data-testid="banner-graduation">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4 flex-wrap">
                <div className="p-3 rounded-xl bg-primary/20">
                  <GraduationCap className="h-8 w-8 text-primary" />
                </div>
                <div className="flex-1 min-w-[200px]">
                  <h3 className="text-xl font-bold mb-1">Congratulations, you've graduated!</h3>
                  <p className="text-muted-foreground mb-4">You've completed the entire 90-Day Trading Bootcamp. Here's your achievement summary:</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="text-center p-3 rounded-lg bg-background/50">
                      <p className="text-2xl font-bold text-primary">{userStats?.totalXP?.toLocaleString() || 0}</p>
                      <p className="text-xs text-muted-foreground">Total XP</p>
                    </div>
                    <div className="text-center p-3 rounded-lg bg-background/50">
                      <p className="text-2xl font-bold text-primary">{stats?.lessonsCompleted || 0}</p>
                      <p className="text-xs text-muted-foreground">Lessons</p>
                    </div>
                    <div className="text-center p-3 rounded-lg bg-background/50">
                      <p className="text-2xl font-bold text-primary">Lv.{userStats?.currentLevel || 1}</p>
                      <p className="text-xs text-muted-foreground">Level Reached</p>
                    </div>
                    <div className="text-center p-3 rounded-lg bg-background/50">
                      <div className="flex items-center justify-center gap-1">
                        <Star className="h-5 w-5 text-yellow-500" />
                        <p className="text-2xl font-bold text-primary">{userStats?.longestStreak || 0}</p>
                      </div>
                      <p className="text-xs text-muted-foreground">Best Streak</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <ActiveMultiplierBanner />

        {newUnlockedChapter && (
          <div className="relative p-4 rounded-xl bg-primary/10 border border-primary/20" data-testid="banner-new-chapter">
            <button 
              className="absolute top-3 right-3 text-muted-foreground hover:text-foreground"
              onClick={() => setNewUnlockedChapter(null)}
              data-testid="button-dismiss-banner"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/20">
                <Unlock className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-semibold">Week {newUnlockedChapter.weekNumber} is now available!</p>
                <p className="text-sm text-muted-foreground">{newUnlockedChapter.title}</p>
              </div>
              <Button 
                size="sm"
                onClick={() => {
                  setNewUnlockedChapter(null);
                  setLocation(`/chapters/${newUnlockedChapter.id}`);
                }}
                data-testid="button-start-new-chapter"
              >
                Start Now
              </Button>
            </div>
          </div>
        )}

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
              <Button 
                data-testid="button-continue-learning" 
                className="glow-orange"
                onClick={() => {
                  if (continueData?.nextLesson) {
                    setLocation(`/lesson/${continueData.nextLesson.id}`);
                  } else {
                    const firstUnlocked = chapters?.find(ch => ch.isUnlocked);
                    if (firstUnlocked) {
                      setLocation(`/chapters/${firstUnlocked.id}`);
                    }
                  }
                }}
              >
                <Play className="mr-2 h-5 w-5" />
                {stats?.courseProgress === 100 ? 'Review Course' : 'Continue Learning'}
              </Button>
              {continueData?.nextLesson && (
                <p className="text-sm text-muted-foreground mt-2">
                  Next: {continueData.chapter?.title} - {continueData.nextLesson.title}
                </p>
              )}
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
                      lockReason={chapter.lockReason}
                      lockDetails={chapter.lockDetails}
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

            {nextLockedChapter && stats && stats.courseProgress > 0 && stats.courseProgress < 100 && (
              <Card className="glass-strong border-glow" data-testid="card-while-you-wait">
                <CardHeader>
                  <CardTitle className="text-lg">While You Wait</CardTitle>
                  <CardDescription>Activities to keep your skills sharp</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div 
                      className="p-4 rounded-lg border hover-elevate cursor-pointer"
                      onClick={() => setLocation('/paper-trading')}
                      data-testid="link-practice-trading"
                    >
                      <TrendingUp className="h-5 w-5 text-primary mb-2" />
                      <p className="font-medium text-sm">Practice Trading</p>
                      <p className="text-xs text-muted-foreground">Sharpen your skills in the simulator</p>
                    </div>
                    <div 
                      className="p-4 rounded-lg border hover-elevate cursor-pointer"
                      onClick={() => setLocation('/weekly-challenge')}
                      data-testid="link-weekly-challenge"
                    >
                      <Target className="h-5 w-5 text-orange-500 mb-2" />
                      <p className="font-medium text-sm">Weekly Challenge</p>
                      <p className="text-xs text-muted-foreground">Test your knowledge for bonus XP</p>
                    </div>
                    <div 
                      className="p-4 rounded-lg border hover-elevate cursor-pointer"
                      onClick={() => setLocation('/skills')}
                      data-testid="link-skill-tree"
                    >
                      <Award className="h-5 w-5 text-blue-500 mb-2" />
                      <p className="font-medium text-sm">Skill Tree</p>
                      <p className="text-xs text-muted-foreground">Review your progress and skills</p>
                    </div>
                    <div 
                      className="p-4 rounded-lg border hover-elevate cursor-pointer"
                      onClick={() => setLocation('/badges')}
                      data-testid="link-badges"
                    >
                      <Trophy className="h-5 w-5 text-yellow-500 mb-2" />
                      <p className="font-medium text-sm">Earn Badges</p>
                      <p className="text-xs text-muted-foreground">Check your badge progress</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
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
                  {userStats?.currentStreak && userStats.currentStreak > 0 && userStats?.lastActivityDate && (
                    (() => {
                      const lastActivity = new Date(userStats.lastActivityDate);
                      const today = new Date();
                      const isActiveToday = lastActivity.toDateString() === today.toDateString();
                      if (!isActiveToday) {
                        return (
                          <div className="mt-4 p-3 rounded-lg bg-orange-500/10 border border-orange-500/20">
                            <p className="text-sm text-orange-400 font-medium">
                              Keep your {userStats.currentStreak}-day streak alive! Complete a lesson today.
                            </p>
                          </div>
                        );
                      }
                      return null;
                    })()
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
                {activitiesLoading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex items-start gap-3 animate-pulse">
                      <div className="w-2 h-2 rounded-full mt-2 flex-shrink-0 bg-muted" />
                      <div className="flex-1">
                        <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                        <div className="h-3 bg-muted rounded w-1/2" />
                      </div>
                    </div>
                  ))
                ) : isActivitiesError ? (
                  <div className="text-center py-6">
                    <p className="text-muted-foreground">Could not load recent activity.</p>
                  </div>
                ) : recentActivities && recentActivities.length > 0 ? (
                  recentActivities.map((activity, i) => {
                    const isToday = isActivityFromToday(activity.timestamp);
                    const timeAgo = formatTimeAgo(activity.timestamp);
                    const IconComponent = getActivityIcon(activity.type);
                    
                    return (
                      <div key={i} className="flex items-start gap-3" data-testid={`recent-activity-item-${i}`}>
                        <div className={isToday ? 'glow-orange' : ''}>
                          <IconComponent className={`w-4 h-4 mt-1 flex-shrink-0 ${isToday ? 'text-primary' : 'text-muted-foreground'}`} />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{activity.label}</p>
                          <p className="text-muted-foreground font-mono text-xs">{timeAgo}</p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-6">
                    <p className="text-muted-foreground">No activity yet. Complete a lesson to get started!</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
