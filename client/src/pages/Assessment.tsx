import { useState, useEffect } from "react";
import { useLocation, useRoute } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Loader2, CheckCircle2, XCircle, Clock, Award } from "lucide-react";
import type { Assessment as AssessmentType, AssessmentQuestion } from "@shared/schema";

export default function Assessment() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, params] = useRoute("/assessment/:id");
  const [, setLocation] = useLocation();
  const assessmentId = params?.id;

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [startTime] = useState(Date.now());
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<any>(null);

  const { data: assessment, isLoading: assessmentLoading } = useQuery<AssessmentType>({
    queryKey: ['/api/assessments', assessmentId],
    enabled: !!assessmentId,
    queryFn: async () => {
      const res = await fetch(`/api/assessments/${assessmentId}`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to fetch assessment');
      return res.json();
    },
  });

  const { data: questions, isLoading: questionsLoading } = useQuery<AssessmentQuestion[]>({
    queryKey: ['/api/assessments', assessmentId, 'questions'],
    enabled: !!assessmentId,
    queryFn: async () => {
      const res = await fetch(`/api/assessments/${assessmentId}/questions`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to fetch questions');
      return res.json();
    },
  });

  const submitAssessmentMutation = useMutation({
    mutationFn: async () => {
      const timeSpent = Math.floor((Date.now() - startTime) / 1000);
      const res = await apiRequest('POST', `/api/assessments/${assessmentId}/submit`, {
        answers,
        timeSpent,
      });
      return res.json();
    },
    onSuccess: (data) => {
      setResults(data);
      setShowResults(true);
      toast({
        title: data.passed ? "Assessment Passed!" : "Assessment Complete",
        description: `You scored ${data.score}% (${data.passed ? 'Passing' : 'Below passing'} score)`,
        variant: data.passed ? "default" : "destructive",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Submission failed",
        description: error.message || "Failed to submit assessment. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Please log in to take assessments</h2>
          <Button onClick={() => setLocation('/')} data-testid="button-go-home">
            Go to Home
          </Button>
        </div>
      </div>
    );
  }

  if (assessmentLoading || questionsLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" data-testid="loader-assessment" />
      </div>
    );
  }

  if (!assessment || !questions || questions.length === 0) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl font-bold mb-4">Assessment not found</h2>
          <Button onClick={() => setLocation('/dashboard')} data-testid="button-back-dashboard">
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
  const allAnswered = questions.every(q => answers[q.id]);

  const handleAnswerSelect = (questionId: string, answer: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmit = () => {
    if (!allAnswered) {
      toast({
        title: "Incomplete Assessment",
        description: "Please answer all questions before submitting.",
        variant: "destructive",
      });
      return;
    }
    submitAssessmentMutation.mutate();
  };

  if (showResults && results) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-4xl mx-auto">
          <Card className="glass">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                {results.passed ? (
                  <div className="h-24 w-24 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle2 className="h-12 w-12 text-green-500" />
                  </div>
                ) : (
                  <div className="h-24 w-24 rounded-full bg-red-500/20 flex items-center justify-center">
                    <XCircle className="h-12 w-12 text-red-500" />
                  </div>
                )}
              </div>
              <CardTitle className="text-3xl mb-2">
                {results.passed ? "Congratulations!" : "Assessment Complete"}
              </CardTitle>
              <CardDescription className="text-lg">
                Your Score: <span className="font-bold text-2xl">{results.score}%</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="glass p-4 rounded-lg text-center">
                  <Award className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <div className="text-2xl font-bold">{results.score}%</div>
                  <div className="text-sm text-muted-foreground">Score</div>
                </div>
                <div className="glass p-4 rounded-lg text-center">
                  <CheckCircle2 className="h-8 w-8 mx-auto mb-2 text-green-500" />
                  <div className="text-2xl font-bold">{results.attempt.totalQuestions}</div>
                  <div className="text-sm text-muted-foreground">Total Questions</div>
                </div>
                <div className="glass p-4 rounded-lg text-center">
                  <Clock className="h-8 w-8 mx-auto mb-2 text-blue-500" />
                  <div className="text-2xl font-bold">{Math.floor(results.attempt.timeSpent / 60)}m</div>
                  <div className="text-sm text-muted-foreground">Time Spent</div>
                </div>
              </div>

              <div className="flex gap-4 justify-center">
                <Button onClick={() => setLocation('/dashboard')} data-testid="button-back-dashboard">
                  Back to Dashboard
                </Button>
                <Button onClick={() => setLocation('/profile')} variant="outline" data-testid="button-view-history">
                  View Assessment History
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const options = currentQuestion.options as string[];

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-serif font-bold text-gradient-orange">
              {assessment.title}
            </h1>
            <p className="text-muted-foreground mt-2">{assessment.description}</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-muted-foreground">Progress</div>
            <div className="text-2xl font-bold">{currentQuestionIndex + 1} / {questions.length}</div>
          </div>
        </div>

        <Progress value={progress} className="h-2" data-testid="progress-assessment" />

        <Card className="glass">
          <CardHeader>
            <CardTitle className="text-xl">
              Question {currentQuestionIndex + 1} of {questions.length}
            </CardTitle>
            <CardDescription className="text-lg text-foreground mt-4">
              {currentQuestion.questionText}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <RadioGroup
              value={answers[currentQuestion.id] || ''}
              onValueChange={(value) => handleAnswerSelect(currentQuestion.id, value)}
            >
              {options.map((option, index) => (
                <div key={index} className="flex items-center space-x-3 p-4 rounded-lg hover-elevate border border-border/40">
                  <RadioGroupItem value={option} id={`option-${index}`} data-testid={`radio-option-${index}`} />
                  <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                    {option}
                  </Label>
                </div>
              ))}
            </RadioGroup>

            <div className="flex justify-between pt-6">
              <Button
                onClick={handlePrevious}
                disabled={currentQuestionIndex === 0}
                variant="outline"
                data-testid="button-previous"
              >
                Previous
              </Button>

              <div className="flex gap-2">
                {currentQuestionIndex < questions.length - 1 ? (
                  <Button
                    onClick={handleNext}
                    disabled={!answers[currentQuestion.id]}
                    data-testid="button-next"
                  >
                    Next Question
                  </Button>
                ) : (
                  <Button
                    onClick={handleSubmit}
                    disabled={!allAnswered || submitAssessmentMutation.isPending}
                    className="glow-orange"
                    data-testid="button-submit-assessment"
                  >
                    {submitAssessmentMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      'Submit Assessment'
                    )}
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="glass p-4 rounded-lg">
          <div className="flex items-center justify-between text-sm">
            <div className="text-muted-foreground">
              Answered: {Object.keys(answers).length} / {questions.length}
            </div>
            {assessment.timeLimit && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4" />
                Time Limit: {assessment.timeLimit} minutes
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
