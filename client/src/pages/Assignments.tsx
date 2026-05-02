import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, Clock, FileText, Calendar, Lock, X, Sparkles, Send } from "lucide-react";
import { format } from "date-fns";
import { AssignmentRenderer } from "@/components/assignments/AssignmentRenderer";
import { DashboardHeader } from "@/components/DashboardHeader";
import type { Assignment, AssignmentSubmission, Chapter } from "@shared/schema";

type AssignmentWithSubmission = Assignment & {
  submission: AssignmentSubmission | null;
  dueDate: Date;
};

type ChapterWithAssignments = Chapter & {
  assignments: AssignmentWithSubmission[];
};

export default function Assignments() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedAssignment, setSelectedAssignment] = useState<AssignmentWithSubmission | null>(null);

  const { data: enrollments } = useQuery<any[]>({
    queryKey: ['/api/enrollments'],
    enabled: !!user,
  });
  
  const enrollment = enrollments?.[0];

  const { data: chaptersWithAssignments, isLoading } = useQuery<ChapterWithAssignments[]>({
    queryKey: ['/api/dashboard/assignments'],
    enabled: !!user && !!enrollment,
  });

  const submitMutation = useMutation({
    mutationFn: async (payload: { 
      assignmentId: string; 
      content: string;
      answerData?: any;
      score?: number;
      maxScore?: number;
    }) => {
      return await apiRequest('POST', `/api/assignments/${payload.assignmentId}/submit`, {
        content: payload.content,
        answerData: payload.answerData,
        score: payload.score,
        maxScore: payload.maxScore,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/assignments'] });
      setSelectedAssignment(null);
      toast({
        title: "Assignment Submitted!",
        description: "Your assignment has been submitted successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Submission Failed",
        description: error.message || "Failed to submit assignment",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (data: { content: string; answerData?: any; score?: number; maxScore?: number }) => {
    if (!selectedAssignment) return;
    
    submitMutation.mutate({
      assignmentId: selectedAssignment.id,
      ...data,
    });
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>Login Required</CardTitle>
            <CardDescription>Please log in to view your assignments</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button onClick={() => window.location.href = '/api/login'} className="w-full" data-testid="button-login">
              Log In
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  if (!enrollment) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>No Enrollment Found</CardTitle>
            <CardDescription>You need to enroll in a course to view assignments</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button onClick={() => window.location.href = '/'} className="w-full" data-testid="button-home">
              Go to Homepage
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />
      <div className="max-w-7xl mx-auto p-6">
        <div className="mb-8">
          <h1 className="font-serif text-4xl md:text-5xl font-bold text-gradient-orange mb-3">
            Homework Assignments
          </h1>
          <p className="text-muted-foreground text-lg">
            Complete your weekly assignments to reinforce your learning
          </p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : chaptersWithAssignments && chaptersWithAssignments.length > 0 ? (
          <div className="grid gap-6">
            {chaptersWithAssignments.map((chapter) => (
              <Card key={chapter.id} className="glass border-glow" data-testid={`card-chapter-${chapter.id}`}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <CardTitle className="text-2xl font-bold">{chapter.title}</CardTitle>
                      <CardDescription className="mt-2">{chapter.description}</CardDescription>
                    </div>
                    <Badge variant="outline" className="text-xs font-mono" data-testid={`badge-week-${chapter.weekNumber}`}>
                      Week {chapter.weekNumber}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {chapter.assignments.length > 0 ? (
                    <div className="space-y-4">
                      {chapter.assignments.map((assignment) => (
                        <Card key={assignment.id} className="hover-elevate" data-testid={`card-assignment-${assignment.id}`}>
                          <CardHeader>
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex items-start gap-3 flex-1">
                                <FileText className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                                <div className="flex-1">
                                  <CardTitle className="text-lg">{assignment.title}</CardTitle>
                                  <CardDescription className="mt-1">{assignment.description}</CardDescription>
                                  <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                                    <div className="flex items-center gap-1.5">
                                      <Calendar className="h-4 w-4" />
                                      <span data-testid={`text-due-${assignment.id}`}>
                                        Due: {format(new Date(assignment.dueDate), 'MMM dd, yyyy')}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              {assignment.submission ? (
                                <Badge 
                                  className="flex items-center gap-1.5"
                                  data-testid={`badge-status-${assignment.id}`}
                                >
                                  <CheckCircle2 className="h-3 w-3" />
                                  Submitted
                                </Badge>
                              ) : (
                                <Badge variant="outline" className="flex items-center gap-1.5" data-testid={`badge-pending-${assignment.id}`}>
                                  <Clock className="h-3 w-3" />
                                  Pending
                                </Badge>
                              )}
                            </div>
                          </CardHeader>
                          <CardFooter className="flex justify-end gap-3">
                            {assignment.submission ? (
                              <Button
                                variant="outline"
                                onClick={() => setSelectedAssignment(assignment)}
                                data-testid={`button-view-${assignment.id}`}
                              >
                                View Submission
                              </Button>
                            ) : (
                              <Button
                                onClick={() => setSelectedAssignment(assignment)}
                                className="glow-orange"
                                data-testid={`button-submit-${assignment.id}`}
                              >
                                <Send className="mr-2 h-4 w-4" />
                                Submit Assignment
                              </Button>
                            )}
                          </CardFooter>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Lock className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>No assignments available for this chapter yet</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="glass">
            <CardContent className="py-12">
              <div className="text-center text-muted-foreground">
                <FileText className="h-16 w-16 mx-auto mb-4 opacity-50" />
                <h3 className="text-xl font-semibold mb-2">No Assignments Yet</h3>
                <p>Assignments will appear here as you progress through the course</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {selectedAssignment && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center p-6 z-50 overflow-y-auto">
          <div className="w-full max-w-4xl my-8">
            <Card className="glass-strong border-glow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-start gap-3 mb-2">
                      {selectedAssignment.type !== 'text' && (
                        <Badge variant="default" className="mt-1">
                          <Sparkles className="h-3 w-3 mr-1" />
                          Interactive
                        </Badge>
                      )}
                      <div className="flex-1">
                        <CardTitle className="text-2xl">{selectedAssignment.title}</CardTitle>
                        <CardDescription className="mt-2">{selectedAssignment.description}</CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mt-3">
                      <Calendar className="h-4 w-4" />
                      <span>Due: {format(new Date(selectedAssignment.dueDate), 'MMMM dd, yyyy')}</span>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setSelectedAssignment(null)}
                    data-testid="button-close"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <Separator className="mt-4" />
              </CardHeader>
              <CardContent>
                <AssignmentRenderer
                  assignment={selectedAssignment}
                  onSubmit={handleSubmit}
                  isPending={submitMutation.isPending}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
