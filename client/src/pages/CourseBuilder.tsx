import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, ChevronRight, ChevronDown, BookOpen, FileText, CheckCircle2, Loader2, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { ChapterForm } from "@/components/admin/ChapterForm";
import { LessonForm } from "@/components/admin/LessonForm";
import { AssignmentForm } from "@/components/admin/AssignmentForm";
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

  const { data: chaptersData = [], isLoading: chaptersLoading } = useQuery<Chapter[]>({
    queryKey: ['/api/admin/chapters'],
  });

  // Sort chapters by orderIndex to ensure correct display order
  const chapters = [...chaptersData].sort((a, b) => a.orderIndex - b.orderIndex);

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
            onAddLesson={() => {
              if (selected.type === 'chapter' && selected.data) {
                setSelected({ 
                  type: 'lesson', 
                  id: 'new', 
                  data: { chapterId: selected.id } as Lesson 
                });
              }
            }}
            onAddAssignment={() => {
              if (selected.type === 'lesson' && selected.data) {
                setSelected({ 
                  type: 'assignment', 
                  id: 'new', 
                  data: { 
                    chapterId: (selected.data as Lesson).chapterId,
                    lessonId: selected.id 
                  } as Assignment 
                });
              }
            }}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-muted-foreground text-sm">
              Select an item from the sidebar or click "+ Week" to create a new chapter
            </p>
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
    queryKey: ['/api/admin/lessons/chapter', chapter.id],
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
    queryKey: ['/api/admin/assignments', lesson.id],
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
        <Button
          size="sm"
          variant="outline"
          onClick={(e) => {
            e.stopPropagation();
            window.open(`/lesson?id=${lesson.id}`, '_blank');
          }}
          className="text-xs"
          data-testid={`button-preview-lesson-${lesson.id}`}
        >
          <Eye className="w-3 h-3 mr-1" />
          Preview
        </Button>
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
  onAddLesson?: () => void;
  onAddAssignment?: () => void;
}

function ContentEditor({ 
  contentType, 
  contentId, 
  contentData, 
  courseId, 
  onClose,
  onAddLesson,
  onAddAssignment
}: ContentEditorProps) {
  const showAddLesson = contentType === 'chapter' && contentId !== 'new';
  const showAddAssignment = contentType === 'lesson' && contentId !== 'new';

  return (
    <div className="flex-1 flex flex-col">
      <div className="border-b border-border/40 p-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold" data-testid="heading-content-editor">
          {contentType === 'chapter' && (contentId === 'new' ? 'New Chapter' : 'Edit Chapter')}
          {contentType === 'lesson' && (contentId === 'new' ? 'New Lesson' : 'Edit Lesson')}
          {contentType === 'assignment' && (contentId === 'new' ? 'New Assignment' : 'Edit Assignment')}
        </h2>
        <div className="flex gap-2">
          {showAddLesson && onAddLesson && (
            <Button size="sm" onClick={onAddLesson} data-testid="button-add-lesson">
              <Plus className="w-4 h-4 mr-1" />
              Lesson
            </Button>
          )}
          {showAddAssignment && onAddAssignment && (
            <Button size="sm" onClick={onAddAssignment} data-testid="button-add-assignment">
              <Plus className="w-4 h-4 mr-1" />
              Assignment
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={onClose} data-testid="button-close-editor">
            Close
          </Button>
        </div>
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
            <LessonForm
              lesson={contentId !== 'new' ? (contentData as Lesson) : undefined}
              chapterId={(contentData as Lesson)?.chapterId || ''}
              onSuccess={onClose}
              onCancel={onClose}
            />
          )}

          {contentType === 'assignment' && (
            <AssignmentForm
              assignment={contentId !== 'new' ? (contentData as Assignment) : undefined}
              chapterId={(contentData as Assignment)?.chapterId || ''}
              lessonId={(contentData as Assignment)?.lessonId || undefined}
              onSuccess={onClose}
              onCancel={onClose}
            />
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
