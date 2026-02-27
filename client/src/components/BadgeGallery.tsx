import { Badge as BadgeType, UserBadge, UserStats } from "@shared/schema";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import * as LucideIcons from "lucide-react";
import { format } from "date-fns";

interface BadgeGalleryProps {
  userBadges: Array<UserBadge & { badge: BadgeType }>;
  allBadges: BadgeType[];
  showLocked?: boolean;
  compact?: boolean;
  userStats?: UserStats | null;
}

export function BadgeGallery({ userBadges, allBadges, showLocked = false, compact = false, userStats }: BadgeGalleryProps) {
  const earnedBadgeIds = new Set(userBadges.map(ub => ub.badgeId));

  const getProgress = (requirement: Record<string, any>) => {
    if (!userStats) return null;
    
    if (requirement.streak) {
      const target = Number(requirement.streak);
      const current = userStats.currentStreak || 0;
      return { current, target, label: `${current}/${target} day streak` };
    }
    if (requirement.total_lessons) {
      const target = Number(requirement.total_lessons);
      const current = userStats.totalLessonsCompleted || 0;
      return { current, target, label: `${current}/${target} lessons completed` };
    }
    if (requirement.quiz_average) {
      const target = Number(requirement.quiz_average);
      const current = Math.round(Number(userStats.averageQuizScore) || 0);
      return { current, target, label: `${current}%/${target}% quiz average` };
    }
    if (requirement.level) {
      const target = Number(requirement.level);
      const current = userStats.currentLevel || 1;
      return { current, target, label: `Level ${current}/${target}` };
    }
    return null;
  };
  const badgesToShow = showLocked 
    ? allBadges 
    : allBadges.filter(b => earnedBadgeIds.has(b.id));

  const getBadgeIcon = (iconName: string) => {
    const Icon = (LucideIcons as any)[iconName];
    return Icon || LucideIcons.Award;
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'completion': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'performance': return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
      case 'consistency': return 'bg-green-500/10 text-green-500 border-green-500/20';
      case 'special': return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
      default: return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    }
  };

  if (badgesToShow.length === 0) {
    return (
      <div className="text-center py-12" data-testid="text-no-badges">
        <LucideIcons.Award className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
        <p className="text-muted-foreground">No badges earned yet. Keep learning to unlock achievements!</p>
      </div>
    );
  }

  if (compact) {
    return (
      <div className="flex flex-wrap gap-3">
        {badgesToShow.map((badge) => {
          const isEarned = earnedBadgeIds.has(badge.id);
          const userBadge = userBadges.find(ub => ub.badgeId === badge.id);
          const Icon = getBadgeIcon(badge.iconName);
          
          return (
            <div
              key={badge.id}
              className={`flex items-center gap-2 p-3 rounded-lg border ${
                isEarned 
                  ? 'bg-card hover-elevate' 
                  : 'bg-muted/50 opacity-50'
              }`}
              data-testid={`badge-compact-${badge.id}`}
            >
              <Icon className={`h-6 w-6 ${isEarned ? 'text-primary' : 'text-muted-foreground'}`} />
              <div>
                <div className="font-medium text-sm">{badge.name}</div>
                {isEarned && userBadge && (
                  <div className="text-xs text-muted-foreground">
                    {format(new Date(userBadge.earnedAt), 'MMM d, yyyy')}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {badgesToShow.map((badge) => {
        const isEarned = earnedBadgeIds.has(badge.id);
        const userBadge = userBadges.find(ub => ub.badgeId === badge.id);
        const Icon = getBadgeIcon(badge.iconName);
        
        // Safely parse requirement JSON
        let requirement: Record<string, any> = {};
        try {
          requirement = JSON.parse(badge.requirement);
        } catch {
          // If JSON parse fails, treat as plain text
          requirement = { requirement: badge.requirement };
        }

        return (
          <Card
            key={badge.id}
            className={!isEarned ? 'opacity-50 bg-muted/50' : ''}
            data-testid={`badge-card-${badge.id}`}
          >
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <CardTitle className="flex items-center gap-2">
                    <Icon className={`h-5 w-5 ${isEarned ? 'text-primary' : 'text-muted-foreground'}`} />
                    {badge.name}
                  </CardTitle>
                  <CardDescription className="mt-2">{badge.description}</CardDescription>
                </div>
                <Badge 
                  variant="outline" 
                  className={getCategoryColor(badge.category)}
                  data-testid={`badge-category-${badge.id}`}
                >
                  {badge.category}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {/* Requirement */}
                <div className="text-sm">
                  <span className="text-muted-foreground">Requirement: </span>
                  <span className="font-medium" data-testid={`badge-requirement-${badge.id}`}>
                    {Object.entries(requirement).map(([key, value]) => 
                      `${key.replace(/_/g, ' ')}: ${value}`
                    ).join(', ')}
                  </span>
                </div>

                {/* XP Reward */}
                {badge.xpReward > 0 && (
                  <div className="flex items-center gap-2 text-sm">
                    <LucideIcons.Sparkles className="h-4 w-4 text-primary" />
                    <span className="font-mono font-medium" data-testid={`badge-xp-${badge.id}`}>
                      +{badge.xpReward.toLocaleString()} XP
                    </span>
                  </div>
                )}

                {/* Earned Date */}
                {isEarned && userBadge && (
                  <div className="pt-3 border-t">
                    <div className="text-sm text-muted-foreground">
                      <LucideIcons.Check className="h-4 w-4 inline mr-1 text-green-500" />
                      Earned on {format(new Date(userBadge.earnedAt), 'MMMM d, yyyy')}
                    </div>
                  </div>
                )}

                {/* Locked State */}
                {!isEarned && (
                  <div className="pt-3 border-t">
                    {(() => {
                      const progress = getProgress(requirement);
                      if (progress) {
                        const percent = progress.target > 0 ? Math.min(100, Math.round((progress.current / progress.target) * 100)) : 0;
                        return (
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">{progress.label}</span>
                              <span className="font-mono text-xs">{percent}%</span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-1.5">
                              <div
                                className="bg-primary h-1.5 rounded-full transition-all"
                                style={{ width: `${percent}%` }}
                              />
                            </div>
                          </div>
                        );
                      }
                      return (
                        <div className="text-sm text-muted-foreground flex items-center gap-1">
                          <LucideIcons.Lock className="h-4 w-4" />
                          Not yet unlocked
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
