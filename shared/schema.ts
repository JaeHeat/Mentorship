import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, decimal, real, json, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

// XP System Constants
export const XP_REWARDS = {
  LESSON_COMPLETE: 100,
  QUIZ_PASS: 200,
  QUIZ_PERFECT: 300, // Bonus for 100% score
  ASSIGNMENT_SUBMIT: 150,
  DAILY_LOGIN: 50,
  STREAK_BONUS_PER_DAY: 25, // Multiplied by streak count
  WEEKLY_CHALLENGE: 500,
  WEEKLY_CHALLENGE_PERFECT: 700, // Total if 100% score
  BADGE_EARNED: 100, // Bonus XP when earning a badge
} as const;

// Level progression (XP required to reach each level)
export const LEVEL_THRESHOLDS = [
  0,      // Level 1
  500,    // Level 2 - Novice Trader
  1200,   // Level 3
  2000,   // Level 4
  3000,   // Level 5 - Junior Analyst
  4500,   // Level 6
  6500,   // Level 7
  9000,   // Level 8
  12000,  // Level 9
  15500,  // Level 10 - Senior Trader
  20000,  // Level 11
  25000,  // Level 12
  30000,  // Level 13
  36000,  // Level 14
  43000,  // Level 15 - Portfolio Manager
  51000,  // Level 16
  60000,  // Level 17
  70000,  // Level 18
  82000,  // Level 19
  95000,  // Level 20 - Crypto Whale
] as const;

export const LEVEL_TITLES = [
  "Novice Trader",        // Levels 1-4
  "Junior Analyst",       // Levels 5-9
  "Senior Trader",        // Levels 10-14
  "Portfolio Manager",    // Levels 15-19
  "Crypto Whale",         // Level 20+
] as const;

export function getLevelTitle(level: number): string {
  if (level <= 4) return LEVEL_TITLES[0];
  if (level <= 9) return LEVEL_TITLES[1];
  if (level <= 14) return LEVEL_TITLES[2];
  if (level <= 19) return LEVEL_TITLES[3];
  return LEVEL_TITLES[4];
}

export function calculateLevel(totalXP: number): number {
  let level = 1;
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (totalXP >= LEVEL_THRESHOLDS[i]) {
      level = i + 1;
      break;
    }
  }
  return level;
}

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Users with Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey(),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  isAdmin: boolean("is_admin").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Course (single course for now)
export const courses = pgTable("courses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  durationWeeks: integer("duration_weeks").notNull().default(12),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Chapters (weeks in the course)
export const chapters = pgTable("chapters", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  courseId: varchar("course_id").notNull().references(() => courses.id, { onDelete: 'cascade' }),
  weekNumber: integer("week_number").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  unlockDelayDays: integer("unlock_delay_days").notNull().default(0),
  orderIndex: integer("order_index").notNull(),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_chapters_course_id").on(table.courseId),
  index("idx_chapters_week_number").on(table.weekNumber),
]);

// Lessons (videos and content)
export const lessons = pgTable("lessons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  chapterId: varchar("chapter_id").notNull().references(() => chapters.id, { onDelete: 'cascade' }),
  title: text("title").notNull(),
  description: text("description"),
  videoUrl: text("video_url"),
  pdfUrl: text("pdf_url"),
  pdfName: text("pdf_name"),
  durationMinutes: integer("duration_minutes"),
  content: text("content"),
  orderIndex: integer("order_index").notNull(),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_lessons_chapter_id").on(table.chapterId),
]);

// Phases (3 phases: Weeks 1-4, 5-8, 9-12)
export const phases = pgTable("phases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  courseId: varchar("course_id").notNull().references(() => courses.id, { onDelete: 'cascade' }),
  phaseNumber: integer("phase_number").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  startWeek: integer("start_week").notNull(),
  endWeek: integer("end_week").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_phases_course_id").on(table.courseId),
]);

// Quizzes (chapter quizzes and phase tests)
export const quizzes = pgTable("quizzes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  chapterId: varchar("chapter_id").references(() => chapters.id, { onDelete: 'cascade' }),
  phaseId: varchar("phase_id").references(() => phases.id, { onDelete: 'cascade' }),
  type: text("type").notNull().default('chapter'),
  title: text("title").notNull(),
  description: text("description"),
  passingScore: integer("passing_score").notNull().default(70),
  timeLimit: integer("time_limit"),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_quizzes_chapter_id").on(table.chapterId),
  index("idx_quizzes_phase_id").on(table.phaseId),
]);

