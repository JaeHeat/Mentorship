import { db } from "./db";
import { eq, and, desc, asc, sql, isNotNull, inArray, not } from "drizzle-orm";
import {
  users,
  courses,
  chapters,
  lessons,
  phases,
  quizzes,
  quizQuestions,
  enrollments,
  lessonProgress,
  quizAttempts,
  userStats,
  achievements,
  assignments,
  assignmentSubmissions,
  badges,
  userBadges,
  xpTransactions,
  weeklyChallenges,
  weeklyChallengeAttempts,
  paperTradingPortfolios,
  paperTradingTransactions,
  paperTradingHoldings,
  aiChatMessages,
  assessments,
  assessmentQuestions,
  assessmentAttempts,
  assessmentAnswers,
  xpMultipliers,
  type User,
  type UpsertUser,
  type Course,
  type Chapter,
  type Lesson,
  type Phase,
  type Quiz,
  type QuizQuestion,
  type Enrollment,
  type LessonProgress,
  type QuizAttempt,
  type UserStats,
  type Achievement,
  type Assignment,
  type AssignmentSubmission,
  type PaperTradingPortfolio,
  type PaperTradingTransaction,
  type PaperTradingHolding,
  type AIChatMessage,
  type Assessment,
  type AssessmentQuestion,
  type AssessmentAttempt,
  type AssessmentAnswer,
  type XPMultiplier,
  type InsertCourse,
  type InsertChapter,
  type InsertLesson,
  type InsertPhase,
  type InsertQuiz,
  type InsertQuizQuestion,
  type InsertEnrollment,
  type InsertLessonProgress,
  type InsertQuizAttempt,
  type InsertUserStats,
  type InsertAchievement,
  type InsertAssignment,
  type InsertAssignmentSubmission,
  type InsertPaperTradingPortfolio,
  type InsertPaperTradingTransaction,
  type InsertPaperTradingHolding,
  type InsertAIChatMessage,
  type InsertAssessment,
  type InsertAssessmentQuestion,
  type InsertAssessmentAttempt,
  type InsertAssessmentAnswer,
  type InsertXPMultiplier,
  XP_REWARDS,
  calculateLevel,
} from "@shared/schema";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUser(userId: string, updates: Partial<User>): Promise<User>;
  updateUserAvatar(userId: string, avatarUrl: string): Promise<User>;
  
  // Course operations
  getCourse(id: string): Promise<Course | undefined>;
  getAllCourses(): Promise<Course[]>;
  createCourse(course: InsertCourse): Promise<Course>;
  
  // Chapter operations
  getChapter(id: string): Promise<Chapter | undefined>;
  getChaptersByCourse(courseId: string): Promise<Chapter[]>;
  createChapter(chapter: InsertChapter): Promise<Chapter>;
  isChapterFullyCompleted(userId: string, chapterId: string): Promise<boolean>;
  
  // Lesson operations
  getLesson(id: string): Promise<Lesson | undefined>;
  getLessonsByChapter(chapterId: string): Promise<Lesson[]>;
  createLesson(lesson: InsertLesson): Promise<Lesson>;
  
  // Phase operations
  getPhase(id: string): Promise<Phase | undefined>;
  getPhasesByCourse(courseId: string): Promise<Phase[]>;
  createPhase(phase: InsertPhase): Promise<Phase>;
  updatePhase(id: string, phase: Partial<InsertPhase>): Promise<Phase>;
  deletePhase(id: string): Promise<void>;
  
  // Quiz operations
  getQuiz(id: string): Promise<Quiz | undefined>;
  getQuizByChapter(chapterId: string): Promise<Quiz | undefined>;
  getQuizzesByPhase(phaseId: string): Promise<Quiz[]>;
  getAllQuizzes(): Promise<Quiz[]>;
  createQuiz(quiz: InsertQuiz): Promise<Quiz>;
  deleteQuiz(id: string): Promise<void>;
  getQuizQuestions(quizId: string): Promise<QuizQuestion[]>;
  createQuizQuestion(question: InsertQuizQuestion): Promise<QuizQuestion>;
  updateQuizQuestion(id: string, question: Partial<InsertQuizQuestion>): Promise<QuizQuestion>;
  deleteQuizQuestion(id: string): Promise<void>;
  getQuizQuestionsByIds(questionIds: string[]): Promise<QuizQuestion[]>;
  getAllQuizQuestions(): Promise<QuizQuestion[]>;
  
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
  getTopXPEarners(limit: number): Promise<Array<{ user: User; stats: UserStats }>>;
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
  deleteChapter(id: string): Promise<void>;
  updateAssignment(id: string, assignment: Partial<InsertAssignment>): Promise<Assignment>;
  deleteAssignment(id: string): Promise<void>;
  getAssignmentsByLesson(lessonId: string): Promise<Assignment[]>;
  reorderChapters(orderedChapterIds: string[]): Promise<void>;
  reorderLessons(chapterId: string, orderedLessonIds: string[]): Promise<void>;
  getAllQuizzesWithQuestions(): Promise<any[]>;
  updateQuiz(id: string, quiz: Partial<InsertQuiz>): Promise<Quiz>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  getAdminStats(): Promise<any>;
  getAllStudentsWithProgress(): Promise<any[]>;
  getStudentDetails(studentId: string): Promise<any>;
  updateAssignmentFeedback(submissionId: string, feedback: string): Promise<void>;
  updateQuizAttemptFeedback(attemptId: string, feedback: string): Promise<void>;
  
  // Analytics operations
  getPendingAssignments(): Promise<any[]>;
  getProgressAnalytics(): Promise<any>;
  getQuizAnalytics(): Promise<any>;
  getEngagementAnalytics(): Promise<any>;
  
  // XP and Gamification operations
  awardXP(userId: string, amount: number, source: string, sourceId?: string, description?: string): Promise<{ xpAwarded: number; newLevel: number; leveledUp: boolean }>;
  getXPTransactions(userId: string, limit?: number): Promise<any[]>;
  checkAndAwardBadges(userId: string): Promise<any[]>;
  createBadge(badge: any): Promise<any>;
  getAllBadges(): Promise<any[]>;
  getUserBadges(userId: string): Promise<any[]>;
  getRecentBadgeUnlocks(limit: number): Promise<Array<{ user: User; badge: any; earnedAt: Date }>>;
  getCourseCompleters(courseId: string, limit: number): Promise<Array<{ user: User; completedAt: Date; stats: UserStats }>>;
  getStudyBuddies(userId: string, courseId: string, limit: number): Promise<Array<{ user: User; stats: UserStats; completedLessons: number; progressMatch: number }>>;
  getUserPercentileRank(userId: string): Promise<{ percentile: number; rank: number; totalStudents: number; userXP: number }>;
  
  // Recent activity feed
  getUserRecentActivity(userId: string, limit?: number): Promise<Array<{ type: string; label: string; timestamp: Date }>>;
  
  // Paper trading reset
  resetPaperTradingPortfolio(portfolioId: string, userId: string): Promise<void>;

  // Assessment operations
  getAssessmentsByCourse(courseId: string): Promise<Assessment[]>;
  getAssessmentById(assessmentId: string): Promise<Assessment | undefined>;
  getAssessmentQuestions(assessmentId: string): Promise<AssessmentQuestion[]>;
  createAssessmentAttempt(attempt: InsertAssessmentAttempt): Promise<AssessmentAttempt>;
  createAssessmentAnswer(answer: InsertAssessmentAnswer): Promise<AssessmentAnswer>;
  getUserAssessmentAttempts(userId: string): Promise<Array<AssessmentAttempt & { assessment: Assessment }>>;
  getUserAssessmentHistory(userId: string, courseId: string): Promise<{ preAssessment?: AssessmentAttempt; postAssessment?: AssessmentAttempt }>;
  
  // Early Unlock operations
  checkEarlyUnlockEligibility(userId: string, chapterId: string): Promise<{ eligible: boolean; reason: string; progress: { lessonsCompleted: number; totalLessons: number; avgQuizScore: number } }>;
  unlockChapterEarly(userId: string, chapterId: string): Promise<void>;
  getEarlyUnlockedChapters(userId: string): Promise<string[]>;
  
  // XP Multiplier operations
  getActiveMultipliers(): Promise<XPMultiplier[]>;
  getAllMultipliers(): Promise<XPMultiplier[]>;
  createMultiplier(multiplier: InsertXPMultiplier): Promise<XPMultiplier>;
  deactivateMultiplier(multiplierId: string): Promise<void>;
  
  getActiveWeeklyChallenge(): Promise<any | undefined>;
  getWeeklyChallengeById(challengeId: string): Promise<any | undefined>;
  createWeeklyChallenge(challenge: any): Promise<any>;
  submitWeeklyChallengeAttempt(attempt: any): Promise<any>;
  getOrCreateWeeklyChallengeForWeek(weekNumber: number, year: number, eligibleQuestionIds: string[]): Promise<any>;
  getUserChallengeAttempt(userId: string, challengeId: string): Promise<any | undefined>;
  
  // Paper Trading operations
  createPortfolio(portfolio: InsertPaperTradingPortfolio): Promise<PaperTradingPortfolio>;
  getPortfolio(id: string): Promise<PaperTradingPortfolio | undefined>;
  getUserPortfolios(userId: string): Promise<PaperTradingPortfolio[]>;
  updatePortfolioBalance(portfolioId: string, newBalance: number, newTotalValue: number, returnPercentage: number): Promise<void>;
  createTransaction(transaction: InsertPaperTradingTransaction): Promise<PaperTradingTransaction>;
  getPortfolioTransactions(portfolioId: string, limit?: number): Promise<PaperTradingTransaction[]>;
  getPortfolioHoldings(portfolioId: string): Promise<PaperTradingHolding[]>;
  getHolding(portfolioId: string, symbol: string): Promise<PaperTradingHolding | undefined>;
  createOrUpdateHolding(holding: InsertPaperTradingHolding): Promise<PaperTradingHolding>;
  updateHoldingPrices(holdingId: string, currentPrice: number): Promise<void>;
  
  // AI Mentor Chat operations
  createChatMessage(message: InsertAIChatMessage): Promise<AIChatMessage>;
  getUserChatHistory(userId: string, limit?: number): Promise<AIChatMessage[]>;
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

  async updateUser(userId: string, updates: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async updateUserAvatar(userId: string, avatarUrl: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ profileImageUrl: avatarUrl, updatedAt: new Date() })
      .where(eq(users.id, userId))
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

  async isChapterFullyCompleted(userId: string, chapterId: string): Promise<boolean> {
    // Get all lessons in the chapter
    const chapterLessons = await this.getLessonsByChapter(chapterId);
    
    console.log(`[isChapterFullyCompleted] Chapter ${chapterId}: ${chapterLessons.length} lessons`);
    
    // If chapter has no lessons, it's not completable
    if (chapterLessons.length === 0) {
      console.log(`[isChapterFullyCompleted] Chapter ${chapterId}: No lessons, returning false`);
      return false;
    }

    // Check if all lessons are completed
    let completedCount = 0;
    for (const lesson of chapterLessons) {
      const progress = await this.getLessonProgress(userId, lesson.id);
      if (!progress || !progress.isCompleted) {
        console.log(`[isChapterFullyCompleted] Chapter ${chapterId}: Lesson ${lesson.id} not completed`);
        return false;
      }
      completedCount++;
    }
    console.log(`[isChapterFullyCompleted] Chapter ${chapterId}: All ${completedCount} lessons completed`);

    // Check if chapter has a quiz
    const chapterQuiz = await this.getQuizByChapter(chapterId);
    
    if (!chapterQuiz) {
      console.log(`[isChapterFullyCompleted] Chapter ${chapterId}: No quiz found, chapter is complete`);
      return true;
    }
    
    console.log(`[isChapterFullyCompleted] Chapter ${chapterId}: Found quiz ${chapterQuiz.id}`);
    
    // If there's a chapter quiz, user must have passed it
    const quizAttempts = await this.getUserQuizAttempts(userId, chapterQuiz.id);
    console.log(`[isChapterFullyCompleted] Chapter ${chapterId}: Found ${quizAttempts.length} quiz attempts`);
    
    // Check if user has any passing attempt
    const hasPassed = quizAttempts.some(attempt => attempt.passed);
    
    if (!hasPassed) {
      console.log(`[isChapterFullyCompleted] Chapter ${chapterId}: Quiz not passed`);
      return false;
    }
    
    console.log(`[isChapterFullyCompleted] Chapter ${chapterId}: Quiz passed, chapter is complete`);
    // All lessons completed and quiz passed (if exists)
    return true;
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

  // Phase operations
  async getPhase(id: string): Promise<Phase | undefined> {
    const [phase] = await db.select().from(phases).where(eq(phases.id, id));
    return phase;
  }

  async getPhasesByCourse(courseId: string): Promise<Phase[]> {
    return await db
      .select()
      .from(phases)
      .where(eq(phases.courseId, courseId))
      .orderBy(asc(phases.phaseNumber));
  }

  async createPhase(phaseData: InsertPhase): Promise<Phase> {
    const [phase] = await db.insert(phases).values(phaseData).returning();
    return phase;
  }

  async updatePhase(id: string, phaseData: Partial<InsertPhase>): Promise<Phase> {
    const [phase] = await db
      .update(phases)
      .set(phaseData)
      .where(eq(phases.id, id))
      .returning();
    return phase;
  }

  async deletePhase(id: string): Promise<void> {
    await db.delete(phases).where(eq(phases.id, id));
  }

  // Quiz operations
  async getQuiz(id: string): Promise<Quiz | undefined> {
    const [quiz] = await db.select().from(quizzes).where(eq(quizzes.id, id));
    return quiz;
  }

  async getQuizByChapter(chapterId: string): Promise<Quiz | undefined> {
    const [quiz] = await db
      .select()
      .from(quizzes)
      .where(and(eq(quizzes.chapterId, chapterId), eq(quizzes.isPublished, true)))
      .orderBy(desc(quizzes.createdAt));
    return quiz;
  }

  async getQuizzesByPhase(phaseId: string): Promise<Quiz[]> {
    return await db
      .select()
      .from(quizzes)
      .where(eq(quizzes.phaseId, phaseId));
  }

  async getAllQuizzes(): Promise<Quiz[]> {
    return await db.select().from(quizzes);
  }

  async createQuiz(quizData: InsertQuiz): Promise<Quiz> {
    const [quiz] = await db.insert(quizzes).values(quizData).returning();
    return quiz;
  }

  async deleteQuiz(id: string): Promise<void> {
    await db.delete(quizzes).where(eq(quizzes.id, id));
  }

  async getQuizQuestions(quizId: string): Promise<QuizQuestion[]> {
    return await db
      .select()
      .from(quizQuestions)
      .where(eq(quizQuestions.quizId, quizId))
      .orderBy(quizQuestions.orderIndex);
  }

  async createQuizQuestion(questionData: InsertQuizQuestion): Promise<QuizQuestion> {
    const [question] = await db.insert(quizQuestions).values({
      ...questionData,
      options: questionData.options as string[],
    }).returning();
    return question;
  }

  async updateQuizQuestion(id: string, questionData: Partial<InsertQuizQuestion>): Promise<QuizQuestion> {
    const updateData: any = { ...questionData };
    if (questionData.options) {
      updateData.options = questionData.options as string[];
    }
    const [question] = await db
      .update(quizQuestions)
      .set(updateData)
      .where(eq(quizQuestions.id, id))
      .returning();
    return question;
  }

  async deleteQuizQuestion(id: string): Promise<void> {
    await db.delete(quizQuestions).where(eq(quizQuestions.id, id));
  }

  async getQuizQuestionsByIds(questionIds: string[]): Promise<QuizQuestion[]> {
    if (questionIds.length === 0) return [];
    return await db
      .select()
      .from(quizQuestions)
      .where(inArray(quizQuestions.id, questionIds));
  }

  async getAllQuizQuestions(): Promise<QuizQuestion[]> {
    return await db.select().from(quizQuestions);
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
      // Check if this is a new completion (wasn't completed before, now is)
      const wasCompleted = existing.isCompleted;
      const nowCompleted = progressData.isCompleted;
      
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
      
      // Award XP if this is a new completion
      if (!wasCompleted && nowCompleted) {
        await this.awardXP(
          progressData.userId,
          XP_REWARDS.LESSON_COMPLETE,
          'lesson_complete',
          progressData.lessonId,
          'Completed lesson'
        );
        // Check for badges
        await this.checkAndAwardBadges(progressData.userId);
      }
      
      return progress;
    } else {
      // Create new progress
      const [progress] = await db
        .insert(lessonProgress)
        .values(progressData)
        .returning();
      
      // Award XP if completed on first save
      if (progressData.isCompleted) {
        await this.awardXP(
          progressData.userId,
          XP_REWARDS.LESSON_COMPLETE,
          'lesson_complete',
          progressData.lessonId,
          'Completed lesson'
        );
        // Check for badges
        await this.checkAndAwardBadges(progressData.userId);
      }
      
      return progress;
    }
  }

  // Quiz attempt operations
  async createQuizAttempt(attemptData: InsertQuizAttempt): Promise<QuizAttempt> {
    const [attempt] = await db.insert(quizAttempts).values(attemptData).returning();
    
    // Award XP for quiz attempts
    if (attemptData.passed) {
      // Check if perfect score (100%)
      const scorePercentage = (attemptData.score / attemptData.totalQuestions) * 100;
      const isPerfect = scorePercentage === 100;
      
      const xpAmount = isPerfect ? XP_REWARDS.QUIZ_PERFECT : XP_REWARDS.QUIZ_PASS;
      
      await this.awardXP(
        attemptData.userId,
        xpAmount,
        isPerfect ? 'quiz_perfect' : 'quiz_pass',
        attemptData.quizId,
        `Quiz ${isPerfect ? 'perfect score' : 'passed'} - ${scorePercentage.toFixed(0)}%`
      );
      
      // Check for badges
      await this.checkAndAwardBadges(attemptData.userId);
    }
    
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

  async getUserRecentActivity(userId: string, limit: number = 8): Promise<Array<{ type: string; label: string; timestamp: Date }>> {
    const activities: Array<{ type: string; label: string; timestamp: Date }> = [];

    const completedLessons = await db
      .select({
        lessonTitle: lessons.title,
        completedAt: lessonProgress.completedAt,
      })
      .from(lessonProgress)
      .innerJoin(lessons, eq(lessonProgress.lessonId, lessons.id))
      .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.isCompleted, true)))
      .orderBy(desc(lessonProgress.completedAt))
      .limit(limit);

    for (const lp of completedLessons) {
      if (lp.completedAt) {
        activities.push({
          type: 'lesson',
          label: `Completed "${lp.lessonTitle}"`,
          timestamp: lp.completedAt,
        });
      }
    }

    const recentQuizAttempts = await db
      .select({
        quizTitle: quizzes.title,
        score: quizAttempts.score,
        totalQuestions: quizAttempts.totalQuestions,
        passed: quizAttempts.passed,
        attemptedAt: quizAttempts.attemptedAt,
      })
      .from(quizAttempts)
      .innerJoin(quizzes, eq(quizAttempts.quizId, quizzes.id))
      .where(eq(quizAttempts.userId, userId))
      .orderBy(desc(quizAttempts.attemptedAt))
      .limit(limit);

    for (const qa of recentQuizAttempts) {
      const scorePercent = Math.round((qa.score / qa.totalQuestions) * 100);
      activities.push({
        type: 'quiz',
        label: qa.passed ? `Passed "${qa.quizTitle}" (${scorePercent}%)` : `Attempted "${qa.quizTitle}" (${scorePercent}%)`,
        timestamp: qa.attemptedAt,
      });
    }

    const recentSubmissions = await db
      .select({
        assignmentTitle: assignments.title,
        submittedAt: assignmentSubmissions.submittedAt,
      })
      .from(assignmentSubmissions)
      .innerJoin(assignments, eq(assignmentSubmissions.assignmentId, assignments.id))
      .where(eq(assignmentSubmissions.userId, userId))
      .orderBy(desc(assignmentSubmissions.submittedAt))
      .limit(limit);

    for (const sub of recentSubmissions) {
      activities.push({
        type: 'assignment',
        label: `Submitted "${sub.assignmentTitle}"`,
        timestamp: sub.submittedAt,
      });
    }

    activities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    return activities.slice(0, limit);
  }

  async resetPaperTradingPortfolio(portfolioId: string, userId: string): Promise<void> {
    const portfolio = await db
      .select()
      .from(paperTradingPortfolios)
      .where(and(eq(paperTradingPortfolios.id, portfolioId), eq(paperTradingPortfolios.userId, userId)))
      .limit(1);

    if (!portfolio.length) {
      throw new Error("Portfolio not found");
    }

    await db.delete(paperTradingHoldings).where(eq(paperTradingHoldings.portfolioId, portfolioId));
    await db.delete(paperTradingTransactions).where(eq(paperTradingTransactions.portfolioId, portfolioId));
    await db.update(paperTradingPortfolios)
      .set({
        currentBalance: '10000',
        totalValue: '10000',
        returnPercentage: '0',
        updatedAt: new Date(),
      })
      .where(eq(paperTradingPortfolios.id, portfolioId));
  }

  // Leaderboard operations
  async getTopXPEarners(limit: number): Promise<Array<{ user: User; stats: UserStats }>> {
    const results = await db
      .select({
        user: users,
        stats: userStats,
      })
      .from(userStats)
      .innerJoin(users, eq(userStats.userId, users.id))
      .where(eq(users.isAdmin, false))
      .orderBy(desc(userStats.totalXP))
      .limit(limit);

    return results.map(r => ({
      user: r.user,
      stats: r.stats,
    }));
  }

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
    
    // Calculate XP based on assignment type and score
    let xpAmount = XP_REWARDS.ASSIGNMENT_SUBMIT;
    let xpDescription = 'Submitted assignment';
    
    // For interactive assignments with scores, award bonus XP based on performance
    if (submissionData.score !== undefined && submissionData.score !== null && 
        submissionData.maxScore !== undefined && submissionData.maxScore !== null && 
        submissionData.maxScore > 0) {
      const scorePercentage = (submissionData.score / submissionData.maxScore) * 100;
      
      if (scorePercentage === 100) {
        // Perfect score: bonus 150 XP (total 300 XP)
        xpAmount = XP_REWARDS.ASSIGNMENT_SUBMIT + 150;
        xpDescription = `Assignment perfect score - ${scorePercentage.toFixed(0)}%`;
      } else if (scorePercentage >= 90) {
        // Excellent: bonus 100 XP (total 250 XP)
        xpAmount = XP_REWARDS.ASSIGNMENT_SUBMIT + 100;
        xpDescription = `Assignment excellent score - ${scorePercentage.toFixed(0)}%`;
      } else if (scorePercentage >= 75) {
        // Good: bonus 50 XP (total 200 XP)
        xpAmount = XP_REWARDS.ASSIGNMENT_SUBMIT + 50;
        xpDescription = `Assignment good score - ${scorePercentage.toFixed(0)}%`;
      } else {
        xpDescription = `Assignment submitted - ${scorePercentage.toFixed(0)}%`;
      }
    }
    
    // Award XP for assignment submission
    await this.awardXP(
      submissionData.userId,
      xpAmount,
      'assignment_submit',
      submissionData.assignmentId,
      xpDescription
    );
    
    // Check for badges
    await this.checkAndAwardBadges(submissionData.userId);
    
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

  async deleteChapter(id: string): Promise<void> {
    await db.delete(chapters).where(eq(chapters.id, id));
  }

  async updateAssignment(id: string, assignmentData: Partial<InsertAssignment>): Promise<Assignment> {
    const [assignment] = await db
      .update(assignments)
      .set(assignmentData)
      .where(eq(assignments.id, id))
      .returning();
    return assignment;
  }

  async deleteAssignment(id: string): Promise<void> {
    await db.delete(assignments).where(eq(assignments.id, id));
  }

  async getAssignmentsByLesson(lessonId: string): Promise<Assignment[]> {
    return await db
      .select()
      .from(assignments)
      .where(eq(assignments.lessonId, lessonId))
      .orderBy(assignments.orderIndex);
  }

  async reorderChapters(orderedChapterIds: string[]): Promise<void> {
    await db.transaction(async (tx) => {
      for (let i = 0; i < orderedChapterIds.length; i++) {
        await tx
          .update(chapters)
          .set({ 
            orderIndex: i,
            weekNumber: i + 1
          })
          .where(eq(chapters.id, orderedChapterIds[i]));
      }
    });
  }

  async reorderLessons(chapterId: string, orderedLessonIds: string[]): Promise<void> {
    await db.transaction(async (tx) => {
      for (let i = 0; i < orderedLessonIds.length; i++) {
        await tx
          .update(lessons)
          .set({ orderIndex: i })
          .where(eq(lessons.id, orderedLessonIds[i]));
      }
    });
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
          quiz: q.quiz,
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

        // Get pending assignments count for this student
        const [pendingCount] = await db
          .select({ count: sql<number>`count(*)::int` })
          .from(assignmentSubmissions)
          .where(
            and(
              eq(assignmentSubmissions.userId, user.id),
              eq(assignmentSubmissions.status, 'submitted')
            )
          );

        return {
          ...user,
          progress,
          lessonsCompleted,
          totalLessons,
          quizAverage: Math.round(Number(stats?.averageQuizScore) || 0),
          currentStreak: stats?.currentStreak || 0,
          pendingAssignments: pendingCount?.count || 0,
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

  // Analytics operations
  async getPendingAssignments(): Promise<any[]> {
    const submissions = await db
      .select({
        id: assignmentSubmissions.id,
        content: assignmentSubmissions.content,
        submittedAt: assignmentSubmissions.submittedAt,
        assignmentId: assignmentSubmissions.assignmentId,
        userId: assignmentSubmissions.userId,
        assignmentTitle: assignments.title,
        studentFirstName: users.firstName,
        studentLastName: users.lastName,
        studentEmail: users.email,
      })
      .from(assignmentSubmissions)
      .leftJoin(assignments, eq(assignmentSubmissions.assignmentId, assignments.id))
      .leftJoin(users, eq(assignmentSubmissions.userId, users.id))
      .where(eq(assignmentSubmissions.status, 'submitted'))
      .orderBy(desc(assignmentSubmissions.submittedAt));

    return submissions.map(s => ({
      id: s.id,
      content: s.content,
      submittedAt: s.submittedAt,
      assignmentId: s.assignmentId,
      assignmentTitle: s.assignmentTitle,
      studentName: `${s.studentFirstName} ${s.studentLastName}`,
      studentEmail: s.studentEmail,
    }));
  }

  async getProgressAnalytics(): Promise<any> {
    const enrolledUsers = await db
      .select({
        user: users,
        enrollment: enrollments,
        stats: userStats,
      })
      .from(enrollments)
      .leftJoin(users, eq(enrollments.userId, users.id))
      .leftJoin(userStats, eq(users.id, userStats.userId))
      .where(eq(enrollments.status, 'active'));

    // Get all lessons for total count
    const allLessons = await db.select().from(lessons);
    const totalLessons = allLessons.length;

    const studentsWithProgress = await Promise.all(
      enrolledUsers.map(async ({ user, stats }) => {
        if (!user) return null;

        // Get completed lessons
        const progress = await db
          .select()
          .from(lessonProgress)
          .where(eq(lessonProgress.userId, user.id));
        
        const completedLessons = progress.filter(p => p.isCompleted).length;
        const progressPercentage = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

        // Get average quiz score
        const attempts = await db
          .select()
          .from(quizAttempts)
          .where(eq(quizAttempts.userId, user.id));
        
        const avgQuizScore = attempts.length > 0
          ? Math.round(attempts.reduce((sum, a) => sum + (a.score / a.totalQuestions) * 100, 0) / attempts.length)
          : 0;

        // Check last activity (from lesson progress or quiz attempts)
        const lastActivityDate = [...progress.map(p => p.completedAt), ...attempts.map(a => a.attemptedAt)]
          .filter(Boolean)
          .sort((a: any, b: any) => b.getTime() - a.getTime())[0];

        const daysSinceActivity = lastActivityDate
          ? Math.floor((Date.now() - lastActivityDate.getTime()) / (1000 * 60 * 60 * 24))
          : 999;

        return {
          id: user.id,
          name: `${user.firstName} ${user.lastName}`,
          email: user.email,
          progress: progressPercentage,
          quizAverage: avgQuizScore,
          daysSinceActivity,
        };
      })
    );

    const validStudents = studentsWithProgress.filter(Boolean);

    return {
      strugglingStudents: validStudents.filter(s => s!.progress < 40 || s!.quizAverage < 60),
      inactiveStudents: validStudents.filter(s => s!.daysSinceActivity > 7),
      onTrackStudents: validStudents.filter(s => s!.progress >= 60 && s!.quizAverage >= 60),
    };
  }

  async getQuizAnalytics(): Promise<any> {
    // Get all quiz attempts
    const attempts = await db
      .select({
        attempt: quizAttempts,
        quiz: quizzes,
        user: users,
      })
      .from(quizAttempts)
      .leftJoin(quizzes, eq(quizAttempts.quizId, quizzes.id))
      .leftJoin(users, eq(quizAttempts.userId, users.id));

    const avgScore = attempts.length > 0
      ? Math.round(attempts.reduce((sum, a) => sum + (a.attempt.score / a.attempt.totalQuestions) * 100, 0) / attempts.length)
      : 0;

    // Group by user to find high performers and those needing improvement
    const userScores = new Map<string, number[]>();
    attempts.forEach(({ attempt, user }) => {
      if (user) {
        const scores = userScores.get(user.id) || [];
        scores.push((attempt.score / attempt.totalQuestions) * 100);
        userScores.set(user.id, scores);
      }
    });

    const userAverages = Array.from(userScores.entries()).map(([userId, scores]) => ({
      userId,
      average: scores.reduce((sum, s) => sum + s, 0) / scores.length,
    }));

    const highPerformers = userAverages.filter(u => u.average >= 80).length;
    const needsImprovement = userAverages.filter(u => u.average < 60).length;

    // Get quiz breakdown by quiz
    const quizBreakdown = await Promise.all(
      (await db.select().from(quizzes)).map(async (quiz) => {
        const quizAttempts = attempts.filter(a => a.quiz?.id === quiz.id);
        const quizAvg = quizAttempts.length > 0
          ? Math.round(quizAttempts.reduce((sum, a) => sum + (a.attempt.score / a.attempt.totalQuestions) * 100, 0) / quizAttempts.length)
          : 0;
        
        return {
          id: quiz.id,
          title: quiz.title,
          averageScore: quizAvg,
        };
      })
    );

    return {
      averageScore: avgScore,
      highPerformers,
      needsImprovement,
      quizBreakdown: quizBreakdown.filter(q => q.averageScore > 0),
    };
  }

  async getEngagementAnalytics(): Promise<any> {
    const allStudents = await db
      .select({
        user: users,
        stats: userStats,
      })
      .from(users)
      .leftJoin(userStats, eq(users.id, userStats.userId))
      .where(eq(users.isAdmin, false));

    const avgEngagementScore = allStudents.length > 0
      ? Math.round(allStudents.reduce((sum, s) => sum + (s.stats?.consistencyScore || 0), 0) / allStudents.length)
      : 0;

    // Check activity in last 7 days
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const activeThisWeek = await Promise.all(
      allStudents.map(async ({ user }) => {
        if (!user) return false;
        
        const recentProgress = await db
          .select()
          .from(lessonProgress)
          .where(eq(lessonProgress.userId, user.id));
        
        const hasRecentActivity = recentProgress.some(p => p.completedAt && p.completedAt >= sevenDaysAgo);
        return hasRecentActivity;
      })
    );

    const avgStreak = allStudents.length > 0
      ? Math.round(allStudents.reduce((sum, s) => sum + (s.stats?.currentStreak || 0), 0) / allStudents.length)
      : 0;

    return {
      avgEngagementScore,
      activeThisWeek: activeThisWeek.filter(Boolean).length,
      avgStreak,
    };
  }

  // XP and Gamification operations
  async awardXP(
    userId: string,
    amount: number,
    source: string,
    sourceId?: string,
    description?: string
  ): Promise<{ xpAwarded: number; newLevel: number; leveledUp: boolean }> {
    // Check for active XP multipliers before awarding
    const activeMultipliers = await this.getActiveMultipliers();
    
    // Map source to multiplier type
    const sourceToType: Record<string, string> = {
      'lesson_complete': 'lesson',
      'quiz_pass': 'quiz',
      'quiz_perfect': 'quiz',
      'weekly_challenge': 'challenge',
    };
    
    const sourceType = sourceToType[source] || source;
    
    // Find applicable multiplier (global or specific type)
    const applicableMultiplier = activeMultipliers.find(
      m => m.type === 'global' || m.type === sourceType
    );
    
    let finalAmount = amount;
    let appliedMultiplier = 1;
    
    if (applicableMultiplier) {
      appliedMultiplier = applicableMultiplier.multiplier;
      finalAmount = Math.floor(amount * appliedMultiplier);
    }
    
    // Execute all XP award operations in a transaction for consistency
    return await db.transaction(async (tx) => {
      // Lock the row with SELECT FOR UPDATE to prevent duplicate level-up events
      const [stats] = await tx
        .select()
        .from(userStats)
        .where(eq(userStats.userId, userId))
        .for('update');
      
      if (!stats) {
        // Create stats if doesn't exist, then retry award
        await tx.insert(userStats).values({ userId });
        return await this.awardXP(userId, amount, source, sourceId, description);
      }

      const oldLevel = stats.currentLevel;
      const oldTotalXP = stats.totalXP;

      // Atomic XP increment using SQL to prevent race conditions
      const [updatedStats] = await tx
        .update(userStats)
        .set({
          totalXP: sql`${userStats.totalXP} + ${finalAmount}`,
          updatedAt: new Date(),
        })
        .where(eq(userStats.userId, userId))
        .returning();

      // Calculate new level based on updated XP
      const newTotalXP = updatedStats.totalXP;
      const newLevel = calculateLevel(newTotalXP);
      const leveledUp = newLevel > oldLevel;

      // Update level if it changed
      if (leveledUp) {
        await tx
          .update(userStats)
          .set({
            currentLevel: newLevel,
            updatedAt: new Date(),
          })
          .where(eq(userStats.userId, userId));
      }

      // Create XP transaction record (will rollback with stats update if this fails)
      const finalDescription = appliedMultiplier > 1 
        ? `${description || `Earned ${amount} XP from ${source}`} (${appliedMultiplier}x multiplier = ${finalAmount} XP)`
        : description || `Earned ${finalAmount} XP from ${source}`;
      
      await tx.insert(xpTransactions).values({
        userId,
        amount: finalAmount,
        source,
        sourceId,
        description: finalDescription,
      });

      return {
        xpAwarded: finalAmount,
        newLevel,
        leveledUp,
      };
    });
  }

  async getXPTransactions(userId: string, limit: number = 50): Promise<any[]> {
    return await db
      .select()
      .from(xpTransactions)
      .where(eq(xpTransactions.userId, userId))
      .orderBy(desc(xpTransactions.createdAt))
      .limit(limit);
  }

  async checkAndAwardBadges(userId: string): Promise<any[]> {
    const stats = await this.getUserStats(userId);
    if (!stats) return [];

    const allBadges = await this.getAllBadges();
    const userBadgeRecords = await this.getUserBadges(userId);
    const earnedBadgeIds = new Set(userBadgeRecords.map((ub: any) => ub.badgeId));
    const newlyEarnedBadges: any[] = [];

    for (const badge of allBadges) {
      if (earnedBadgeIds.has(badge.id)) continue;

      const requirement = JSON.parse(badge.requirement);
      let earned = false;

      // Check badge requirements
      if (requirement.type === 'streak' && stats.currentStreak >= requirement.value) {
        earned = true;
      } else if (requirement.type === 'total_lessons' && stats.totalLessonsCompleted >= requirement.value) {
        earned = true;
      } else if (requirement.type === 'quiz_average' && Number(stats.averageQuizScore) >= requirement.value) {
        earned = true;
      } else if (requirement.type === 'level' && stats.currentLevel >= requirement.value) {
        earned = true;
      }

      if (earned) {
        // Award the badge
        await db.insert(userBadges).values({
          userId,
          badgeId: badge.id,
        });

        // Award bonus XP for earning badge
        if (badge.xpReward > 0) {
          await this.awardXP(userId, badge.xpReward, 'badge_earned', badge.id, `Earned badge: ${badge.name}`);
        }

        newlyEarnedBadges.push(badge);
      }
    }

    return newlyEarnedBadges;
  }

  async createBadge(badgeData: any): Promise<any> {
    const [badge] = await db.insert(badges).values(badgeData).returning();
    return badge;
  }

  async getAllBadges(): Promise<any[]> {
    return await db.select().from(badges).where(eq(badges.isActive, true));
  }

  async getUserBadges(userId: string): Promise<any[]> {
    return await db
      .select({
        id: userBadges.id,
        userId: userBadges.userId,
        badgeId: userBadges.badgeId,
        earnedAt: userBadges.earnedAt,
        badge: badges,
      })
      .from(userBadges)
      .leftJoin(badges, eq(userBadges.badgeId, badges.id))
      .where(eq(userBadges.userId, userId))
      .orderBy(desc(userBadges.earnedAt));
  }

  async getRecentBadgeUnlocks(limit: number): Promise<Array<{ user: User; badge: any; earnedAt: Date }>> {
    const results = await db
      .select({
        user: users,
        badge: badges,
        earnedAt: userBadges.earnedAt,
      })
      .from(userBadges)
      .innerJoin(users, eq(userBadges.userId, users.id))
      .innerJoin(badges, eq(userBadges.badgeId, badges.id))
      .where(eq(users.isAdmin, false))
      .orderBy(desc(userBadges.earnedAt))
      .limit(limit);
    return results;
  }

  async getCourseCompleters(courseId: string, limit: number): Promise<Array<{ user: User; completedAt: Date; stats: UserStats }>> {
    const allChapters = await this.getChaptersByCourse(courseId);
    const chapterIds = allChapters.map(ch => ch.id);
    
    if (chapterIds.length === 0) {
      return [];
    }
    
    const requiredLessons = 60;
    
    const completersQuery = await db
      .select({
        user: users,
        stats: userStats,
        completedLessons: sql<number>`count(distinct ${lessonProgress.lessonId})`.as('completed_lessons'),
        lastCompletedAt: sql<Date>`max(${lessonProgress.completedAt})`.as('last_completed_at'),
      })
      .from(enrollments)
      .innerJoin(users, eq(enrollments.userId, users.id))
      .innerJoin(userStats, eq(users.id, userStats.userId))
      .leftJoin(lessonProgress, and(
        eq(users.id, lessonProgress.userId),
        eq(lessonProgress.isCompleted, true)
      ))
      .leftJoin(lessons, eq(lessonProgress.lessonId, lessons.id))
      .leftJoin(chapters, eq(lessons.chapterId, chapters.id))
      .where(
        and(
          eq(enrollments.courseId, courseId),
          eq(enrollments.status, 'active'),
          eq(users.isAdmin, false),
          eq(chapters.courseId, courseId)
        )
      )
      .groupBy(users.id, userStats.id)
      .having(sql`count(distinct ${lessonProgress.lessonId}) >= ${requiredLessons}`)
      .orderBy(desc(sql`max(${lessonProgress.completedAt})`))
      .limit(limit);

    return completersQuery.map(row => ({
      user: row.user,
      completedAt: row.lastCompletedAt,
      stats: row.stats,
    }));
  }

  async getStudyBuddies(userId: string, courseId: string, limit: number): Promise<Array<{ user: User; stats: UserStats; completedLessons: number; progressMatch: number }>> {
    const myProgress = await db
      .select({
        completedLessons: sql<number>`count(distinct ${lessonProgress.lessonId})`.as('completed_lessons'),
      })
      .from(lessonProgress)
      .leftJoin(lessons, eq(lessonProgress.lessonId, lessons.id))
      .leftJoin(chapters, eq(lessons.chapterId, chapters.id))
      .where(
        and(
          eq(lessonProgress.userId, userId),
          eq(lessonProgress.isCompleted, true),
          eq(chapters.courseId, courseId)
        )
      )
      .then(result => Number(result[0]?.completedLessons || 0));

    const allChapters = await this.getChaptersByCourse(courseId);
    const chapterIds = allChapters.map(ch => ch.id);
    
    if (chapterIds.length === 0) {
      return [];
    }

    const buddies = await db
      .select({
        user: users,
        stats: userStats,
        completedLessons: sql<number>`count(distinct ${lessons.id})`.as('completed_lessons'),
      })
      .from(enrollments)
      .innerJoin(users, eq(enrollments.userId, users.id))
      .innerJoin(userStats, eq(users.id, userStats.userId))
      .leftJoin(lessonProgress, and(
        eq(users.id, lessonProgress.userId),
        eq(lessonProgress.isCompleted, true)
      ))
      .leftJoin(lessons, and(
        eq(lessonProgress.lessonId, lessons.id),
        inArray(lessons.chapterId, chapterIds)
      ))
      .leftJoin(chapters, eq(lessons.chapterId, chapters.id))
      .where(
        and(
          eq(enrollments.courseId, courseId),
          eq(enrollments.status, 'active'),
          eq(users.isAdmin, false),
          not(eq(users.id, userId))
        )
      )
      .groupBy(users.id, userStats.id)
      .orderBy(sql`abs(count(distinct ${lessons.id}) - ${myProgress})`)
      .limit(limit);

    return buddies.map(row => {
      const buddyProgress = Number(row.completedLessons);
      const progressDiff = Math.abs(buddyProgress - myProgress);
      const progressMatch = Math.max(0, 100 - progressDiff);
      
      return {
        user: row.user,
        stats: row.stats,
        completedLessons: buddyProgress,
        progressMatch,
      };
    });
  }

  async getUserPercentileRank(userId: string): Promise<{ percentile: number; rank: number; totalStudents: number; userXP: number }> {
    const userStatsData = await this.getUserStats(userId);
    if (!userStatsData) {
      return { percentile: 0, rank: 0, totalStudents: 0, userXP: 0 };
    }

    const userXP = userStatsData.totalXP;

    // Get user's most recent enrollment to ensure we use the active course
    const [userEnrollment] = await db
      .select()
      .from(enrollments)
      .where(eq(enrollments.userId, userId))
      .orderBy(desc(enrollments.enrolledAt))
      .limit(1);

    if (!userEnrollment) {
      return { percentile: 0, rank: 1, totalStudents: 1, userXP };
    }

    // Calculate user's current week in the course
    const now = Date.now();
    const daysSinceEnrollment = Math.floor(
      (now - userEnrollment.enrolledAt.getTime()) / (1000 * 60 * 60 * 24)
    );
    const userWeek = Math.floor(daysSinceEnrollment / 7) + 1;

    // Define cohort range (±1 week for fairness)
    const weekRangeStart = Math.max(1, userWeek - 1);
    const weekRangeEnd = userWeek + 1;

    // Get cohort students by computing week number in SQL for precise filtering
    const cohortStudents = await db
      .select({
        userId: users.id,
        totalXP: userStats.totalXP,
        // Compute week number in SQL: FLOOR((now - enrolled_at) / (7 days)) + 1
        week: sql<number>`FLOOR((EXTRACT(EPOCH FROM NOW()) - EXTRACT(EPOCH FROM ${enrollments.enrolledAt})) / (7 * 24 * 60 * 60)) + 1`,
      })
      .from(users)
      .innerJoin(userStats, eq(userStats.userId, users.id))
      .innerJoin(enrollments, eq(enrollments.userId, users.id))
      .where(
        and(
          eq(users.isAdmin, false),
          eq(enrollments.courseId, userEnrollment.courseId),
          // Filter by computed week number to ensure exact ±1 week range
          sql`FLOOR((EXTRACT(EPOCH FROM NOW()) - EXTRACT(EPOCH FROM ${enrollments.enrolledAt})) / (7 * 24 * 60 * 60)) + 1 >= ${weekRangeStart}`,
          sql`FLOOR((EXTRACT(EPOCH FROM NOW()) - EXTRACT(EPOCH FROM ${enrollments.enrolledAt})) / (7 * 24 * 60 * 60)) + 1 <= ${weekRangeEnd}`
        )
      );

    const totalStudents = cohortStudents.length;

    if (totalStudents === 0) {
      return { percentile: 0, rank: 1, totalStudents: 0, userXP };
    }

    // Count students in cohort with higher XP
    const studentsWithHigherXP = cohortStudents.filter(
      student => student.totalXP > userXP
    ).length;

    const rank = studentsWithHigherXP + 1;
    const percentile = Math.round((1 - (rank / totalStudents)) * 100);

    return {
      percentile,
      rank,
      totalStudents,
      userXP,
    };
  }

  // Assessment operations
  async getAssessmentsByCourse(courseId: string): Promise<Assessment[]> {
    return db
      .select()
      .from(assessments)
      .where(and(eq(assessments.courseId, courseId), eq(assessments.isPublished, true)))
      .orderBy(assessments.type);
  }

  async getAssessmentById(assessmentId: string): Promise<Assessment | undefined> {
    const [assessment] = await db
      .select()
      .from(assessments)
      .where(eq(assessments.id, assessmentId));
    return assessment;
  }

  async getAssessmentQuestions(assessmentId: string): Promise<AssessmentQuestion[]> {
    return db
      .select()
      .from(assessmentQuestions)
      .where(eq(assessmentQuestions.assessmentId, assessmentId))
      .orderBy(assessmentQuestions.orderIndex);
  }

  async createAssessmentAttempt(attempt: InsertAssessmentAttempt): Promise<AssessmentAttempt> {
    const [newAttempt] = await db
      .insert(assessmentAttempts)
      .values(attempt)
      .returning();
    return newAttempt;
  }

  async createAssessmentAnswer(answer: InsertAssessmentAnswer): Promise<AssessmentAnswer> {
    const [newAnswer] = await db
      .insert(assessmentAnswers)
      .values(answer)
      .returning();
    return newAnswer;
  }

  async getUserAssessmentAttempts(userId: string): Promise<Array<AssessmentAttempt & { assessment: Assessment }>> {
    const attempts = await db
      .select({
        attempt: assessmentAttempts,
        assessment: assessments,
      })
      .from(assessmentAttempts)
      .innerJoin(assessments, eq(assessmentAttempts.assessmentId, assessments.id))
      .where(eq(assessmentAttempts.userId, userId))
      .orderBy(desc(assessmentAttempts.attemptedAt));

    return attempts.map(row => ({ ...row.attempt, assessment: row.assessment }));
  }

  async getUserAssessmentHistory(userId: string, courseId: string): Promise<{ preAssessment?: AssessmentAttempt; postAssessment?: AssessmentAttempt }> {
    const courseAssessments = await this.getAssessmentsByCourse(courseId);
    const preAssessmentId = courseAssessments.find(a => a.type === 'pre')?.id;
    const postAssessmentId = courseAssessments.find(a => a.type === 'post')?.id;

    let preAssessment: AssessmentAttempt | undefined;
    let postAssessment: AssessmentAttempt | undefined;

    if (preAssessmentId) {
      const [attempt] = await db
        .select()
        .from(assessmentAttempts)
        .where(and(
          eq(assessmentAttempts.userId, userId),
          eq(assessmentAttempts.assessmentId, preAssessmentId)
        ))
        .orderBy(desc(assessmentAttempts.attemptedAt))
        .limit(1);
      preAssessment = attempt;
    }

    if (postAssessmentId) {
      const [attempt] = await db
        .select()
        .from(assessmentAttempts)
        .where(and(
          eq(assessmentAttempts.userId, userId),
          eq(assessmentAttempts.assessmentId, postAssessmentId)
        ))
        .orderBy(desc(assessmentAttempts.attemptedAt))
        .limit(1);
      postAssessment = attempt;
    }

    return { preAssessment, postAssessment };
  }

  // Early Unlock operations
  async checkEarlyUnlockEligibility(userId: string, nextChapterId: string): Promise<{ eligible: boolean; reason: string; progress: { lessonsCompleted: number; totalLessons: number; avgQuizScore: number } }> {
    // Get the target chapter
    const targetChapter = await this.getChapter(nextChapterId);
    if (!targetChapter) {
      return {
        eligible: false,
        reason: "Chapter not found",
        progress: { lessonsCompleted: 0, totalLessons: 0, avgQuizScore: 0 }
      };
    }

    // Cannot unlock Week 1 early (it's the first chapter)
    if (targetChapter.weekNumber === 1) {
      return {
        eligible: false,
        reason: "This is the first chapter - cannot be unlocked early",
        progress: { lessonsCompleted: 0, totalLessons: 0, avgQuizScore: 0 }
      };
    }

    // To unlock Week N early, you need 100% on Week N-1's Weekly Challenge
    const requiredWeekNumber = targetChapter.weekNumber - 1;

    // Find ALL weekly challenges for the required week (could be from any year)
    const previousWeekChallenges = await db
      .select()
      .from(weeklyChallenges)
      .where(eq(weeklyChallenges.weekNumber, requiredWeekNumber))
      .orderBy(desc(weeklyChallenges.year));

    if (previousWeekChallenges.length === 0) {
      return {
        eligible: false,
        reason: `No Weekly Challenge found for Week ${requiredWeekNumber}`,
        progress: { lessonsCompleted: 0, totalLessons: 0, avgQuizScore: 0 }
      };
    }

    // Check if user has completed ANY of these weekly challenges
    // (supports cross-year cohorts and challenge retakes)
    const challengeAttempts = await db
      .select()
      .from(weeklyChallengeAttempts)
      .where(
        and(
          eq(weeklyChallengeAttempts.userId, userId),
          inArray(weeklyChallengeAttempts.challengeId, previousWeekChallenges.map(c => c.id))
        )
      )
      .orderBy(desc(weeklyChallengeAttempts.attemptedAt));

    const challengeAttempt = challengeAttempts[0];

    if (!challengeAttempt) {
      return {
        eligible: false,
        reason: `Complete Week ${requiredWeekNumber} Weekly Challenge to unlock Week ${targetChapter.weekNumber} early`,
        progress: { lessonsCompleted: 0, totalLessons: 0, avgQuizScore: 0 }
      };
    }

    // Check if the score was 100% perfect
    const scorePercentage = (challengeAttempt.score / challengeAttempt.totalQuestions) * 100;
    const isPerfect = challengeAttempt.score === challengeAttempt.totalQuestions;

    if (!isPerfect) {
      return {
        eligible: false,
        reason: `Week ${requiredWeekNumber} Weekly Challenge requires 100% perfect score to unlock early (current: ${scorePercentage.toFixed(0)}%)`,
        progress: { lessonsCompleted: 0, totalLessons: 0, avgQuizScore: scorePercentage }
      };
    }

    return {
      eligible: true,
      reason: `Perfect score on Week ${requiredWeekNumber} Weekly Challenge! You can unlock Week ${targetChapter.weekNumber} early.`,
      progress: { lessonsCompleted: 1, totalLessons: 1, avgQuizScore: 100 }
    };
  }

  async unlockChapterEarly(userId: string, chapterId: string): Promise<void> {
    // Get user's enrollment
    const enrollmentsList = await this.getUserEnrollments(userId);
    if (enrollmentsList.length === 0) {
      throw new Error("User not enrolled in any course");
    }

    const enrollment = enrollmentsList[0];

    // Get current early unlocked chapters
    const currentUnlocked = enrollment.earlyUnlockedChapters || [];

    // Add chapter if not already unlocked
    if (!currentUnlocked.includes(chapterId)) {
      await db
        .update(enrollments)
        .set({
          earlyUnlockedChapters: [...currentUnlocked, chapterId]
        })
        .where(eq(enrollments.id, enrollment.id));
    }
  }

  async getEarlyUnlockedChapters(userId: string): Promise<string[]> {
    const enrollmentsList = await this.getUserEnrollments(userId);
    if (enrollmentsList.length === 0) {
      return [];
    }
    return enrollmentsList[0].earlyUnlockedChapters || [];
  }

  // XP Multiplier operations
  async getActiveMultipliers(): Promise<XPMultiplier[]> {
    const now = new Date();
    return db
      .select()
      .from(xpMultipliers)
      .where(
        and(
          eq(xpMultipliers.isActive, true),
          sql`${xpMultipliers.startsAt} <= ${now}`,
          sql`${xpMultipliers.endsAt} >= ${now}`
        )
      )
      .orderBy(desc(xpMultipliers.multiplier));
  }

  async getAllMultipliers(): Promise<XPMultiplier[]> {
    return db
      .select()
      .from(xpMultipliers)
      .orderBy(desc(xpMultipliers.createdAt));
  }

  async createMultiplier(multiplier: InsertXPMultiplier): Promise<XPMultiplier> {
    const [newMultiplier] = await db
      .insert(xpMultipliers)
      .values(multiplier)
      .returning();
    return newMultiplier;
  }

  async deactivateMultiplier(multiplierId: string): Promise<void> {
    await db
      .update(xpMultipliers)
      .set({ isActive: false })
      .where(eq(xpMultipliers.id, multiplierId));
  }

  async getActiveWeeklyChallenge(): Promise<any | undefined> {
    const now = new Date();
    const [challenge] = await db
      .select()
      .from(weeklyChallenges)
      .where(
        and(
          eq(weeklyChallenges.isActive, true),
          sql`${weeklyChallenges.startsAt} <= ${now}`,
          sql`${weeklyChallenges.endsAt} >= ${now}`
        )
      )
      .orderBy(desc(weeklyChallenges.createdAt))
      .limit(1);
    
    return challenge;
  }

  async getWeeklyChallengeById(challengeId: string): Promise<any | undefined> {
    const [challenge] = await db
      .select()
      .from(weeklyChallenges)
      .where(eq(weeklyChallenges.id, challengeId))
      .limit(1);
    return challenge;
  }

  async createWeeklyChallenge(challengeData: any): Promise<any> {
    const [challenge] = await db.insert(weeklyChallenges).values(challengeData).returning();
    return challenge;
  }

  async submitWeeklyChallengeAttempt(attemptData: any): Promise<any> {
    const [attempt] = await db.insert(weeklyChallengeAttempts).values(attemptData).returning();
    
    // Award XP for the attempt
    await this.awardXP(
      attemptData.userId,
      attemptData.xpEarned,
      'weekly_challenge',
      attemptData.challengeId,
      `Weekly Challenge - Score: ${attemptData.score}/${attemptData.totalQuestions}`
    );

    // Check for badges
    await this.checkAndAwardBadges(attemptData.userId);

    return attempt;
  }

  async getOrCreateWeeklyChallengeForWeek(
    weekNumber: number,
    year: number,
    eligibleQuestionIds: string[]
  ): Promise<any> {
    // Try to find existing challenge for this week
    const [existingChallenge] = await db
      .select()
      .from(weeklyChallenges)
      .where(
        and(
          eq(weeklyChallenges.weekNumber, weekNumber),
          eq(weeklyChallenges.year, year)
        )
      )
      .limit(1);

    if (existingChallenge) {
      return existingChallenge;
    }

    // Create new challenge if none exists
    // Deterministic selection: shuffle using week number as seed
    const shuffled = [...eligibleQuestionIds];
    const seed = weekNumber * year;
    
    // Fisher-Yates shuffle with seeded random
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(this.seededRandom(seed + i) * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    const selectedQuestions = shuffled.slice(0, Math.min(10, shuffled.length));

    // Calculate start/end dates for the week (Monday to Sunday)
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay() + 1); // Monday
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6); // Sunday
    endOfWeek.setHours(23, 59, 59, 999);

    const [challenge] = await db
      .insert(weeklyChallenges)
      .values({
        weekNumber,
        year,
        questionIds: selectedQuestions,
        xpReward: XP_REWARDS.WEEKLY_CHALLENGE,
        bonusXPForPerfect: XP_REWARDS.WEEKLY_CHALLENGE_PERFECT - XP_REWARDS.WEEKLY_CHALLENGE,
        startsAt: startOfWeek,
        endsAt: endOfWeek,
        isActive: true,
      })
      .returning();

    return challenge;
  }

  // Seeded random number generator for deterministic shuffling
  private seededRandom(seed: number): number {
    const x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  }

  async getUserChallengeAttempt(userId: string, challengeId: string): Promise<any | undefined> {
    const [attempt] = await db
      .select()
      .from(weeklyChallengeAttempts)
      .where(
        and(
          eq(weeklyChallengeAttempts.userId, userId),
          eq(weeklyChallengeAttempts.challengeId, challengeId)
        )
      )
      .limit(1);

    return attempt;
  }

  // Paper Trading operations
  async createPortfolio(portfolioData: InsertPaperTradingPortfolio): Promise<PaperTradingPortfolio> {
    const [portfolio] = await db
      .insert(paperTradingPortfolios)
      .values(portfolioData)
      .returning();
    return portfolio;
  }

  async getPortfolio(id: string): Promise<PaperTradingPortfolio | undefined> {
    const [portfolio] = await db
      .select()
      .from(paperTradingPortfolios)
      .where(eq(paperTradingPortfolios.id, id));
    return portfolio;
  }

  async getUserPortfolios(userId: string): Promise<PaperTradingPortfolio[]> {
    return await db
      .select()
      .from(paperTradingPortfolios)
      .where(eq(paperTradingPortfolios.userId, userId))
      .orderBy(desc(paperTradingPortfolios.createdAt));
  }

  async updatePortfolioBalance(
    portfolioId: string,
    newBalance: number,
    newTotalValue: number,
    returnPercentage: number
  ): Promise<void> {
    await db
      .update(paperTradingPortfolios)
      .set({
        currentBalance: newBalance.toString(),
        totalValue: newTotalValue.toString(),
        returnPercentage: returnPercentage.toString(),
        updatedAt: new Date(),
      })
      .where(eq(paperTradingPortfolios.id, portfolioId));
  }

  async createTransaction(transactionData: InsertPaperTradingTransaction): Promise<PaperTradingTransaction> {
    const [transaction] = await db
      .insert(paperTradingTransactions)
      .values(transactionData)
      .returning();
    return transaction;
  }

  async getPortfolioTransactions(portfolioId: string, limit: number = 50): Promise<PaperTradingTransaction[]> {
    return await db
      .select()
      .from(paperTradingTransactions)
      .where(eq(paperTradingTransactions.portfolioId, portfolioId))
      .orderBy(desc(paperTradingTransactions.createdAt))
      .limit(limit);
  }

  async getPortfolioHoldings(portfolioId: string): Promise<PaperTradingHolding[]> {
    return await db
      .select()
      .from(paperTradingHoldings)
      .where(eq(paperTradingHoldings.portfolioId, portfolioId));
  }

  async getHolding(portfolioId: string, symbol: string): Promise<PaperTradingHolding | undefined> {
    const [holding] = await db
      .select()
      .from(paperTradingHoldings)
      .where(
        and(
          eq(paperTradingHoldings.portfolioId, portfolioId),
          eq(paperTradingHoldings.symbol, symbol)
        )
      );
    return holding;
  }

  async createOrUpdateHolding(holdingData: InsertPaperTradingHolding): Promise<PaperTradingHolding> {
    const existing = await this.getHolding(holdingData.portfolioId, holdingData.symbol);

    if (existing) {
      const [updated] = await db
        .update(paperTradingHoldings)
        .set({
          ...holdingData,
          updatedAt: new Date(),
        })
        .where(eq(paperTradingHoldings.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(paperTradingHoldings)
        .values(holdingData)
        .returning();
      return created;
    }
  }

  async updateHoldingPrices(holdingId: string, currentPrice: number): Promise<void> {
    const [holding] = await db
      .select()
      .from(paperTradingHoldings)
      .where(eq(paperTradingHoldings.id, holdingId));

    if (!holding) return;

    const quantity = parseFloat(holding.quantity);
    const averageBuyPrice = parseFloat(holding.averageBuyPrice);
    const currentValue = quantity * currentPrice;
    const profitLoss = currentValue - (quantity * averageBuyPrice);
    const profitLossPercentage = ((profitLoss / (quantity * averageBuyPrice)) * 100);

    await db
      .update(paperTradingHoldings)
      .set({
        currentPrice: currentPrice.toString(),
        currentValue: currentValue.toString(),
        profitLoss: profitLoss.toString(),
        profitLossPercentage: profitLossPercentage.toString(),
        updatedAt: new Date(),
      })
      .where(eq(paperTradingHoldings.id, holdingId));
  }

  // AI Mentor Chat operations
  async createChatMessage(messageData: InsertAIChatMessage): Promise<AIChatMessage> {
    const [message] = await db
      .insert(aiChatMessages)
      .values(messageData)
      .returning();
    return message;
  }

  async getUserChatHistory(userId: string, limit: number = 50): Promise<AIChatMessage[]> {
    return await db
      .select()
      .from(aiChatMessages)
      .where(eq(aiChatMessages.userId, userId))
      .orderBy(desc(aiChatMessages.createdAt))
      .limit(limit);
  }
}

export const storage = new DatabaseStorage();
