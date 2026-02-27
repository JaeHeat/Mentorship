import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Progress } from "@/components/ui/progress";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle, Award, Clock, Loader2, Trophy } from "lucide-react";
import { triggerConfetti } from "@/components/ConfettiEffect";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";

interface Quiz {
  id: string;
  title: string;
  description: string | null;
  passingScore: number;
  timeLimit: number | null;
  chapterId: string | null;
}

interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  orderIndex: number;
}

interface QuizAttempt {
  id: string;
  score: number;
  totalQuestions: number;
  passed: boolean;
  answers: Record<string, number>;
  xpEarned?: number;
  xpInfo?: {
    xpAwarded: number;
    totalXP: number;
    currentLevel: number;
  } | null;
}

export default function QuizPlayer() {
  const { user } = useAuth();
  const [, params] = useRoute("/quiz/:quizId");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const quizId = params?.quizId;

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [showResultsDialog, setShowResultsDialog] = useState(false);
  const [attemptResult, setAttemptResult] = useState<QuizAttempt | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);

  // Fetch quiz details
  const { data: quiz, isLoading: quizLoading } = useQuery<Quiz>({
    queryKey: ['/api/quizzes', quizId],
    queryFn: async () => {
      const response = await fetch(`/api/quizzes/${quizId}`);
      if (!response.ok) throw new Error('Failed to fetch quiz');
      return response.json();
    },
    enabled: !!user && !!quizId,
  });

  // Fetch quiz questions
  const { data: questions = [], isLoading: questionsLoading } = useQuery<Question[]>({
    queryKey: ['/api/quizzes', quizId, 'questions'],
    queryFn: async () => {
      const response = await fetch(`/api/quizzes/${quizId}/questions`);
      if (!response.ok) throw new Error('Failed to fetch questions');
      return response.json();
    },
    enabled: !!user && !!quizId,
  });

  // Check if user has already attempted this quiz
  const { data: previousAttempts = [] } = useQuery<QuizAttempt[]>({
    queryKey: ['/api/quizzes', quizId, 'attempts'],
    enabled: !!user && !!quizId,
  });

  const { data: quizChapter } = useQuery<{ id: string; title: string; weekNumber: number }>({
    queryKey: [`/api/chapters/${quiz?.chapterId}`],
    enabled: !!quiz?.chapterId,
  });

  const sortedQuestions = [...questions].sort((a, b) => a.orderIndex - b.orderIndex);
  const currentQuestion = sortedQuestions[currentQuestionIndex];
  const progress = sortedQuestions.length > 0 ? ((currentQuestionIndex + 1) / sortedQuestions.length) * 100 : 0;

  // Initialize timer when quiz loads
  useEffect(() => {
    if (quiz?.timeLimit) {
      setTimeRemaining(quiz.timeLimit * 60); // Convert minutes to seconds
    }
  }, [quiz]);

  // Timer countdown
  useEffect(() => {
    if (timeRemaining === null || timeRemaining <= 0) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev === null || prev <= 1) {
          // Auto-submit when time runs out
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining]);

  // Submit quiz mutation
  const submitQuizMutation = useMutation<QuizAttempt, Error, Record<string, number>>({
    mutationFn: async (answers: Record<string, number>) => {
      const score = sortedQuestions.filter((q) => answers[q.id] === q.correctAnswer).length;
      const totalQuestions = sortedQuestions.length;
      const passed = (score / totalQuestions) * 100 >= (quiz?.passingScore || 70);

      const response = await apiRequest('POST', `/api/quizzes/${quizId}/attempts`, {
        score,
        totalQuestions,
        passed,
        answers,
        completionTimeSeconds: quiz?.timeLimit ? (quiz.timeLimit * 60 - (timeRemaining || 0)) : undefined,
      });

      return await response.json();
    },
    onSuccess: (data) => {
      setAttemptResult(data);
      setShowResultsDialog(true);
      setShowSubmitDialog(false);
      
      queryClient.invalidateQueries({ queryKey: ['/api/quizzes', quizId, 'attempts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/progress'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
      queryClient.invalidateQueries({ queryKey: ['/api/continue-learning'] });
      
      if (data.passed) {
        triggerConfetti('quiz');
        if (data.xpInfo) {
          toast({
            title: "Quiz Passed!",
            description: `You earned +${data.xpInfo.xpAwarded} XP!`,
          });
        }
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit quiz",
        variant: "destructive",
      });
    },
  });

  const handleAutoSubmit = () => {
    if (!submitQuizMutation.isPending) {
      submitQuizMutation.mutate(userAnswers);
    }
  };

  const handleSubmitClick = () => {
    const answeredCount = Object.keys(userAnswers).length;
    const totalQuestions = sortedQuestions.length;
    
    if (answeredCount < totalQuestions) {
      setShowSubmitDialog(true);
    } else {
      submitQuizMutation.mutate(userAnswers);
      setShowResultsDialog(true);
    }
  };

  const handleConfirmSubmit = () => {
    submitQuizMutation.mutate(userAnswers);
  };

  const handleSelectAnswer = (questionId: string, answerIndex: number) => {
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: answerIndex,
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < sortedQuestions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleCloseResults = () => {
    setShowResultsDialog(false);
    if (quiz?.chapterId) {
      setLocation(`/chapters/${quiz.chapterId}`);
    } else {
      setLocation('/dashboard');
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const isLoading = quizLoading || questionsLoading;

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Skeleton className="h-10 w-32 mb-6" />
        <Skeleton className="h-64 w-full mb-4" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  // At this point, both queries have finished loading
  // Only show "not found" if we don't have quiz data or questions
  if (!quiz || sortedQuestions.length === 0) {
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
                <BreadcrumbPage>Quiz Not Found</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Quiz Not Found</CardTitle>
            <CardDescription>This quiz does not exist or has no questions yet.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  // Type guard: At this point, quiz must be defined (passed the checks above)
  if (!quiz) {
    return null;
  }

  // Check if user has already passed this quiz
  const hasPassedBefore = previousAttempts.some((attempt) => attempt.passed);

  if (hasPassedBefore && !showResultsDialog) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-4">
          <Breadcrumb data-testid="breadcrumb-nav">
            <BreadcrumbList className="text-sm text-muted-foreground">
              <BreadcrumbItem>
                <BreadcrumbLink href="#" onClick={(e) => { e.preventDefault(); setLocation('/dashboard'); }} data-testid="breadcrumb-dashboard">Dashboard</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              {quizChapter && (
                <>
                  <BreadcrumbItem>
                    <BreadcrumbLink href="#" onClick={(e) => { e.preventDefault(); setLocation(`/chapters/${quizChapter.id}`); }} data-testid="breadcrumb-chapter">Week {quizChapter.weekNumber}: {quizChapter.title}</BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                </>
              )}
              <BreadcrumbItem>
                <BreadcrumbPage>Quiz: {quiz.title}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
        <Card className="border-green-500/20">
          <CardHeader>
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle2 className="h-6 w-6 text-green-500" />
              <CardTitle>Quiz Already Completed</CardTitle>
            </div>
            <CardDescription>
              You have already passed this quiz. Great job!
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                Your best score: {Math.max(...previousAttempts.map(a => (a.score / a.totalQuestions) * 100))}%
              </p>
              <p className="text-sm text-muted-foreground">
                You can retake this quiz if you'd like to improve your score, but you won't earn additional XP.
              </p>
              <Button
                onClick={() => {
                  if (quiz?.chapterId) {
                    setLocation(`/chapters/${quiz.chapterId}`);
                  } else {
                    setLocation('/dashboard');
                  }
                }}
                className="mt-4"
                data-testid="button-return-to-course"
              >
                Return to Course
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-4">
        <Breadcrumb data-testid="breadcrumb-nav">
          <BreadcrumbList className="text-sm text-muted-foreground">
            <BreadcrumbItem>
              <BreadcrumbLink href="#" onClick={(e) => { e.preventDefault(); setLocation('/dashboard'); }} data-testid="breadcrumb-dashboard">Dashboard</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            {quizChapter && (
              <>
                <BreadcrumbItem>
                  <BreadcrumbLink href="#" onClick={(e) => { e.preventDefault(); setLocation(`/chapters/${quizChapter.id}`); }} data-testid="breadcrumb-chapter">Week {quizChapter.weekNumber}: {quizChapter.title}</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </>
            )}
            <BreadcrumbItem>
              <BreadcrumbPage>Quiz: {quiz.title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* Quiz Header */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-2xl mb-2" data-testid="heading-quiz-title">
                {quiz.title}
              </CardTitle>
              {quiz.description && (
                <CardDescription>{quiz.description}</CardDescription>
              )}
              <div className="flex gap-4 mt-3">
                <Badge variant="outline" data-testid="badge-passing-score">
                  Passing: {quiz.passingScore}%
                </Badge>
                {quiz.timeLimit && (
                  <Badge variant="outline" data-testid="badge-time-limit">
                    <Clock className="h-3 w-3 mr-1" />
                    {quiz.timeLimit} min
                  </Badge>
                )}
                <Badge variant="outline" data-testid="badge-total-questions">
                  {sortedQuestions.length} Questions
                </Badge>
              </div>
            </div>
            {timeRemaining !== null && (
              <div className="text-right">
                <div className="text-2xl font-mono font-bold" data-testid="text-timer">
                  {formatTime(timeRemaining)}
                </div>
                <p className="text-xs text-muted-foreground">Time Remaining</p>
              </div>
            )}
          </div>
        </CardHeader>
      </Card>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium" data-testid="text-progress">
            Question {currentQuestionIndex + 1} of {sortedQuestions.length}
          </span>
          <span className="text-sm text-muted-foreground">
            {Object.keys(userAnswers).length} answered
          </span>
        </div>
        <Progress value={progress} data-testid="progress-bar" />
      </div>

      {/* Current Question */}
      {currentQuestion && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg" data-testid="heading-question-text">
              {currentQuestion.question}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup
              value={userAnswers[currentQuestion.id]?.toString() || ""}
              onValueChange={(value) => handleSelectAnswer(currentQuestion.id, parseInt(value))}
              data-testid="radiogroup-answers"
            >
              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => (
                  <div
                    key={index}
                    className={`flex items-center space-x-3 p-4 rounded-lg border transition-colors hover-elevate ${
                      userAnswers[currentQuestion.id] === index
                        ? 'border-primary bg-primary/5'
                        : 'border-border/40'
                    }`}
                  >
                    <RadioGroupItem
                      value={index.toString()}
                      id={`option-${index}`}
                      data-testid={`radio-option-${index}`}
                    />
                    <label
                      htmlFor={`option-${index}`}
                      className="flex-1 cursor-pointer text-sm"
                      data-testid={`label-option-${index}`}
                    >
                      {option}
                    </label>
                  </div>
                ))}
              </div>
            </RadioGroup>
          </CardContent>
        </Card>
      )}

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentQuestionIndex === 0}
          data-testid="button-previous"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Previous
        </Button>

        <div className="flex gap-2">
          {currentQuestionIndex === sortedQuestions.length - 1 ? (
            <Button
              onClick={handleSubmitClick}
              disabled={submitQuizMutation.isPending}
              data-testid="button-submit-quiz"
            >
              {submitQuizMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                'Submit Quiz'
              )}
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              data-testid="button-next"
            >
              Next
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          )}
        </div>
      </div>

      {/* Submit Confirmation Dialog */}
      <AlertDialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Submit Quiz?</AlertDialogTitle>
            <AlertDialogDescription>
              You have answered {Object.keys(userAnswers).length} out of {sortedQuestions.length} questions.
              {Object.keys(userAnswers).length < sortedQuestions.length && (
                <span className="block mt-2 text-yellow-500">
                  Unanswered questions will be marked as incorrect.
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-submit">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmSubmit} data-testid="button-confirm-submit">
              Submit Anyway
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Results Dialog */}
      <Dialog open={showResultsDialog} onOpenChange={setShowResultsDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2" data-testid="text-quiz-result">
              {attemptResult?.passed ? (
                <>
                  <Trophy className="h-6 w-6 text-green-500" />
                  <span className="text-green-500">Quiz Passed!</span>
                </>
              ) : (
                <>
                  <XCircle className="h-6 w-6 text-red-500" />
                  <span className="text-red-500">Quiz Not Passed</span>
                </>
              )}
            </DialogTitle>
            <DialogDescription>
              Here are your results
            </DialogDescription>
          </DialogHeader>

          {attemptResult && (
            <div className="space-y-4">
              {/* Score Summary */}
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center space-y-2">
                    <div className="text-4xl font-bold" data-testid="text-score">
                      {attemptResult.score}/{attemptResult.totalQuestions}
                    </div>
                    <div className="text-2xl text-muted-foreground">
                      {Math.round((attemptResult.score / attemptResult.totalQuestions) * 100)}%
                    </div>
                    {attemptResult.passed && (
                      <div className="flex items-center justify-center gap-2 text-green-500">
                        <Award className="h-5 w-5" />
                        <span className="font-semibold" data-testid="text-xp-earned">
                          +{attemptResult.xpInfo?.xpAwarded || 200} XP Earned
                        </span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Question Review */}
              <div>
                <h3 className="font-semibold mb-3">Question Review</h3>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {sortedQuestions.map((question, index) => {
                    const userAnswer = attemptResult.answers[question.id];
                    const isCorrect = userAnswer === question.correctAnswer;
                    
                    return (
                      <Card key={question.id} data-testid={`card-review-${question.id}`}>
                        <CardContent className="pt-4">
                          <div className="flex items-start gap-3">
                            {isCorrect ? (
                              <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                            ) : (
                              <XCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium mb-2">
                                Q{index + 1}: {question.question}
                              </p>
                              {!isCorrect && (
                                <div className="text-sm space-y-1">
                                  <p className="text-red-500">
                                    Your answer: {question.options[userAnswer] || 'Not answered'}
                                  </p>
                                  <p className="text-green-500">
                                    Correct answer: {question.options[question.correctAnswer]}
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={handleCloseResults} data-testid="button-return-to-course">
                  Return to Course
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
