import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, Clock, FileText, Calendar, Send, Lock } from "lucide-react";
import { format } from "date-fns";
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
  const [submissionContent, setSubmissionContent] = useState("");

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
    mutationFn: async ({ assignmentId, content }: { assignmentId: string; content: string }) => {
      return await apiRequest('POST', `/api/assignments/${assignmentId}/submit`, { content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/assignments'] });
      setSelectedAssignment(null);
      setSubmissionContent("");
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

  const handleSubmit = () => {
    if (!selectedAssignment || !submissionContent.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter your assignment submission",
        variant: "destructive",
      });
      return;
    }

    submitMutation.mutate({
      assignmentId: selectedAssignment.id,
      content: submissionContent,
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
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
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
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center p-6 z-50">
          <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto glass-strong border-glow">
            <CardHeader>
              <CardTitle className="text-2xl">{selectedAssignment.title}</CardTitle>
              <CardDescription>{selectedAssignment.description}</CardDescription>
              <Separator className="mt-4" />
            </CardHeader>
            <CardContent className="space-y-6">
              {selectedAssignment.instructions && (
                <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Instructions
                  </h3>
                  <p className="text-muted-foreground whitespace-pre-line">
                    {selectedAssignment.instructions}
                  </p>
                </div>
              )}
              
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>Due: {format(new Date(selectedAssignment.dueDate), 'MMMM dd, yyyy')}</span>
              </div>

              {selectedAssignment.submission ? (
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-primary" />
                      Your Submission
                    </h3>
                    <div className="glass p-4 rounded-lg border">
                      <p className="whitespace-pre-line text-muted-foreground">
                        {selectedAssignment.submission.content}
                      </p>
                    </div>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Submitted on {format(new Date(selectedAssignment.submission.submittedAt), 'MMMM dd, yyyy h:mm a')}
                  </div>
                  {selectedAssignment.submission.feedback && (
                    <div>
                      <h3 className="font-semibold mb-2">Instructor Feedback</h3>
                      <div className="glass-strong p-4 rounded-lg border-l-4 border-l-primary">
                        <p className="whitespace-pre-line">{selectedAssignment.submission.feedback}</p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <h3 className="font-semibold mb-2">Your Submission</h3>
                  <Textarea
                    placeholder="Enter your assignment submission here..."
                    value={submissionContent}
                    onChange={(e) => setSubmissionContent(e.target.value)}
                    rows={10}
                    className="resize-none"
                    data-testid="textarea-submission"
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    Take your time and provide detailed answers. You can only submit once.
                  </p>
                </div>
              )}
            </CardContent>
            <CardFooter className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedAssignment(null);
                  setSubmissionContent("");
                }}
                data-testid="button-cancel"
              >
                {selectedAssignment.submission ? 'Close' : 'Cancel'}
              </Button>
              {!selectedAssignment.submission && (
                <Button
                  onClick={handleSubmit}
                  disabled={submitMutation.isPending || !submissionContent.trim()}
                  className="glow-orange"
                  data-testid="button-submit-final"
                >
                  {submitMutation.isPending ? (
                    <>Submitting...</>
                  ) : (
                    <>
                      <Send className="mr-2 h-4 w-4" />
                      Submit Assignment
                    </>
                  )}
                </Button>
              )}
            </CardFooter>
          </Card>
        </div>
      )}
    </div>
  );
}
