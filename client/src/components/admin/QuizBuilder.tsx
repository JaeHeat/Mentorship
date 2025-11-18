import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Edit, Save, Loader2, FileQuestion, Award } from "lucide-react";
import { z } from "zod";

interface Quiz {
  id: string;
  chapterId: string | null;
  phaseId: string | null;
  type: string;
  title: string;
  description: string | null;
  passingScore: number;
  timeLimit: number | null;
  isPublished: boolean;
}

interface QuizQuestion {
  id: string;
  quizId: string;
  question: string;
  options: string[];
  correctAnswer: number;
  orderIndex: number;
}

interface Chapter {
  id: string;
  title: string;
  weekNumber: number;
}

interface Phase {
  id: string;
  title: string;
  phaseNumber: number;
}

const quizFormSchema = z.object({
  type: z.enum(['chapter', 'phase']),
  chapterId: z.string().optional().nullable(),
  phaseId: z.string().optional().nullable(),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  passingScore: z.coerce.number().min(0).max(100).default(70),
  timeLimit: z.coerce.number().min(0).optional().nullable(),
  isPublished: z.boolean().default(true),
});

const questionFormSchema = z.object({
  question: z.string().min(1, "Question is required"),
  option1: z.string().min(1, "Option 1 is required"),
  option2: z.string().min(1, "Option 2 is required"),
  option3: z.string().min(1, "Option 3 is required"),
  option4: z.string().min(1, "Option 4 is required"),
  correctAnswer: z.coerce.number().min(0).max(3),
  orderIndex: z.coerce.number().min(0).default(0),
});

type QuizFormValues = z.infer<typeof quizFormSchema>;
type QuestionFormValues = z.infer<typeof questionFormSchema>;

