import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Save, Video, Users, BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Admin() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Check if user is admin
  const { data: adminCheck, isLoading: checkingAdmin } = useQuery({
    queryKey: ['/api/admin/check'],
    enabled: !isLoading && !!user,
  });

  // Redirect if not admin
  useEffect(() => {
    if (!isLoading && !checkingAdmin && !adminCheck) {
      setLocation('/dashboard');
    }
  }, [isLoading, checkingAdmin, adminCheck, setLocation]);

  if (isLoading || checkingAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!adminCheck) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-serif font-bold mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage your course content and students</p>
        </div>

        <Tabs defaultValue="lessons" className="space-y-6">
          <TabsList className="glass-strong p-1">
            <TabsTrigger value="lessons" data-testid="tab-lessons">
              <Video className="w-4 h-4 mr-2" />
              Lessons
            </TabsTrigger>
            <TabsTrigger value="chapters" data-testid="tab-chapters">
              <BookOpen className="w-4 h-4 mr-2" />
              Chapters
            </TabsTrigger>
            <TabsTrigger value="enroll" data-testid="tab-enroll">
              <Users className="w-4 h-4 mr-2" />
              Enroll Students
            </TabsTrigger>
          </TabsList>

          <TabsContent value="lessons">
            <LessonsManager />
          </TabsContent>

          <TabsContent value="chapters">
            <ChaptersManager />
          </TabsContent>

          <TabsContent value="enroll">
            <EnrollmentManager />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function LessonsManager() {
  const { toast } = useToast();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<any>({});

  const { data: lessons, isLoading } = useQuery({
    queryKey: ['/api/admin/lessons'],
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return apiRequest('PUT', `/api/admin/lessons/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/lessons'] });
      setEditingId(null);
      setEditForm({});
      toast({
        title: "Lesson updated",
        description: "Video URL and lesson details have been saved",
      });
    },
  });

  const startEditing = (lesson: any) => {
    setEditingId(lesson.id);
    setEditForm({
      title: lesson.title || '',
      description: lesson.description || '',
      videoUrl: lesson.videoUrl || '',
      durationMinutes: lesson.durationMinutes || '',
      content: lesson.content || '',
    });
  };

  const saveLesson = (id: string) => {
    // Convert empty strings to null and ensure number types
    const cleanedData = {
      ...editForm,
      durationMinutes: editForm.durationMinutes === '' || editForm.durationMinutes === 0 
        ? null 
        : parseInt(editForm.durationMinutes) || null,
    };
    updateMutation.mutate({ id, data: cleanedData });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <CardDescription className="mb-4">
        Add or update video URLs for each lesson. Use YouTube embed URLs (e.g., https://www.youtube.com/embed/VIDEO_ID)
      </CardDescription>

      {(lessons as any[])?.map((lesson: any) => (
        <Card key={lesson.id} className="glass-strong">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="text-lg">
                  {lesson.title}
                  <Badge variant="secondary" className="ml-2 text-xs">
                    Week {lesson.weekNumber} - {lesson.chapterTitle}
                  </Badge>
                </CardTitle>
                {lesson.description && (
                  <CardDescription className="mt-1">{lesson.description}</CardDescription>
                )}
              </div>
              {editingId === lesson.id ? (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => saveLesson(lesson.id)}
                    disabled={updateMutation.isPending}
                    data-testid={`button-save-${lesson.id}`}
                  >
                    {updateMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-1" />
                        Save
                      </>
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setEditingId(null);
                      setEditForm({});
                    }}
                    data-testid={`button-cancel-${lesson.id}`}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => startEditing(lesson)}
                  data-testid={`button-edit-${lesson.id}`}
                >
                  Edit
                </Button>
              )}
            </div>
          </CardHeader>
          {editingId === lesson.id ? (
            <CardContent className="space-y-4">
              <div>
                <Label>Title</Label>
                <Input
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  data-testid="input-title"
                />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  data-testid="input-description"
                />
              </div>
              <div>
                <Label>Video URL (YouTube Embed)</Label>
                <Input
                  value={editForm.videoUrl}
                  onChange={(e) => setEditForm({ ...editForm, videoUrl: e.target.value })}
                  placeholder="https://www.youtube.com/embed/VIDEO_ID"
                  data-testid="input-video-url"
                />
              </div>
              <div>
                <Label>Duration (minutes)</Label>
                <Input
                  type="number"
                  value={editForm.durationMinutes}
                  onChange={(e) => setEditForm({ ...editForm, durationMinutes: parseInt(e.target.value) || 0 })}
                  data-testid="input-duration"
                />
              </div>
            </CardContent>
          ) : (
            <CardContent>
              <div className="space-y-2 text-sm">
                {lesson.videoUrl ? (
                  <div>
                    <span className="text-muted-foreground">Video:</span>{' '}
                    <a href={lesson.videoUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                      {lesson.videoUrl}
                    </a>
                  </div>
                ) : (
                  <div className="text-muted-foreground italic">No video URL set</div>
                )}
                {lesson.durationMinutes && (
                  <div>
                    <span className="text-muted-foreground">Duration:</span> {lesson.durationMinutes} minutes
                  </div>
                )}
              </div>
            </CardContent>
          )}
        </Card>
      ))}
    </div>
  );
}

function ChaptersManager() {
  const { data: chapters, isLoading } = useQuery({
    queryKey: ['/api/admin/chapters'],
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <CardDescription className="mb-4">
        Overview of all chapters. Each chapter unlocks based on the unlock delay (in days) after enrollment.
      </CardDescription>

      {(chapters as any[])?.map((chapter: any) => (
        <Card key={chapter.id} className="glass-strong">
          <CardHeader>
            <CardTitle className="text-lg">
              Week {chapter.weekNumber}: {chapter.title}
              <Badge variant="secondary" className="ml-2 text-xs">
                Unlocks: Day {chapter.unlockDelayDays}
              </Badge>
            </CardTitle>
            <CardDescription>{chapter.description}</CardDescription>
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}

function EnrollmentManager() {
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [courseId, setCourseId] = useState('');

  const { data: courses } = useQuery({
    queryKey: ['/api/courses'],
  });

  const { data: users } = useQuery({
    queryKey: ['/api/admin/users'],
  });

  const enrollMutation = useMutation({
    mutationFn: async (data: { email: string; courseId: string }) => {
      return apiRequest('POST', '/api/admin/enroll', data);
    },
    onSuccess: () => {
      setEmail('');
      toast({
        title: "Student enrolled",
        description: "The student has been successfully enrolled in the course",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Enrollment failed",
        description: error.message || "Failed to enroll student",
        variant: "destructive",
      });
    },
  });

  const handleEnroll = () => {
    if (!email || !courseId) {
      toast({
        title: "Missing information",
        description: "Please enter an email and select a course",
        variant: "destructive",
      });
      return;
    }
    enrollMutation.mutate({ email, courseId });
  };

  return (
    <div className="space-y-6">
      <Card className="glass-strong">
        <CardHeader>
          <CardTitle>Enroll Student After Strategy Call</CardTitle>
          <CardDescription>
            Manually enroll a student after completing their strategy call and payment
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Student Email</Label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@example.com"
              data-testid="input-student-email"
            />
          </div>
          <div>
            <Label>Course</Label>
            <select
              className="w-full h-9 rounded-md border border-input bg-background px-3"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              data-testid="select-course"
            >
              <option value="">Select a course...</option>
              {(courses as any[])?.map((course: any) => (
                <option key={course.id} value={course.id}>
                  {course.title} - ${course.price}
                </option>
              ))}
            </select>
          </div>
          <Button
            onClick={handleEnroll}
            disabled={enrollMutation.isPending}
            className="w-full"
            data-testid="button-enroll-student"
          >
            {enrollMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : null}
            Enroll Student
          </Button>
        </CardContent>
      </Card>

      <Card className="glass-strong">
        <CardHeader>
          <CardTitle>Registered Users</CardTitle>
          <CardDescription>
            Users who have created accounts (total: {(users as any[])?.length || 0})
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {(users as any[])?.slice(0, 10).map((user: any) => (
              <div key={user.id} className="flex items-center justify-between p-3 rounded-md bg-accent/50" data-testid={`user-${user.id}`}>
                <div>
                  <div className="font-medium">
                    {user.firstName} {user.lastName}
                  </div>
                  <div className="text-sm text-muted-foreground">{user.email}</div>
                </div>
                {user.isAdmin && (
                  <Badge variant="default">Admin</Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