// Quiz Questions
export const quizQuestions = pgTable("quiz_questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  quizId: varchar("quiz_id").notNull().references(() => quizzes.id, { onDelete: 'cascade' }),
  question: text("question").notNull(),
  options: json("options").notNull().$type<string[]>(),
  correctAnswer: integer("correct_answer").notNull(),
  orderIndex: integer("order_index").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// User Enrollments
export const enrollments = pgTable("enrollments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  courseId: varchar("course_id").notNull().references(() => courses.id, { onDelete: 'cascade' }),
  status: text("status").notNull().default('active'), // active, completed, cancelled
  stripePaymentId: text("stripe_payment_id"),
  enrolledAt: timestamp("enrolled_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
  earlyUnlockedChapters: text("early_unlocked_chapters").array().default(sql`ARRAY[]::text[]`), // Array of chapter IDs unlocked early
}, (table) => [
  index("idx_enrollments_user_id").on(table.userId),
  index("idx_enrollments_course_id").on(table.courseId),
]);

// Lesson Progress
export const lessonProgress = pgTable("lesson_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  lessonId: varchar("lesson_id").notNull().references(() => lessons.id, { onDelete: 'cascade' }),
  isCompleted: boolean("is_completed").notNull().default(false),
  completedAt: timestamp("completed_at"),
  watchTimeSeconds: integer("watch_time_seconds").default(0),
}, (table) => [
  index("idx_lesson_progress_user_id").on(table.userId),
  index("idx_lesson_progress_lesson_id").on(table.lessonId),
]);

// Quiz Attempts
export const quizAttempts = pgTable("quiz_attempts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  quizId: varchar("quiz_id").notNull().references(() => quizzes.id, { onDelete: 'cascade' }),
  score: integer("score").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  passed: boolean("passed").notNull(),
  answers: json("answers").notNull().$type<Record<string, number>>(),
  completionTimeSeconds: integer("completion_time_seconds"),
  instructorFeedback: text("instructor_feedback"),
  reviewedAt: timestamp("reviewed_at"),
  attemptedAt: timestamp("attempted_at").defaultNow().notNull(),
}, (table) => [
  index("idx_quiz_attempts_user_id").on(table.userId),
  index("idx_quiz_attempts_quiz_id").on(table.quizId),
]);

// User Stats for gamification
export const userStats = pgTable("user_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique().references(() => users.id, { onDelete: 'cascade' }),
  currentStreak: integer("current_streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  lastActivityDate: timestamp("last_activity_date"),
  totalQuizzesPassed: integer("total_quizzes_passed").notNull().default(0),
  totalLessonsCompleted: integer("total_lessons_completed").notNull().default(0),
  totalAssignmentsSubmitted: integer("total_assignments_submitted").notNull().default(0),
  averageQuizScore: decimal("average_quiz_score", { precision: 5, scale: 2 }).default('0'),
  consistencyScore: integer("consistency_score").notNull().default(0),
  totalXP: integer("total_xp").notNull().default(0),
  currentLevel: integer("current_level").notNull().default(1),
  lastLoginDate: timestamp("last_login_date"),
  consecutiveLoginDays: integer("consecutive_login_days").notNull().default(0),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Achievements
export const achievements = pgTable("achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: text("type").notNull(), // first_lesson, first_quiz, halfway, streak, perfect_score, completed
  unlockedAt: timestamp("unlocked_at").defaultNow().notNull(),
});

// Assignments (homework)
export const assignments = pgTable("assignments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  chapterId: varchar("chapter_id").notNull().references(() => chapters.id, { onDelete: 'cascade' }),
  lessonId: varchar("lesson_id").references(() => lessons.id, { onDelete: 'cascade' }), // Optional association with specific lesson
  title: text("title").notNull(),
  description: text("description").notNull(),
  instructions: text("instructions"),
  type: text("type").notNull().default('text'), // text, calculator, chart_annotation, progressive, trade_journal, backtest_requirement
  config: jsonb("config"), // Type-specific configuration (questions, calculations, chart data, parts, requirements)
  xpReward: integer("xp_reward").notNull().default(150), // Base XP reward for completion
  dueAfterUnlockDays: integer("due_after_unlock_days").notNull().default(7),
  orderIndex: integer("order_index").notNull(),
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Assignment Submissions
export const assignmentSubmissions = pgTable("assignment_submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  assignmentId: varchar("assignment_id").notNull().references(() => assignments.id, { onDelete: 'cascade' }),
  content: text("content").notNull(), // For text assignments or summary
  answerData: jsonb("answer_data"), // Structured answers for interactive assignments (calculations, annotations, etc.)
  score: integer("score"), // Score for graded assignments (calculators, chart annotations)
  maxScore: integer("max_score"), // Maximum possible score
  status: text("status").notNull().default('submitted'), // submitted, reviewed, completed
  feedback: text("feedback"),
  submittedAt: timestamp("submitted_at").defaultNow().notNull(),
  reviewedAt: timestamp("reviewed_at"),
});

// Badges (master list)
export const badges = pgTable("badges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  iconName: text("icon_name").notNull(), // lucide-react icon name
  category: text("category").notNull(), // completion, performance, consistency, special
  requirement: text("requirement").notNull(), // JSON string defining unlock conditions
  xpReward: integer("xp_reward").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// User Badges (many-to-many)
export const userBadges = pgTable("user_badges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  badgeId: varchar("badge_id").notNull().references(() => badges.id, { onDelete: 'cascade' }),
  earnedAt: timestamp("earned_at").defaultNow().notNull(),
});

// XP Transactions (audit trail)
export const xpTransactions = pgTable("xp_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  amount: integer("amount").notNull(),
  source: text("source").notNull(), // lesson_complete, quiz_pass, assignment_submit, daily_login, streak_bonus, weekly_challenge, etc.
  sourceId: varchar("source_id"), // ID of the lesson/quiz/assignment/etc
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_xp_transactions_user_id").on(table.userId),
  index("idx_xp_transactions_created_at").on(table.createdAt),
]);