export function QuizBuilder() {
  const { toast } = useToast();
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null);
  const [isQuizDialogOpen, setIsQuizDialogOpen] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null);
  const [isQuestionDialogOpen, setIsQuestionDialogOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<QuizQuestion | null>(null);

  // Fetch all quizzes
  const { data: quizzesData = [], isLoading: quizzesLoading } = useQuery<Array<{ quiz: Quiz; questions: QuizQuestion[] }>>({
    queryKey: ['/api/admin/quizzes'],
  });

  // Fetch chapters for dropdown
  const { data: chapters = [] } = useQuery<Chapter[]>({
    queryKey: ['/api/admin/chapters'],
  });

  // Fetch phases for dropdown
  const { data: courses = [] } = useQuery<Array<{ id: string }>>({
    queryKey: ['/api/courses'],
  });
  
  const courseId = courses[0]?.id;
  
  const { data: phases = [] } = useQuery<Phase[]>({
    queryKey: ['/api/admin/phases'],
    queryFn: async () => {
      if (!courseId) return [];
      const response = await fetch(`/api/admin/phases?courseId=${courseId}`);
      if (!response.ok) throw new Error('Failed to fetch phases');
      return response.json();
    },
    enabled: !!courseId,
  });

  // Quiz form
  const quizForm = useForm<QuizFormValues>({
    resolver: zodResolver(quizFormSchema),
    defaultValues: {
      type: 'chapter',
      chapterId: null,
      phaseId: null,
      title: "",
      description: "",
      passingScore: 70,
      timeLimit: null,
      isPublished: true,
    },
  });

  // Question form
  const questionForm = useForm<QuestionFormValues>({
    resolver: zodResolver(questionFormSchema),
    defaultValues: {
      question: "",
      option1: "",
      option2: "",
      option3: "",
      option4: "",
      correctAnswer: 0,
      orderIndex: 0,
    },
  });

  const quizType = quizForm.watch('type');

  // Create quiz mutation
  const createQuizMutation = useMutation({
    mutationFn: async (data: QuizFormValues) => {
      return await apiRequest('POST', '/api/admin/quizzes', {
        chapterId: data.type === 'chapter' ? data.chapterId : null,
        phaseId: data.type === 'phase' ? data.phaseId : null,
        type: data.type,
        title: data.title,
        description: data.description || null,
        passingScore: data.passingScore,
        timeLimit: data.timeLimit || null,
        isPublished: data.isPublished,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/quizzes'] });
      toast({
        title: "Quiz created",
        description: "Your quiz has been created successfully.",
      });
      quizForm.reset();
      setIsQuizDialogOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create quiz",
        variant: "destructive",
      });
    },
  });

  // Update quiz mutation
  const updateQuizMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<QuizFormValues> }) => {
      return await apiRequest('PUT', `/api/admin/quizzes/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/quizzes'] });
      toast({
        title: "Quiz updated",
        description: "Your changes have been saved successfully.",
      });
      setEditingQuiz(null);
      setIsQuizDialogOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update quiz",
        variant: "destructive",
      });
    },
  });

  // Delete quiz mutation
  const deleteQuizMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest('DELETE', `/api/admin/quizzes/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/quizzes'] });
      toast({
        title: "Quiz deleted",
        description: "The quiz has been deleted successfully.",
      });
      setSelectedQuiz(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete quiz",
        variant: "destructive",
      });
    },
  });

  // Create question mutation
  const createQuestionMutation = useMutation({
    mutationFn: async (data: QuestionFormValues) => {
      if (!selectedQuiz) throw new Error("No quiz selected");
      return await apiRequest('POST', `/api/admin/quizzes/${selectedQuiz.id}/questions`, {
        question: data.question,
        options: [data.option1, data.option2, data.option3, data.option4],
        correctAnswer: data.correctAnswer,
        orderIndex: data.orderIndex,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/quizzes'] });
      toast({
        title: "Question added",
        description: "Question has been added to the quiz.",
      });
      questionForm.reset();
      setIsQuestionDialogOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add question",
        variant: "destructive",
      });
    },
  });

  // Update question mutation
  const updateQuestionMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: QuestionFormValues }) => {
      return await apiRequest('PUT', `/api/admin/quiz-questions/${id}`, {
        question: data.question,
        options: [data.option1, data.option2, data.option3, data.option4],
        correctAnswer: data.correctAnswer,
        orderIndex: data.orderIndex,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/quizzes'] });
      toast({
        title: "Question updated",
        description: "Question has been updated successfully.",
      });
      setEditingQuestion(null);
      setIsQuestionDialogOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update question",
        variant: "destructive",
      });
    },
  });

  // Delete question mutation
  const deleteQuestionMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest('DELETE', `/api/admin/quiz-questions/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/quizzes'] });
      toast({
        title: "Question deleted",
        description: "Question has been removed from the quiz.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete question",
        variant: "destructive",
      });
    },
  });

  const handleEditQuiz = (quiz: Quiz) => {
    setEditingQuiz(quiz);
    quizForm.reset({
      type: quiz.type as 'chapter' | 'phase',
      chapterId: quiz.chapterId,
      phaseId: quiz.phaseId,
      title: quiz.title,
      description: quiz.description || "",
      passingScore: quiz.passingScore,
      timeLimit: quiz.timeLimit,
      isPublished: quiz.isPublished,
    });
    setIsQuizDialogOpen(true);
  };

  const handleEditQuestion = (question: QuizQuestion) => {
    setEditingQuestion(question);
    questionForm.reset({
      question: question.question,
      option1: question.options[0] || "",
      option2: question.options[1] || "",
      option3: question.options[2] || "",
      option4: question.options[3] || "",
      correctAnswer: question.correctAnswer,
      orderIndex: question.orderIndex,
    });
    setIsQuestionDialogOpen(true);
  };

  const handleQuizSubmit = (data: QuizFormValues) => {
    if (editingQuiz) {
      updateQuizMutation.mutate({ id: editingQuiz.id, data });
    } else {
      createQuizMutation.mutate(data);
    }
  };

  const handleQuestionSubmit = (data: QuestionFormValues) => {
    if (editingQuestion) {
      updateQuestionMutation.mutate({ id: editingQuestion.id, data });
    } else {
      createQuestionMutation.mutate(data);
    }
  };

  const handleDeleteQuiz = (quiz: Quiz) => {
    if (confirm("Are you sure you want to delete this quiz? This will also delete all questions.")) {
      deleteQuizMutation.mutate(quiz.id);
    }
  };

  const handleDeleteQuestion = (question: QuizQuestion) => {
    if (confirm("Are you sure you want to delete this question?")) {
      deleteQuestionMutation.mutate(question.id);
    }
  };

  const selectedQuizData = selectedQuiz && quizzesData ? quizzesData.find(q => q.quiz.id === selectedQuiz.id) : null;
  const sortedQuestions = selectedQuizData?.questions?.sort((a, b) => a.orderIndex - b.orderIndex) || [];

  if (quizzesLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold" data-testid="heading-quiz-builder">Quiz Builder</h2>
          <p className="text-muted-foreground">Create and manage chapter quizzes and phase tests</p>
        </div>
        <Dialog open={isQuizDialogOpen} onOpenChange={setIsQuizDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditingQuiz(null); quizForm.reset(); }} data-testid="button-create-quiz">
              <Plus className="mr-2 h-4 w-4" />
              Create Quiz
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingQuiz ? 'Edit Quiz' : 'Create New Quiz'}</DialogTitle>
              <DialogDescription>
                {editingQuiz ? 'Update quiz details and settings' : 'Add a new quiz to your course'}
              </DialogDescription>
            </DialogHeader>
            <Form {...quizForm}>
              <form onSubmit={quizForm.handleSubmit(handleQuizSubmit)} className="space-y-4">
                <FormField
                  control={quizForm.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quiz Type</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          value={field.value}
                          className="flex gap-4"
                          data-testid="radiogroup-quiz-type"
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="chapter" id="type-chapter" data-testid="radio-chapter" />
                            <label htmlFor="type-chapter" className="cursor-pointer">Chapter Quiz</label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="phase" id="type-phase" data-testid="radio-phase" />
                            <label htmlFor="type-phase" className="cursor-pointer">Phase Test</label>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {quizType === 'chapter' && (
                  <FormField
                    control={quizForm.control}
                    name="chapterId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Chapter</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || undefined}>
                          <FormControl>
                            <SelectTrigger data-testid="select-chapter">
                              <SelectValue placeholder="Select a chapter" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {chapters.map((chapter) => (
                              <SelectItem key={chapter.id} value={chapter.id}>
                                Week {chapter.weekNumber}: {chapter.title}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {quizType === 'phase' && (
                  <FormField
                    control={quizForm.control}
                    name="phaseId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phase</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || undefined}>
                          <FormControl>
                            <SelectTrigger data-testid="select-phase">
                              <SelectValue placeholder="Select a phase" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {phases.map((phase) => (
                              <SelectItem key={phase.id} value={phase.id}>
                                Phase {phase.phaseNumber}: {phase.title}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                <FormField
                  control={quizForm.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Week 1 Quiz" {...field} data-testid="input-quiz-title" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={quizForm.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe what this quiz covers..."
                          className="min-h-20"
                          {...field}
                          value={field.value || ""}
                          data-testid="textarea-quiz-description"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={quizForm.control}
                    name="passingScore"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Passing Score (%)</FormLabel>
                        <FormControl>
                          <Input type="number" min="0" max="100" {...field} data-testid="input-passing-score" />
                        </FormControl>
                        <FormDescription>Minimum score to pass</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={quizForm.control}
                    name="timeLimit"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Time Limit (minutes)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            placeholder="Optional"
                            {...field}
                            value={field.value || ""}
                            data-testid="input-time-limit"
                          />
                        </FormControl>
                        <FormDescription>Leave empty for no limit</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={quizForm.control}
                  name="isPublished"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border border-border/40 p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Published</FormLabel>
                        <FormDescription>Students can see and take this quiz</FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="switch-published"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsQuizDialogOpen(false)}
                    data-testid="button-cancel-quiz"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={createQuizMutation.isPending || updateQuizMutation.isPending}
                    data-testid="button-save-quiz"
                  >
                    {(createQuizMutation.isPending || updateQuizMutation.isPending) ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        {editingQuiz ? 'Update Quiz' : 'Create Quiz'}
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Quiz List */}
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>All Quizzes</CardTitle>
            <CardDescription>{quizzesData.length} total quizzes</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[600px]">
              <div className="space-y-2">
                {quizzesData.filter(item => item?.quiz).map(({ quiz, questions }) => (
                  <Card
                    key={quiz.id}
                    className={`cursor-pointer transition-colors hover-elevate ${
                      selectedQuiz?.id === quiz.id ? 'border-primary' : ''
                    }`}
                    onClick={() => setSelectedQuiz(quiz)}
                    data-testid={`card-quiz-${quiz.id}`}
                  >
                    <CardHeader className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant={quiz.type === 'chapter' ? 'default' : 'secondary'} data-testid={`badge-type-${quiz.id}`}>
                              {quiz.type === 'chapter' ? <FileQuestion className="h-3 w-3 mr-1" /> : <Award className="h-3 w-3 mr-1" />}
                              {quiz.type === 'chapter' ? 'Chapter' : 'Phase'}
                            </Badge>
                            {!quiz.isPublished && (
                              <Badge variant="outline" data-testid={`badge-draft-${quiz.id}`}>Draft</Badge>
                            )}
                          </div>
                          <CardTitle className="text-sm truncate" data-testid={`text-quiz-title-${quiz.id}`}>
                            {quiz.title}
                          </CardTitle>
                          <p className="text-xs text-muted-foreground mt-1">
                            {questions.length} question{questions.length !== 1 ? 's' : ''}
                          </p>
                        </div>
                      </div>
                    </CardHeader>
                  </Card>
                ))}
                {quizzesData.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">
                    No quizzes yet. Create one to get started.
                  </p>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Quiz Details & Questions */}
        <Card className="col-span-8">
          {selectedQuiz ? (
            <>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant={selectedQuiz.type === 'chapter' ? 'default' : 'secondary'}>
                        {selectedQuiz.type === 'chapter' ? 'Chapter Quiz' : 'Phase Test'}
                      </Badge>
                      {!selectedQuiz.isPublished && <Badge variant="outline">Draft</Badge>}
                    </div>
                    <CardTitle data-testid="heading-selected-quiz-title">{selectedQuiz.title}</CardTitle>
                    {selectedQuiz.description && (
                      <CardDescription className="mt-2">{selectedQuiz.description}</CardDescription>
                    )}
                    <div className="flex gap-4 mt-3 text-sm text-muted-foreground">
                      <span>Passing: {selectedQuiz.passingScore}%</span>
                      {selectedQuiz.timeLimit && <span>Time: {selectedQuiz.timeLimit} min</span>}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditQuiz(selectedQuiz)}
                      data-testid="button-edit-quiz"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteQuiz(selectedQuiz)}
                      data-testid="button-delete-quiz"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">Questions ({sortedQuestions.length})</h3>
                    <Dialog open={isQuestionDialogOpen} onOpenChange={setIsQuestionDialogOpen}>
                      <DialogTrigger asChild>
                        <Button
                          onClick={() => {
                            setEditingQuestion(null);
                            questionForm.reset({
                              question: "",
                              option1: "",
                              option2: "",
                              option3: "",
                              option4: "",
                              correctAnswer: 0,
                              orderIndex: sortedQuestions.length,
                            });
                          }}
                          data-testid="button-add-question"
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          Add Question
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>{editingQuestion ? 'Edit Question' : 'Add Question'}</DialogTitle>
                          <DialogDescription>
                            {editingQuestion ? 'Update question details' : 'Create a new question for this quiz'}
                          </DialogDescription>
                        </DialogHeader>
                        <Form {...questionForm}>
                          <form onSubmit={questionForm.handleSubmit(handleQuestionSubmit)} className="space-y-4">
                            <FormField
                              control={questionForm.control}
                              name="question"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Question</FormLabel>
                                  <FormControl>
                                    <Textarea
                                      placeholder="Enter your question..."
                                      className="min-h-20"
                                      {...field}
                                      data-testid="textarea-question"
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <div className="space-y-2">
                              <FormLabel>Answer Options</FormLabel>
                              <div className="grid gap-2">
                                {[1, 2, 3, 4].map((num) => (
                                  <FormField
                                    key={num}
                                    control={questionForm.control}
                                    name={`option${num}` as keyof QuestionFormValues}
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormControl>
                                          <Input
                                            placeholder={`Option ${num}`}
                                            {...field}
                                            data-testid={`input-option-${num}`}
                                          />
                                        </FormControl>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />
                                ))}
                              </div>
                            </div>

                            <FormField
                              control={questionForm.control}
                              name="correctAnswer"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Correct Answer</FormLabel>
                                  <FormControl>
                                    <RadioGroup
                                      onValueChange={(val) => field.onChange(parseInt(val))}
                                      value={field.value.toString()}
                                      className="flex gap-4"
                                      data-testid="radiogroup-correct-answer"
                                    >
                                      {[0, 1, 2, 3].map((num) => (
                                        <div key={num} className="flex items-center space-x-2">
                                          <RadioGroupItem value={num.toString()} id={`correct-${num}`} data-testid={`radio-correct-${num}`} />
                                          <label htmlFor={`correct-${num}`} className="cursor-pointer">
                                            Option {num + 1}
                                          </label>
                                        </div>
                                      ))}
                                    </RadioGroup>
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={questionForm.control}
                              name="orderIndex"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Order</FormLabel>
                                  <FormControl>
                                    <Input type="number" min="0" {...field} data-testid="input-question-order" />
                                  </FormControl>
                                  <FormDescription>Question display order (0 = first)</FormDescription>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <div className="flex justify-end gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsQuestionDialogOpen(false)}
                                data-testid="button-cancel-question"
                              >
                                Cancel
                              </Button>
                              <Button
                                type="submit"
                                disabled={createQuestionMutation.isPending || updateQuestionMutation.isPending}
                                data-testid="button-save-question"
                              >
                                {(createQuestionMutation.isPending || updateQuestionMutation.isPending) ? (
                                  <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Saving...
                                  </>
                                ) : (
                                  <>
                                    <Save className="mr-2 h-4 w-4" />
                                    {editingQuestion ? 'Update Question' : 'Add Question'}
                                  </>
                                )}
                              </Button>
                            </div>
                          </form>
                        </Form>
                      </DialogContent>
                    </Dialog>
                  </div>

                  <ScrollArea className="h-[500px]">
                    <div className="space-y-3">
                      {sortedQuestions.map((question, index) => (
                        <Card key={question.id} data-testid={`card-question-${question.id}`}>
                          <CardHeader className="p-4">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <Badge variant="outline" data-testid={`badge-question-number-${question.id}`}>
                                    Q{index + 1}
                                  </Badge>
                                </div>
                                <p className="text-sm font-medium mb-3" data-testid={`text-question-text-${question.id}`}>
                                  {question.question}
                                </p>
                                <div className="space-y-1">
                                  {question.options.map((option, idx) => (
                                    <div
                                      key={idx}
                                      className={`text-sm px-2 py-1 rounded ${
                                        idx === question.correctAnswer
                                          ? 'bg-green-500/10 text-green-500 font-medium'
                                          : 'text-muted-foreground'
                                      }`}
                                      data-testid={`text-option-${question.id}-${idx}`}
                                    >
                                      {idx + 1}. {option}
                                      {idx === question.correctAnswer && ' ✓'}
                                    </div>
                                  ))}
                                </div>
                              </div>
                              <div className="flex gap-1">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEditQuestion(question)}
                                  data-testid={`button-edit-question-${question.id}`}
                                >
                                  <Edit className="h-3 w-3" />
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => handleDeleteQuestion(question)}
                                  data-testid={`button-delete-question-${question.id}`}
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          </CardHeader>
                        </Card>
                      ))}
                      {sortedQuestions.length === 0 && (
                        <p className="text-center text-muted-foreground py-8">
                          No questions yet. Add questions to this quiz.
                        </p>
                      )}
                    </div>
                  </ScrollArea>
                </div>
              </CardContent>
            </>
          ) : (
            <CardContent className="flex items-center justify-center h-full min-h-[600px]">
              <div className="text-center text-muted-foreground">
                <FileQuestion className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Select a quiz to view and manage questions</p>
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
}
