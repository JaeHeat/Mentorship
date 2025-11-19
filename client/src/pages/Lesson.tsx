import { DashboardHeader } from "@/components/DashboardHeader";
import { VideoPlayer } from "@/components/VideoPlayer";
import { QuizCard } from "@/components/QuizCard";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download, FileText, MessageSquare, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import type { Lesson as LessonType, Chapter } from "@shared/schema";

const quizQuestions = [
  {
    question: "What is the primary purpose of support and resistance levels?",
    options: [
      "To predict exact future prices",
      "To identify potential reversal or continuation points",
      "To calculate trading fees",
      "To determine wallet addresses"
    ],
    correctAnswer: 1
  },
  {
    question: "Which indicator is best for identifying overbought/oversold conditions?",
    options: ["Moving Average", "RSI (Relative Strength Index)", "Volume", "Market Cap"],
    correctAnswer: 1
  }
];

export default function Lesson() {
  const [, setLocation] = useLocation();
  const params = new URLSearchParams(window.location.search);
  const lessonId = params.get('id');

  const { data: lesson, isLoading: lessonLoading } = useQuery<LessonType>({
    queryKey: [`/api/lessons/${lessonId}`],
    enabled: !!lessonId,
  });

  const { data: chapter } = useQuery<Chapter>({
    queryKey: [`/api/chapters/${lesson?.chapterId}`],
    enabled: !!lesson?.chapterId,
  });

  // Fetch all lessons in this chapter for navigation
  const { data: allLessons = [] } = useQuery<LessonType[]>({
    queryKey: ['/api/chapters', lesson?.chapterId, 'lessons'],
    enabled: !!lesson?.chapterId,
  });

  // Find previous and next lessons
  const sortedLessons = [...allLessons].sort((a, b) => a.orderIndex - b.orderIndex);
  const currentIndex = sortedLessons.findIndex(l => l.id === lessonId);
  const previousLesson = currentIndex > 0 ? sortedLessons[currentIndex - 1] : null;
  const nextLesson = currentIndex < sortedLessons.length - 1 ? sortedLessons[currentIndex + 1] : null;

  if (!lessonId) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardHeader />
        <main className="max-w-7xl mx-auto px-6 py-8">
          <div className="text-center">
            <p className="text-muted-foreground">Lesson not found</p>
            <Button onClick={() => setLocation('/dashboard')} className="mt-4">
              Return to Dashboard
            </Button>
          </div>
        </main>
      </div>
    );
  }

  if (lessonLoading) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardHeader />
        <main className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        </main>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardHeader />
        <main className="max-w-7xl mx-auto px-6 py-8">
          <div className="text-center">
            <p className="text-muted-foreground">Lesson not found</p>
            <Button onClick={() => setLocation('/dashboard')} className="mt-4">
              Return to Dashboard
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />

      <main className="max-w-7xl mx-auto px-8 py-12">
        {/* Lesson Navigation */}
        <div className="flex items-center justify-between mb-8">
          {previousLesson ? (
            <Button
              variant="outline"
              onClick={() => setLocation(`/lesson?id=${previousLesson.id}`)}
              data-testid="button-previous-lesson"
            >
              <ChevronLeft className="h-4 w-4 mr-2" />
              Previous Lesson
            </Button>
          ) : (
            <div />
          )}
          {nextLesson ? (
            <Button
              onClick={() => setLocation(`/lesson?id=${nextLesson.id}`)}
              data-testid="button-next-lesson"
            >
              Next Lesson
              <ChevronRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <div />
          )}
        </div>

        <div className="mb-10">
          {chapter && (
            <Badge className="mb-3">
              Week {chapter.weekNumber} • Lesson {lesson.orderIndex + 1}
            </Badge>
          )}
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4 leading-tight">
            {lesson.title}
          </h1>
          {lesson.description && (
            <p className="text-muted-foreground mb-6 text-lg leading-relaxed">{lesson.description}</p>
          )}
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            {lesson.durationMinutes && <span>Duration: {lesson.durationMinutes} minutes</span>}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            <VideoPlayer title={lesson.title} videoUrl={lesson.videoUrl} />

            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
                <TabsTrigger value="resources" data-testid="tab-resources">Resources</TabsTrigger>
                <TabsTrigger value="discussion" data-testid="tab-discussion">Discussion</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-8 mt-8">
                {lesson.content && (
                  <Card className="p-8">
                    <h3 className="font-semibold text-xl mb-6">Lesson Content</h3>
                    <div className="prose dark:prose-invert max-w-none">
                      <div
                        className="text-muted-foreground leading-loose text-base"
                        dangerouslySetInnerHTML={{ __html: lesson.content }}
                      />
                    </div>
                  </Card>
                )}

                <QuizCard 
                  questions={quizQuestions}
                  onComplete={(score) => console.log('Quiz score:', score)}
                />
              </TabsContent>

              <TabsContent value="resources" className="space-y-6 mt-8">
                <Card className="p-8">
                  <h3 className="font-semibold text-xl mb-6">Downloadable Resources</h3>
                  {lesson.pdfUrl ? (
                    <div className="space-y-4">
                      <a
                        href={lesson.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-5 border rounded-lg hover-elevate cursor-pointer"
                        data-testid="link-download-pdf"
                      >
                        <div className="flex items-center gap-4">
                          <FileText className="h-8 w-8 text-primary" />
                          <div>
                            <p className="font-medium">{lesson.pdfName || "Lesson Worksheet / Guide"}</p>
                            <p className="text-sm text-muted-foreground">PDF Document</p>
                          </div>
                        </div>
                        <Button variant="ghost" size="icon">
                          <Download className="h-5 w-5" />
                        </Button>
                      </a>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center py-12 text-center">
                      <div>
                        <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                        <p className="text-muted-foreground">
                          No downloadable resources available for this lesson
                        </p>
                      </div>
                    </div>
                  )}
                </Card>
              </TabsContent>

              <TabsContent value="discussion" className="space-y-6 mt-8">
                <Card className="p-8">
                  <h3 className="font-semibold text-xl mb-6">Lesson Discussion</h3>
                  <div className="flex items-center justify-center py-16 text-center">
                    <div>
                      <MessageSquare className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
                      <p className="text-muted-foreground mb-6 text-base">
                        Join the conversation in our Discord community
                      </p>
                      <Button data-testid="button-open-discord">
                        Open Discord
                      </Button>
                    </div>
                  </div>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          <div className="space-y-8">
            <Card className="p-8">
              <h3 className="font-semibold text-xl mb-6">Lesson Checklist</h3>
              <div className="space-y-4 text-sm">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked className="w-4 h-4 rounded" readOnly />
                  <span className="line-through text-muted-foreground">Watch introduction video</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked className="w-4 h-4 rounded" readOnly />
                  <span className="line-through text-muted-foreground">Read lesson guide</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded" onChange={(e) => console.log('Checkbox:', e.target.checked)} />
                  <span>Complete practice quiz</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded" onChange={(e) => console.log('Checkbox:', e.target.checked)} />
                  <span>Download resources</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded" onChange={(e) => console.log('Checkbox:', e.target.checked)} />
                  <span>Join community discussion</span>
                </label>
              </div>
            </Card>

            {nextLesson && (
              <Card className="p-8">
                <h3 className="font-semibold text-xl mb-6">Up Next</h3>
                <div className="space-y-4">
                  <div 
                    className="p-4 border rounded-lg hover-elevate cursor-pointer"
                    onClick={() => setLocation(`/lesson?id=${nextLesson.id}`)}
                  >
                    <p className="font-medium text-sm mb-2">{nextLesson.title}</p>
                    <p className="text-xs text-muted-foreground">
                      Lesson {nextLesson.orderIndex + 1}
                      {nextLesson.durationMinutes && ` • ${nextLesson.durationMinutes} min`}
                    </p>
                  </div>
                  <Button 
                    variant="outline" 
                    className="w-full" 
                    onClick={() => setLocation(`/lesson?id=${nextLesson.id}`)}
                    data-testid="button-next-lesson-sidebar"
                  >
                    Continue to Next Lesson
                  </Button>
                </div>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
