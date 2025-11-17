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
import { insertChapterSchema, type Chapter } from "@shared/schema";
import { z } from "zod";
import { Loader2, Save, Trash2 } from "lucide-react";

const chapterFormSchema = insertChapterSchema.extend({
  weekNumber: z.coerce.number().min(1).max(52),
  unlockDelayDays: z.coerce.number().min(0),
  orderIndex: z.coerce.number().min(0),
}).omit({ courseId: true });

type ChapterFormValues = z.infer<typeof chapterFormSchema>;

interface ChapterFormProps {
  chapter?: Chapter;
  courseId: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function ChapterForm({ chapter, courseId, onSuccess, onCancel }: ChapterFormProps) {
  const { toast } = useToast();
  const isEditing = !!chapter;

  const form = useForm<ChapterFormValues>({
    resolver: zodResolver(chapterFormSchema),
    defaultValues: chapter ? {
      weekNumber: chapter.weekNumber,
      title: chapter.title,
      description: chapter.description,
      unlockDelayDays: chapter.unlockDelayDays,
      orderIndex: chapter.orderIndex,
      isPublished: chapter.isPublished,
    } : {
      weekNumber: 1,
      title: "",
      description: "",
      unlockDelayDays: 0,
      orderIndex: 0,
      isPublished: true,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: ChapterFormValues) => {
      return await apiRequest('/api/admin/chapters', {
        method: 'POST',
        body: JSON.stringify({ ...data, courseId }),
        headers: { 'Content-Type': 'application/json' },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/chapters'] });
      toast({
        title: "Chapter created",
        description: "Your chapter has been created successfully.",
      });
      form.reset();
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create chapter",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: ChapterFormValues) => {
      return await apiRequest(`/api/admin/chapters/${chapter?.id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/chapters'] });
      toast({
        title: "Chapter updated",
        description: "Your changes have been saved successfully.",
      });
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update chapter",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest(`/api/admin/chapters/${chapter?.id}`, {
        method: 'DELETE',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/chapters'] });
      toast({
        title: "Chapter deleted",
        description: "The chapter has been deleted successfully.",
      });
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete chapter",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ChapterFormValues) => {
    if (isEditing) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this chapter? This will also delete all lessons and assignments within it.")) {
      deleteMutation.mutate();
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending || deleteMutation.isPending;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEditing ? 'Edit Chapter' : 'Create New Chapter'}</CardTitle>
        <CardDescription>
          {isEditing ? 'Update chapter details and settings' : 'Add a new week to your course'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="weekNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Week Number</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="1"
                        {...field}
                        data-testid="input-week-number"
                      />
                    </FormControl>
                    <FormDescription>
                      Which week is this in the course (1-12)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="unlockDelayDays"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unlock After (Days)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="0"
                        {...field}
                        data-testid="input-unlock-delay"
                      />
                    </FormControl>
                    <FormDescription>
                      Days after enrollment to unlock (Week 1 = 0)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Chapter Title</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Introduction to Bitcoin Trading"
                      {...field}
                      data-testid="input-chapter-title"
                    />
                  </FormControl>
                  <FormDescription>
                    The main title for this week's content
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
                      placeholder="Describe what students will learn this week..."
                      className="min-h-24"
                      {...field}
                      data-testid="textarea-chapter-description"
                    />
                  </FormControl>
                  <FormDescription>
                    Overview of the week's topics and learning objectives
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
                      Students can see this chapter when it unlocks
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
                  data-testid="button-save-chapter"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {isEditing ? 'Updating...' : 'Creating...'}
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      {isEditing ? 'Update Chapter' : 'Create Chapter'}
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
                  data-testid="button-delete-chapter"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Chapter
                </Button>
              )}
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