// Weekly Challenges
export const weeklyChallenges = pgTable("weekly_challenges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  weekNumber: integer("week_number").notNull(), // Which week of the year
  year: integer("year").notNull(),
  questionIds: json("question_ids").notNull().$type<string[]>(), // 10 random question IDs
  xpReward: integer("xp_reward").notNull().default(500),
  bonusXPForPerfect: integer("bonus_xp_for_perfect").notNull().default(200),
  startsAt: timestamp("starts_at").notNull(),
  endsAt: timestamp("ends_at").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Weekly Challenge Attempts
export const weeklyChallengeAttempts = pgTable("weekly_challenge_attempts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  challengeId: varchar("challenge_id").notNull().references(() => weeklyChallenges.id, { onDelete: 'cascade' }),
  score: integer("score").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  xpEarned: integer("xp_earned").notNull(),
  answers: json("answers").notNull().$type<Record<string, number>>(),
  completionTimeSeconds: integer("completion_time_seconds"),
  attemptedAt: timestamp("attempted_at").defaultNow().notNull(),
}, (table) => [
  index("idx_weekly_challenge_attempts_user_id").on(table.userId),
  index("idx_weekly_challenge_attempts_challenge_id").on(table.challengeId),
]);

// Paper Trading Portfolios
export const paperTradingPortfolios = pgTable("paper_trading_portfolios", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: text("name").notNull().default('My Portfolio'),
  initialBalance: decimal("initial_balance", { precision: 12, scale: 2 }).notNull().default('10000'),
  currentBalance: decimal("current_balance", { precision: 12, scale: 2 }).notNull().default('10000'),
  totalValue: decimal("total_value", { precision: 12, scale: 2 }).notNull().default('10000'), // balance + holdings value
  returnPercentage: decimal("return_percentage", { precision: 8, scale: 4 }).notNull().default('0'),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Paper Trading Transactions
export const paperTradingTransactions = pgTable("paper_trading_transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  portfolioId: varchar("portfolio_id").notNull().references(() => paperTradingPortfolios.id, { onDelete: 'cascade' }),
  symbol: text("symbol").notNull(), // BTC, ETH, etc.
  type: text("type").notNull(), // buy, sell
  quantity: decimal("quantity", { precision: 18, scale: 8 }).notNull(),
  pricePerUnit: decimal("price_per_unit", { precision: 12, scale: 2 }).notNull(),
  totalAmount: decimal("total_amount", { precision: 12, scale: 2 }).notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Paper Trading Holdings (current positions)
export const paperTradingHoldings = pgTable("paper_trading_holdings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  portfolioId: varchar("portfolio_id").notNull().references(() => paperTradingPortfolios.id, { onDelete: 'cascade' }),
  symbol: text("symbol").notNull(),
  quantity: decimal("quantity", { precision: 18, scale: 8 }).notNull(),
  averageBuyPrice: decimal("average_buy_price", { precision: 12, scale: 2 }).notNull(),
  currentPrice: decimal("current_price", { precision: 12, scale: 2 }),
  currentValue: decimal("current_value", { precision: 12, scale: 2 }),
  profitLoss: decimal("profit_loss", { precision: 12, scale: 2 }),
  profitLossPercentage: decimal("profit_loss_percentage", { precision: 8, scale: 4 }),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Study Buddies (accountability partners)
export const studyBuddies = pgTable("study_buddies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  user1Id: varchar("user1_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  user2Id: varchar("user2_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  status: text("status").notNull().default('active'), // active, inactive
  matchedAt: timestamp("matched_at").defaultNow().notNull(),
  lastInteractionAt: timestamp("last_interaction_at"),
});

// Hall of Fame Entries
export const hallOfFame = pgTable("hall_of_fame", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: text("type").notNull(), // top_graduate, student_of_week, alumni_success
  weekNumber: integer("week_number"), // for student of week
  year: integer("year"),
  testimonial: text("testimonial"),
  successStory: text("success_story"),
  displayOrder: integer("display_order").notNull().default(0),
  isVisible: boolean("is_visible").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// AI Mentor Chat Messages
export const aiChatMessages = pgTable("ai_chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  role: text("role").notNull(), // user or assistant
  content: text("content").notNull(),
  contextSnapshot: jsonb("context_snapshot"), // stores user's XP, level, current lesson for that moment
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_ai_chat_messages_user_id").on(table.userId),
]);

// Before/After Assessments
export const assessments = pgTable("assessments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  courseId: varchar("course_id").notNull().references(() => courses.id, { onDelete: 'cascade' }),
  type: text("type").notNull(), // 'pre' or 'post'
  title: text("title").notNull(),
  description: text("description"),
  passingScore: integer("passing_score").notNull().default(70),
  timeLimit: integer("time_limit"), // in minutes, null = no limit
  isPublished: boolean("is_published").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const assessmentQuestions = pgTable("assessment_questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  assessmentId: varchar("assessment_id").notNull().references(() => assessments.id, { onDelete: 'cascade' }),
  questionText: text("question_text").notNull(),
  options: jsonb("options").notNull(), // array of answer options
  correctAnswer: text("correct_answer").notNull(),
  explanation: text("explanation"),
  orderIndex: integer("order_index").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const assessmentAttempts = pgTable("assessment_attempts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  assessmentId: varchar("assessment_id").notNull().references(() => assessments.id, { onDelete: 'cascade' }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  score: integer("score").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  passed: boolean("passed").notNull(),
  timeSpent: integer("time_spent"), // in seconds
  attemptedAt: timestamp("attempted_at").defaultNow().notNull(),
});

export const assessmentAnswers = pgTable("assessment_answers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  attemptId: varchar("attempt_id").notNull().references(() => assessmentAttempts.id, { onDelete: 'cascade' }),
  questionId: varchar("question_id").notNull().references(() => assessmentQuestions.id, { onDelete: 'cascade' }),
  userAnswer: text("user_answer").notNull(),
  isCorrect: boolean("is_correct").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// XP Multipliers (Limited-Time Bonuses)
export const xpMultipliers = pgTable("xp_multipliers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(), // e.g., "Weekend 2X XP Boost", "Flash Challenge"
  description: text("description"),
  multiplier: real("multiplier").notNull(), // 1.5, 2.0, 3.0, etc.
  type: text("type").notNull(), // 'global', 'lesson', 'quiz', 'challenge'
  startsAt: timestamp("starts_at").notNull(),
  endsAt: timestamp("ends_at").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_xp_multipliers_active_dates").on(table.isActive, table.startsAt, table.endsAt),
]);

// Assignment Configuration Types
export type CalculatorConfig = {
  calculationType: 'position_size' | 'risk_reward' | 'profit_loss' | 'percentage';
  requiredFields: string[];
  validationRules?: Record<string, any>;
};

export type ChartAnnotationConfig = {
  chartSymbol: string;
  chartTimeframe: string;
  requiredAnnotations: Array<{
    type: 'support' | 'resistance' | 'trend_line' | 'pattern';
    description: string;
  }>;
  maxAnnotations?: number;
};

export type ProgressiveChallengeConfig = {
  parts: Array<{
    id: string;
    title: string;
    description: string;
    type: 'text' | 'calculator' | 'chart_annotation';
    config?: any;
    unlockAfter?: string; // ID of previous part that must be completed
  }>;
};

export type TradeJournalIntegrationConfig = {
  requiredTradeCount: number;
  requirementType: 'any' | 'profitable' | 'documented';
  description: string;
};

export type AssignmentConfig = 
  | CalculatorConfig 
  | ChartAnnotationConfig 
  | ProgressiveChallengeConfig 
  | TradeJournalIntegrationConfig;

// Insert Schemas
export const upsertUserSchema = createInsertSchema(users).omit({ createdAt: true, updatedAt: true });
export const insertCourseSchema = createInsertSchema(courses).omit({ id: true, createdAt: true });
export const insertChapterSchema = createInsertSchema(chapters).omit({ id: true, createdAt: true });
export const insertLessonSchema = createInsertSchema(lessons).omit({ id: true, createdAt: true });
export const insertPhaseSchema = createInsertSchema(phases).omit({ id: true, createdAt: true });
export const insertQuizSchema = createInsertSchema(quizzes).omit({ id: true, createdAt: true });
export const insertQuizQuestionSchema = createInsertSchema(quizQuestions).omit({ id: true, createdAt: true });
export const insertEnrollmentSchema = createInsertSchema(enrollments).omit({ id: true, enrolledAt: true, completedAt: true });
export const insertLessonProgressSchema = createInsertSchema(lessonProgress).omit({ id: true, completedAt: true });
export const insertQuizAttemptSchema = createInsertSchema(quizAttempts).omit({ id: true, attemptedAt: true });
export const insertUserStatsSchema = createInsertSchema(userStats).omit({ id: true, updatedAt: true });
export const insertAchievementSchema = createInsertSchema(achievements).omit({ id: true, unlockedAt: true });
export const insertAssignmentSchema = createInsertSchema(assignments).omit({ id: true, createdAt: true });
export const insertAssignmentSubmissionSchema = createInsertSchema(assignmentSubmissions).omit({ id: true, submittedAt: true, reviewedAt: true });
export const insertBadgeSchema = createInsertSchema(badges).omit({ id: true, createdAt: true });
export const insertUserBadgeSchema = createInsertSchema(userBadges).omit({ id: true, earnedAt: true });
export const insertXPTransactionSchema = createInsertSchema(xpTransactions).omit({ id: true, createdAt: true });
export const insertWeeklyChallengeSchema = createInsertSchema(weeklyChallenges).omit({ id: true, createdAt: true });
export const insertWeeklyChallengeAttemptSchema = createInsertSchema(weeklyChallengeAttempts).omit({ id: true, attemptedAt: true });
export const insertPaperTradingPortfolioSchema = createInsertSchema(paperTradingPortfolios).omit({ id: true, createdAt: true, updatedAt: true });
export const insertPaperTradingTransactionSchema = createInsertSchema(paperTradingTransactions).omit({ id: true, createdAt: true });
export const insertPaperTradingHoldingSchema = createInsertSchema(paperTradingHoldings).omit({ id: true, updatedAt: true });
export const insertStudyBuddySchema = createInsertSchema(studyBuddies).omit({ id: true, matchedAt: true });
export const insertHallOfFameSchema = createInsertSchema(hallOfFame).omit({ id: true, createdAt: true });
export const insertAIChatMessageSchema = createInsertSchema(aiChatMessages).omit({ id: true, createdAt: true });
export const insertAssessmentSchema = createInsertSchema(assessments).omit({ id: true, createdAt: true });
export const insertAssessmentQuestionSchema = createInsertSchema(assessmentQuestions).omit({ id: true, createdAt: true });
export const insertAssessmentAttemptSchema = createInsertSchema(assessmentAttempts).omit({ id: true, attemptedAt: true });
export const insertAssessmentAnswerSchema = createInsertSchema(assessmentAnswers).omit({ id: true, createdAt: true });
export const insertXPMultiplierSchema = createInsertSchema(xpMultipliers).omit({ id: true, createdAt: true });

// Select Types
export type User = typeof users.$inferSelect;
export type Course = typeof courses.$inferSelect;
export type Chapter = typeof chapters.$inferSelect;
export type Lesson = typeof lessons.$inferSelect;
export type Phase = typeof phases.$inferSelect;
export type Quiz = typeof quizzes.$inferSelect;
export type QuizQuestion = typeof quizQuestions.$inferSelect;
export type Enrollment = typeof enrollments.$inferSelect;
export type LessonProgress = typeof lessonProgress.$inferSelect;
export type QuizAttempt = typeof quizAttempts.$inferSelect;
export type UserStats = typeof userStats.$inferSelect;
export type Achievement = typeof achievements.$inferSelect;
export type Assignment = typeof assignments.$inferSelect;
export type AssignmentSubmission = typeof assignmentSubmissions.$inferSelect;
export type Badge = typeof badges.$inferSelect;
export type UserBadge = typeof userBadges.$inferSelect;
export type XPTransaction = typeof xpTransactions.$inferSelect;
export type WeeklyChallenge = typeof weeklyChallenges.$inferSelect;
export type WeeklyChallengeAttempt = typeof weeklyChallengeAttempts.$inferSelect;
export type PaperTradingPortfolio = typeof paperTradingPortfolios.$inferSelect;
export type PaperTradingTransaction = typeof paperTradingTransactions.$inferSelect;
export type PaperTradingHolding = typeof paperTradingHoldings.$inferSelect;
export type StudyBuddy = typeof studyBuddies.$inferSelect;
export type HallOfFame = typeof hallOfFame.$inferSelect;
export type AIChatMessage = typeof aiChatMessages.$inferSelect;
export type Assessment = typeof assessments.$inferSelect;
export type AssessmentQuestion = typeof assessmentQuestions.$inferSelect;
export type AssessmentAttempt = typeof assessmentAttempts.$inferSelect;
export type AssessmentAnswer = typeof assessmentAnswers.$inferSelect;
export type XPMultiplier = typeof xpMultipliers.$inferSelect;

// Insert Types
export type UpsertUser = z.infer<typeof upsertUserSchema>;
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type InsertChapter = z.infer<typeof insertChapterSchema>;
export type InsertLesson = z.infer<typeof insertLessonSchema>;
export type InsertPhase = z.infer<typeof insertPhaseSchema>;
export type InsertQuiz = z.infer<typeof insertQuizSchema>;
export type InsertQuizQuestion = z.infer<typeof insertQuizQuestionSchema>;
export type InsertEnrollment = z.infer<typeof insertEnrollmentSchema>;
export type InsertLessonProgress = z.infer<typeof insertLessonProgressSchema>;
export type InsertQuizAttempt = z.infer<typeof insertQuizAttemptSchema>;
export type InsertUserStats = z.infer<typeof insertUserStatsSchema>;
export type InsertAchievement = z.infer<typeof insertAchievementSchema>;
export type InsertAssignment = z.infer<typeof insertAssignmentSchema>;
export type InsertAssignmentSubmission = z.infer<typeof insertAssignmentSubmissionSchema>;
export type InsertBadge = z.infer<typeof insertBadgeSchema>;
export type InsertUserBadge = z.infer<typeof insertUserBadgeSchema>;
export type InsertXPTransaction = z.infer<typeof insertXPTransactionSchema>;
export type InsertWeeklyChallenge = z.infer<typeof insertWeeklyChallengeSchema>;
export type InsertWeeklyChallengeAttempt = z.infer<typeof insertWeeklyChallengeAttemptSchema>;
export type InsertPaperTradingPortfolio = z.infer<typeof insertPaperTradingPortfolioSchema>;
export type InsertPaperTradingTransaction = z.infer<typeof insertPaperTradingTransactionSchema>;
export type InsertPaperTradingHolding = z.infer<typeof insertPaperTradingHoldingSchema>;
export type InsertStudyBuddy = z.infer<typeof insertStudyBuddySchema>;
export type InsertHallOfFame = z.infer<typeof insertHallOfFameSchema>;
export type InsertAIChatMessage = z.infer<typeof insertAIChatMessageSchema>;
export type InsertAssessment = z.infer<typeof insertAssessmentSchema>;
export type InsertAssessmentQuestion = z.infer<typeof insertAssessmentQuestionSchema>;
export type InsertAssessmentAttempt = z.infer<typeof insertAssessmentAttemptSchema>;
export type InsertAssessmentAnswer = z.infer<typeof insertAssessmentAnswerSchema>;
export type InsertXPMultiplier = z.infer<typeof insertXPMultiplierSchema>;
