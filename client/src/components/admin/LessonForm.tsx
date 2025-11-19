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
import { Loader2, Save, Trash2, Eye, ExternalLink, Upload, FileText, X } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VideoPlayer } from "@/components/VideoPlayer";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { useState, useRef } from "react";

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
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedPdfUrl, setUploadedPdfUrl] = useState<string | null>(lesson?.pdfUrl || null);
  const [pdfName, setPdfName] = useState<string>(lesson?.pdfName || "");
  const [isUploading, setIsUploading] = useState(false);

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

  const handlePdfUpload = async (file: File) => {
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('pdf', file);
      
      const response = await fetch('/api/admin/lessons/upload-pdf', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error('Failed to upload PDF');
      }
      
      const data = await response.json();
      setUploadedPdfUrl(data.pdfUrl);
      
      toast({
        title: "PDF uploaded",
        description: "Your worksheet has been uploaded successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to upload PDF",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handlePdfUpload(file);
    }
  };

  const removePdf = () => {
    setUploadedPdfUrl(null);
    setPdfName("");
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const createMutation = useMutation({
    mutationFn: async (data: LessonFormValues) => {
      return await apiRequest('POST', '/api/admin/lessons', { ...data, pdfUrl: uploadedPdfUrl, pdfName, chapterId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/chapters'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/lessons/chapter', chapterId] });
      toast({
        title: "Lesson created",
        description: "Your lesson has been created successfully.",
      });
      form.reset();
      setUploadedPdfUrl(null);
      setPdfName("");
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
      return await apiRequest('PUT', `/api/admin/lessons/${lesson?.id}`, { ...data, pdfUrl: uploadedPdfUrl, pdfName });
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

  // Watch form values for live preview
  const watchedValues = form.watch();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Editor Panel */}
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

            {/* PDF Upload */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Worksheet/Guide PDF (Optional)</label>
              <div className="space-y-3">
                {uploadedPdfUrl ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 border border-primary/40 rounded-lg bg-primary/5">
                      <FileText className="h-5 w-5 text-primary" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">PDF attached</p>
                        <a 
                          href={uploadedPdfUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-xs text-primary hover:underline"
                          data-testid="link-view-pdf"
                        >
                          {uploadedPdfUrl.split('/').pop()}
                        </a>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={removePdf}
                        disabled={isUploading}
                        data-testid="button-remove-pdf"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                        Display Name (shown to students)
                      </label>
                      <Input
                        type="text"
                        placeholder="e.g., Week 1 Trading Worksheet"
                        value={pdfName}
                        onChange={(e) => setPdfName(e.target.value)}
                        data-testid="input-pdf-name"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="application/pdf"
                      onChange={handleFileChange}
                      className="hidden"
                      data-testid="input-pdf-file"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                      data-testid="button-upload-pdf"
                    >
                      {isUploading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <Upload className="mr-2 h-4 w-4" />
                          Upload PDF
                        </>
                      )}
                    </Button>
                  </div>
                )}
                <p className="text-xs text-muted-foreground">
                  {uploadedPdfUrl 
                    ? "✓ PDF uploaded. Click 'Save' or 'Update Lesson' below to save changes." 
                    : "Upload a worksheet, guide, or supplementary material (PDF, max 10MB)"}
                </p>
              </div>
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

    {/* Live Preview Panel */}
    <Card className="border-primary/20">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Live Preview
            </CardTitle>
            <CardDescription>
              See how your lesson will appear to students
            </CardDescription>
          </div>
          {isEditing && lesson && (
            <Button 
              variant="outline" 
              size="sm" 
              data-testid="button-preview-student-view"
              onClick={() => window.open(`/lesson/${lesson.id}`, '_blank')}
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              View as Student
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Lesson Header Preview */}
          <div>
            <Badge className="mb-2">Lesson Preview</Badge>
            <h2 className="text-3xl font-bold mb-3">
              {watchedValues.title || "Untitled Lesson"}
            </h2>
            {watchedValues.description && (
              <p className="text-muted-foreground mb-4 leading-relaxed">
                {watchedValues.description}
              </p>
            )}
            {watchedValues.durationMinutes && (
              <p className="text-sm text-muted-foreground">
                Duration: {watchedValues.durationMinutes} minutes
              </p>
            )}
          </div>

          {/* Video Preview */}
          {watchedValues.videoUrl && (
            <div>
              <h3 className="font-semibold mb-3">Video</h3>
              <VideoPlayer 
                title={watchedValues.title || "Lesson"} 
                videoUrl={watchedValues.videoUrl} 
              />
            </div>
          )}

          {/* Content Preview */}
          {watchedValues.content && (
            <div>
              <h3 className="font-semibold mb-3">Lesson Content</h3>
              <Card className="p-6 bg-muted/30">
                <div 
                  className="prose dark:prose-invert max-w-none text-sm"
                  dangerouslySetInnerHTML={{ __html: watchedValues.content }}
                />
              </Card>
            </div>
          )}

          {!watchedValues.title && !watchedValues.description && !watchedValues.videoUrl && !watchedValues.content && (
            <div className="flex items-center justify-center py-12 text-center">
              <div>
                <Eye className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">
                  Start filling out the form to see a live preview
                </p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  </div>
  );
}
