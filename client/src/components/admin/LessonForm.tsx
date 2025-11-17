import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { insertLessonSchema, type Lesson } from "@shared/schema";
import { z } from "zod";
import { Loader2, Save, Trash2 } from "lucide-react";

const lessonFormSchema = insertLessonSchema.extend({
  durationMinutes: z.coerce.number().min(0).optional(),
  orderIndex: z.coerce.number().min(0),
}).omit({ chapterId: true });

type LessonFormValues = z.infer<typeof lessonFormSchema>;

interface LessonFormProps {
  lesson?: Lesson;
  chapterId: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function LessonForm({ lesson, chapterId, onSuccess, onCancel }: LessonFormProps) {
  const { toast } = useToast();
  const isEditing = !!lesson;

  const form = useForm<LessonFormValues>({
    resolver: zodResolver(lessonFormSchema),
    defaultValues: lesson ? {
      title: lesson.title,
      description: lesson.description || "",
      videoUrl: lesson.videoUrl || "",
      durationMinutes: lesson.durationMinutes || undefined,
      content: lesson.content || "",
      orderIndex: lesson.orderIndex,
      isPublished: lesson.isPublished,
    } : {
      title: "",
      description: "",
      videoUrl: "",
      durationMinutes: undefined,
      content: "",
      orderIndex: 0,
      isPublished: true,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: LessonFormValues) => {
      return await apiRequest('POST', '/api/admin/lessons', { ...data, chapterId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/chapters'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/lessons/chapter', chapterId] });
      toast({
        title: "Lesson created",
        description: "Your lesson has been created successfully.",
      });
      form.reset();
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create lesson",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: LessonFormValues) => {
      return await apiRequest('PUT', `/api/admin/lessons/${lesson?.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/chapters'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/lessons/chapter', chapterId] });
      toast({
        title: "Lesson updated",
        description: "Your changes have been saved successfully.",
      });
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update lesson",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('DELETE', `/api/admin/lessons/${lesson?.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/chapters'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/lessons/chapter', chapterId] });
      toast({
        title: "Lesson deleted",
        description: "The lesson has been deleted successfully.",
      });
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete lesson",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: LessonFormValues) => {
    if (isEditing) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this lesson? This will also delete all assignments within it.")) {
      deleteMutation.mutate();
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending || deleteMutation.isPending;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEditing ? 'Edit Lesson' : 'Create New Lesson'}</CardTitle>
        <CardDescription>
          {isEditing ? 'Update lesson details and content' : 'Add a new lesson to this chapter'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Lesson Title</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Understanding Bitcoin Fundamentals"
                      {...field}
                      data-testid="input-lesson-title"
                    />
                  </FormControl>
                  <FormDescription>
                    The main title for this lesson
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Brief overview of what students will learn..."
                      className="min-h-20"
                      {...field}
                      value={field.value || ""}
                      data-testid="textarea-lesson-description"
                    />
                  </FormControl>
                  <FormDescription>
                    Short description shown in lesson cards
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="videoUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Video URL (Optional)</FormLabel>
                    <FormControl>
                      <Input
                        type="url"
                        placeholder="https://youtube.com/watch?v=..."
                        {...field}
                        value={field.value || ""}
                        data-testid="input-video-url"
                      />
                    </FormControl>
                    <FormDescription>
                      YouTube video URL for this lesson
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="durationMinutes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Duration (Minutes)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="15"
                        {...field}
                        data-testid="input-duration"
                      />
                    </FormControl>
                    <FormDescription>
                      Video or lesson duration
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Lesson Content</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Write your lesson content here... (Markdown supported)"
                      className="min-h-64 font-mono text-sm"
                      {...field}
                      value={field.value || ""}
                      data-testid="textarea-lesson-content"
                    />
                  </FormControl>
                  <FormDescription>
                    Full lesson content (supports Markdown formatting)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="orderIndex"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Display Order</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="0"
                      {...field}
                      data-testid="input-order-index"
                    />
                  </FormControl>
                  <FormDescription>
                    Controls the display order (lower numbers appear first)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="isPublished"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border border-border/40 p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">
                      Published
                    </FormLabel>
                    <FormDescription>
                      Students can see this lesson when the chapter unlocks
                    </FormDescription>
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

            <div className="flex items-center justify-between pt-4">
              <div className="flex gap-2">
                {onCancel && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onCancel}
                    disabled={isPending}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                )}
                <Button
                  type="submit"
                  disabled={isPending}
                  data-testid="button-save-lesson"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {isEditing ? 'Updating...' : 'Creating...'}
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      {isEditing ? 'Update Lesson' : 'Create Lesson'}
                    </>
                  )}
                </Button>
              </div>

              {isEditing && (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={isPending}
                  data-testid="button-delete-lesson"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Lesson
                </Button>
              )}
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
