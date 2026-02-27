import { useQuery } from "@tanstack/react-query";
import { Badge as BadgeType, UserBadge, UserStats } from "@shared/schema";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BadgeGallery } from "@/components/BadgeGallery";
import { Award, Trophy, Target, Sparkles } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Badges() {
  const { user } = useAuth();

  const { data: allBadges = [], isLoading: badgesLoading } = useQuery<BadgeType[]>({
    queryKey: ['/api/badges'],
    enabled: !!user,
  });

  const { data: userBadges = [], isLoading: userBadgesLoading } = useQuery<Array<UserBadge & { badge: BadgeType }>>({
    queryKey: user?.id ? ['/api/badges/user', user.id] : ['/api/badges/user/none'],
    enabled: !!user?.id,
  });

  const { data: userStatsData } = useQuery<UserStats>({
    queryKey: ['/api/stats', user?.id],
    enabled: !!user?.id,
  });

  const isLoading = badgesLoading || userBadgesLoading;

  // Calculate stats
  const earnedCount = userBadges.length;
  const totalCount = allBadges.length;
  const totalXPEarned = userBadges.reduce((sum, ub) => sum + (ub.badge?.xpReward || 0), 0);
  
  // Group badges by category
  const categoryStats = allBadges.reduce((acc, badge) => {
    if (!acc[badge.category]) {
      acc[badge.category] = { total: 0, earned: 0 };
    }
    acc[badge.category].total++;
    if (userBadges.some(ub => ub.badgeId === badge.id)) {
      acc[badge.category].earned++;
    }
    return acc;
  }, {} as Record<string, { total: number; earned: number }>);

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2 flex items-center gap-3" data-testid="heading-badges">
          <Award className="h-10 w-10 text-primary" />
          Achievement Badges
        </h1>
        <p className="text-muted-foreground text-lg">
          Earn badges by completing lessons, mastering quizzes, and maintaining consistency
        </p>
      </div>

      {/* Stats Overview */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardHeader className="pb-3">
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card data-testid="card-total-badges">
            <CardHeader className="pb-3">
              <CardDescription>Total Badges</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold" data-testid="text-total-badges">{totalCount}</span>
                <span className="text-sm text-muted-foreground">available</span>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-earned-badges">
            <CardHeader className="pb-3">
              <CardDescription>Earned Badges</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-primary" data-testid="text-earned-badges">{earnedCount}</span>
                <span className="text-sm text-muted-foreground">
                  ({totalCount > 0 ? Math.round((earnedCount / totalCount) * 100) : 0}%)
                </span>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-badge-xp">
            <CardHeader className="pb-3">
              <CardDescription>Badge XP Earned</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <span className="text-3xl font-bold font-mono" data-testid="text-badge-xp">
                  {totalXPEarned.toLocaleString()}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-completion-rate">
            <CardHeader className="pb-3">
              <CardDescription>Completion Rate</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <Trophy className="h-5 w-5 text-primary" />
                <span className="text-3xl font-bold" data-testid="text-completion-rate">
                  {totalCount > 0 ? Math.round((earnedCount / totalCount) * 100) : 0}%
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Category Progress */}
      {!isLoading && Object.keys(categoryStats).length > 0 && (
        <Card className="mb-8" data-testid="card-category-progress">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Progress by Category
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(categoryStats).map(([category, stats]) => (
                <div key={category} className="space-y-2" data-testid={`category-${category}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium capitalize">{category}</span>
                    <span className="text-xs text-muted-foreground">
                      {stats.earned}/{stats.total}
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all"
                      style={{ width: `${stats.total > 0 ? (stats.earned / stats.total) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Badge Gallery with Tabs */}
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-4 w-full mt-2" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-20 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ) : (
        <Tabs defaultValue="earned" data-testid="tabs-badges">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="earned" data-testid="tab-earned">
              Earned ({earnedCount})
            </TabsTrigger>
            <TabsTrigger value="all" data-testid="tab-all">
              All Badges ({totalCount})
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="earned" className="mt-6" data-testid="content-earned">
            <BadgeGallery 
              userBadges={userBadges} 
              allBadges={allBadges}
              showLocked={false}
              userStats={userStatsData}
            />
          </TabsContent>
          
          <TabsContent value="all" className="mt-6" data-testid="content-all">
            <BadgeGallery 
              userBadges={userBadges} 
              allBadges={allBadges}
              showLocked={true}
              userStats={userStatsData}
            />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
