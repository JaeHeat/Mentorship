import { db } from "./db";
import { eq, and, desc, sql, isNotNull } from "drizzle-orm";
import {
  users,
  courses,
  chapters,
  lessons,
  quizzes,
  quizQuestions,
  enrollments,
  lessonProgress,
  quizAttempts,
  userStats,
  achievements,
  assignments,
  assignmentSubmissions,
  type User,
  type UpsertUser,
  type Course,
  type Chapter,
  type Lesson,
  type Quiz,
  type QuizQuestion,
  type Enrollment,
  type LessonProgress,
  type QuizAttempt,
  type UserStats,
  type Achievement,
  type Assignment,
  type AssignmentSubmission,
  type InsertCourse,
  type InsertChapter,
  type InsertLesson,
  type InsertQuiz,
  type InsertQuizQuestion,
  type InsertEnrollment,
  type InsertLessonProgress,
  type InsertQuizAttempt,
  type InsertUserStats,
  type InsertAchievement,
  type InsertAssignment,
  type InsertAssignmentSubmission,
} from "@shared/schema";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Course operations
  getCourse(id: string): Promise<Course | undefined>;
  getAllCourses(): Promise<Course[]>;
  createCourse(course: InsertCourse): Promise<Course>;
  
  // Chapter operations
  getChapter(id: string): Promise<Chapter | undefined>;
  getChaptersByCourse(courseId: string): Promise<Chapter[]>;
  createChapter(chapter: InsertChapter): Promise<Chapter>;
  
  // Lesson operations
  getLesson(id: string): Promise<Lesson | undefined>;
  getLessonsByChapter(chapterId: string): Promise<Lesson[]>;
  createLesson(lesson: InsertLesson): Promise<Lesson>;
  
  // Quiz operations
  getQuiz(id: string): Promise<Quiz | undefined>;
  getQuizByChapter(chapterId: string): Promise<Quiz | undefined>;
  createQuiz(quiz: InsertQuiz): Promise<Quiz>;
  getQuizQuestions(quizId: string): Promise<QuizQuestion[]>;
  createQuizQuestion(question: InsertQuizQuestion): Promise<QuizQuestion>;
  
  // Enrollment operations
  getEnrollment(userId: string, courseId: string): Promise<Enrollment | undefined>;
  getUserEnrollments(userId: string): Promise<Enrollment[]>;
  createEnrollment(enrollment: InsertEnrollment): Promise<Enrollment>;
  
  // Progress operations
  getLessonProgress(userId: string, lessonId: string): Promise<LessonProgress | undefined>;
  getUserProgress(userId: string): Promise<LessonProgress[]>;
  createOrUpdateLessonProgress(progress: InsertLessonProgress): Promise<LessonProgress>;
  
  // Quiz attempt operations
  createQuizAttempt(attempt: InsertQuizAttempt): Promise<QuizAttempt>;
  getUserQuizAttempts(userId: string, quizId: string): Promise<QuizAttempt[]>;
  
  // Achievement operations
  getUserAchievements(userId: string): Promise<Achievement[]>;
  createAchievement(achievement: InsertAchievement): Promise<Achievement>;
  
  // User stats operations
  getUserStats(userId: string): Promise<UserStats | undefined>;
  createOrUpdateUserStats(stats: InsertUserStats): Promise<UserStats>;
  updateUserActivity(userId: string): Promise<void>;
  
  // Leaderboard operations
  getTopQuizScores(limit: number): Promise<Array<{ user: User; stats: UserStats; totalScore: number; quizzesTaken: number }>>;
  getTopSpeedRunners(limit: number): Promise<Array<{ user: User; bestTime: number; quizTitle: string }>>;
  getTopConsistencyUsers(limit: number): Promise<Array<{ user: User; stats: UserStats }>>;
  
  // Assignment operations
  getAssignment(id: string): Promise<Assignment | undefined>;
  getAssignmentsByChapter(chapterId: string): Promise<Assignment[]>;
  createAssignment(assignment: InsertAssignment): Promise<Assignment>;
  
  // Assignment submission operations
  getAssignmentSubmission(userId: string, assignmentId: string): Promise<AssignmentSubmission | undefined>;
  getUserAssignmentSubmissions(userId: string): Promise<AssignmentSubmission[]>;
  createAssignmentSubmission(submission: InsertAssignmentSubmission): Promise<AssignmentSubmission>;
  updateAssignmentSubmissionFeedback(id: string, feedback: string, status: string): Promise<AssignmentSubmission>;

  // Admin operations
  getAllLessonsWithDetails(): Promise<any[]>;
  updateLesson(id: string, lesson: Partial<InsertLesson>): Promise<Lesson>;
  deleteLesson(id: string): Promise<void>;
  getAllChaptersWithDetails(): Promise<any[]>;
  updateChapter(id: string, chapter: Partial<InsertChapter>): Promise<Chapter>;
  getAllQuizzesWithQuestions(): Promise<any[]>;
  updateQuiz(id: string, quiz: Partial<InsertQuiz>): Promise<Quiz>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  getAdminStats(): Promise<any>;
  getAllStudentsWithProgress(): Promise<any[]>;
  getStudentDetails(studentId: string): Promise<any>;
  updateAssignmentFeedback(submissionId: string, feedback: string): Promise<void>;
  updateQuizAttemptFeedback(attemptId: string, feedback: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Course operations
  async getCourse(id: string): Promise<Course | undefined> {
    const [course] = await db.select().from(courses).where(eq(courses.id, id));
    return course;
  }

  async getAllCourses(): Promise<Course[]> {
    return await db.select().from(courses).where(eq(courses.isPublished, true));
  }

  async createCourse(courseData: InsertCourse): Promise<Course> {
    const [course] = await db.insert(courses).values(courseData).returning();
    return course;
  }

  // Chapter operations
  async getChapter(id: string): Promise<Chapter | undefined> {
    const [chapter] = await db.select().from(chapters).where(eq(chapters.id, id));
    return chapter;
  }

  async getChaptersByCourse(courseId: string): Promise<Chapter[]> {
    return await db
      .select()
      .from(chapters)
      .where(and(eq(chapters.courseId, courseId), eq(chapters.isPublished, true)))
      .orderBy(chapters.orderIndex);
  }

  async createChapter(chapterData: InsertChapter): Promise<Chapter> {
    const [chapter] = await db.insert(chapters).values(chapterData).returning();
    return chapter;
  }

  // Lesson operations
  async getLesson(id: string): Promise<Lesson | undefined> {
    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, id));
    return lesson;
  }

  async getLessonsByChapter(chapterId: string): Promise<Lesson[]> {
    return await db
      .select()
      .from(lessons)
      .where(and(eq(lessons.chapterId, chapterId), eq(lessons.isPublished, true)))
      .orderBy(lessons.orderIndex);
  }

  async createLesson(lessonData: InsertLesson): Promise<Lesson> {
    const [lesson] = await db.insert(lessons).values(lessonData).returning();
    return lesson;
  }

  // Quiz operations
  async getQuiz(id: string): Promise<Quiz | undefined> {
    const [quiz] = await db.select().from(quizzes).where(eq(quizzes.id, id));
    return quiz;
  }

  async getQuizByChapter(chapterId: string): Promise<Quiz | undefined> {
    const [quiz] = await db.select().from(quizzes).where(eq(quizzes.chapterId, chapterId));
    return quiz;
  }

  async createQuiz(quizData: InsertQuiz): Promise<Quiz> {
    const [quiz] = await db.insert(quizzes).values(quizData).returning();
    return quiz;
  }

  async getQuizQuestions(quizId: string): Promise<QuizQuestion[]> {
    return await db
      .select()
      .from(quizQuestions)
      .where(eq(quizQuestions.quizId, quizId))
      .orderBy(quizQuestions.orderIndex);
  }

  async createQuizQuestion(questionData: InsertQuizQuestion): Promise<QuizQuestion> {
    const [question] = await db.insert(quizQuestions).values(questionData).returning();
    return question;
  }

  // Enrollment operations
  async getEnrollment(userId: string, courseId: string): Promise<Enrollment | undefined> {
    const [enrollment] = await db
      .select()
      .from(enrollments)
      .where(and(eq(enrollments.userId, userId), eq(enrollments.courseId, courseId)));
    return enrollment;
  }

  async getUserEnrollments(userId: string): Promise<Enrollment[]> {
    return await db.select().from(enrollments).where(eq(enrollments.userId, userId));
  }

  async createEnrollment(enrollmentData: InsertEnrollment): Promise<Enrollment> {
    const [enrollment] = await db.insert(enrollments).values(enrollmentData).returning();
    return enrollment;
  }

  // Progress operations
  async getLessonProgress(userId: string, lessonId: string): Promise<LessonProgress | undefined> {
    const [progress] = await db
      .select()
      .from(lessonProgress)
      .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.lessonId, lessonId)));
    return progress;
  }

  async getUserProgress(userId: string): Promise<LessonProgress[]> {
    return await db.select().from(lessonProgress).where(eq(lessonProgress.userId, userId));
  }

  async createOrUpdateLessonProgress(progressData: InsertLessonProgress): Promise<LessonProgress> {
    // Check if progress exists
    const existing = await this.getLessonProgress(progressData.userId, progressData.lessonId);
    
    if (existing) {
      // Update existing progress
      const [progress] = await db
        .update(lessonProgress)
        .set({
          isCompleted: progressData.isCompleted,
          completedAt: progressData.isCompleted ? new Date() : null,
          watchTimeSeconds: progressData.watchTimeSeconds,
        })
        .where(and(
          eq(lessonProgress.userId, progressData.userId),
          eq(lessonProgress.lessonId, progressData.lessonId)
        ))
        .returning();
      return progress;
    } else {
      // Create new progress
      const [progress] = await db
        .insert(lessonProgress)
        .values(progressData)
        .returning();
      return progress;
    }
  }

  // Quiz attempt operations
  async createQuizAttempt(attemptData: InsertQuizAttempt): Promise<QuizAttempt> {
    const [attempt] = await db.insert(quizAttempts).values(attemptData).returning();
    return attempt;
  }

  async getUserQuizAttempts(userId: string, quizId: string): Promise<QuizAttempt[]> {
    return await db
      .select()
      .from(quizAttempts)
      .where(and(eq(quizAttempts.userId, userId), eq(quizAttempts.quizId, quizId)))
      .orderBy(desc(quizAttempts.attemptedAt));
  }

  // Achievement operations
  async getUserAchievements(userId: string): Promise<Achievement[]> {
    return await db.select().from(achievements).where(eq(achievements.userId, userId));
  }

  async createAchievement(achievementData: InsertAchievement): Promise<Achievement> {
    const [achievement] = await db.insert(achievements).values(achievementData).returning();
    return achievement;
  }

  // User stats operations
  async getUserStats(userId: string): Promise<UserStats | undefined> {
    const [stats] = await db.select().from(userStats).where(eq(userStats.userId, userId));
    return stats;
  }

  async createOrUpdateUserStats(statsData: InsertUserStats): Promise<UserStats> {
    const [stats] = await db
      .insert(userStats)
      .values(statsData)
      .onConflictDoUpdate({
        target: userStats.userId,
        set: {
          ...statsData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return stats;
  }

  async updateUserActivity(userId: string): Promise<void> {
    const stats = await this.getUserStats(userId);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (!stats) {
      await this.createOrUpdateUserStats({
        userId,
        currentStreak: 1,
        longestStreak: 1,
        lastActivityDate: new Date(),
        consistencyScore: 10,
      });
      return;
    }

    const lastActivity = stats.lastActivityDate ? new Date(stats.lastActivityDate) : null;
    if (lastActivity) {
      lastActivity.setHours(0, 0, 0, 0);
      const daysDiff = Math.floor((today.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === 1) {
        const newStreak = stats.currentStreak + 1;
        await this.createOrUpdateUserStats({
          ...stats,
          currentStreak: newStreak,
          longestStreak: Math.max(newStreak, stats.longestStreak),
          lastActivityDate: new Date(),
          consistencyScore: stats.consistencyScore + 10,
        });
      } else if (daysDiff > 1) {
        await this.createOrUpdateUserStats({
          ...stats,
          currentStreak: 1,
          lastActivityDate: new Date(),
        });
      }
    }
  }

  // Leaderboard operations
  async getTopQuizScores(limit: number): Promise<Array<{ user: User; stats: UserStats; totalScore: number; quizzesTaken: number }>> {
    const results = await db
      .select({
        user: users,
        stats: userStats,
      })
      .from(userStats)
      .innerJoin(users, eq(userStats.userId, users.id))
      .orderBy(desc(userStats.averageQuizScore))
      .limit(limit);

    return results.map(r => ({
      user: r.user,
      stats: r.stats,
      totalScore: Number(r.stats.averageQuizScore) * r.stats.totalQuizzesPassed,
      quizzesTaken: r.stats.totalQuizzesPassed,
    }));
  }

  async getTopSpeedRunners(limit: number): Promise<Array<{ user: User; bestTime: number; quizTitle: string }>> {
    const results = await db
      .select({
        user: users,
        quiz: quizzes,
        attempt: quizAttempts,
      })
      .from(quizAttempts)
      .innerJoin(users, eq(quizAttempts.userId, users.id))
      .innerJoin(quizzes, eq(quizAttempts.quizId, quizzes.id))
      .where(and(
        eq(quizAttempts.passed, true),
        isNotNull(quizAttempts.completionTimeSeconds)
      ))
      .orderBy(quizAttempts.completionTimeSeconds)
      .limit(limit);

    return results.map(r => ({
      user: r.user,
      bestTime: r.attempt.completionTimeSeconds || 0,
      quizTitle: r.quiz.title,
    }));
  }

  async getTopConsistencyUsers(limit: number): Promise<Array<{ user: User; stats: UserStats }>> {
    const results = await db
      .select({
        user: users,
        stats: userStats,
      })
      .from(userStats)
      .innerJoin(users, eq(userStats.userId, users.id))
      .orderBy(desc(userStats.consistencyScore))
      .limit(limit);

    return results.map(r => ({
      user: r.user,
      stats: r.stats,
    }));
  }

  // Assignment operations
  async getAssignment(id: string): Promise<Assignment | undefined> {
    const [assignment] = await db.select().from(assignments).where(eq(assignments.id, id));
    return assignment;
  }

  async getAssignmentsByChapter(chapterId: string): Promise<Assignment[]> {
    return await db
      .select()
      .from(assignments)
      .where(and(eq(assignments.chapterId, chapterId), eq(assignments.isPublished, true)))
      .orderBy(assignments.orderIndex);
  }

  async createAssignment(assignmentData: InsertAssignment): Promise<Assignment> {
    const [assignment] = await db.insert(assignments).values(assignmentData).returning();
    return assignment;
  }

  // Assignment submission operations
  async getAssignmentSubmission(userId: string, assignmentId: string): Promise<AssignmentSubmission | undefined> {
    const [submission] = await db
      .select()
      .from(assignmentSubmissions)
      .where(and(eq(assignmentSubmissions.userId, userId), eq(assignmentSubmissions.assignmentId, assignmentId)));
    return submission;
  }

  async getUserAssignmentSubmissions(userId: string): Promise<AssignmentSubmission[]> {
    return await db
      .select()
      .from(assignmentSubmissions)
      .where(eq(assignmentSubmissions.userId, userId))
      .orderBy(desc(assignmentSubmissions.submittedAt));
  }

  async createAssignmentSubmission(submissionData: InsertAssignmentSubmission): Promise<AssignmentSubmission> {
    const [submission] = await db.insert(assignmentSubmissions).values(submissionData).returning();
    return submission;
  }

  async updateAssignmentSubmissionFeedback(id: string, feedback: string, status: string): Promise<AssignmentSubmission> {
    const [submission] = await db
      .update(assignmentSubmissions)
      .set({
        feedback,
        status,
        reviewedAt: new Date(),
      })
      .where(eq(assignmentSubmissions.id, id))
      .returning();
    return submission;
  }

  // Admin operations
  async getAllLessonsWithDetails(): Promise<any[]> {
    const result = await db
      .select({
        lesson: lessons,
        chapter: chapters,
      })
      .from(lessons)
      .leftJoin(chapters, eq(lessons.chapterId, chapters.id))
      .orderBy(chapters.orderIndex, lessons.orderIndex);
    
    return result.map(r => ({
      ...r.lesson,
      chapterTitle: r.chapter?.title,
      weekNumber: r.chapter?.weekNumber,
    }));
  }

  async updateLesson(id: string, lessonData: Partial<InsertLesson>): Promise<Lesson> {
    const [lesson] = await db
      .update(lessons)
      .set(lessonData)
      .where(eq(lessons.id, id))
      .returning();
    return lesson;
  }

  async deleteLesson(id: string): Promise<void> {
    await db.delete(lessons).where(eq(lessons.id, id));
  }

  async getAllChaptersWithDetails(): Promise<any[]> {
    const result = await db
      .select({
        chapter: chapters,
        course: courses,
      })
      .from(chapters)
      .leftJoin(courses, eq(chapters.courseId, courses.id))
      .orderBy(chapters.orderIndex);
    
    return result.map(r => ({
      ...r.chapter,
      courseTitle: r.course?.title,
    }));
  }

  async updateChapter(id: string, chapterData: Partial<InsertChapter>): Promise<Chapter> {
    const [chapter] = await db
      .update(chapters)
      .set(chapterData)
      .where(eq(chapters.id, id))
      .returning();
    return chapter;
  }

  async getAllQuizzesWithQuestions(): Promise<any[]> {
    const allQuizzes = await db
      .select({
        quiz: quizzes,
        chapter: chapters,
      })
      .from(quizzes)
      .leftJoin(chapters, eq(quizzes.chapterId, chapters.id))
      .orderBy(chapters.orderIndex);

    const quizzesWithQuestions = await Promise.all(
      allQuizzes.map(async (q) => {
        const questions = await db
          .select()
          .from(quizQuestions)
          .where(eq(quizQuestions.quizId, q.quiz.id))
          .orderBy(quizQuestions.orderIndex);
        
        return {
          ...q.quiz,
          chapterTitle: q.chapter?.title,
          weekNumber: q.chapter?.weekNumber,
          questions,
        };
      })
    );

    return quizzesWithQuestions;
  }

  async updateQuiz(id: string, quizData: Partial<InsertQuiz>): Promise<Quiz> {
    const [quiz] = await db
      .update(quizzes)
      .set(quizData)
      .where(eq(quizzes.id, id))
      .returning();
    return quiz;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async getAdminStats(): Promise<any> {
    const [totalStudentsResult] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(enrollments);
    
    const totalStudents = totalStudentsResult?.count || 0;

    const progressData = await db
      .select({
        userId: lessonProgress.userId,
        completed: sql<number>`count(*)::int`,
      })
      .from(lessonProgress)
      .where(eq(lessonProgress.isCompleted, true))
      .groupBy(lessonProgress.userId);

    const [totalLessonsResult] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(lessons);
    
    const totalLessons = totalLessonsResult?.count || 0;
    const averageProgress = totalLessons > 0 && progressData.length > 0
      ? Math.round((progressData.reduce((acc, p) => acc + p.completed, 0) / (progressData.length * totalLessons)) * 100)
      : 0;

    const [pendingAssignmentsResult] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(assignmentSubmissions)
      .where(eq(assignmentSubmissions.status, 'submitted'));
    
    const pendingAssignments = pendingAssignmentsResult?.count || 0;

    const [avgScoreResult] = await db
      .select({ avg: sql<number>`avg(average_quiz_score)::int` })
      .from(userStats);
    
    const averageQuizScore = Math.round(Number(avgScoreResult?.avg) || 0);

    const recentSubmissions = await db
      .select({
        userName: sql<string>`${users.firstName} || ' ' || ${users.lastName}`,
        action: sql<string>`'Submitted assignment: ' || ${assignments.title}`,
        timestamp: assignmentSubmissions.submittedAt,
      })
      .from(assignmentSubmissions)
      .leftJoin(users, eq(assignmentSubmissions.userId, users.id))
      .leftJoin(assignments, eq(assignmentSubmissions.assignmentId, assignments.id))
      .orderBy(desc(assignmentSubmissions.submittedAt))
      .limit(10);

    return {
      totalStudents,
      averageProgress,
      pendingAssignments,
      averageQuizScore,
      recentActivity: recentSubmissions,
    };
  }

  async getAllStudentsWithProgress(): Promise<any[]> {
    const allUsers = await db
      .select()
      .from(users)
      .where(eq(users.isAdmin, false))
      .orderBy(desc(users.createdAt));

    const studentsWithProgress = await Promise.all(
      allUsers.map(async (user) => {
        const [progressResult] = await db
          .select({ completed: sql<number>`count(*)::int` })
          .from(lessonProgress)
          .where(
            and(
              eq(lessonProgress.userId, user.id),
              eq(lessonProgress.isCompleted, true)
            )
          );

        const [totalLessonsResult] = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(lessons);

        const lessonsCompleted = progressResult?.completed || 0;
        const totalLessons = totalLessonsResult?.count || 1;
        const progress = Math.round((lessonsCompleted / totalLessons) * 100);

        const stats = await this.getUserStats(user.id);

        return {
          ...user,
          progress,
          lessonsCompleted,
          totalLessons,
          quizAverage: Math.round(Number(stats?.averageQuizScore) || 0),
          currentStreak: stats?.currentStreak || 0,
        };
      })
    );

    return studentsWithProgress;
  }

  async getStudentDetails(studentId: string): Promise<any> {
    const user = await this.getUser(studentId);
    if (!user) return null;

    const [progressResult] = await db
      .select({ completed: sql<number>`count(*)::int` })
      .from(lessonProgress)
      .where(
        and(
          eq(lessonProgress.userId, studentId),
          eq(lessonProgress.isCompleted, true)
        )
      );

    const [totalLessonsResult] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(lessons);

    const lessonsCompleted = progressResult?.completed || 0;
    const totalLessons = totalLessonsResult?.count || 1;
    const progress = Math.round((lessonsCompleted / totalLessons) * 100);

    const stats = await this.getUserStats(studentId);

    const assignmentSubmissionsData = await db
      .select({
        submission: assignmentSubmissions,
        assignment: assignments,
      })
      .from(assignmentSubmissions)
      .leftJoin(assignments, eq(assignmentSubmissions.assignmentId, assignments.id))
      .where(eq(assignmentSubmissions.userId, studentId))
      .orderBy(desc(assignmentSubmissions.submittedAt));

    const quizAttemptsData = await db
      .select({
        attempt: quizAttempts,
        quiz: quizzes,
      })
      .from(quizAttempts)
      .leftJoin(quizzes, eq(quizAttempts.quizId, quizzes.id))
      .where(eq(quizAttempts.userId, studentId))
      .orderBy(desc(quizAttempts.attemptedAt));

    return {
      ...user,
      progress,
      lessonsCompleted,
      totalLessons,
      quizAverage: Math.round(Number(stats?.averageQuizScore) || 0),
      currentStreak: stats?.currentStreak || 0,
      assignments: assignmentSubmissionsData.map((s) => ({
        id: s.submission.id,
        assignmentTitle: s.assignment?.title || 'Unknown Assignment',
        content: s.submission.content,
        status: s.submission.status,
        feedback: s.submission.feedback,
        submittedAt: s.submission.submittedAt,
        reviewedAt: s.submission.reviewedAt,
      })),
      quizAttempts: quizAttemptsData.map((a) => ({
        id: a.attempt.id,
        quizTitle: a.quiz?.title || 'Unknown Quiz',
        score: Math.round((a.attempt.score / a.attempt.totalQuestions) * 100),
        correctAnswers: a.attempt.score,
        totalQuestions: a.attempt.totalQuestions,
        passed: a.attempt.passed,
        completionTimeSeconds: a.attempt.completionTimeSeconds,
        instructorFeedback: a.attempt.instructorFeedback,
        attemptedAt: a.attempt.attemptedAt,
        reviewedAt: a.attempt.reviewedAt,
      })),
    };
  }

  async updateAssignmentFeedback(submissionId: string, feedback: string): Promise<void> {
    await db
      .update(assignmentSubmissions)
      .set({
        feedback,
        status: 'reviewed',
        reviewedAt: new Date(),
      })
      .where(eq(assignmentSubmissions.id, submissionId));
  }

  async updateQuizAttemptFeedback(attemptId: string, feedback: string): Promise<void> {
    await db
      .update(quizAttempts)
      .set({
        instructorFeedback: feedback,
        reviewedAt: new Date(),
      })
      .where(eq(quizAttempts.id, attemptId));
  }
}

export const storage = new DatabaseStorage();
