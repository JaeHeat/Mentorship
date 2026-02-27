import { useRoute, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, BookOpen, CheckCircle2, Lock, PlayCircle, FileQuestion } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";

interface Lesson {
  id: string;
  title: string;
  description: string | null;
  orderIndex: number;
  videoUrl: string | null;
  isCompleted?: boolean;
}

interface LockDetails {
  previousChapterTitle: string;
  previousChapterWeek: number;
  remainingLessons: number;
  totalLessons: number;
  quizExists: boolean;
  quizPassed: boolean;
}

interface Chapter {
  id: string;
  title: string;
  description: string | null;
  weekNumber: number;
  isUnlocked: boolean;
  unlockDate: Date;
  lockReason?: string | null;
  lockDetails?: LockDetails | null;
}

interface Quiz {
  id: string;
  title: string;
  description: string | null;
  passingScore: number;
  isPassed?: boolean;
}

export default function ChapterPage() {
  const { user } = useAuth();
  const [, params] = useRoute("/chapters/:id");
  const [, setLocation] = useLocation();
  const chapterId = params?.id;

  // Get user's enrollment to fetch chapters (use same query key as Dashboard)
  const { data: enrollments, isLoading: enrollmentsLoading } = useQuery<any[]>({
    queryKey: ['/api/enrollments'],
    enabled: !!user,
  });

  // Fetch all chapters and filter by ID
  const { data: allChapters, isLoading: chapterLoading } = useQuery<Chapter[]>({
    queryKey: ['/api/courses', enrollments?.[0]?.courseId, 'chapters'],
    enabled: !!user && !!enrollments?.[0]?.courseId,
    refetchOnMount: 'always', // Always refetch to get latest early unlock status
  });

  const chapter = allChapters?.find(ch => ch.id === chapterId);

  const { data: lessons, isLoading: lessonsLoading } = useQuery<Lesson[]>({
    queryKey: ['/api/chapters', chapterId, 'lessons'],
    enabled: !!user && !!chapterId,
  });

  const { data: quiz, isLoading: quizLoading } = useQuery<Quiz | null>({
    queryKey: ['/api/chapters', chapterId, 'quiz'],
    enabled: !!user && !!chapterId,
  });

  const isLoading = enrollmentsLoading || chapterLoading || lessonsLoading || quizLoading;

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Skeleton className="h-10 w-32 mb-6" />
        <Skeleton className="h-48 w-full mb-6" />
        <div className="space-y-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  if (!chapter) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-4">
          <Breadcrumb data-testid="breadcrumb-nav">
            <BreadcrumbList className="text-sm text-muted-foreground">
              <BreadcrumbItem>
                <BreadcrumbLink href="#" onClick={(e) => { e.preventDefault(); setLocation('/dashboard'); }} data-testid="breadcrumb-dashboard">Dashboard</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Chapter Not Found</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Chapter Not Found</CardTitle>
            <CardDescription>This chapter does not exist or you don't have access to it.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (!chapter.isUnlocked) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-4">
          <Breadcrumb data-testid="breadcrumb-nav">
            <BreadcrumbList className="text-sm text-muted-foreground">
              <BreadcrumbItem>
                <BreadcrumbLink href="#" onClick={(e) => { e.preventDefault(); setLocation('/dashboard'); }} data-testid="breadcrumb-dashboard">Dashboard</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Week {chapter.weekNumber}: {chapter.title}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
        <Card className="border-primary/20" data-testid="card-chapter-locked">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-6 w-6 text-muted-foreground" />
              Chapter Locked
            </CardTitle>
            <CardDescription>
              {chapter.lockReason === 'completion' && chapter.lockDetails ? (
                <>
                  Complete Week {chapter.lockDetails.previousChapterWeek} to unlock this chapter
                </>
              ) : (
                <>
                  This chapter will unlock on {new Date(chapter.unlockDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </>
              )}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {chapter.lockReason === 'completion' && chapter.lockDetails ? (
              <div className="space-y-2">
                {chapter.lockDetails.remainingLessons > 0 && (
                  <p className="text-sm text-muted-foreground">
                    Complete {chapter.lockDetails.remainingLessons} more lesson{chapter.lockDetails.remainingLessons !== 1 ? 's' : ''} in Week {chapter.lockDetails.previousChapterWeek}
                  </p>
                )}
                {chapter.lockDetails.quizExists && !chapter.lockDetails.quizPassed && (
                  <p className="text-sm text-muted-foreground">
                    Pass the Week {chapter.lockDetails.previousChapterWeek} quiz
                  </p>
                )}
              </div>
            ) : (
              <p className="text-muted-foreground">
                This chapter is scheduled to unlock based on your enrollment date.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  const completedLessons = lessons?.filter(l => l.isCompleted).length || 0;
  const totalLessons = lessons?.length || 0;
  const progressPercent = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;

  return (
    <div className="container mx-auto px-6 py-12 max-w-5xl">
      <div className="mb-4">
        <Breadcrumb data-testid="breadcrumb-nav">
          <BreadcrumbList className="text-sm text-muted-foreground">
            <BreadcrumbItem>
              <BreadcrumbLink href="#" onClick={(e) => { e.preventDefault(); setLocation('/dashboard'); }} data-testid="breadcrumb-dashboard">Dashboard</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Week {chapter.weekNumber}: {chapter.title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* Chapter Header */}
      <Card className="mb-10 border-primary/20" data-testid="card-chapter-header">
        <CardHeader className="pb-8">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <Badge variant="outline" data-testid="badge-week-number">
                  Week {chapter.weekNumber}
                </Badge>
                {progressPercent === 100 && (
                  <Badge className="bg-green-500/10 text-green-500" data-testid="badge-completed">
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Completed
                  </Badge>
                )}
              </div>
              <CardTitle className="text-4xl mb-3 leading-tight" data-testid="heading-chapter-title">
                {chapter.title}
              </CardTitle>
              {chapter.description && (
                <CardDescription className="text-base leading-relaxed mt-2">
                  {chapter.description}
                </CardDescription>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6">
            <div>
              <div className="text-sm text-muted-foreground mb-1">Progress</div>
              <div className="text-2xl font-bold" data-testid="text-progress">
                {completedLessons} / {totalLessons} lessons
              </div>
            </div>
            <div className="flex-1">
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                  data-testid="progress-bar"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lessons List */}
      <div className="mb-10">
        <h2 className="text-2xl font-semibold mb-6">Lessons</h2>
        {lessons && lessons.length > 0 ? (
          <div className="space-y-5">
            {lessons.map((lesson, index) => (
              <Card 
                key={lesson.id}
                className="hover-elevate cursor-pointer transition-all"
                onClick={() => setLocation(`/lesson/${lesson.id}`)}
                data-testid={`card-lesson-${index + 1}`}
              >
                <CardContent className="py-8">
                  <div className="flex items-center gap-5">
                    <div className={`p-3 rounded-lg ${lesson.isCompleted ? 'bg-green-500/10' : 'bg-primary/10'}`}>
                      {lesson.isCompleted ? (
                        <CheckCircle2 className="h-6 w-6 text-green-500" data-testid={`icon-completed-${index + 1}`} />
                      ) : (
                        <PlayCircle className="h-6 w-6 text-primary" data-testid={`icon-start-${index + 1}`} />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-lg mb-1 leading-relaxed" data-testid={`text-lesson-title-${index + 1}`}>
                        Lesson {lesson.orderIndex + 1}: {lesson.title}
                      </div>
                      {lesson.description && (
                        <div className="text-sm text-muted-foreground leading-relaxed">
                          {lesson.description}
                        </div>
                      )}
                    </div>
                    {lesson.isCompleted && (
                      <Badge className="bg-green-500/10 text-green-500">
                        Completed
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12">
              <p className="text-muted-foreground text-center">No lessons available for this chapter.</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Quiz Section */}
      {quiz && (
        <Card className="border-primary/20" data-testid="card-quiz">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <FileQuestion className="h-6 w-6" />
              Chapter Quiz
            </CardTitle>
            <CardDescription className="text-base mt-2">
              Test your knowledge of this chapter
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between gap-6">
              <div className="flex-1">
                <div className="font-semibold text-lg mb-2">{quiz.title}</div>
                {quiz.description && (
                  <div className="text-sm text-muted-foreground mb-3 leading-relaxed">{quiz.description}</div>
                )}
                <div className="text-sm text-muted-foreground">
                  Passing score: {quiz.passingScore}%
                </div>
              </div>
              <Button
                onClick={() => setLocation(`/quiz/${quiz.id}`)}
                variant={quiz.isPassed ? "outline" : "default"}
                data-testid="button-start-quiz"
              >
                {quiz.isPassed ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Retake Quiz
                  </>
                ) : (
                  <>
                    <FileQuestion className="h-4 w-4 mr-2" />
                    Take Chapter Quiz
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
