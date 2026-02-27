import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { isAdmin } from "./middleware/isAdmin";
import { apiLimiter, authLimiter, paymentLimiter, uploadLimiter, aiChatLimiter, tradingLimiter, statsLimiter } from "./middleware/rateLimiter";
import { insertEnrollmentSchema, insertLessonProgressSchema, insertQuizAttemptSchema, insertAchievementSchema, insertAssignmentSubmissionSchema, XP_REWARDS } from "@shared/schema";
import { z } from "zod";
import { getChatResponse } from "./ai";
import { cryptoPriceService } from "./cryptoPriceService";
import Stripe from "stripe";
import multer from "multer";
import path from "path";
import crypto from "crypto";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Apply general API rate limiter to all /api routes (except webhook)
  // Specific limiters on individual routes will override this
  app.use('/api', (req, _res, next) => {
    // Skip rate limiting for Stripe webhook (called by Stripe's servers, not users)
    if (req.path === '/stripe-webhook') {
      return next();
    }
    // Apply general API rate limiter to all other routes
    return apiLimiter(req, _res, next);
  });

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Avatar upload configuration
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB limit
    },
    fileFilter: (req, file, cb) => {
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed.'));
      }
    },
  });

  // PDF upload configuration
  const pdfUpload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB limit for PDFs
    },
    fileFilter: (req, file, cb) => {
      if (file.mimetype === 'application/pdf') {
        cb(null, true);
      } else {
        cb(new Error('Invalid file type. Only PDF files are allowed.'));
      }
    },
  });

  // Avatar upload route
  app.post('/api/user/avatar', uploadLimiter, isAuthenticated, upload.single('avatar'), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      // Generate unique filename
      const fileExt = path.extname(req.file.originalname);
      const uniqueFilename = `avatar-${userId}-${crypto.randomBytes(8).toString('hex')}${fileExt}`;
      
      // Use ObjectStorageService to upload the file
      const { ObjectStorageService } = await import('./objectStorage.js');
      const objectStorage = new ObjectStorageService();
      
      const avatarUrl = await objectStorage.uploadFile({
        buffer: req.file.buffer,
        filename: uniqueFilename,
        contentType: req.file.mimetype,
        directory: 'public/avatars',
      });
      
      // Update user profile
      const updatedUser = await storage.updateUserAvatar(userId, avatarUrl);
      
      res.json({ user: updatedUser, avatarUrl });
    } catch (error) {
      console.error("Error uploading avatar:", error);
      res.status(500).json({ message: "Failed to upload avatar" });
    }
  });

  // PDF upload route for lesson worksheets
  app.post('/api/admin/lessons/upload-pdf', uploadLimiter, isAuthenticated, isAdmin, pdfUpload.single('pdf'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      // Generate unique filename
      const uniqueFilename = `lesson-${crypto.randomBytes(12).toString('hex')}.pdf`;
      
      // Use ObjectStorageService to upload the file
      const { ObjectStorageService } = await import('./objectStorage.js');
      const objectStorage = new ObjectStorageService();
      
      const pdfUrl = await objectStorage.uploadFile({
        buffer: req.file.buffer,
        filename: uniqueFilename,
        contentType: 'application/pdf',
        directory: 'public/lesson-pdfs',
      });
      
      res.json({ pdfUrl, filename: req.file.originalname });
    } catch (error) {
      console.error("Error uploading PDF:", error);
      res.status(500).json({ message: "Failed to upload PDF" });
    }
  });

  // Object storage file serving route
  app.get('/objstore/:bucketId/public/:filename', async (req, res) => {
    try {
      const { ObjectStorageService, ObjectNotFoundError } = await import('./objectStorage.js');
      const objectStorage = new ObjectStorageService();
      
      const filename = req.params.filename;
      const file = await objectStorage.searchPublicObject(filename);
      
      if (!file) {
        return res.status(404).json({ message: "File not found" });
      }
      
      await objectStorage.downloadObject(file, res);
    } catch (error) {
      console.error("Error serving file:", error);
      if (!res.headersSent) {
        res.status(500).json({ message: "Failed to serve file" });
      }
    }
  });

  // Course routes
  app.get('/api/courses', async (req, res) => {
    try {
      const courses = await storage.getAllCourses();
      res.json(courses);
    } catch (error) {
      console.error("Error fetching courses:", error);
      res.status(500).json({ message: "Failed to fetch courses" });
    }
  });

  app.get('/api/courses/:id', async (req, res) => {
    try {
      const course = await storage.getCourse(req.params.id);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }
      res.json(course);
    } catch (error) {
      console.error("Error fetching course:", error);
      res.status(500).json({ message: "Failed to fetch course" });
    }
  });

  // Chapter routes (protected - requires enrollment)
  app.get('/api/courses/:courseId/chapters', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Check enrollment
      const enrollment = await storage.getEnrollment(userId, req.params.courseId);
      if (!enrollment || enrollment.status !== 'active') {
        return res.status(403).json({ message: "You must be enrolled in this course" });
      }

      const chapters = await storage.getChaptersByCourse(req.params.courseId);
      
      // Get early unlocked chapters
      const earlyUnlockedChapters = enrollment.earlyUnlockedChapters || [];
      
      // Add unlock status to each chapter
      const daysSinceEnrollment = Math.floor(
        (Date.now() - enrollment.enrolledAt.getTime()) / (1000 * 60 * 60 * 24)
      );

      // Calculate unlock status for each chapter
      const chaptersWithStatus = [];
      for (let i = 0; i < chapters.length; i++) {
        const chapter = chapters[i];
        const isEarlyUnlocked = earlyUnlockedChapters.includes(chapter.id);
        const timePassed = daysSinceEnrollment >= chapter.unlockDelayDays;
        
        // For first chapter: only check time
        // For other chapters: check time AND previous chapter completion
        let isPreviousChapterCompleted = true;
        if (i > 0) {
          const previousChapter = chapters[i - 1];
          isPreviousChapterCompleted = await storage.isChapterFullyCompleted(userId, previousChapter.id);
        }
        
        const isUnlocked = isEarlyUnlocked || (timePassed && isPreviousChapterCompleted);
        
        let lockReason = null;
        let lockDetails = null;

        if (!isUnlocked && i > 0) {
          if (!timePassed) {
            lockReason = 'time';
          } else if (!isPreviousChapterCompleted) {
            lockReason = 'completion';
            const prevChapter = chapters[i - 1];
            const prevLessons = await storage.getLessonsByChapter(prevChapter.id);
            let incompleteLessons = 0;
            for (const lesson of prevLessons) {
              const progress = await storage.getLessonProgress(userId, lesson.id);
              if (!progress || !progress.isCompleted) {
                incompleteLessons++;
              }
            }
            const prevQuiz = await storage.getQuizByChapter(prevChapter.id);
            let quizPassed = true;
            if (prevQuiz) {
              const attempts = await storage.getUserQuizAttempts(userId, prevQuiz.id);
              quizPassed = attempts.some(a => a.passed);
            }
            lockDetails = {
              previousChapterTitle: prevChapter.title,
              previousChapterWeek: prevChapter.weekNumber,
              remainingLessons: incompleteLessons,
              totalLessons: prevLessons.length,
              quizExists: !!prevQuiz,
              quizPassed,
            };
          }
        } else if (!isUnlocked && i === 0) {
          lockReason = 'time';
        }

        chaptersWithStatus.push({
          ...chapter,
          isUnlocked,
          isEarlyUnlocked,
          unlockDate: new Date(enrollment.enrolledAt.getTime() + chapter.unlockDelayDays * 24 * 60 * 60 * 1000),
          lockReason,
          lockDetails,
        });
      }

      res.json(chaptersWithStatus);
    } catch (error) {
      console.error("Error fetching chapters:", error);
      res.status(500).json({ message: "Failed to fetch chapters" });
    }
  });

  // Lesson routes (protected - requires enrollment)
  app.get('/api/chapters/:chapterId/lessons', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const chapter = await storage.getChapter(req.params.chapterId);
      
      if (!chapter) {
        return res.status(404).json({ message: "Chapter not found" });
      }

      // Check enrollment
      const enrollment = await storage.getEnrollment(userId, chapter.courseId);
      if (!enrollment || enrollment.status !== 'active') {
        return res.status(403).json({ message: "You must be enrolled in this course" });
      }

      // Check if chapter is unlocked (drip schedule, early unlock, and previous chapter completion)
      const daysSinceEnrollment = Math.floor(
        (Date.now() - enrollment.enrolledAt.getTime()) / (1000 * 60 * 60 * 24)
      );
      
      const earlyUnlockedChapters = enrollment.earlyUnlockedChapters || [];
      const isEarlyUnlocked = earlyUnlockedChapters.includes(chapter.id);
      const timePassed = daysSinceEnrollment >= chapter.unlockDelayDays;
      
      // Check if previous chapter is completed (if not first chapter)
      const allChapters = await storage.getChaptersByCourse(chapter.courseId);
      const currentChapterIndex = allChapters.findIndex(ch => ch.id === chapter.id);
      let isPreviousChapterCompleted = true;
      
      if (currentChapterIndex > 0) {
        const previousChapter = allChapters[currentChapterIndex - 1];
        isPreviousChapterCompleted = await storage.isChapterFullyCompleted(userId, previousChapter.id);
      }
      
      const isChapterUnlocked = isEarlyUnlocked || (timePassed && isPreviousChapterCompleted);
      
      if (!isChapterUnlocked) {
        return res.status(403).json({ 
          message: isPreviousChapterCompleted 
            ? "This chapter is not yet unlocked" 
            : "You must complete the previous chapter first",
          unlockDate: new Date(enrollment.enrolledAt.getTime() + chapter.unlockDelayDays * 24 * 60 * 60 * 1000)
        });
      }

      const lessons = await storage.getLessonsByChapter(req.params.chapterId);
      res.json(lessons);
    } catch (error) {
      console.error("Error fetching lessons:", error);
      res.status(500).json({ message: "Failed to fetch lessons" });
    }
  });

  app.get('/api/lessons/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const lesson = await storage.getLesson(req.params.id);
      
      if (!lesson) {
        return res.status(404).json({ message: "Lesson not found" });
      }

      // Get chapter to check enrollment
      const chapter = await storage.getChapter(lesson.chapterId);
      if (!chapter) {
        return res.status(404).json({ message: "Chapter not found" });
      }

      // Admins can preview any lesson without enrollment checks
      const user = await storage.getUser(userId);
      const isAdmin = user?.isAdmin || false;

      if (!isAdmin) {
        // Check enrollment for non-admin users
        const enrollment = await storage.getEnrollment(userId, chapter.courseId);
        if (!enrollment || enrollment.status !== 'active') {
          return res.status(403).json({ message: "You must be enrolled in this course" });
        }

        // Check if chapter is unlocked (drip schedule, early unlock, and previous chapter completion)
        const daysSinceEnrollment = Math.floor(
          (Date.now() - enrollment.enrolledAt.getTime()) / (1000 * 60 * 60 * 24)
        );
        
        const earlyUnlockedChapters = enrollment.earlyUnlockedChapters || [];
        const isEarlyUnlocked = earlyUnlockedChapters.includes(chapter.id);
        const timePassed = daysSinceEnrollment >= chapter.unlockDelayDays;
        
        // Check if previous chapter is completed (if not first chapter)
        const allChapters = await storage.getChaptersByCourse(chapter.courseId);
        const currentChapterIndex = allChapters.findIndex(ch => ch.id === chapter.id);
        let isPreviousChapterCompleted = true;
        
        if (currentChapterIndex > 0) {
          const previousChapter = allChapters[currentChapterIndex - 1];
          isPreviousChapterCompleted = await storage.isChapterFullyCompleted(userId, previousChapter.id);
        }
        
        const isChapterUnlocked = isEarlyUnlocked || (timePassed && isPreviousChapterCompleted);
        
        if (!isChapterUnlocked) {
          return res.status(403).json({ 
            message: isPreviousChapterCompleted 
              ? "This lesson is not yet unlocked" 
              : "You must complete the previous chapter first",
            unlockDate: new Date(enrollment.enrolledAt.getTime() + chapter.unlockDelayDays * 24 * 60 * 60 * 1000)
          });
        }
      }

      res.json(lesson);
    } catch (error) {
      console.error("Error fetching lesson:", error);
      res.status(500).json({ message: "Failed to fetch lesson" });
    }
  });

  // Enrollment routes (protected)
  app.get('/api/enrollments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const enrollments = await storage.getUserEnrollments(userId);
      res.json(enrollments);
    } catch (error) {
      console.error("Error fetching enrollments:", error);
      res.status(500).json({ message: "Failed to fetch enrollments" });
    }
  });

  app.post('/api/enrollments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validated = insertEnrollmentSchema.parse({
        ...req.body,
        userId
      });

      // Check if already enrolled
      const existing = await storage.getEnrollment(userId, validated.courseId);
      if (existing) {
        return res.status(400).json({ message: "Already enrolled in this course" });
      }

      const enrollment = await storage.createEnrollment(validated);
      res.status(201).json(enrollment);
    } catch (error: any) {
      console.error("Error creating enrollment:", error);
      res.status(400).json({ message: error.message || "Failed to create enrollment" });
    }
  });

  // Progress routes (protected)
  app.get('/api/progress', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const progress = await storage.getUserProgress(userId);
      res.json(progress);
    } catch (error) {
      console.error("Error fetching progress:", error);
      res.status(500).json({ message: "Failed to fetch progress" });
    }
  });

  app.get('/api/progress/:lessonId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const progress = await storage.getLessonProgress(userId, req.params.lessonId);
      if (!progress) {
        return res.json({ isCompleted: false });
      }
      res.json(progress);
    } catch (error) {
      console.error("Error fetching lesson progress:", error);
      res.status(500).json({ message: "Failed to fetch lesson progress" });
    }
  });

  app.post('/api/progress', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validated = insertLessonProgressSchema.parse({
        ...req.body,
        userId
      });

      const progress = await storage.createOrUpdateLessonProgress(validated);
      
      let xpInfo = null;
      if (validated.isCompleted) {
        await storage.updateUserActivity(userId);
        const stats = await storage.getUserStats(userId);
        xpInfo = {
          xpAwarded: XP_REWARDS.LESSON_COMPLETE,
          totalXP: stats?.totalXP || 0,
          currentLevel: stats?.currentLevel || 1,
        };
      }
      
      res.status(201).json({ ...progress, xpInfo });
    } catch (error: any) {
      console.error("Error updating progress:", error);
      res.status(400).json({ message: error.message || "Failed to update progress" });
    }
  });

  app.get('/api/continue-learning', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const enrollments = await storage.getUserEnrollments(userId);
      if (!enrollments.length || enrollments[0].status !== 'active') {
        return res.json({ nextLesson: null });
      }
      
      const enrollment = enrollments[0];
      const chapters = await storage.getChaptersByCourse(enrollment.courseId);
      const earlyUnlockedChapters = enrollment.earlyUnlockedChapters || [];
      const daysSinceEnrollment = Math.floor(
        (Date.now() - enrollment.enrolledAt.getTime()) / (1000 * 60 * 60 * 24)
      );
      
      for (let i = 0; i < chapters.length; i++) {
        const chapter = chapters[i];
        const isEarlyUnlocked = earlyUnlockedChapters.includes(chapter.id);
        const timePassed = daysSinceEnrollment >= chapter.unlockDelayDays;
        
        let isPreviousChapterCompleted = true;
        if (i > 0) {
          isPreviousChapterCompleted = await storage.isChapterFullyCompleted(userId, chapters[i - 1].id);
        }
        
        const isUnlocked = isEarlyUnlocked || (timePassed && isPreviousChapterCompleted);
        if (!isUnlocked) continue;
        
        const lessons = await storage.getLessonsByChapter(chapter.id);
        const sortedLessons = [...lessons].sort((a, b) => a.orderIndex - b.orderIndex);
        
        for (const lesson of sortedLessons) {
          const progress = await storage.getLessonProgress(userId, lesson.id);
          if (!progress || !progress.isCompleted) {
            return res.json({ 
              nextLesson: lesson,
              chapter: { id: chapter.id, title: chapter.title, weekNumber: chapter.weekNumber }
            });
          }
        }
      }
      
      res.json({ nextLesson: null });
    } catch (error) {
      console.error("Error finding next lesson:", error);
      res.status(500).json({ message: "Failed to find next lesson" });
    }
  });

  // Quiz routes (protected - requires enrollment)
  app.get('/api/chapters/:chapterId/quiz', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const quiz = await storage.getQuizByChapter(req.params.chapterId);
      
      if (!quiz) {
        return res.status(404).json({ message: "Quiz not found" });
      }

      // Get chapter to check enrollment
      const chapter = await storage.getChapter(req.params.chapterId);
      if (!chapter) {
        return res.status(404).json({ message: "Chapter not found" });
      }

      // Check enrollment
      const enrollment = await storage.getEnrollment(userId, chapter.courseId);
      if (!enrollment || enrollment.status !== 'active') {
        return res.status(403).json({ message: "You must be enrolled in this course" });
      }

      // Check if chapter is unlocked
      const daysSinceEnrollment = Math.floor(
        (Date.now() - enrollment.enrolledAt.getTime()) / (1000 * 60 * 60 * 24)
      );
      
      if (daysSinceEnrollment < chapter.unlockDelayDays) {
        return res.status(403).json({ 
          message: "This quiz is not yet unlocked",
          unlockDate: new Date(enrollment.enrolledAt.getTime() + chapter.unlockDelayDays * 24 * 60 * 60 * 1000)
        });
      }

      res.json(quiz);
    } catch (error) {
      console.error("Error fetching quiz:", error);
      res.status(500).json({ message: "Failed to fetch quiz" });
    }
  });

  // Get quiz details by ID
  app.get('/api/quizzes/:quizId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const quiz = await storage.getQuiz(req.params.quizId);
      
      if (!quiz) {
        return res.status(404).json({ message: "Quiz not found" });
      }

      // Get courseId from either chapter or phase
      let courseId: string;
      if (quiz.chapterId) {
        const chapter = await storage.getChapter(quiz.chapterId);
        if (!chapter) {
          return res.status(404).json({ message: "Chapter not found" });
        }
        courseId = chapter.courseId;
      } else if (quiz.phaseId) {
        const phase = await storage.getPhase(quiz.phaseId);
        if (!phase) {
          return res.status(404).json({ message: "Phase not found" });
        }
        courseId = phase.courseId;
      } else {
        return res.status(400).json({ message: "Quiz has no associated chapter or phase" });
      }

      // Check enrollment
      const enrollment = await storage.getEnrollment(userId, courseId);
      if (!enrollment || enrollment.status !== 'active') {
        return res.status(403).json({ message: "You must be enrolled in this course" });
      }

      res.json(quiz);
    } catch (error) {
      console.error("Error fetching quiz:", error);
      res.status(500).json({ message: "Failed to fetch quiz" });
    }
  });

  app.get('/api/quizzes/:quizId/questions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const quiz = await storage.getQuiz(req.params.quizId);
      
      if (!quiz) {
        return res.status(404).json({ message: "Quiz not found" });
      }

      // Get courseId from either chapter or phase
      let courseId: string;
      if (quiz.chapterId) {
        const chapter = await storage.getChapter(quiz.chapterId);
        if (!chapter) {
          return res.status(404).json({ message: "Chapter not found" });
        }
        courseId = chapter.courseId;
      } else if (quiz.phaseId) {
        const phase = await storage.getPhase(quiz.phaseId);
        if (!phase) {
          return res.status(404).json({ message: "Phase not found" });
        }
        courseId = phase.courseId;
      } else {
        return res.status(400).json({ message: "Quiz has no associated chapter or phase" });
      }

      // Check enrollment
      const enrollment = await storage.getEnrollment(userId, courseId);
      if (!enrollment || enrollment.status !== 'active') {
        return res.status(403).json({ message: "You must be enrolled in this course" });
      }

      const questions = await storage.getQuizQuestions(req.params.quizId);
      res.json(questions);
    } catch (error) {
      console.error("Error fetching quiz questions:", error);
      res.status(500).json({ message: "Failed to fetch quiz questions" });
    }
  });

  app.post('/api/quizzes/:quizId/attempts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const quizId = req.params.quizId;
      
      const validated = insertQuizAttemptSchema.parse({
        ...req.body,
        userId,
        quizId
      });

      const attempt = await storage.createQuizAttempt(validated);
      
      await storage.updateUserActivity(userId);
      
      let xpInfo = null;
      if (validated.passed) {
        const scorePercentage = (validated.score / validated.totalQuestions) * 100;
        const stats = await storage.getUserStats(userId);
        xpInfo = {
          xpAwarded: scorePercentage === 100 ? XP_REWARDS.QUIZ_PERFECT : XP_REWARDS.QUIZ_PASS,
          totalXP: stats?.totalXP || 0,
          currentLevel: stats?.currentLevel || 1,
        };
      }
      
      res.status(201).json({ ...attempt, xpInfo });
    } catch (error: any) {
      console.error("Error creating quiz attempt:", error);
      res.status(400).json({ message: error.message || "Failed to submit quiz" });
    }
  });

  app.get('/api/quizzes/:quizId/attempts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const quizId = req.params.quizId;
      const attempts = await storage.getUserQuizAttempts(userId, quizId);
      res.json(attempts);
    } catch (error) {
      console.error("Error fetching quiz attempts:", error);
      res.status(500).json({ message: "Failed to fetch quiz attempts" });
    }
  });

  app.get('/api/chapters/:chapterId/quiz', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const chapterId = req.params.chapterId;
      
      const chapter = await storage.getChapter(chapterId);
      if (!chapter) {
        return res.status(404).json({ message: "Chapter not found" });
      }

      const enrollment = await storage.getEnrollment(userId, chapter.courseId);
      if (!enrollment || enrollment.status !== 'active') {
        return res.status(403).json({ message: "You must be enrolled in this course" });
      }

      const quiz = await storage.getQuizByChapter(chapterId);
      if (!quiz) {
        return res.status(404).json({ message: "No quiz found for this chapter" });
      }

      const daysSinceEnrollment = Math.floor(
        (Date.now() - enrollment.enrolledAt.getTime()) / (1000 * 60 * 60 * 24)
      );
      
      if (daysSinceEnrollment < chapter.unlockDelayDays) {
        return res.status(403).json({ 
          message: "This quiz is not yet unlocked",
          unlockDate: new Date(enrollment.enrolledAt.getTime() + chapter.unlockDelayDays * 24 * 60 * 60 * 1000)
        });
      }

      res.json(quiz);
    } catch (error) {
      console.error("Error fetching chapter quiz:", error);
      res.status(500).json({ message: "Failed to fetch quiz" });
    }
  });

  app.get('/api/phases/:phaseId/quizzes', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const phaseId = req.params.phaseId;
      
      const phase = await storage.getPhase(phaseId);
      if (!phase) {
        return res.status(404).json({ message: "Phase not found" });
      }

      const enrollment = await storage.getEnrollment(userId, phase.courseId);
      if (!enrollment || enrollment.status !== 'active') {
        return res.status(403).json({ message: "You must be enrolled in this course" });
      }

      const quizzes = await storage.getQuizzesByPhase(phaseId);
      res.json(quizzes);
    } catch (error) {
      console.error("Error fetching phase quizzes:", error);
      res.status(500).json({ message: "Failed to fetch quizzes" });
    }
  });

  // Assignment routes (protected - requires enrollment)
  app.get('/api/chapters/:chapterId/assignments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const chapterId = req.params.chapterId;
      
      // Get chapter to check enrollment
      const chapter = await storage.getChapter(chapterId);
      if (!chapter) {
        return res.status(404).json({ message: "Chapter not found" });
      }

      // Check enrollment
      const enrollment = await storage.getEnrollment(userId, chapter.courseId);
      if (!enrollment || enrollment.status !== 'active') {
        return res.status(403).json({ message: "You must be enrolled in this course" });
      }

      // Check if chapter is unlocked
      const daysSinceEnrollment = Math.floor(
        (Date.now() - enrollment.enrolledAt.getTime()) / (1000 * 60 * 60 * 24)
      );
      
      if (daysSinceEnrollment < chapter.unlockDelayDays) {
        return res.status(403).json({ 
          message: "This chapter is not yet unlocked",
          unlockDate: new Date(enrollment.enrolledAt.getTime() + chapter.unlockDelayDays * 24 * 60 * 60 * 1000)
        });
      }

      const assignments = await storage.getAssignmentsByChapter(chapterId);
      
      // Get user's submissions for these assignments
      const userSubmissions = await storage.getUserAssignmentSubmissions(userId);
      const submissionMap = new Map(userSubmissions.map(s => [s.assignmentId, s]));
      
      // Add submission status to each assignment
      const assignmentsWithStatus = assignments.map(assignment => ({
        ...assignment,
        submission: submissionMap.get(assignment.id) || null,
        dueDate: new Date(enrollment.enrolledAt.getTime() + (chapter.unlockDelayDays + assignment.dueAfterUnlockDays) * 24 * 60 * 60 * 1000)
      }));

      res.json(assignmentsWithStatus);
    } catch (error) {
      console.error("Error fetching assignments:", error);
      res.status(500).json({ message: "Failed to fetch assignments" });
    }
  });

  app.get('/api/assignments/:assignmentId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const assignmentId = req.params.assignmentId;
      
      const assignment = await storage.getAssignment(assignmentId);
      if (!assignment) {
        return res.status(404).json({ message: "Assignment not found" });
      }

      // Get chapter to check enrollment
      const chapter = await storage.getChapter(assignment.chapterId);
      if (!chapter) {
        return res.status(404).json({ message: "Chapter not found" });
      }

      // Check enrollment
      const enrollment = await storage.getEnrollment(userId, chapter.courseId);
      if (!enrollment || enrollment.status !== 'active') {
        return res.status(403).json({ message: "You must be enrolled in this course" });
      }

      // Get user's submission if exists
      const submission = await storage.getAssignmentSubmission(userId, assignmentId);

      res.json({
        ...assignment,
        submission: submission || null,
        dueDate: new Date(enrollment.enrolledAt.getTime() + (chapter.unlockDelayDays + assignment.dueAfterUnlockDays) * 24 * 60 * 60 * 1000)
      });
    } catch (error) {
      console.error("Error fetching assignment:", error);
      res.status(500).json({ message: "Failed to fetch assignment" });
    }
  });

  app.post('/api/assignments/:assignmentId/submit', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const assignmentId = req.params.assignmentId;
      
      const validated = insertAssignmentSubmissionSchema.parse({
        ...req.body,
        userId,
        assignmentId
      });

      // Check if already submitted
      const existing = await storage.getAssignmentSubmission(userId, assignmentId);
      if (existing) {
        return res.status(400).json({ message: "You have already submitted this assignment" });
      }

      const submission = await storage.createAssignmentSubmission(validated);
      await storage.updateUserActivity(userId);
      res.status(201).json(submission);
    } catch (error: any) {
      console.error("Error submitting assignment:", error);
      res.status(400).json({ message: error.message || "Failed to submit assignment" });
    }
  });

  app.get('/api/assignments/user/all', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const submissions = await storage.getUserAssignmentSubmissions(userId);
      res.json(submissions);
    } catch (error) {
      console.error("Error fetching user assignments:", error);
      res.status(500).json({ message: "Failed to fetch assignments" });
    }
  });

  // Recent activity feed
  app.get('/api/activity/recent', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const activities = await storage.getUserRecentActivity(userId, 8);
      res.json(activities);
    } catch (error) {
      console.error("Error fetching recent activity:", error);
      res.status(500).json({ message: "Failed to fetch recent activity" });
    }
  });

  // Achievement routes (protected)
  app.get('/api/achievements', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const achievements = await storage.getUserAchievements(userId);
      res.json(achievements);
    } catch (error) {
      console.error("Error fetching achievements:", error);
      res.status(500).json({ message: "Failed to fetch achievements" });
    }
  });

  // Internal achievement granting (called by server logic, not exposed as API endpoint)
  async function grantAchievement(userId: string, type: string) {
    try {
      // Check if achievement already exists
      const existing = await storage.getUserAchievements(userId);
      if (existing.some(a => a.type === type)) {
        return; // Already has this achievement
      }

      await storage.createAchievement({ userId, type });
    } catch (error) {
      console.error("Error granting achievement:", error);
    }
  }

  // Stripe payment route for course enrollment
  app.post("/api/create-payment-intent", paymentLimiter, isAuthenticated, async (req: any, res) => {
    try {
      const { courseId } = req.body;
      const userId = req.user.claims.sub;
      
      // Check if user already has an active enrollment
      const existingEnrollment = await storage.getEnrollment(userId, courseId);
      if (existingEnrollment && existingEnrollment.status === 'active') {
        return res.status(400).json({ message: "You are already enrolled in this course" });
      }
      
      // Get course to verify price
      const course = await storage.getCourse(courseId);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }

      const amount = parseFloat(course.price);
      
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: "usd",
        metadata: {
          userId: userId,
          courseId: courseId,
        },
      });
      
      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      console.error("Error creating payment intent:", error);
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  // Verify payment and enrollment status
  app.get("/api/verify-payment/:paymentIntentId", paymentLimiter, isAuthenticated, async (req: any, res) => {
    try {
      const { paymentIntentId } = req.params;
      const userId = req.user.claims.sub;

      // Retrieve the payment intent from Stripe
      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

      if (!paymentIntent) {
        return res.status(404).json({ message: "Payment not found" });
      }

      // Verify the payment belongs to the current user
      if (paymentIntent.metadata.userId !== userId) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      // Check payment status
      if (paymentIntent.status !== 'succeeded') {
        return res.status(400).json({ 
          message: "Payment not completed", 
          status: paymentIntent.status 
        });
      }

      // Check if enrollment exists
      const courseId = paymentIntent.metadata.courseId;
      const enrollment = await storage.getEnrollment(userId, courseId);

      if (!enrollment) {
        // Create enrollment if payment succeeded but enrollment doesn't exist
        await storage.createEnrollment({
          userId,
          courseId,
          status: 'active',
        });
      }

      res.json({ 
        success: true, 
        paymentStatus: paymentIntent.status,
        enrollmentExists: !!enrollment 
      });
    } catch (error: any) {
      console.error("Error verifying payment:", error);
      res.status(500).json({ message: "Error verifying payment: " + error.message });
    }
  });

  // Webhook to handle successful payments
  app.post("/api/stripe-webhook", async (req: any, res) => {
    const sig = req.headers['stripe-signature'];
    
    if (!sig) {
      return res.status(400).send('No signature');
    }

    let event;
    try {
      // Use rawBody for signature verification (captured in server/index.ts)
      event = stripe.webhooks.constructEvent(
        req.rawBody,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET || ''
      );
    } catch (err: any) {
      console.error('Webhook signature verification failed:', err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      const { userId, courseId } = paymentIntent.metadata;

      if (userId && courseId) {
        try {
          // Check if enrollment already exists to avoid duplicates
          const existing = await storage.getEnrollment(userId, courseId);
          if (!existing) {
            // Create enrollment only if it doesn't exist
            await storage.createEnrollment({
              userId,
              courseId,
              status: 'active',
            });
            console.log(`Created enrollment for user ${userId} in course ${courseId} via webhook`);
          } else {
            console.log(`Enrollment already exists for user ${userId} in course ${courseId}, skipping`);
          }
        } catch (error) {
          console.error('Error creating enrollment:', error);
        }
      }
    }

    res.json({ received: true });
  });

  // Dashboard assignments (protected)
  app.get('/api/dashboard/assignments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const enrollments = await storage.getUserEnrollments(userId);
      console.log(`[Assignments] User ${userId} has ${enrollments.length} enrollments`);
      if (enrollments.length === 0) {
        return res.json([]);
      }
      
      const enrollment = enrollments[0];
      console.log(`[Assignments] Enrollment courseId: ${enrollment.courseId}`);
      const chapters = await storage.getChaptersByCourse(enrollment.courseId);
      console.log(`[Assignments] Found ${chapters.length} chapters for course`);
      
      // Calculate unlock status for each chapter
      const enrolledAtDate = new Date(enrollment.enrolledAt);
      const daysSinceEnrollment = Math.floor(
        (Date.now() - enrolledAtDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      console.log(`[Assignments] Days since enrollment: ${daysSinceEnrollment}`);
      
      // Filter unlocked chapters
      const unlockedChapters = chapters.filter(
        chapter => daysSinceEnrollment >= chapter.unlockDelayDays
      );
      console.log(`[Assignments] Unlocked chapters: ${unlockedChapters.length}/${chapters.length}`);
      
      // Get assignments for unlocked chapters
      const chaptersWithAssignments = await Promise.all(
        unlockedChapters.map(async (chapter) => {
          const assignments = await storage.getAssignmentsByChapter(chapter.id);
          console.log(`[Assignments] Chapter ${chapter.weekNumber} has ${assignments.length} assignments`);
          
          // Get user submissions
          const userSubmissions = await storage.getUserAssignmentSubmissions(userId);
          const submissionMap = new Map(userSubmissions.map(s => [s.assignmentId, s]));
          
          // Add submission and due date info
          const assignmentsWithStatus = assignments.map(assignment => ({
            ...assignment,
            submission: submissionMap.get(assignment.id) || null,
            dueDate: new Date(
              enrolledAtDate.getTime() + 
              (chapter.unlockDelayDays + assignment.dueAfterUnlockDays) * 24 * 60 * 60 * 1000
            )
          }));
          
          return {
            ...chapter,
            assignments: assignmentsWithStatus
          };
        })
      );
      
      // Filter chapters that have assignments
      const chaptersWithActualAssignments = chaptersWithAssignments.filter(
        chapter => chapter.assignments.length > 0
      );
      
      res.json(chaptersWithActualAssignments);
    } catch (error) {
      console.error("Error fetching dashboard assignments:", error);
      res.status(500).json({ message: "Failed to fetch assignments" });
    }
  });

  // Dashboard stats (protected)
  app.get('/api/dashboard/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Get all user progress
      const progress = await storage.getUserProgress(userId);
      const enrollments = await storage.getUserEnrollments(userId);
      const achievements = await storage.getUserAchievements(userId);
      
      // Calculate stats
      const completedLessons = progress.filter(p => p.isCompleted).length;
      const totalLessons = 60; // This should be dynamic based on course
      
      // Get quiz attempts for average score
      const enrollment = enrollments[0];
      let avgQuizScore = 0;
      if (enrollment) {
        const chapters = await storage.getChaptersByCourse(enrollment.courseId);
        let totalScore = 0;
        let quizCount = 0;
        
        for (const chapter of chapters) {
          const quiz = await storage.getQuizByChapter(chapter.id);
          if (quiz) {
            const attempts = await storage.getUserQuizAttempts(userId, quiz.id);
            if (attempts.length > 0) {
              // Get best score
              const bestAttempt = attempts.reduce((best, current) => 
                current.score > best.score ? current : best
              );
              totalScore += (bestAttempt.score / bestAttempt.totalQuestions) * 100;
              quizCount++;
            }
          }
        }
        
        avgQuizScore = quizCount > 0 ? Math.round(totalScore / quizCount) : 0;
      }

      const stats = {
        courseProgress: Math.round((completedLessons / totalLessons) * 100),
        lessonsCompleted: completedLessons,
        totalLessons,
        quizScore: avgQuizScore,
        certificates: enrollments.filter(e => e.status === 'completed').length,
        achievements: achievements.length
      };

      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Leaderboard routes
  app.get('/api/leaderboard/quiz-scores', isAuthenticated, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const topScores = await storage.getTopQuizScores(limit);
      res.json(topScores);
    } catch (error) {
      console.error("Error fetching quiz scores leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch quiz scores leaderboard" });
    }
  });

  app.get('/api/leaderboard/speed', isAuthenticated, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const topSpeed = await storage.getTopSpeedRunners(limit);
      res.json(topSpeed);
    } catch (error) {
      console.error("Error fetching speed leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch speed leaderboard" });
    }
  });

  app.get('/api/leaderboard/consistency', isAuthenticated, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const topConsistency = await storage.getTopConsistencyUsers(limit);
      res.json(topConsistency);
    } catch (error) {
      console.error("Error fetching consistency leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch consistency leaderboard" });
    }
  });

  app.get('/api/leaderboard/xp', isAuthenticated, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const topXPEarners = await storage.getTopXPEarners(limit);
      res.json(topXPEarners);
    } catch (error) {
      console.error("Error fetching XP leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch XP leaderboard" });
    }
  });

  // Percentile Ranking routes (must come before general /api/stats/:userId route)
  app.get('/api/stats/:userId/percentile', statsLimiter, isAuthenticated, async (req, res) => {
    try {
      const percentileData = await storage.getUserPercentileRank(req.params.userId);
      res.json(percentileData);
    } catch (error) {
      console.error("Error fetching user percentile:", error);
      res.status(500).json({ message: "Failed to fetch percentile rank" });
    }
  });

  // User stats route
  app.get('/api/stats/:userId', statsLimiter, isAuthenticated, async (req, res) => {
    try {
      let stats = await storage.getUserStats(req.params.userId);
      
      // Auto-create stats for new users
      if (!stats) {
        stats = await storage.createOrUpdateUserStats({
          userId: req.params.userId,
          currentStreak: 0,
          longestStreak: 0,
          totalXP: 0,
          currentLevel: 1,
        });
      }
      
      res.json(stats);
    } catch (error) {
      console.error("Error fetching user stats:", error);
      res.status(500).json({ message: "Failed to fetch user stats" });
    }
  });

  // Badge routes
  app.get('/api/badges', isAuthenticated, async (req, res) => {
    try {
      const badges = await storage.getAllBadges();
      res.json(badges);
    } catch (error) {
      console.error("Error fetching badges:", error);
      res.status(500).json({ message: "Failed to fetch badges" });
    }
  });

  app.get('/api/badges/user/:userId', isAuthenticated, async (req, res) => {
    try {
      const userBadges = await storage.getUserBadges(req.params.userId);
      res.json(userBadges);
    } catch (error) {
      console.error("Error fetching user badges:", error);
      res.status(500).json({ message: "Failed to fetch user badges" });
    }
  });

  // Hall of Fame routes
  app.get('/api/hall-of-fame/top-performers', isAuthenticated, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const topPerformers = await storage.getTopXPEarners(limit);
      res.json(topPerformers);
    } catch (error) {
      console.error("Error fetching top performers:", error);
      res.status(500).json({ message: "Failed to fetch top performers" });
    }
  });

  app.get('/api/hall-of-fame/recent-badges', isAuthenticated, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const recentBadges = await storage.getRecentBadgeUnlocks(limit);
      res.json(recentBadges);
    } catch (error) {
      console.error("Error fetching recent badge unlocks:", error);
      res.status(500).json({ message: "Failed to fetch recent badge unlocks" });
    }
  });

  app.get('/api/hall-of-fame/completers/:courseId', isAuthenticated, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const completers = await storage.getCourseCompleters(req.params.courseId, limit);
      res.json(completers);
    } catch (error) {
      console.error("Error fetching course completers:", error);
      res.status(500).json({ message: "Failed to fetch course completers" });
    }
  });

  // Study Buddy routes
  app.get('/api/study-buddies/:courseId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = parseInt(req.query.limit as string) || 5;
      const buddies = await storage.getStudyBuddies(userId, req.params.courseId, limit);
      res.json(buddies);
    } catch (error) {
      console.error("Error fetching study buddies:", error);
      res.status(500).json({ message: "Failed to fetch study buddies" });
    }
  });

  // Assessment routes
  app.get('/api/assessments/course/:courseId', isAuthenticated, async (req, res) => {
    try {
      const assessments = await storage.getAssessmentsByCourse(req.params.courseId);
      res.json(assessments);
    } catch (error) {
      console.error("Error fetching assessments:", error);
      res.status(500).json({ message: "Failed to fetch assessments" });
    }
  });

  app.get('/api/assessments/:assessmentId', isAuthenticated, async (req, res) => {
    try {
      const assessment = await storage.getAssessmentById(req.params.assessmentId);
      if (!assessment) {
        return res.status(404).json({ message: "Assessment not found" });
      }
      res.json(assessment);
    } catch (error) {
      console.error("Error fetching assessment:", error);
      res.status(500).json({ message: "Failed to fetch assessment" });
    }
  });

  app.get('/api/assessments/:assessmentId/questions', isAuthenticated, async (req, res) => {
    try {
      const questions = await storage.getAssessmentQuestions(req.params.assessmentId);
      res.json(questions);
    } catch (error) {
      console.error("Error fetching assessment questions:", error);
      res.status(500).json({ message: "Failed to fetch questions" });
    }
  });

  app.post('/api/assessments/:assessmentId/submit', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { answers, timeSpent } = req.body;
      
      // Get assessment and questions
      const assessment = await storage.getAssessmentById(req.params.assessmentId);
      if (!assessment) {
        return res.status(404).json({ message: "Assessment not found" });
      }
      
      const questions = await storage.getAssessmentQuestions(req.params.assessmentId);
      
      // Calculate score
      let correctCount = 0;
      const answerData = questions.map((question) => {
        const userAnswer = answers[question.id];
        const isCorrect = userAnswer === question.correctAnswer;
        
        if (isCorrect) correctCount++;
        
        return {
          questionId: question.id,
          userAnswer: userAnswer || '',
          isCorrect,
        };
      });
      
      const score = Math.round((correctCount / questions.length) * 100);
      const passed = score >= assessment.passingScore;
      
      // Create attempt first
      const attempt = await storage.createAssessmentAttempt({
        assessmentId: req.params.assessmentId,
        userId,
        score,
        totalQuestions: questions.length,
        passed,
        timeSpent,
      });
      
      // Then insert all answers with the correct attemptId
      await Promise.all(
        answerData.map(answer =>
          storage.createAssessmentAnswer({
            attemptId: attempt.id,
            questionId: answer.questionId,
            userAnswer: answer.userAnswer,
            isCorrect: answer.isCorrect,
          })
        )
      );
      
      res.json({ attempt, score, passed });
    } catch (error) {
      console.error("Error submitting assessment:", error);
      res.status(500).json({ message: "Failed to submit assessment" });
    }
  });

  app.get('/api/assessments/history/:courseId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const history = await storage.getUserAssessmentHistory(userId, req.params.courseId);
      res.json(history);
    } catch (error) {
      console.error("Error fetching assessment history:", error);
      res.status(500).json({ message: "Failed to fetch assessment history" });
    }
  });

  // Early Unlock routes
  app.get('/api/early-unlock/check/:chapterId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const result = await storage.checkEarlyUnlockEligibility(userId, req.params.chapterId);
      res.json(result);
    } catch (error) {
      console.error("Error checking early unlock eligibility:", error);
      res.status(500).json({ message: "Failed to check eligibility" });
    }
  });

  app.post('/api/early-unlock/:chapterId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Check eligibility first
      const eligibility = await storage.checkEarlyUnlockEligibility(userId, req.params.chapterId);
      if (!eligibility.eligible) {
        return res.status(400).json({ message: eligibility.reason });
      }

      await storage.unlockChapterEarly(userId, req.params.chapterId);
      res.json({ message: "Chapter unlocked successfully!", chapterId: req.params.chapterId });
    } catch (error) {
      console.error("Error unlocking chapter early:", error);
      res.status(500).json({ message: "Failed to unlock chapter" });
    }
  });

  app.get('/api/early-unlock/unlocked', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const unlockedChapters = await storage.getEarlyUnlockedChapters(userId);
      res.json(unlockedChapters);
    } catch (error) {
      console.error("Error fetching early unlocked chapters:", error);
      res.status(500).json({ message: "Failed to fetch unlocked chapters" });
    }
  });

  // XP Multiplier routes
  app.get('/api/multipliers', async (req, res) => {
    try {
      const multipliers = await storage.getActiveMultipliers();
      res.json(multipliers);
    } catch (error) {
      console.error("Error fetching multipliers:", error);
      res.status(500).json({ message: "Failed to fetch multipliers" });
    }
  });

  // Weekly Challenge routes
  app.get('/api/weekly-challenge', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Get user's enrollment to determine current week
      const enrollments = await storage.getUserEnrollments(userId);
      if (!enrollments || enrollments.length === 0) {
        return res.json(null);
      }
      
      const enrollment = enrollments[0];
      const daysSinceEnrollment = Math.floor(
        (Date.now() - enrollment.enrolledAt.getTime()) / (1000 * 60 * 60 * 24)
      );
      const currentWeek = Math.floor(daysSinceEnrollment / 7) + 1; // 1-based week number
      
      // Calculate week number and year for deterministic challenge
      const now = new Date();
      const startOfYear = new Date(now.getFullYear(), 0, 1);
      const dayOfYear = Math.floor((now.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24));
      const weekNumber = Math.ceil(dayOfYear / 7);
      const year = now.getFullYear();
      
      // Get chapters user has access to (completed or unlocked)
      const chapters = await storage.getChaptersByCourse(enrollment.courseId);
      const eligibleChapters = chapters.filter((ch: any) => {
        const unlockDay = ch.unlockDelayDays || 0;
        return daysSinceEnrollment >= unlockDay && ch.weekNumber < currentWeek;
      });
      
      if (eligibleChapters.length === 0) {
        return res.json(null); // No past chapters for challenge yet
      }
      
      // Get quiz questions from eligible chapters
      const eligibleQuestionIds: string[] = [];
      for (const chapter of eligibleChapters) {
        const quiz = await storage.getQuizByChapter(chapter.id);
        if (quiz) {
          const questions = await storage.getQuizQuestions(quiz.id);
          eligibleQuestionIds.push(...questions.map(q => q.id));
        }
      }
      
      if (eligibleQuestionIds.length < 10) {
        return res.json(null); // Not enough questions yet
      }
      
      // Get or create deterministic challenge for this week
      const challenge = await storage.getOrCreateWeeklyChallengeForWeek(
        weekNumber,
        year,
        eligibleQuestionIds
      );
      
      // Fetch the full questions for display
      const questions = await storage.getQuizQuestionsByIds(challenge.questionIds);
      
      // Check if user has already attempted this challenge
      const existingAttempt = await storage.getUserChallengeAttempt(userId, challenge.id);
      
      res.json({
        ...challenge,
        questions,
        currentWeek,
        eligibleWeeks: eligibleChapters.map((ch: any) => ch.weekNumber),
        hasAttempted: !!existingAttempt,
        attemptScore: existingAttempt?.score,
        attemptXP: existingAttempt?.xpEarned,
      });
    } catch (error) {
      console.error("Error fetching weekly challenge:", error);
      res.status(500).json({ message: "Failed to fetch weekly challenge" });
    }
  });

  app.post('/api/weekly-challenge', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { questionCount = 10, startDate, endDate } = req.body;

      // Get all quizzes with their questions
      const allQuizzesWithQuestions = await storage.getAllQuizzesWithQuestions();
      
      // Build pool from published quizzes only
      const eligibleQuestions: any[] = [];
      for (const quizData of allQuizzesWithQuestions) {
        if (quizData.quiz.isPublished) {
          const questions = await storage.getQuizQuestions(quizData.quiz.id);
          eligibleQuestions.push(...questions);
        }
      }
      
      if (eligibleQuestions.length < questionCount) {
        return res.status(400).json({ 
          message: `Not enough eligible questions available. Need ${questionCount}, have ${eligibleQuestions.length}` 
        });
      }

      // Randomly select questions
      const shuffled = [...eligibleQuestions].sort(() => Math.random() - 0.5);
      const selectedQuestions = shuffled.slice(0, questionCount);
      const questionIds = selectedQuestions.map((q: any) => q.id);

      // Calculate dates for this week if not provided
      const now = new Date();
      const weekStart = startDate ? new Date(startDate) : new Date(now);
      const weekEnd = endDate ? new Date(endDate) : new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000);

      // Calculate 1-based week number
      const startOfYear = new Date(now.getFullYear(), 0, 1);
      const weekNumber = Math.floor((now.getTime() - startOfYear.getTime()) / (7 * 24 * 60 * 60 * 1000)) + 1;

      const challengeData = {
        weekNumber,
        year: now.getFullYear(),
        questionIds,
        xpReward: 500,
        bonusXPForPerfect: 200,
        startsAt: weekStart,
        endsAt: weekEnd,
        isActive: true,
      };

      const challenge = await storage.createWeeklyChallenge(challengeData);
      res.json(challenge);
    } catch (error) {
      console.error("Error creating weekly challenge:", error);
      res.status(500).json({ message: "Failed to create weekly challenge" });
    }
  });

  app.post('/api/weekly-challenge/attempt', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { challengeId, answers, questionIds: submittedQuestionIds } = req.body;

      if (!challengeId || !answers || typeof answers !== 'object' || !submittedQuestionIds) {
        return res.status(400).json({ message: "Invalid attempt data" });
      }

      // Check if user has already attempted this challenge
      const existingAttempt = await storage.getUserChallengeAttempt(userId, challengeId);
      if (existingAttempt) {
        return res.status(400).json({ 
          message: "You have already completed this weekly challenge",
          attempt: existingAttempt,
        });
      }

      // Get questions for this challenge
      const questionIds = submittedQuestionIds as string[];
      const questions = await storage.getQuizQuestionsByIds(questionIds);
      const questionMap = new Map(questions.map(q => [q.id, q]));

      // Calculate score
      let correctCount = 0;
      for (const questionId of questionIds) {
        const question = questionMap.get(questionId);
        if (question && answers[questionId] === question.correctAnswer) {
          correctCount++;
        }
      }

      const totalQuestions = questionIds.length;
      const isPerfect = correctCount === totalQuestions;
      const baseXP = 500;
      const bonusXP = 200;
      const xpEarned = isPerfect ? baseXP + bonusXP : baseXP;

      // Save attempt and award XP
      const attemptData = {
        userId,
        challengeId,
        score: correctCount,
        totalQuestions,
        xpEarned,
        answers,
        completionTimeSeconds: 0, // Can be enhanced with timer tracking
      };

      const attempt = await storage.submitWeeklyChallengeAttempt(attemptData);

      // If perfect score (100%), automatically unlock next chapter early
      let unlockedChapter = null;
      if (isPerfect) {
        try {
          // Get user's enrollment to find their course
          const enrollments = await storage.getUserEnrollments(userId);
          if (enrollments.length > 0) {
            const courseId = enrollments[0].courseId;
            
            // Find the current week's challenge to determine week number
            const currentChallenge = await storage.getWeeklyChallengeById(challengeId);
            
            if (currentChallenge) {
              const nextWeekNumber = currentChallenge.weekNumber + 1;
              
              // Find the next chapter (Week N+1) to unlock
              const allChapters = await storage.getChaptersByCourse(courseId);
              const nextChapter = allChapters.find(ch => ch.weekNumber === nextWeekNumber);
              
              if (nextChapter) {
                // Unlock it automatically
                await storage.unlockChapterEarly(userId, nextChapter.id);
                unlockedChapter = {
                  id: nextChapter.id,
                  title: nextChapter.title,
                  weekNumber: nextChapter.weekNumber
                };
              }
            }
          }
        } catch (error) {
          console.error("Error auto-unlocking chapter after perfect weekly challenge:", error);
          // Don't fail the request if unlock fails
        }
      }

      // Return results
      res.json({
        ...attempt,
        isPerfect,
        unlockedChapter,
      });
    } catch (error) {
      console.error("Error submitting weekly challenge attempt:", error);
      res.status(500).json({ message: "Failed to submit attempt" });
    }
  });

  // AI Mentor Chat - Get history
  app.get('/api/ai-mentor/history', isAuthenticated, async (req, res) => {
    try {
      const userId = req.user!.claims.sub;
      const history = await storage.getUserChatHistory(userId, 50);
      
      // Return in reverse order (oldest first) for chat display
      res.json(history.reverse());
    } catch (error) {
      console.error("Error fetching chat history:", error);
      res.status(500).json({ message: "Failed to fetch chat history" });
    }
  });

  // AI Mentor Chat - Send message
  app.post('/api/ai-mentor/chat', aiChatLimiter, isAuthenticated, async (req, res) => {
    try {
      const userId = req.user!.claims.sub;
      const { message } = req.body;
      
      if (!message || typeof message !== 'string') {
        return res.status(400).json({ message: "Message is required" });
      }

      // Get user context for better AI responses
      const user = await storage.getUser(userId);
      const stats = await storage.getUserStats(userId);
      const enrollments = await storage.getUserEnrollments(userId);
      
      // Build context snapshot
      const contextSnapshot = {
        level: stats?.currentLevel || 1,
        xp: stats?.totalXP || 0,
        enrolledCourses: enrollments?.length || 0,
      };

      // Save user message to database
      await storage.createChatMessage({
        userId,
        role: "user",
        content: message,
        contextSnapshot,
      });

      // Get recent chat history (last 10 messages for context)
      const history = await storage.getUserChatHistory(userId, 10);
      
      // Build messages array for AI (most recent first in DB, reverse for chronological)
      const previousMessages = history
        .reverse()
        .map(msg => ({ role: msg.role, content: msg.content }));

      // Get AI response
      const aiResponse = await getChatResponse(previousMessages);

      // Save AI response to database
      await storage.createChatMessage({
        userId,
        role: "assistant",
        content: aiResponse,
        contextSnapshot,
      });

      res.json({ message: aiResponse });
    } catch (error) {
      console.error("Error in AI mentor chat:", error);
      res.status(500).json({ message: "Failed to get chat response" });
    }
  });

  // ========================================
  // ADMIN ROUTES
  // ========================================

  // Admin check route
  app.get('/api/admin/check', isAuthenticated, isAdmin, async (req, res) => {
    res.json({ isAdmin: true });
  });

  // Lesson management
  app.get('/api/admin/lessons', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const lessons = await storage.getAllLessonsWithDetails();
      res.json(lessons);
    } catch (error) {
      console.error("Error fetching lessons:", error);
      res.status(500).json({ message: "Failed to fetch lessons" });
    }
  });

  // Get lessons by chapter (admin route without enrollment checks)
  app.get('/api/admin/lessons/chapter/:chapterId', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const lessons = await storage.getLessonsByChapter(req.params.chapterId);
      res.json(lessons);
    } catch (error) {
      console.error("Error fetching lessons for chapter:", error);
      res.status(500).json({ message: "Failed to fetch lessons" });
    }
  });

  app.put('/api/admin/lessons/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { title, description, videoUrl, pdfUrl, pdfName, durationMinutes, content, isPublished } = req.body;
      console.log('Updating lesson', req.params.id, 'with pdfUrl:', pdfUrl, 'pdfName:', pdfName);
      const updated = await storage.updateLesson(req.params.id, {
        title,
        description,
        videoUrl,
        pdfUrl,
        pdfName,
        durationMinutes,
        content,
        isPublished,
      });
      console.log('Updated lesson:', { id: updated.id, title: updated.title, pdfUrl: updated.pdfUrl, pdfName: updated.pdfName });
      res.json(updated);
    } catch (error) {
      console.error("Error updating lesson:", error);
      res.status(500).json({ message: "Failed to update lesson" });
    }
  });

  app.post('/api/admin/lessons', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { chapterId, title, description, videoUrl, pdfUrl, pdfName, durationMinutes, content, orderIndex } = req.body;
      console.log('Creating lesson with pdfUrl:', pdfUrl, 'pdfName:', pdfName);
      const lesson = await storage.createLesson({
        chapterId,
        title,
        description,
        videoUrl,
        pdfUrl,
        pdfName,
        durationMinutes,
        content,
        orderIndex,
        isPublished: true,
      });
      console.log('Created lesson:', { id: lesson.id, title: lesson.title, pdfUrl: lesson.pdfUrl, pdfName: lesson.pdfName });
      res.json(lesson);
    } catch (error) {
      console.error("Error creating lesson:", error);
      res.status(500).json({ message: "Failed to create lesson" });
    }
  });

  app.delete('/api/admin/lessons/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.deleteLesson(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting lesson:", error);
      res.status(500).json({ message: "Failed to delete lesson" });
    }
  });

  // Chapter management
  app.get('/api/admin/chapters', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const chapters = await storage.getAllChaptersWithDetails();
      res.json(chapters);
    } catch (error) {
      console.error("Error fetching chapters:", error);
      res.status(500).json({ message: "Failed to fetch chapters" });
    }
  });

  app.put('/api/admin/chapters/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { title, description, weekNumber, unlockDelayDays, isPublished } = req.body;
      const updated = await storage.updateChapter(req.params.id, {
        title,
        description,
        weekNumber,
        unlockDelayDays,
        isPublished,
      });
      res.json(updated);
    } catch (error) {
      console.error("Error updating chapter:", error);
      res.status(500).json({ message: "Failed to update chapter" });
    }
  });

  app.post('/api/admin/chapters', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { courseId, title, description, weekNumber, unlockDelayDays, orderIndex } = req.body;
      const chapter = await storage.createChapter({
        courseId,
        title,
        description,
        weekNumber,
        unlockDelayDays,
        orderIndex,
        isPublished: true,
      });
      res.json(chapter);
    } catch (error) {
      console.error("Error creating chapter:", error);
      res.status(500).json({ message: "Failed to create chapter" });
    }
  });

  app.delete('/api/admin/chapters/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.deleteChapter(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting chapter:", error);
      res.status(500).json({ message: "Failed to delete chapter" });
    }
  });

  const reorderChaptersSchema = z.object({
    orderedChapterIds: z.array(z.string()).min(1),
  });

  app.patch('/api/admin/chapters/reorder', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { orderedChapterIds } = reorderChaptersSchema.parse(req.body);
      await storage.reorderChapters(orderedChapterIds);
      res.json({ success: true });
    } catch (error) {
      console.error("Error reordering chapters:", error);
      res.status(500).json({ message: "Failed to reorder chapters" });
    }
  });

  const reorderLessonsSchema = z.object({
    chapterId: z.string(),
    orderedLessonIds: z.array(z.string()).min(1),
  });

  app.patch('/api/admin/lessons/reorder', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { chapterId, orderedLessonIds } = reorderLessonsSchema.parse(req.body);
      await storage.reorderLessons(chapterId, orderedLessonIds);
      res.json({ success: true });
    } catch (error) {
      console.error("Error reordering lessons:", error);
      res.status(500).json({ message: "Failed to reorder lessons" });
    }
  });

  // Assignment management
  app.get('/api/admin/assignments', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { chapterId, lessonId } = req.query;
      let assignments;
      if (lessonId) {
        assignments = await storage.getAssignmentsByLesson(lessonId as string);
      } else if (chapterId) {
        assignments = await storage.getAssignmentsByChapter(chapterId as string);
      } else {
        return res.status(400).json({ message: "chapterId or lessonId required" });
      }
      res.json(assignments);
    } catch (error) {
      console.error("Error fetching assignments:", error);
      res.status(500).json({ message: "Failed to fetch assignments" });
    }
  });

  app.post('/api/admin/assignments', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { chapterId, lessonId, title, description, instructions, type, config, xpReward, dueAfterUnlockDays, orderIndex } = req.body;
      const assignment = await storage.createAssignment({
        chapterId,
        lessonId: lessonId || null,
        title,
        description,
        instructions,
        type,
        config,
        xpReward: xpReward || 150,
        dueAfterUnlockDays: dueAfterUnlockDays || 7,
        orderIndex,
        isPublished: true,
      });
      res.json(assignment);
    } catch (error) {
      console.error("Error creating assignment:", error);
      res.status(500).json({ message: "Failed to create assignment" });
    }
  });

  app.put('/api/admin/assignments/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { title, description, instructions, type, config, xpReward, dueAfterUnlockDays, orderIndex, isPublished } = req.body;
      const updated = await storage.updateAssignment(req.params.id, {
        title,
        description,
        instructions,
        type,
        config,
        xpReward,
        dueAfterUnlockDays,
        orderIndex,
        isPublished,
      });
      res.json(updated);
    } catch (error) {
      console.error("Error updating assignment:", error);
      res.status(500).json({ message: "Failed to update assignment" });
    }
  });

  app.delete('/api/admin/assignments/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.deleteAssignment(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting assignment:", error);
      res.status(500).json({ message: "Failed to delete assignment" });
    }
  });

  // Quiz management
  app.get('/api/admin/quizzes', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const quizzes = await storage.getAllQuizzesWithQuestions();
      res.json(quizzes);
    } catch (error) {
      console.error("Error fetching quizzes:", error);
      res.status(500).json({ message: "Failed to fetch quizzes" });
    }
  });

  app.put('/api/admin/quizzes/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { title, description, passingScore, timeLimit, isPublished } = req.body;
      const updated = await storage.updateQuiz(req.params.id, {
        title,
        description,
        passingScore,
        timeLimit,
        isPublished,
      });
      res.json(updated);
    } catch (error) {
      console.error("Error updating quiz:", error);
      res.status(500).json({ message: "Failed to update quiz" });
    }
  });

  app.post('/api/admin/quizzes', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { chapterId, phaseId, type, title, description, passingScore, timeLimit, isPublished } = req.body;
      const quiz = await storage.createQuiz({
        chapterId,
        phaseId,
        type,
        title,
        description,
        passingScore,
        timeLimit,
        isPublished,
      });
      res.json(quiz);
    } catch (error) {
      console.error("Error creating quiz:", error);
      res.status(500).json({ message: "Failed to create quiz" });
    }
  });

  app.delete('/api/admin/quizzes/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.deleteQuiz(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting quiz:", error);
      res.status(500).json({ message: "Failed to delete quiz" });
    }
  });

  app.get('/api/admin/quizzes/:id/questions', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const questions = await storage.getQuizQuestions(req.params.id);
      res.json(questions);
    } catch (error) {
      console.error("Error fetching quiz questions:", error);
      res.status(500).json({ message: "Failed to fetch quiz questions" });
    }
  });

  app.post('/api/admin/quizzes/:id/questions', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { question, options, correctAnswer, orderIndex } = req.body;
      const quizQuestion = await storage.createQuizQuestion({
        quizId: req.params.id,
        question,
        options,
        correctAnswer,
        orderIndex,
      });
      res.json(quizQuestion);
    } catch (error) {
      console.error("Error creating quiz question:", error);
      res.status(500).json({ message: "Failed to create quiz question" });
    }
  });

  app.put('/api/admin/quiz-questions/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { question, options, correctAnswer, orderIndex } = req.body;
      const updated = await storage.updateQuizQuestion(req.params.id, {
        question,
        options,
        correctAnswer,
        orderIndex,
      });
      res.json(updated);
    } catch (error) {
      console.error("Error updating quiz question:", error);
      res.status(500).json({ message: "Failed to update quiz question" });
    }
  });

  app.delete('/api/admin/quiz-questions/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.deleteQuizQuestion(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting quiz question:", error);
      res.status(500).json({ message: "Failed to delete quiz question" });
    }
  });

  // Phase management
  app.get('/api/admin/phases', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { courseId } = req.query;
      if (!courseId) {
        return res.status(400).json({ message: "courseId is required" });
      }
      const phases = await storage.getPhasesByCourse(courseId as string);
      res.json(phases);
    } catch (error) {
      console.error("Error fetching phases:", error);
      res.status(500).json({ message: "Failed to fetch phases" });
    }
  });

  app.post('/api/admin/phases', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { courseId, phaseNumber, title, description, startWeek, endWeek } = req.body;
      const phase = await storage.createPhase({
        courseId,
        phaseNumber,
        title,
        description,
        startWeek,
        endWeek,
      });
      res.json(phase);
    } catch (error) {
      console.error("Error creating phase:", error);
      res.status(500).json({ message: "Failed to create phase" });
    }
  });

  app.put('/api/admin/phases/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { phaseNumber, title, description, startWeek, endWeek } = req.body;
      const updated = await storage.updatePhase(req.params.id, {
        phaseNumber,
        title,
        description,
        startWeek,
        endWeek,
      });
      res.json(updated);
    } catch (error) {
      console.error("Error updating phase:", error);
      res.status(500).json({ message: "Failed to update phase" });
    }
  });

  app.delete('/api/admin/phases/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.deletePhase(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting phase:", error);
      res.status(500).json({ message: "Failed to delete phase" });
    }
  });

  // User enrollment management (for manually enrolling after strategy calls)
  app.post('/api/admin/enroll', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { email, courseId } = req.body;
      
      // Find user by email
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Check if already enrolled
      const existing = await storage.getEnrollment(user.id, courseId);
      if (existing) {
        return res.status(400).json({ message: "User already enrolled" });
      }

      // Create enrollment
      const enrollment = await storage.createEnrollment({
        userId: user.id,
        courseId,
        status: 'active',
      });

      res.json(enrollment);
    } catch (error) {
      console.error("Error enrolling user:", error);
      res.status(500).json({ message: "Failed to enroll user" });
    }
  });

  // Get all users (for enrollment management)
  app.get('/api/admin/users', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  // Get admin stats for overview dashboard
  app.get('/api/admin/stats', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch admin stats" });
    }
  });

  // Get all students with progress
  app.get('/api/admin/students', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const students = await storage.getAllStudentsWithProgress();
      res.json(students);
    } catch (error) {
      console.error("Error fetching students:", error);
      res.status(500).json({ message: "Failed to fetch students" });
    }
  });

  // Get detailed student information
  app.get('/api/admin/students/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const studentId = req.params.id;
      const student = await storage.getStudentDetails(studentId);
      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }
      res.json(student);
    } catch (error) {
      console.error("Error fetching student details:", error);
      res.status(500).json({ message: "Failed to fetch student details" });
    }
  });

  // Submit feedback on assignment submission
  app.post('/api/admin/assignments/:submissionId/feedback', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { submissionId } = req.params;
      const { feedback } = req.body;
      
      await storage.updateAssignmentFeedback(submissionId, feedback);
      res.json({ message: "Feedback submitted successfully" });
    } catch (error) {
      console.error("Error submitting assignment feedback:", error);
      res.status(500).json({ message: "Failed to submit feedback" });
    }
  });

  // Submit feedback on quiz attempt
  app.post('/api/admin/quiz-attempts/:attemptId/feedback', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { attemptId } = req.params;
      const { feedback } = req.body;
      
      await storage.updateQuizAttemptFeedback(attemptId, feedback);
      res.json({ message: "Quiz feedback submitted successfully" });
    } catch (error) {
      console.error("Error submitting quiz feedback:", error);
      res.status(500).json({ message: "Failed to submit quiz feedback" });
    }
  });

  // Analytics: Pending assignments review
  app.get('/api/admin/analytics/pending-assignments', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const pendingAssignments = await storage.getPendingAssignments();
      res.json(pendingAssignments);
    } catch (error) {
      console.error("Error fetching pending assignments:", error);
      res.status(500).json({ message: "Failed to fetch pending assignments" });
    }
  });

  // Analytics: Progress analytics
  app.get('/api/admin/analytics/progress', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const progressAnalytics = await storage.getProgressAnalytics();
      res.json(progressAnalytics);
    } catch (error) {
      console.error("Error fetching progress analytics:", error);
      res.status(500).json({ message: "Failed to fetch progress analytics" });
    }
  });

  // Analytics: Quiz analytics
  app.get('/api/admin/analytics/quizzes', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const quizAnalytics = await storage.getQuizAnalytics();
      res.json(quizAnalytics);
    } catch (error) {
      console.error("Error fetching quiz analytics:", error);
      res.status(500).json({ message: "Failed to fetch quiz analytics" });
    }
  });

  // Analytics: Engagement analytics
  app.get('/api/admin/analytics/engagement', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const engagementAnalytics = await storage.getEngagementAnalytics();
      res.json(engagementAnalytics);
    } catch (error) {
      console.error("Error fetching engagement analytics:", error);
      res.status(500).json({ message: "Failed to fetch engagement analytics" });
    }
  });

  // XP Multiplier Management
  app.get('/api/admin/multipliers', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const allMultipliers = await storage.getAllMultipliers();
      res.json(allMultipliers);
    } catch (error) {
      console.error("Error fetching multipliers:", error);
      res.status(500).json({ message: "Failed to fetch multipliers" });
    }
  });

  app.post('/api/admin/multipliers', isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { multiplier, type, startTime, endTime, description } = req.body;
      
      if (!multiplier || !type || !startTime || !endTime) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      if (multiplier < 1 || multiplier > 10) {
        return res.status(400).json({ message: "Multiplier must be between 1 and 10" });
      }

      if (!['global', 'lesson', 'quiz', 'challenge'].includes(type)) {
        return res.status(400).json({ message: "Invalid multiplier type" });
      }

      const newMultiplier = await storage.createMultiplier({
        multiplier: Number(multiplier),
        type,
        name: description || `${multiplier}x ${type} XP Boost`,
        description,
        startsAt: new Date(startTime),
        endsAt: new Date(endTime),
      });

      res.json(newMultiplier);
    } catch (error) {
      console.error("Error creating multiplier:", error);
      res.status(500).json({ message: "Failed to create multiplier" });
    }
  });

  app.delete('/api/admin/multipliers/:id', isAuthenticated, isAdmin, async (req, res) => {
    try {
      await storage.deactivateMultiplier(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deactivating multiplier:", error);
      res.status(500).json({ message: "Failed to deactivate multiplier" });
    }
  });

  // Paper Trading routes
  // Get all portfolios for current user
  app.get('/api/paper-trading/portfolios', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const portfolios = await storage.getUserPortfolios(userId);
      res.json(portfolios);
    } catch (error) {
      console.error("Error fetching portfolios:", error);
      res.status(500).json({ message: "Failed to fetch portfolios" });
    }
  });

  // Create new portfolio
  app.post('/api/paper-trading/portfolios', tradingLimiter, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { name = 'My Portfolio', initialBalance = '10000' } = req.body;

      console.log("Creating portfolio with data:", { userId, name, initialBalance });

      const portfolio = await storage.createPortfolio({
        userId,
        name,
        initialBalance,
        currentBalance: initialBalance,
        totalValue: initialBalance,
        returnPercentage: '0',
        isActive: true,
      });

      console.log("Portfolio created successfully:", portfolio);
      res.json(portfolio);
    } catch (error) {
      console.error("Error creating portfolio - Full error:", error);
      console.error("Error stack:", (error as Error).stack);
      res.status(500).json({ message: "Failed to create portfolio", error: (error as Error).message });
    }
  });

  // Get portfolio with holdings
  app.get('/api/paper-trading/portfolio/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const portfolio = await storage.getPortfolio(req.params.id);

      if (!portfolio) {
        return res.status(404).json({ message: "Portfolio not found" });
      }

      if (portfolio.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      const holdings = await storage.getPortfolioHoldings(portfolio.id);
      const transactions = await storage.getPortfolioTransactions(portfolio.id, 20);

      res.json({
        ...portfolio,
        holdings,
        recentTransactions: transactions,
      });
    } catch (error) {
      console.error("Error fetching portfolio details:", error);
      res.status(500).json({ message: "Failed to fetch portfolio details" });
    }
  });

  // Reset paper trading portfolio
  app.post('/api/paper-trading/reset/:portfolioId', tradingLimiter, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const portfolioId = req.params.portfolioId;
      await storage.resetPaperTradingPortfolio(portfolioId, userId);
      res.json({ message: "Portfolio reset to $10,000" });
    } catch (error: any) {
      console.error("Error resetting portfolio:", error);
      res.status(400).json({ message: error.message || "Failed to reset portfolio" });
    }
  });

  // Execute trade (buy or sell)
  app.post('/api/paper-trading/trade', tradingLimiter, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { portfolioId, symbol, type, quantity } = req.body;

      if (!portfolioId || !symbol || !type || !quantity) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      if (type !== 'buy' && type !== 'sell') {
        return res.status(400).json({ message: "Type must be 'buy' or 'sell'" });
      }

      // Validate quantity is numeric and positive
      const quantityNum = parseFloat(quantity);
      if (isNaN(quantityNum) || quantityNum <= 0) {
        return res.status(400).json({ message: "Quantity must be a positive number" });
      }

      const portfolio = await storage.getPortfolio(portfolioId);
      if (!portfolio) {
        return res.status(404).json({ message: "Portfolio not found" });
      }

      if (portfolio.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }

      // Fetch current price from CoinGecko (server-side) to prevent price manipulation
      const currentPrice = await cryptoPriceService.getPrice(symbol);
      if (!currentPrice) {
        return res.status(400).json({ message: "Unable to fetch current price for this asset" });
      }

      const pricePerUnit = currentPrice.currentPrice.toString();
      const totalAmount = parseFloat(quantity) * parseFloat(pricePerUnit);
      const currentBalance = parseFloat(portfolio.currentBalance);

      if (type === 'buy') {
        if (totalAmount > currentBalance) {
          return res.status(400).json({ message: "Insufficient balance" });
        }

        // Create transaction
        await storage.createTransaction({
          portfolioId,
          symbol: symbol.toUpperCase(),
          type: 'buy',
          quantity,
          pricePerUnit,
          totalAmount: totalAmount.toString(),
        });

        // Update or create holding
        const existingHolding = await storage.getHolding(portfolioId, symbol.toUpperCase());
        
        if (existingHolding) {
          const existingQuantity = parseFloat(existingHolding.quantity);
          const existingAvg = parseFloat(existingHolding.averageBuyPrice);
          const newQuantity = existingQuantity + parseFloat(quantity);
          const newAvgPrice = ((existingQuantity * existingAvg) + totalAmount) / newQuantity;

          await storage.createOrUpdateHolding({
            portfolioId,
            symbol: symbol.toUpperCase(),
            quantity: newQuantity.toString(),
            averageBuyPrice: newAvgPrice.toString(),
            currentPrice: pricePerUnit,
            currentValue: (newQuantity * parseFloat(pricePerUnit)).toString(),
          });
        } else {
          await storage.createOrUpdateHolding({
            portfolioId,
            symbol: symbol.toUpperCase(),
            quantity,
            averageBuyPrice: pricePerUnit,
            currentPrice: pricePerUnit,
            currentValue: totalAmount.toString(),
          });
        }

        // Update portfolio balance
        const newBalance = currentBalance - totalAmount;
        await storage.updatePortfolioBalance(portfolioId, newBalance, newBalance, 0);

      } else if (type === 'sell') {
        const holding = await storage.getHolding(portfolioId, symbol.toUpperCase());
        
        if (!holding) {
          return res.status(400).json({ message: "You don't own this asset" });
        }

        const holdingQuantity = parseFloat(holding.quantity);
        if (parseFloat(quantity) > holdingQuantity) {
          return res.status(400).json({ message: "Insufficient quantity to sell" });
        }

        // Create transaction
        await storage.createTransaction({
          portfolioId,
          symbol: symbol.toUpperCase(),
          type: 'sell',
          quantity,
          pricePerUnit,
          totalAmount: totalAmount.toString(),
        });

        // Update holding
        const newQuantity = holdingQuantity - parseFloat(quantity);
        
        if (newQuantity > 0) {
          await storage.createOrUpdateHolding({
            portfolioId,
            symbol: symbol.toUpperCase(),
            quantity: newQuantity.toString(),
            averageBuyPrice: holding.averageBuyPrice,
            currentPrice: pricePerUnit,
            currentValue: (newQuantity * parseFloat(pricePerUnit)).toString(),
          });
        }

        // Update portfolio balance
        const newBalance = currentBalance + totalAmount;
        await storage.updatePortfolioBalance(portfolioId, newBalance, newBalance, 0);
      }

      // Get updated portfolio
      const updatedPortfolio = await storage.getPortfolio(portfolioId);
      const holdings = await storage.getPortfolioHoldings(portfolioId);

      res.json({
        portfolio: updatedPortfolio,
        holdings,
        message: `Successfully ${type === 'buy' ? 'bought' : 'sold'} ${quantity} ${symbol}`,
      });
    } catch (error) {
      console.error("Error executing trade:", error);
      res.status(500).json({ message: "Failed to execute trade" });
    }
  });

  // Get crypto prices
  app.get('/api/paper-trading/prices', async (req, res) => {
    try {
      const symbols = req.query.symbols as string;
      
      if (!symbols) {
        const allSymbols = cryptoPriceService.getSupportedSymbols();
        const prices = await cryptoPriceService.getPrices(allSymbols);
        return res.json(prices);
      }

      const symbolArray = symbols.split(',').map(s => s.trim());
      const prices = await cryptoPriceService.getPrices(symbolArray);
      res.json(prices);
    } catch (error) {
      console.error("Error fetching prices:", error);
      res.status(500).json({ message: "Failed to fetch prices" });
    }
  });

  // Get single price
  app.get('/api/paper-trading/price/:symbol', async (req, res) => {
    try {
      const price = await cryptoPriceService.getPrice(req.params.symbol);
      
      if (!price) {
        return res.status(404).json({ message: "Price not found for symbol" });
      }

      res.json(price);
    } catch (error) {
      console.error("Error fetching price:", error);
      res.status(500).json({ message: "Failed to fetch price" });
    }
  });

  // Get historical chart data
  app.get('/api/paper-trading/chart/:symbol', async (req, res) => {
    try {
      const { symbol } = req.params;
      const days = parseInt(req.query.days as string) || 7;
      
      const historicalData = await cryptoPriceService.getHistoricalData(symbol, days);
      
      if (!historicalData || historicalData.length === 0) {
        return res.status(404).json({ message: "Historical data not found for symbol" });
      }

      res.json(historicalData);
    } catch (error) {
      console.error("Error fetching historical data:", error);
      res.status(500).json({ message: "Failed to fetch historical data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
