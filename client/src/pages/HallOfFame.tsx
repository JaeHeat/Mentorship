import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, Award, Crown, Medal, Star, TrendingUp } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
}

interface UserStats {
  totalXP: number;
  currentLevel: number;
  currentStreak: number;
  longestStreak: number;
}

interface TopPerformer {
  user: User;
  stats: UserStats;
}

interface RecentBadge {
  user: User;
  badge: {
    name: string;
    description: string;
    iconName: string;
    category: string;
  };
  earnedAt: Date;
}

interface CourseCompleter {
  user: User;
  completedAt: Date;
  stats: UserStats;
}

export default function HallOfFame() {
  const { user } = useAuth();

  const { data: topPerformers, isLoading: loadingPerformers } = useQuery<TopPerformer[]>({
    queryKey: ['/api/hall-of-fame/top-performers'],
    enabled: !!user,
  });

  const { data: recentBadges, isLoading: loadingBadges } = useQuery<RecentBadge[]>({
    queryKey: ['/api/hall-of-fame/recent-badges'],
    enabled: !!user,
  });

  const { data: enrollments } = useQuery<any[]>({
    queryKey: ['/api/enrollments'],
    enabled: !!user,
  });

  const courseId = enrollments?.[0]?.courseId;

  const { data: completers, isLoading: loadingCompleters } = useQuery<CourseCompleter[]>({
    queryKey: ['/api/hall-of-fame/completers', courseId],
    enabled: !!user && !!courseId,
  });

  const getRankIcon = (index: number) => {
    switch(index) {
      case 0: return <Crown className="w-6 h-6 text-yellow-400" />;
      case 1: return <Medal className="w-6 h-6 text-gray-400" />;
      case 2: return <Medal className="w-6 h-6 text-amber-600" />;
      default: return <Star className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const getUserDisplayName = (user: User) => {
    if (user.firstName || user.lastName) {
      return `${user.firstName || ''} ${user.lastName || ''}`.trim();
    }
    return user.email.split('@')[0];
  };

  return (
    <div className="min-h-screen p-6 space-y-6" data-testid="hall-of-fame-page">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-blue-500 bg-clip-text text-transparent">
          Hall of Fame
        </h1>
        <p className="text-muted-foreground">
          Celebrating the achievements and dedication of our top traders
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="glass-card" data-testid="card-top-performers">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-primary" />
              Top Performers
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingPerformers ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-16 bg-muted/20 rounded animate-pulse" />
                ))}
              </div>
            ) : topPerformers && topPerformers.length > 0 ? (
              <div className="space-y-3">
                {topPerformers.map((performer, index) => (
                  <div
                    key={performer.user.id}
                    className={`flex items-center gap-4 p-3 rounded-lg border ${
                      index < 3 ? 'bg-accent/10 border-accent/30' : 'bg-card/50 border-border/50'
                    }`}
                    data-testid={`performer-${index + 1}`}
                  >
                    <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full bg-accent/20">
                      {getRankIcon(index)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold truncate" data-testid={`performer-name-${index + 1}`}>
                        {getUserDisplayName(performer.user)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Level {performer.stats.currentLevel}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary" data-testid={`performer-xp-${index + 1}`}>
                        {performer.stats.totalXP.toLocaleString()} XP
                      </p>
                      {performer.stats.currentStreak > 0 && (
                        <p className="text-xs text-muted-foreground">
                          {performer.stats.currentStreak} day streak
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No performers yet. Be the first!
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="glass-card" data-testid="card-recent-badges">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5 text-blue-500" />
              Recent Achievements
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingBadges ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-14 bg-muted/20 rounded animate-pulse" />
                ))}
              </div>
            ) : recentBadges && recentBadges.length > 0 ? (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {recentBadges.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-2 rounded-lg hover-elevate"
                    data-testid={`recent-badge-${index + 1}`}
                  >
                    <div className="flex-shrink-0 mt-1">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-blue-500 flex items-center justify-center">
                        <Award className="w-4 h-4 text-white" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium text-sm truncate" data-testid={`badge-earner-${index + 1}`}>
                          {getUserDisplayName(item.user)}
                        </p>
                        <Badge variant="secondary" className="text-xs">
                          {item.badge.name}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDistanceToNow(new Date(item.earnedAt), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No badges earned yet
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="glass-card" data-testid="card-completers">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-500" />
            Course Completers
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loadingCompleters ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-20 bg-muted/20 rounded animate-pulse" />
              ))}
            </div>
          ) : completers && completers.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {completers.map((completer, index) => (
                <div
                  key={completer.user.id}
                  className="p-4 rounded-lg border border-green-500/30 bg-green-500/5"
                  data-testid={`completer-${index + 1}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold truncate" data-testid={`completer-name-${index + 1}`}>
                        {getUserDisplayName(completer.user)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Level {completer.stats.currentLevel}
                      </p>
                    </div>
                    <Trophy className="w-5 h-5 text-green-500 flex-shrink-0" />
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total XP:</span>
                      <span className="font-semibold">{completer.stats.totalXP.toLocaleString()}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Completed {formatDistanceToNow(new Date(completer.completedAt), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Trophy className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground">
                No one has completed the course yet
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Be the first to reach trading mastery!
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
