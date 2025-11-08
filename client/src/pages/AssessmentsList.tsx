import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Loader2, CheckCircle2, XCircle, Clock, Award, BookOpen } from "lucide-react";
import type { Assessment as AssessmentType } from "@shared/schema";

interface AssessmentWithAttempt extends AssessmentType {
  lastAttempt?: {
    score: number;
    passed: boolean;
    attemptedAt: string;
  };
}

export default function AssessmentsList() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const { data: courses } = useQuery<any[]>({
    queryKey: ['/api/courses'],
  });

  const { data: enrollments } = useQuery<any[]>({
    queryKey: ['/api/enrollments'],
    enabled: !!user,
  });

  const { data: assessments, isLoading } = useQuery<AssessmentWithAttempt[]>({
    queryKey: ['/api/assessments/all'],
    enabled: !!user && !!enrollments && enrollments.length > 0,
    queryFn: async () => {
      if (!enrollments || enrollments.length === 0) return [];
      const courseId = enrollments[0].courseId;
      const res = await fetch(`/api/assessments/course/${courseId}`, {
        credentials: 'include',
      });
      if (!res.ok) {
        if (res.status === 404) return [];
        throw new Error('Failed to fetch assessments');
      }
      return res.json();
    },
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>Please log in to view assessments</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation('/')} className="w-full" data-testid="button-go-home">
              Go to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" data-testid="loader-assessments" />
      </div>
    );
  }

  const hasEnrollment = enrollments && enrollments.length > 0;
  const courseName = courses && enrollments && enrollments.length > 0 
    ? courses.find((c: any) => c.id === enrollments[0].courseId)?.title 
    : "Course";

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2" data-testid="heading-assessments">
            Knowledge Assessments
          </h1>
          <p className="text-muted-foreground">
            Test your knowledge and track your learning progress
          </p>
        </div>

        {!hasEnrollment ? (
          <Card>
            <CardHeader>
              <CardTitle>No Enrollment Found</CardTitle>
              <CardDescription>
                You need to enroll in a course to access assessments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => setLocation('/dashboard')} data-testid="button-back-dashboard">
                Go to Dashboard
              </Button>
            </CardContent>
          </Card>
        ) : !assessments || assessments.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>No Assessments Available</CardTitle>
              <CardDescription>
                No assessments have been created for {courseName} yet.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => setLocation('/dashboard')} data-testid="button-back-dashboard">
                Back to Dashboard
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {assessments.map((assessment) => {
              const hasAttempt = !!assessment.lastAttempt;
              const passed = hasAttempt && assessment.lastAttempt!.passed;
              
              return (
                <Card key={assessment.id} className="hover-elevate" data-testid={`card-assessment-${assessment.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <BookOpen className="h-5 w-5 text-primary" />
                          <Badge variant={assessment.type === 'before' ? 'secondary' : 'default'}>
                            {assessment.type === 'before' ? 'Pre-Course' : 'Post-Course'}
                          </Badge>
                        </div>
                        <CardTitle className="text-xl mb-1">{assessment.title}</CardTitle>
                        <CardDescription>{assessment.description}</CardDescription>
                      </div>
                      {hasAttempt && (
                        <div className="flex flex-col items-center">
                          {passed ? (
                            <CheckCircle2 className="h-8 w-8 text-green-500 mb-1" />
                          ) : (
                            <XCircle className="h-8 w-8 text-destructive mb-1" />
                          )}
                          <span className="text-sm font-bold">
                            {assessment.lastAttempt!.score}%
                          </span>
                        </div>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {hasAttempt && (
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Your Score</span>
                            <span className="font-medium">{assessment.lastAttempt!.score}%</span>
                          </div>
                          <Progress 
                            value={assessment.lastAttempt!.score} 
                            className="h-2"
                          />
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Clock className="h-4 w-4" />
                            <span>
                              Completed {new Date(assessment.lastAttempt!.attemptedAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Award className="h-4 w-4 text-muted-foreground" />
                            <span className="text-muted-foreground">
                              Passing score: {assessment.passingScore}%
                            </span>
                          </div>
                        </div>
                      )}

                      <div className="flex gap-2">
                        <Button 
                          onClick={() => setLocation(`/assessment/${assessment.id}`)}
                          className="flex-1"
                          variant={hasAttempt ? "outline" : "default"}
                          data-testid={`button-start-assessment-${assessment.id}`}
                        >
                          {hasAttempt ? 'Retake Assessment' : 'Start Assessment'}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
