import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Trophy, Zap, Target, Medal, Clock, Sparkles } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { DashboardHeader } from "@/components/DashboardHeader";

type LeaderboardUser = {
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    profileImageUrl?: string;
  };
  stats?: {
    currentStreak: number;
    longestStreak: number;
    totalQuizzesPassed: number;
    averageQuizScore: string;
    consistencyScore: number;
    totalXP?: number;
    currentLevel?: number;
  };
  totalScore?: number;
  quizzesTaken?: number;
  bestTime?: number;
  quizTitle?: string;
};

export default function Leaderboard() {
  const { user } = useAuth();

  const { data: xpLeaders, isLoading: loadingXP } = useQuery<LeaderboardUser[]>({
    queryKey: ['/api/leaderboard/xp'],
    enabled: !!user,
  });

  const { data: speedRunners, isLoading: loadingSpeed } = useQuery<LeaderboardUser[]>({
    queryKey: ['/api/leaderboard/speed'],
    enabled: !!user,
  });

  const { data: consistencyLeaders, isLoading: loadingConsistency } = useQuery<LeaderboardUser[]>({
    queryKey: ['/api/leaderboard/consistency'],
    enabled: !!user,
  });

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>Login Required</CardTitle>
            <CardDescription>Please log in to view the leaderboard</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => window.location.href = '/api/login'} className="w-full" data-testid="button-login">
              Log In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-5 h-5 text-yellow-500" data-testid="icon-trophy-gold" />;
      case 2:
        return <Medal className="w-5 h-5 text-gray-400" data-testid="icon-medal-silver" />;
      case 3:
        return <Medal className="w-5 h-5 text-amber-600" data-testid="icon-medal-bronze" />;
      default:
        return <span className="w-5 h-5 flex items-center justify-center text-sm font-semibold text-muted-foreground">{rank}</span>;
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />
      <div className="container max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2" data-testid="heading-leaderboard">
          Leaderboard
        </h1>
        <p className="text-muted-foreground">
          Compete with fellow traders and climb the rankings
        </p>
      </div>

      <Tabs defaultValue="xp" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-8">
          <TabsTrigger value="xp" className="gap-2" data-testid="tab-xp">
            <Sparkles className="w-4 h-4" />
            XP Rankings
          </TabsTrigger>
          <TabsTrigger value="speed" className="gap-2" data-testid="tab-speed">
            <Zap className="w-4 h-4" />
            Speed Runs
          </TabsTrigger>
          <TabsTrigger value="consistency" className="gap-2" data-testid="tab-consistency">
            <Target className="w-4 h-4" />
            Consistency
          </TabsTrigger>
        </TabsList>

        <TabsContent value="xp" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                Top XP Earners
              </CardTitle>
              <CardDescription>
                Ranked by total experience points earned through learning activities
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loadingXP ? (
                <div className="text-center py-8 text-muted-foreground">Loading leaderboard...</div>
              ) : !xpLeaders || xpLeaders.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No XP data yet. Complete lessons and quizzes to earn XP!
                </div>
              ) : (
                <div className="space-y-3">
                  {xpLeaders.map((entry, index) => (
                    <div
                      key={entry.user.id}
                      className={`flex items-center gap-4 p-4 rounded-lg border ${
                        index < 3 ? 'bg-accent/20' : ''
                      } ${entry.user.id === user.id ? 'ring-2 ring-primary' : ''}`}
                      data-testid={`leaderboard-entry-xp-${index}`}
                    >
                      <div className="flex-shrink-0 w-8 flex items-center justify-center">
                        {getRankIcon(index + 1)}
                      </div>
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={entry.user.profileImageUrl} />
                        <AvatarFallback>
                          {entry.user.firstName?.[0]}{entry.user.lastName?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-semibold" data-testid={`text-username-${index}`}>
                          {entry.user.firstName} {entry.user.lastName}
                          {entry.user.id === user.id && (
                            <Badge variant="secondary" className="ml-2">You</Badge>
                          )}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Level {entry.stats?.currentLevel || 1}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-primary" data-testid={`text-xp-${index}`}>
                          {entry.stats?.totalXP?.toLocaleString() || 0}
                        </p>
                        <p className="text-xs text-muted-foreground">XP</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="speed" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-primary" />
                Fastest Quiz Completions
              </CardTitle>
              <CardDescription>
                Ranked by speed (accuracy matters too!)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loadingSpeed ? (
                <div className="text-center py-8 text-muted-foreground">Loading leaderboard...</div>
              ) : !speedRunners || speedRunners.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No speed records yet. Complete quizzes quickly to rank!
                </div>
              ) : (
                <div className="space-y-3">
                  {speedRunners.map((entry, index) => (
                    <div
                      key={entry.user.id}
                      className={`flex items-center gap-4 p-4 rounded-lg border ${
                        index < 3 ? 'bg-accent/20' : ''
                      } ${entry.user.id === user.id ? 'ring-2 ring-primary' : ''}`}
                      data-testid={`leaderboard-entry-speed-${index}`}
                    >
                      <div className="flex-shrink-0 w-8 flex items-center justify-center">
                        {getRankIcon(index + 1)}
                      </div>
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={entry.user.profileImageUrl} />
                        <AvatarFallback>
                          {entry.user.firstName?.[0]}{entry.user.lastName?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-semibold" data-testid={`text-username-${index}`}>
                          {entry.user.firstName} {entry.user.lastName}
                          {entry.user.id === user.id && (
                            <Badge variant="secondary" className="ml-2">You</Badge>
                          )}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {entry.quizTitle || 'Quiz'}
                        </p>
                      </div>
                      <div className="text-right flex items-center gap-2">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-2xl font-bold text-primary" data-testid={`text-time-${index}`}>
                            {formatTime(entry.bestTime || 0)}
                          </p>
                          <p className="text-xs text-muted-foreground">Time</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="consistency" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-primary" />
                Most Consistent Traders
              </CardTitle>
              <CardDescription>
                Ranked by daily login streaks and activity
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loadingConsistency ? (
                <div className="text-center py-8 text-muted-foreground">Loading leaderboard...</div>
              ) : !consistencyLeaders || consistencyLeaders.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No consistency data yet. Login daily to build your streak!
                </div>
              ) : (
                <div className="space-y-3">
                  {consistencyLeaders.map((entry, index) => (
                    <div
                      key={entry.user.id}
                      className={`flex items-center gap-4 p-4 rounded-lg border ${
                        index < 3 ? 'bg-accent/20' : ''
                      } ${entry.user.id === user.id ? 'ring-2 ring-primary' : ''}`}
                      data-testid={`leaderboard-entry-consistency-${index}`}
                    >
                      <div className="flex-shrink-0 w-8 flex items-center justify-center">
                        {getRankIcon(index + 1)}
                      </div>
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={entry.user.profileImageUrl} />
                        <AvatarFallback>
                          {entry.user.firstName?.[0]}{entry.user.lastName?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-semibold" data-testid={`text-username-${index}`}>
                          {entry.user.firstName} {entry.user.lastName}
                          {entry.user.id === user.id && (
                            <Badge variant="secondary" className="ml-2">You</Badge>
                          )}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {entry.stats?.currentStreak || 0} day streak
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-primary" data-testid={`text-consistency-${index}`}>
                          {entry.stats?.consistencyScore || 0}
                        </p>
                        <p className="text-xs text-muted-foreground">Points</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Your position callout – shown when current user isn't visible in the list */}
      {xpLeaders && xpLeaders.length > 0 && !xpLeaders.some(e => e.user.id === user?.id) && (
        <div className="mt-4" data-testid="section-your-position">
          <Separator className="mb-4" />
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="py-4">
              <div className="flex items-center gap-4">
                <Avatar className="w-10 h-10">
                  <AvatarImage src={user?.profileImageUrl || ""} />
                  <AvatarFallback className="bg-primary/20 text-primary font-semibold">
                    {user?.firstName?.[0]}{user?.lastName?.[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-semibold">
                    {user?.firstName} {user?.lastName}
                    <Badge variant="secondary" className="ml-2">You</Badge>
                  </p>
                  <p className="text-sm text-muted-foreground">Keep learning to climb the rankings</p>
                </div>
                <p className="text-sm text-muted-foreground text-right">Not yet ranked</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
    </div>
  );
}
