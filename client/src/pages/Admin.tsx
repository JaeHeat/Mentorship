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
import { Loader2, Save, Video, Users, BookOpen, LayoutDashboard, MessageSquare, CheckCircle2, TrendingUp, BarChart3, AlertCircle, Award, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Admin() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");
  const [analyticsView, setAnalyticsView] = useState("progress");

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

  // Handle metric card clicks
  const handleMetricClick = (metric: string) => {
    if (metric === 'students') {
      setActiveTab('students');
    } else if (metric === 'assignments') {
      setAnalyticsView('assignments');
      setActiveTab('analytics');
    } else if (metric === 'progress') {
      setAnalyticsView('progress');
      setActiveTab('analytics');
    } else if (metric === 'quizzes') {
      setAnalyticsView('quizzes');
      setActiveTab('analytics');
    }
  };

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

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="glass-strong p-1">
            <TabsTrigger value="overview" data-testid="tab-overview">
              <LayoutDashboard className="w-4 h-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="students" data-testid="tab-students">
              <Users className="w-4 h-4 mr-2" />
              Students
            </TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">
              <BarChart3 className="w-4 h-4 mr-2" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="multipliers" data-testid="tab-multipliers">
              <Zap className="w-4 h-4 mr-2" />
              Multipliers
            </TabsTrigger>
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
              Enroll
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <AdminOverview onMetricClick={handleMetricClick} />
          </TabsContent>

          <TabsContent value="students">
            <StudentsManager />
          </TabsContent>

          <TabsContent value="analytics">
            <AnalyticsDashboard view={analyticsView} onViewChange={setAnalyticsView} />
          </TabsContent>

          <TabsContent value="multipliers">
            <MultipliersManager />
          </TabsContent>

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

interface XPMultiplier {
  id: number;
  multiplier: number;
  type: 'global' | 'lesson' | 'quiz' | 'challenge';
  startTime: string;
  endTime: string;
  description: string | null;
  isActive: boolean;
}

function MultipliersManager() {
  const { toast } = useToast();
  const [showCreate, setShowCreate] = useState(false);
  const [formData, setFormData] = useState({
    multiplier: 2,
    type: 'global',
    startTime: '',
    endTime: '',
    description: '',
  });

  const { data: multipliers, isLoading } = useQuery<XPMultiplier[]>({
    queryKey: ['/api/admin/multipliers'],
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('POST', '/api/admin/multipliers', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/multipliers'] });
      queryClient.invalidateQueries({ queryKey: ['/api/multipliers'] });
      setShowCreate(false);
      setFormData({
        multiplier: 2,
        type: 'global',
        startTime: '',
        endTime: '',
        description: '',
      });
      toast({
        title: "Multiplier created",
        description: "XP multiplier has been activated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create multiplier",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest('DELETE', `/api/admin/multipliers/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/multipliers'] });
      queryClient.invalidateQueries({ queryKey: ['/api/multipliers'] });
      toast({
        title: "Multiplier deactivated",
        description: "XP multiplier has been deactivated",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to deactivate multiplier",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const activeMultipliers = multipliers?.filter(m => m.isActive) || [];
  const inactiveMultipliers = multipliers?.filter(m => !m.isActive) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">XP Multipliers</h2>
          <p className="text-muted-foreground">Manage limited-time XP boost events</p>
        </div>
        <Button onClick={() => setShowCreate(!showCreate)} data-testid="button-create-multiplier">
          <Zap className="w-4 h-4 mr-2" />
          {showCreate ? 'Cancel' : 'Create Multiplier'}
        </Button>
      </div>

      {showCreate && (
        <Card className="glass-strong">
          <CardHeader>
            <CardTitle>Create New Multiplier</CardTitle>
            <CardDescription>Set up a limited-time XP boost event</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="multiplier">Multiplier (1-10x)</Label>
                  <Input
                    id="multiplier"
                    type="number"
                    min="1"
                    max="10"
                    step="0.1"
                    value={formData.multiplier}
                    onChange={(e) => setFormData({ ...formData, multiplier: parseFloat(e.target.value) })}
                    required
                    data-testid="input-multiplier-value"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="type">Type</Label>
                  <select
                    id="type"
                    className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    data-testid="select-multiplier-type"
                  >
                    <option value="global">Global (All Activities)</option>
                    <option value="lesson">Lessons Only</option>
                    <option value="quiz">Quizzes Only</option>
                    <option value="challenge">Challenges Only</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startTime">Start Time</Label>
                  <Input
                    id="startTime"
                    type="datetime-local"
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    required
                    data-testid="input-multiplier-start"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endTime">End Time</Label>
                  <Input
                    id="endTime"
                    type="datetime-local"
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    required
                    data-testid="input-multiplier-end"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description (optional)</Label>
                <Input
                  id="description"
                  placeholder="e.g., Weekend XP Boost"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  data-testid="input-multiplier-description"
                />
              </div>
              <Button type="submit" disabled={createMutation.isPending} data-testid="button-submit-multiplier">
                {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Create Multiplier
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6">
        <Card className="glass-strong">
          <CardHeader>
            <CardTitle>Active Multipliers ({activeMultipliers.length})</CardTitle>
            <CardDescription>Currently boosting XP for students</CardDescription>
          </CardHeader>
          <CardContent>
            {activeMultipliers.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No active multipliers</p>
            ) : (
              <div className="space-y-3">
                {activeMultipliers.map((m: any) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between p-4 rounded-md border border-accent/30 bg-accent/5"
                    data-testid={`multiplier-active-${m.id}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-md bg-accent/20 border border-accent/30">
                        <Zap className="h-6 w-6 text-accent" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold text-accent">{m.multiplier}x</span>
                          <Badge variant="secondary">{m.type}</Badge>
                        </div>
                        {m.description && <p className="text-sm text-muted-foreground">{m.description}</p>}
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(m.startTime).toLocaleString()} - {new Date(m.endTime).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteMutation.mutate(m.id)}
                      disabled={deleteMutation.isPending}
                      data-testid={`button-deactivate-${m.id}`}
                    >
                      Deactivate
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="glass-strong">
          <CardHeader>
            <CardTitle>Inactive Multipliers ({inactiveMultipliers.length})</CardTitle>
            <CardDescription>Past or upcoming multipliers</CardDescription>
          </CardHeader>
          <CardContent>
            {inactiveMultipliers.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No inactive multipliers</p>
            ) : (
              <div className="space-y-3">
                {inactiveMultipliers.map((m: any) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between p-4 rounded-md border"
                    data-testid={`multiplier-inactive-${m.id}`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold">{m.multiplier}x</span>
                        <Badge variant="outline">{m.type}</Badge>
                      </div>
                      {m.description && <p className="text-sm text-muted-foreground">{m.description}</p>}
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(m.startTime).toLocaleString()} - {new Date(m.endTime).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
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

function AdminOverview({ onMetricClick }: { onMetricClick: (metric: string) => void }) {
  const { data: stats, isLoading } = useQuery<any>({
    queryKey: ['/api/admin/stats'],
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card 
          className="glass-strong cursor-pointer hover-elevate active-elevate-2" 
          onClick={() => onMetricClick('students')}
          data-testid="metric-card-students"
        >
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalStudents || 0}</div>
            <p className="text-xs text-muted-foreground">
              Click to view all students
            </p>
          </CardContent>
        </Card>

        <Card 
          className="glass-strong cursor-pointer hover-elevate active-elevate-2" 
          onClick={() => onMetricClick('progress')}
          data-testid="metric-card-progress"
        >
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Progress</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.averageProgress || 0}%</div>
            <p className="text-xs text-muted-foreground">
              Click for detailed analytics
            </p>
          </CardContent>
        </Card>

        <Card 
          className="glass-strong cursor-pointer hover-elevate active-elevate-2" 
          onClick={() => onMetricClick('assignments')}
          data-testid="metric-card-assignments"
        >
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Assignments Pending</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.pendingAssignments || 0}</div>
            <p className="text-xs text-muted-foreground">
              Click to review submissions
            </p>
          </CardContent>
        </Card>

        <Card 
          className="glass-strong cursor-pointer hover-elevate active-elevate-2" 
          onClick={() => onMetricClick('quizzes')}
          data-testid="metric-card-quizzes"
        >
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Quiz Score</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.averageQuizScore || 0}%</div>
            <p className="text-xs text-muted-foreground">
              Click for quiz analytics
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="glass-strong">
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest student submissions and completions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats?.recentActivity?.map((activity: any, index: number) => (
              <div key={index} className="flex items-center gap-4" data-testid={`activity-${index}`}>
                <div className="flex-1">
                  <p className="font-medium">{activity.userName}</p>
                  <p className="text-sm text-muted-foreground">{activity.action}</p>
                </div>
                <div className="text-sm text-muted-foreground">
                  {new Date(activity.timestamp).toLocaleDateString()}
                </div>
              </div>
            ))}
            {(!stats?.recentActivity || stats.recentActivity.length === 0) && (
              <p className="text-sm text-muted-foreground text-center py-8">
                No recent activity
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function AnalyticsDashboard({ view, onViewChange }: { view: string; onViewChange: (view: string) => void }) {
  return (
    <div className="space-y-6">
      <Tabs value={view} onValueChange={onViewChange} className="space-y-4">
        <TabsList className="glass-strong p-1">
          <TabsTrigger value="progress" data-testid="analytics-tab-progress">
            <TrendingUp className="w-4 h-4 mr-2" />
            Progress
          </TabsTrigger>
          <TabsTrigger value="assignments" data-testid="analytics-tab-assignments">
            <MessageSquare className="w-4 h-4 mr-2" />
            Pending Assignments
          </TabsTrigger>
          <TabsTrigger value="quizzes" data-testid="analytics-tab-quizzes">
            <CheckCircle2 className="w-4 h-4 mr-2" />
            Quiz Analytics
          </TabsTrigger>
          <TabsTrigger value="engagement" data-testid="analytics-tab-engagement">
            <AlertCircle className="w-4 h-4 mr-2" />
            Student Engagement
          </TabsTrigger>
        </TabsList>

        <TabsContent value="progress">
          <ProgressAnalytics />
        </TabsContent>

        <TabsContent value="assignments">
          <PendingAssignmentsReview />
        </TabsContent>

        <TabsContent value="quizzes">
          <QuizAnalytics />
        </TabsContent>

        <TabsContent value="engagement">
          <EngagementAnalytics />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function PendingAssignmentsReview() {
  const { toast } = useToast();
  const [feedbackText, setFeedbackText] = useState('');
  const [selectedSubmission, setSelectedSubmission] = useState<string | null>(null);

  const { data: pendingSubmissions, isLoading } = useQuery<any[]>({
    queryKey: ['/api/admin/analytics/pending-assignments'],
  });

  const feedbackMutation = useMutation({
    mutationFn: async ({ submissionId, feedback }: { submissionId: string; feedback: string }) => {
      return apiRequest('POST', `/api/admin/assignments/${submissionId}/feedback`, { feedback });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/analytics/pending-assignments'] });
      setSelectedSubmission(null);
      setFeedbackText('');
      toast({
        title: "Feedback submitted",
        description: "Student will be notified of your feedback",
      });
    },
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
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">Pending Assignment Reviews</h2>
          <p className="text-muted-foreground">
            {(pendingSubmissions as any[])?.length || 0} assignments waiting for your feedback
          </p>
        </div>
      </div>

      {(pendingSubmissions as any[])?.map((submission: any) => (
        <Card key={submission.id} className="glass-strong">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <CardTitle className="text-lg">{submission.assignmentTitle}</CardTitle>
                <CardDescription>
                  Submitted by {submission.studentName} on {new Date(submission.submittedAt).toLocaleDateString()}
                </CardDescription>
              </div>
              <Badge variant="secondary" className="ml-2">Pending Review</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-sm font-medium">Student Submission</Label>
              <div className="mt-2 p-4 bg-accent/50 rounded-md">
                <p className="text-sm whitespace-pre-wrap">{submission.content}</p>
              </div>
            </div>
            
            {selectedSubmission === submission.id ? (
              <div className="space-y-3">
                <Label htmlFor={`feedback-${submission.id}`}>Your Feedback</Label>
                <Textarea
                  id={`feedback-${submission.id}`}
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="Provide constructive feedback for the student..."
                  rows={4}
                  data-testid={`textarea-feedback-${submission.id}`}
                />
                <div className="flex gap-2">
                  <Button
                    onClick={() => feedbackMutation.mutate({ submissionId: submission.id, feedback: feedbackText })}
                    disabled={!feedbackText.trim() || feedbackMutation.isPending}
                    data-testid={`button-submit-feedback-${submission.id}`}
                  >
                    {feedbackMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Submit Feedback
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSelectedSubmission(null);
                      setFeedbackText('');
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                variant="default"
                onClick={() => setSelectedSubmission(submission.id)}
                data-testid={`button-add-feedback-${submission.id}`}
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                Add Feedback
              </Button>
            )}
          </CardContent>
        </Card>
      ))}

      {(!pendingSubmissions || (pendingSubmissions as any[]).length === 0) && (
        <Card className="glass-strong">
          <CardContent className="py-12 text-center">
            <CheckCircle2 className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-lg font-medium">All caught up!</p>
            <p className="text-sm text-muted-foreground">No pending assignment reviews</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function ProgressAnalytics() {
  const { data: analytics, isLoading } = useQuery<any>({
    queryKey: ['/api/admin/analytics/progress'],
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Progress Analytics</h2>
        <p className="text-muted-foreground">Detailed breakdown of student progress across the course</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="glass-strong">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Students at Risk</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-500">
              {analytics?.strugglingStudents?.length || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Progress below 40% or quiz avg below 60%
            </p>
          </CardContent>
        </Card>

        <Card className="glass-strong">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Inactive Students</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-500">
              {analytics?.inactiveStudents?.length || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              No activity in the past 7 days
            </p>
          </CardContent>
        </Card>

        <Card className="glass-strong">
          <CardHeader>
            <CardTitle className="text-sm font-medium">On Track</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-500">
              {analytics?.onTrackStudents?.length || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Progress above 60% with good quiz scores
            </p>
          </CardContent>
        </Card>
      </div>

      {analytics?.strugglingStudents && (analytics.strugglingStudents as any[]).length > 0 && (
        <Card className="glass-strong">
          <CardHeader>
            <CardTitle className="text-lg">Students Who Need Your Help</CardTitle>
            <CardDescription>Reach out to these students to provide additional support</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(analytics.strugglingStudents as any[]).map((student: any) => (
                <div key={student.id} className="flex items-center justify-between p-4 rounded-md bg-accent/50" data-testid={`struggling-student-${student.id}`}>
                  <div className="flex-1">
                    <p className="font-medium">{student.name}</p>
                    <p className="text-sm text-muted-foreground">{student.email}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Progress</p>
                      <p className="font-medium text-orange-500">{student.progress}%</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Quiz Avg</p>
                      <p className="font-medium text-orange-500">{student.quizAverage}%</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function QuizAnalytics() {
  const { data: analytics, isLoading } = useQuery<any>({
    queryKey: ['/api/admin/analytics/quizzes'],
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Quiz Performance Analytics</h2>
        <p className="text-muted-foreground">Detailed breakdown of quiz scores and trends</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="glass-strong">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Average Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{analytics?.averageScore || 0}%</div>
            <p className="text-xs text-muted-foreground mt-2">
              Across all quiz attempts
            </p>
          </CardContent>
        </Card>

        <Card className="glass-strong">
          <CardHeader>
            <CardTitle className="text-sm font-medium">High Performers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-500">
              {analytics?.highPerformers || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Students with avg score above 80%
            </p>
          </CardContent>
        </Card>

        <Card className="glass-strong">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Need Improvement</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-500">
              {analytics?.needsImprovement || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Students with avg score below 60%
            </p>
          </CardContent>
        </Card>
      </div>

      {analytics?.quizBreakdown && (analytics.quizBreakdown as any[]).length > 0 && (
        <Card className="glass-strong">
          <CardHeader>
            <CardTitle className="text-lg">Quiz Performance by Topic</CardTitle>
            <CardDescription>Average scores for each quiz in the course</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(analytics.quizBreakdown as any[]).map((quiz: any) => (
                <div key={quiz.id} className="space-y-2" data-testid={`quiz-breakdown-${quiz.id}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{quiz.title}</span>
                    <span className="text-sm font-bold">{quiz.averageScore}%</span>
                  </div>
                  <div className="w-full bg-accent/50 rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all"
                      style={{ width: `${quiz.averageScore}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function EngagementAnalytics() {
  const { data: analytics, isLoading } = useQuery<any>({
    queryKey: ['/api/admin/analytics/engagement'],
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Student Engagement Analytics</h2>
        <p className="text-muted-foreground">Monitor activity and engagement patterns</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="glass-strong">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Avg. Engagement Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{analytics?.avgEngagementScore || 0}</div>
            <p className="text-xs text-muted-foreground mt-2">
              Based on activity consistency
            </p>
          </CardContent>
        </Card>

        <Card className="glass-strong">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Active This Week</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-500">
              {analytics?.activeThisWeek || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Students with recent activity
            </p>
          </CardContent>
        </Card>

        <Card className="glass-strong">
          <CardHeader>
            <CardTitle className="text-sm font-medium">Avg. Current Streak</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {analytics?.avgStreak || 0} days
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Average daily learning streak
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StudentsManager() {
  const [selectedStudent, setSelectedStudent] = useState<string | null>(null);

  const { data: students, isLoading } = useQuery<any[]>({
    queryKey: ['/api/admin/students'],
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (selectedStudent) {
    return <StudentDetail studentId={selectedStudent} onBack={() => setSelectedStudent(null)} />;
  }

  return (
    <div className="space-y-4">
      <CardDescription className="mb-4">
        Click on any student to view their detailed progress and provide feedback
      </CardDescription>

      {(students as any[])?.map((student: any) => (
        <Card
          key={student.id}
          className="glass-strong cursor-pointer hover-elevate active-elevate-2"
          onClick={() => setSelectedStudent(student.id)}
          data-testid={`student-card-${student.id}`}
        >
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <CardTitle className="text-lg">
                    {student.firstName} {student.lastName}
                  </CardTitle>
                  {student.isAdmin && (
                    <Badge variant="default" className="text-xs">Admin</Badge>
                  )}
                  {student.pendingAssignments > 0 && (
                    <Badge variant="secondary" className="text-xs bg-orange-500/20 text-orange-500 border-orange-500/30" data-testid={`badge-pending-${student.id}`}>
                      {student.pendingAssignments} Pending Review{student.pendingAssignments > 1 ? 's' : ''}
                    </Badge>
                  )}
                </div>
                <CardDescription>{student.email}</CardDescription>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-primary">{student.progress}%</div>
                <p className="text-xs text-muted-foreground">Progress</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Lessons</p>
                <p className="font-medium">{student.lessonsCompleted}/{student.totalLessons}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Quiz Avg</p>
                <p className="font-medium">{student.quizAverage}%</p>
              </div>
              <div>
                <p className="text-muted-foreground">Streak</p>
                <p className="font-medium">{student.currentStreak} days</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function StudentDetail({ studentId, onBack }: { studentId: string; onBack: () => void }) {
  const { toast } = useToast();
  const [feedbackText, setFeedbackText] = useState('');
  const [selectedSubmission, setSelectedSubmission] = useState<string | null>(null);
  const [selectedQuizAttempt, setSelectedQuizAttempt] = useState<string | null>(null);

  const { data: student, isLoading } = useQuery<any>({
    queryKey: ['/api/admin/students', studentId],
  });

  const feedbackMutation = useMutation({
    mutationFn: async ({ submissionId, feedback }: { submissionId: string; feedback: string }) => {
      return apiRequest('POST', `/api/admin/assignments/${submissionId}/feedback`, { feedback });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/students', studentId] });
      setFeedbackText('');
      setSelectedSubmission(null);
      toast({
        title: "Feedback submitted",
        description: "The student will see your feedback on their submission",
      });
    },
  });

  const quizFeedbackMutation = useMutation({
    mutationFn: async ({ attemptId, feedback }: { attemptId: string; feedback: string }) => {
      return apiRequest('POST', `/api/admin/quiz-attempts/${attemptId}/feedback`, { feedback });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/students', studentId] });
      setFeedbackText('');
      setSelectedQuizAttempt(null);
      toast({
        title: "Quiz feedback submitted",
        description: "The student will see your feedback on their quiz attempt",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={onBack} data-testid="button-back">
          Back to Students
        </Button>
        <div className="flex-1">
          <h2 className="text-2xl font-bold">
            {student?.firstName} {student?.lastName}
          </h2>
          <p className="text-muted-foreground">{student?.email}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="glass-strong">
          <CardHeader>
            <CardTitle className="text-sm">Overall Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{student?.progress}%</div>
          </CardContent>
        </Card>
        <Card className="glass-strong">
          <CardHeader>
            <CardTitle className="text-sm">Current Streak</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{student?.currentStreak} days</div>
          </CardContent>
        </Card>
        <Card className="glass-strong">
          <CardHeader>
            <CardTitle className="text-sm">Avg. Quiz Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{student?.quizAverage}%</div>
          </CardContent>
        </Card>
      </div>

      <Card className="glass-strong">
        <CardHeader>
          <CardTitle>Assignment Submissions</CardTitle>
          <CardDescription>Review and provide feedback on student work</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {student?.assignments?.map((submission: any) => (
              <div key={submission.id} className="border rounded-lg p-4 space-y-3" data-testid={`submission-${submission.id}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-medium">{submission.assignmentTitle}</h4>
                    <p className="text-sm text-muted-foreground">
                      Submitted {new Date(submission.submittedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge variant={submission.status === 'reviewed' ? 'default' : 'secondary'}>
                    {submission.status}
                  </Badge>
                </div>
                
                <div className="text-sm">
                  <p className="font-medium mb-1">Student's Work:</p>
                  <p className="text-muted-foreground">{submission.content}</p>
                </div>

                {submission.feedback && (
                  <div className="text-sm bg-accent/50 rounded p-3">
                    <p className="font-medium mb-1">Your Feedback:</p>
                    <p className="text-muted-foreground">{submission.feedback}</p>
                  </div>
                )}

                {selectedSubmission === submission.id ? (
                  <div className="space-y-2">
                    <Textarea
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      placeholder="Write your feedback here..."
                      data-testid="textarea-feedback"
                    />
                    <div className="flex gap-2">
                      <Button
                        onClick={() => feedbackMutation.mutate({ submissionId: submission.id, feedback: feedbackText })}
                        disabled={feedbackMutation.isPending || !feedbackText}
                        data-testid="button-submit-feedback"
                      >
                        {feedbackMutation.isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        ) : null}
                        Submit Feedback
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setSelectedSubmission(null);
                          setFeedbackText('');
                        }}
                        data-testid="button-cancel-feedback"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSelectedSubmission(submission.id);
                      setFeedbackText(submission.feedback || '');
                    }}
                    data-testid={`button-add-feedback-${submission.id}`}
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    {submission.feedback ? 'Edit Feedback' : 'Add Feedback'}
                  </Button>
                )}
              </div>
            ))}
            {(!student?.assignments || student.assignments.length === 0) && (
              <p className="text-sm text-muted-foreground text-center py-8">
                No assignment submissions yet
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="glass-strong">
        <CardHeader>
          <CardTitle>Quiz Attempts</CardTitle>
          <CardDescription>Review quiz performance and provide feedback</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {student?.quizAttempts?.map((attempt: any) => (
              <div key={attempt.id} className="border rounded-lg p-4 space-y-3" data-testid={`quiz-attempt-${attempt.id}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-medium">{attempt.quizTitle}</h4>
                    <p className="text-sm text-muted-foreground">
                      Attempted {new Date(attempt.attemptedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold text-primary">{attempt.score}%</div>
                    <Badge variant={attempt.passed ? 'default' : 'destructive'}>
                      {attempt.passed ? 'Passed' : 'Failed'}
                    </Badge>
                  </div>
                </div>

                <div className="text-sm">
                  <p className="text-muted-foreground">
                    Score: {attempt.correctAnswers}/{attempt.totalQuestions} correct
                    {attempt.completionTimeSeconds && (
                      <span className="ml-2">
                        • Time: {Math.floor(attempt.completionTimeSeconds / 60)}m {attempt.completionTimeSeconds % 60}s
                      </span>
                    )}
                  </p>
                </div>

                {attempt.instructorFeedback && (
                  <div className="text-sm bg-accent/50 rounded p-3">
                    <p className="font-medium mb-1">Your Feedback:</p>
                    <p className="text-muted-foreground">{attempt.instructorFeedback}</p>
                  </div>
                )}

                {selectedQuizAttempt === attempt.id ? (
                  <div className="space-y-2">
                    <Textarea
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      placeholder="Write your feedback here..."
                      data-testid="textarea-quiz-feedback"
                    />
                    <div className="flex gap-2">
                      <Button
                        onClick={() => quizFeedbackMutation.mutate({ attemptId: attempt.id, feedback: feedbackText })}
                        disabled={quizFeedbackMutation.isPending || !feedbackText}
                        data-testid="button-submit-quiz-feedback"
                      >
                        {quizFeedbackMutation.isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        ) : null}
                        Submit Feedback
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          setSelectedQuizAttempt(null);
                          setFeedbackText('');
                        }}
                        data-testid="button-cancel-quiz-feedback"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSelectedQuizAttempt(attempt.id);
                      setFeedbackText(attempt.instructorFeedback || '');
                    }}
                    data-testid={`button-add-quiz-feedback-${attempt.id}`}
                  >
                    <MessageSquare className="w-4 h-4 mr-2" />
                    {attempt.instructorFeedback ? 'Edit Feedback' : 'Add Feedback'}
                  </Button>
                )}
              </div>
            ))}
            {(!student?.quizAttempts || student.quizAttempts.length === 0) && (
              <p className="text-sm text-muted-foreground text-center py-8">
                No quiz attempts yet
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
