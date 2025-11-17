import { useState } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { insertAssignmentSchema, type Assignment } from "@shared/schema";
import { z } from "zod";
import { Loader2, Save, Trash2 } from "lucide-react";

const assignmentFormSchema = insertAssignmentSchema.extend({
  xpReward: z.coerce.number().min(0).default(150),
  dueAfterUnlockDays: z.coerce.number().min(0).default(7),
  orderIndex: z.coerce.number().min(0),
}).omit({ chapterId: true });

type AssignmentFormValues = z.infer<typeof assignmentFormSchema>;

interface AssignmentFormProps {
  assignment?: Assignment;
  chapterId: string;
  lessonId?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

const ASSIGNMENT_TYPES = [
  { value: 'text', label: 'Text Assignment', description: 'Written response or essay' },
  { value: 'calculator', label: 'Calculator Assignment', description: 'Auto-graded calculations (position size, risk %, etc.)' },
  { value: 'chart_annotation', label: 'Chart Annotation', description: 'Mark support/resistance on charts' },
  { value: 'progressive_challenge', label: 'Progressive Challenge', description: 'Multi-part assignment that unlocks sequentially' },
  { value: 'backtest_requirement', label: 'Backtest Requirement', description: 'Weekly backtest tracking' },
  { value: 'trade_journal', label: 'Trade Journal', description: 'Links to paper trading simulator' },
];

export function AssignmentForm({ assignment, chapterId, lessonId, onSuccess, onCancel }: AssignmentFormProps) {
  const { toast } = useToast();
  const isEditing = !!assignment;
  
  // Track the original lessonId for proper cache invalidation when moving assignments
  const [originalLessonId] = useState(assignment?.lessonId || lessonId);

  const form = useForm<AssignmentFormValues>({
    resolver: zodResolver(assignmentFormSchema),
    defaultValues: assignment ? {
      lessonId: assignment.lessonId || undefined,
      title: assignment.title,
      description: assignment.description,
      instructions: assignment.instructions || "",
      type: assignment.type,
      config: assignment.config || null,
      xpReward: assignment.xpReward,
      dueAfterUnlockDays: assignment.dueAfterUnlockDays,
      orderIndex: assignment.orderIndex,
      isPublished: assignment.isPublished,
    } : {
      lessonId: lessonId || undefined,
      title: "",
      description: "",
      instructions: "",
      type: 'text',
      config: null,
      xpReward: 150,
      dueAfterUnlockDays: 7,
      orderIndex: 0,
      isPublished: true,
    },
  });

  const assignmentType = form.watch('type');

  const createMutation = useMutation({
    mutationFn: async (data: AssignmentFormValues) => {
      return await apiRequest('POST', '/api/admin/assignments', { ...data, chapterId });
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/chapters'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/assignments'] });
      // Invalidate the lesson query where this assignment was created
      if (variables.lessonId) {
        queryClient.invalidateQueries({ queryKey: ['/api/admin/assignments', variables.lessonId] });
      }
      toast({
        title: "Assignment created",
        description: "Your assignment has been created successfully.",
      });
      form.reset();
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create assignment",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: AssignmentFormValues) => {
      return await apiRequest('PUT', `/api/admin/assignments/${assignment?.id}`, data);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/chapters'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/assignments'] });
      
      // Always invalidate the original lesson's query
      if (originalLessonId) {
        queryClient.invalidateQueries({ queryKey: ['/api/admin/assignments', originalLessonId] });
      }
      
      // If lessonId changed, also invalidate the new lesson's query
      if (variables.lessonId && variables.lessonId !== originalLessonId) {
        queryClient.invalidateQueries({ queryKey: ['/api/admin/assignments', variables.lessonId] });
      }
      
      toast({
        title: "Assignment updated",
        description: "Your changes have been saved successfully.",
      });
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update assignment",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('DELETE', `/api/admin/assignments/${assignment?.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/chapters'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/assignments'] });
      if (assignment?.lessonId) {
        queryClient.invalidateQueries({ queryKey: ['/api/admin/assignments', assignment.lessonId] });
      }
      toast({
        title: "Assignment deleted",
        description: "The assignment has been deleted successfully.",
      });
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete assignment",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: AssignmentFormValues) => {
    if (isEditing) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this assignment?")) {
      deleteMutation.mutate();
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending || deleteMutation.isPending;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEditing ? 'Edit Assignment' : 'Create New Assignment'}</CardTitle>
        <CardDescription>
          {isEditing ? 'Update assignment details and configuration' : 'Add a new assignment to this chapter'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Assignment Type</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-assignment-type">
                        <SelectValue placeholder="Select assignment type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {ASSIGNMENT_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          <div>
                            <div className="font-medium">{type.label}</div>
                            <div className="text-xs text-muted-foreground">{type.description}</div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Choose the type of assignment
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Assignment Title</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Calculate Your Position Size"
                      {...field}
                      data-testid="input-assignment-title"
                    />
                  </FormControl>
                  <FormDescription>
                    The main title for this assignment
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
                      placeholder="Brief overview of what students need to do..."
                      className="min-h-20"
                      {...field}
                      data-testid="textarea-assignment-description"
                    />
                  </FormControl>
                  <FormDescription>
                    Short description shown in assignment cards
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="instructions"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Instructions</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Detailed instructions for completing this assignment..."
                      className="min-h-32"
                      {...field}
                      value={field.value || ""}
                      data-testid="textarea-assignment-instructions"
                    />
                  </FormControl>
                  <FormDescription>
                    Detailed step-by-step instructions
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {assignmentType === 'calculator' && (
              <div className="rounded-lg border border-border/40 p-4 space-y-4">
                <h3 className="font-semibold">Calculator Configuration</h3>
                <p className="text-sm text-muted-foreground">
                  Calculator assignments auto-grade based on correct formulas. Configuration options will be added here for calculator type, required fields, and validation rules.
                </p>
              </div>
            )}

            {assignmentType === 'chart_annotation' && (
              <div className="rounded-lg border border-border/40 p-4 space-y-4">
                <h3 className="font-semibold">Chart Annotation Configuration</h3>
                <p className="text-sm text-muted-foreground">
                  Students mark support/resistance levels on charts. Configuration for chart symbol, timeframe, and required annotations will be added here.
                </p>
              </div>
            )}

            {assignmentType === 'progressive_challenge' && (
              <div className="rounded-lg border border-border/40 p-4 space-y-4">
                <h3 className="font-semibold">Progressive Challenge Configuration</h3>
                <p className="text-sm text-muted-foreground">
                  Multi-part assignments that unlock sequentially. Configuration for parts and unlock conditions will be added here.
                </p>
              </div>
            )}

            {assignmentType === 'backtest_requirement' && (
              <div className="rounded-lg border border-border/40 p-4 space-y-4">
                <h3 className="font-semibold">Backtest Requirement Configuration</h3>
                <p className="text-sm text-muted-foreground">
                  Weekly backtest tracking requirements. Configuration for required count and verification will be added here.
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="xpReward"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>XP Reward</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="150"
                        {...field}
                        data-testid="input-xp-reward"
                      />
                    </FormControl>
                    <FormDescription>
                      Base XP for completion
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="dueAfterUnlockDays"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Due After (Days)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="7"
                        {...field}
                        data-testid="input-due-after-days"
                      />
                    </FormControl>
                    <FormDescription>
                      Days after unlock to complete
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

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
                      Students can see this assignment when the chapter unlocks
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
                  data-testid="button-save-assignment"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {isEditing ? 'Updating...' : 'Creating...'}
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      {isEditing ? 'Update Assignment' : 'Create Assignment'}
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
                  data-testid="button-delete-assignment"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Assignment
                </Button>
              )}
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
