import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Users, TrendingUp, BookOpen, Award } from "lucide-react";

interface StudyBuddy {
  user: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    picture: string | null;
  };
  stats: {
    totalXP: number;
    level: number;
    badgeCount: number;
  };
  completedLessons: number;
  progressMatch: number;
}

export default function StudyBuddies() {
  const { user } = useAuth();

  const { data: enrollments } = useQuery<any[]>({
    queryKey: ['/api/enrollments'],
    enabled: !!user,
  });

  const courseId = enrollments?.[0]?.courseId;

  const { data: buddies, isLoading } = useQuery<StudyBuddy[]>({
    queryKey: ['/api/study-buddies', courseId],
    enabled: !!user && !!courseId,
  });

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Please sign in to find study buddies</p>
      </div>
    );
  }

  return (
    <div className="container max-w-6xl mx-auto p-6 space-y-8">
      <div className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight">Study Buddies</h1>
        <p className="text-muted-foreground">
          Connect with peers at similar progress levels for mutual support and motivation
        </p>
      </div>

      {isLoading ? (
        <Card>
          <CardContent className="p-12">
            <div className="flex items-center justify-center">
              <p className="text-muted-foreground">Finding your study buddies...</p>
            </div>
          </CardContent>
        </Card>
      ) : !buddies || buddies.length === 0 ? (
        <Card>
          <CardContent className="p-12">
            <div className="flex flex-col items-center justify-center gap-3 text-center">
              <Users className="h-12 w-12 text-muted-foreground" />
              <p className="text-muted-foreground">
                No study buddies found yet. Keep progressing and you'll find peers at similar levels soon!
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {buddies.map((buddy) => {
            const displayName =
              buddy.user.firstName && buddy.user.lastName
                ? `${buddy.user.firstName} ${buddy.user.lastName}`
                : buddy.user.firstName || buddy.user.email.split('@')[0];
            
            const initials = buddy.user.firstName && buddy.user.lastName
              ? `${buddy.user.firstName[0]}${buddy.user.lastName[0]}`
              : displayName[0].toUpperCase();

            return (
              <Card key={buddy.user.id} className="hover-elevate">
                <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={buddy.user.picture || undefined} alt={displayName} />
                    <AvatarFallback>{initials}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-1">
                    <CardTitle className="text-lg" data-testid={`text-buddy-name-${buddy.user.id}`}>
                      {displayName}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        Level {buddy.stats.level}
                      </Badge>
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Progress Match</span>
                      <span className="font-medium" data-testid={`text-match-${buddy.user.id}`}>
                        {Math.round(buddy.progressMatch)}%
                      </span>
                    </div>
                    <Progress value={buddy.progressMatch} className="h-2" />
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div className="space-y-1">
                      <div className="flex items-center justify-center">
                        <BookOpen className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="text-2xl font-bold" data-testid={`text-lessons-${buddy.user.id}`}>
                        {buddy.completedLessons}
                      </div>
                      <div className="text-xs text-muted-foreground">Lessons</div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-center">
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="text-2xl font-bold" data-testid={`text-xp-${buddy.user.id}`}>
                        {buddy.stats.totalXP.toLocaleString()}
                      </div>
                      <div className="text-xs text-muted-foreground">XP</div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-center">
                        <Award className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="text-2xl font-bold" data-testid={`text-badges-${buddy.user.id}`}>
                        {buddy.stats.badgeCount}
                      </div>
                      <div className="text-xs text-muted-foreground">Badges</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
