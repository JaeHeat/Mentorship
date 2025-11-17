import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, ChevronRight, ChevronDown, BookOpen, FileText, CheckCircle2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { ChapterForm } from "@/components/admin/ChapterForm";
import type { Chapter, Lesson, Assignment } from "@shared/schema";

type ContentType = 'chapter' | 'lesson' | 'assignment';

interface SelectedContent {
  type: ContentType;
  id: string;
  data?: Chapter | Lesson | Assignment;
}

export default function CourseBuilder() {
  const { toast } = useToast();
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set());
  const [expandedLessons, setExpandedLessons] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<SelectedContent | null>(null);

  const { data: chapters = [], isLoading: chaptersLoading } = useQuery<Chapter[]>({
    queryKey: ['/api/admin/chapters'],
  });

  const { data: courses = [] } = useQuery<Array<{ id: string }>>({
    queryKey: ['/api/courses'],
  });

  const courseId = courses[0]?.id;

  const toggleChapter = (chapterId: string) => {
    const newExpanded = new Set(expandedChapters);
    if (newExpanded.has(chapterId)) {
      newExpanded.delete(chapterId);
    } else {
      newExpanded.add(chapterId);
    }
    setExpandedChapters(newExpanded);
  };

  const toggleLesson = (lessonId: string) => {
    const newExpanded = new Set(expandedLessons);
    if (newExpanded.has(lessonId)) {
      newExpanded.delete(lessonId);
    } else {
      newExpanded.add(lessonId);
    }
    setExpandedLessons(newExpanded);
  };

  const selectChapter = (chapter: Chapter) => {
    setSelected({ type: 'chapter', id: chapter.id, data: chapter });
  };

  const selectLesson = (lesson: Lesson) => {
    setSelected({ type: 'lesson', id: lesson.id, data: lesson });
  };

  const selectAssignment = (assignment: Assignment) => {
    setSelected({ type: 'assignment', id: assignment.id, data: assignment });
  };

  return (
    <div className="flex h-full">
      {/* Left Sidebar - Content Tree */}
      <div className="w-80 border-r border-border/40 flex flex-col">
        <div className="p-4 border-b border-border/40">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-lg font-semibold" data-testid="heading-course-builder">Course Builder</h2>
            <Button 
              size="sm" 
              data-testid="button-add-chapter"
              onClick={() => setSelected({ type: 'chapter', id: 'new' })}
            >
              <Plus className="w-4 h-4 mr-1" />
              Week
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Manage your 12-week course content
          </p>
        </div>

        <ScrollArea className="flex-1">
          {chaptersLoading ? (
            <div className="flex items-center justify-center p-8" data-testid="loading-chapters">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : chapters.length === 0 ? (
            <div className="p-4 text-center text-sm text-muted-foreground" data-testid="empty-chapters">
              No chapters yet. Click "+ Week" to create your first chapter.
            </div>
          ) : (
            <div className="p-2" data-testid="chapter-tree">
              {chapters.map((chapter) => (
                <ChapterTreeItem
                  key={chapter.id}
                  chapter={chapter}
                  isExpanded={expandedChapters.has(chapter.id)}
                  onToggle={() => toggleChapter(chapter.id)}
                  onSelect={() => selectChapter(chapter)}
                  isSelected={selected?.type === 'chapter' && selected.id === chapter.id}
                  expandedLessons={expandedLessons}
                  onToggleLesson={toggleLesson}
                  onSelectLesson={selectLesson}
                  onSelectAssignment={selectAssignment}
                  selectedLesson={selected?.type === 'lesson' ? selected.id : null}
                  selectedAssignment={selected?.type === 'assignment' ? selected.id : null}
                />
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {selected ? (
          <ContentEditor
            contentType={selected.type}
            contentId={selected.id}
            contentData={selected.data}
            courseId={courseId}
            onClose={() => setSelected(null)}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <Card className="w-96">
              <CardHeader>
                <CardTitle>Welcome to Course Builder</CardTitle>
                <CardDescription>
                  Create and manage your 90-day trading bootcamp content
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <BookOpen className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Create Chapters (Weeks)</p>
                    <p className="text-sm text-muted-foreground">
                      Organize your course into 12 weekly chapters
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <FileText className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Add Lessons</p>
                    <p className="text-sm text-muted-foreground">
                      Fill chapters with video lessons and content
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Create Assignments</p>
                    <p className="text-sm text-muted-foreground">
                      Add interactive assignments with auto-grading
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

interface ChapterTreeItemProps {
  chapter: Chapter;
  isExpanded: boolean;
  onToggle: () => void;
  onSelect: () => void;
  isSelected: boolean;
  expandedLessons: Set<string>;
  onToggleLesson: (lessonId: string) => void;
  onSelectLesson: (lesson: Lesson) => void;
  onSelectAssignment: (assignment: Assignment) => void;
  selectedLesson: string | null;
  selectedAssignment: string | null;
}

function ChapterTreeItem({
  chapter,
  isExpanded,
  onToggle,
  onSelect,
  isSelected,
  expandedLessons,
  onToggleLesson,
  onSelectLesson,
  onSelectAssignment,
  selectedLesson,
  selectedAssignment,
}: ChapterTreeItemProps) {
  const { data: lessons = [] } = useQuery<Lesson[]>({
    queryKey: ['/api/lessons', chapter.id],
    enabled: isExpanded,
  });

  return (
    <div className="mb-1">
      <div
        className={`flex items-center gap-2 p-2 rounded-md hover-elevate cursor-pointer ${
          isSelected ? 'bg-accent' : ''
        }`}
        data-testid={`chapter-item-${chapter.id}`}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggle();
          }}
          className="hover-elevate active-elevate-2 p-1 rounded"
          data-testid={`button-toggle-chapter-${chapter.id}`}
        >
          {isExpanded ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </button>
        <div onClick={onSelect} className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 flex-shrink-0" />
            <span className="text-sm font-medium truncate">
              Week {chapter.weekNumber}: {chapter.title}
            </span>
          </div>
        </div>
        {!chapter.isPublished && (
          <Badge variant="secondary" className="text-xs">
            Draft
          </Badge>
        )}
      </div>

      {isExpanded && (
        <div className="ml-6 mt-1 space-y-1">
          {lessons.map((lesson) => (
            <LessonTreeItem
              key={lesson.id}
              lesson={lesson}
              chapterId={chapter.id}
              isExpanded={expandedLessons.has(lesson.id)}
              onToggle={() => onToggleLesson(lesson.id)}
              onSelect={() => onSelectLesson(lesson)}
              isSelected={selectedLesson === lesson.id}
              onSelectAssignment={onSelectAssignment}
              selectedAssignment={selectedAssignment}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface LessonTreeItemProps {
  lesson: Lesson;
  chapterId: string;
  isExpanded: boolean;
  onToggle: () => void;
  onSelect: () => void;
  isSelected: boolean;
  onSelectAssignment: (assignment: Assignment) => void;
  selectedAssignment: string | null;
}

function LessonTreeItem({
  lesson,
  chapterId,
  isExpanded,
  onToggle,
  onSelect,
  isSelected,
  onSelectAssignment,
  selectedAssignment,
}: LessonTreeItemProps) {
  const { data: assignments = [] } = useQuery<Assignment[]>({
    queryKey: [`/api/admin/assignments?lessonId=${lesson.id}`],
    enabled: isExpanded,
  });

  const assignmentList = assignments as Assignment[];

  return (
    <div className="mb-1">
      <div
        className={`flex items-center gap-2 p-2 rounded-md hover-elevate cursor-pointer ${
          isSelected ? 'bg-accent' : ''
        }`}
        data-testid={`lesson-item-${lesson.id}`}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggle();
          }}
          className="hover-elevate active-elevate-2 p-1 rounded"
          data-testid={`button-toggle-lesson-${lesson.id}`}
        >
          {isExpanded ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </button>
        <div onClick={onSelect} className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 flex-shrink-0" />
            <span className="text-sm truncate">{lesson.title}</span>
          </div>
        </div>
        {!lesson.isPublished && (
          <Badge variant="secondary" className="text-xs">
            Draft
          </Badge>
        )}
      </div>

      {isExpanded && assignmentList.length > 0 && (
        <div className="ml-6 mt-1 space-y-1">
          {assignmentList.map((assignment: Assignment) => (
            <div
              key={assignment.id}
              onClick={() => onSelectAssignment(assignment)}
              className={`flex items-center gap-2 p-2 rounded-md hover-elevate cursor-pointer ${
                selectedAssignment === assignment.id ? 'bg-accent' : ''
              }`}
              data-testid={`assignment-item-${assignment.id}`}
            >
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span className="text-sm truncate">{assignment.title}</span>
              {!assignment.isPublished && (
                <Badge variant="secondary" className="text-xs">
                  Draft
                </Badge>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface ContentEditorProps {
  contentType: ContentType;
  contentId: string;
  contentData?: Chapter | Lesson | Assignment;
  courseId?: string;
  onClose: () => void;
}

function ContentEditor({ contentType, contentId, contentData, courseId, onClose }: ContentEditorProps) {
  return (
    <div className="flex-1 flex flex-col">
      <div className="border-b border-border/40 p-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold" data-testid="heading-content-editor">
          {contentType === 'chapter' && (contentId === 'new' ? 'New Chapter' : 'Edit Chapter')}
          {contentType === 'lesson' && (contentId === 'new' ? 'New Lesson' : 'Edit Lesson')}
          {contentType === 'assignment' && (contentId === 'new' ? 'New Assignment' : 'Edit Assignment')}
        </h2>
        <Button variant="ghost" size="sm" onClick={onClose} data-testid="button-close-editor">
          Close
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-6">
          {contentType === 'chapter' && courseId && (
            <ChapterForm
              chapter={contentId !== 'new' ? (contentData as Chapter) : undefined}
              courseId={courseId}
              onSuccess={onClose}
              onCancel={onClose}
            />
          )}

          {contentType === 'lesson' && (
            <Card>
              <CardHeader>
                <CardTitle>Lesson Editor</CardTitle>
                <CardDescription>Lesson form coming in next step</CardDescription>
              </CardHeader>
            </Card>
          )}

          {contentType === 'assignment' && (
            <Card>
              <CardHeader>
                <CardTitle>Assignment Builder</CardTitle>
                <CardDescription>Assignment form coming in next step</CardDescription>
              </CardHeader>
            </Card>
          )}

          {!courseId && contentType === 'chapter' && (
            <Card>
              <CardHeader>
                <CardTitle>Loading...</CardTitle>
                <CardDescription>Fetching course information</CardDescription>
              </CardHeader>
            </Card>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
