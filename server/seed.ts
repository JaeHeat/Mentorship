import { storage } from "./storage";

const courseData = {
  title: "Bitcoin Daily Mentorship - 90 Day Program",
  description: "Transform from beginner to confident Bitcoin trader in 90 days (12 weeks) with our proven systematic approach. Master institutional strategies, risk management, and technical analysis.",
  price: "997.00",
  durationWeeks: 12,
  isPublished: true,
};

const chaptersData = [
  {
    weekNumber: 1,
    title: "Phase 1 - Week 1: Setup & Mindset",
    description: "Journal setup, broker/exchange setup, tools. Trading psychology 101: separating emotion from execution.",
    unlockDelayDays: 0,
    orderIndex: 1,
  },
  {
    weekNumber: 2,
    title: "Phase 1 - Week 2: Probability & +EV Thinking",
    description: "Learn how traders make money without predicting. Understanding expected value, win rate, and risk/reward math.",
    unlockDelayDays: 7,
    orderIndex: 2,
  },
  {
    weekNumber: 3,
    title: "Phase 1 - Week 3: Market Structure Basics",
    description: "Reading price action: candles, support/resistance, volume. How to spot ranges vs trends.",
    unlockDelayDays: 14,
    orderIndex: 3,
  },
  {
    weekNumber: 4,
    title: "Phase 1 - Week 4: Risk Management",
    description: "Risk per trade, portfolio risk, drawdown rules. Journaling like a hedge fund, not a hobby trader.",
    unlockDelayDays: 21,
    orderIndex: 4,
  },
  {
    weekNumber: 5,
    title: "Phase 2 - Week 5: Breakouts, Bull Flags, Support/Resistance",
    description: "Bread-and-butter setups for momentum & reversals. Spotting clean, repeatable patterns.",
    unlockDelayDays: 28,
    orderIndex: 5,
  },
  {
    weekNumber: 6,
    title: "Phase 2 - Week 6: ORB (Opening Range Breakout)",
    description: "One of the most powerful day-trading strategies. Rules for timing, risk, and confirmation.",
    unlockDelayDays: 35,
    orderIndex: 6,
  },
];

async function seedDatabase() {
  console.log("🌱 Starting database seed...");

  try {
    // Create the course
    console.log("Creating course...");
    const course = await storage.createCourse(courseData);
    console.log(`✓ Course created: ${course.title}`);

    // Create chapters with lessons
    for (const chapterData of chaptersData) {
      console.log(`Creating chapter ${chapterData.weekNumber}: ${chapterData.title}...`);
      
      const chapter = await storage.createChapter({
        ...chapterData,
        courseId: course.id,
      });

      // Create lessons per chapter matching actual course structure
      const lessonCount = chapterData.weekNumber === 1 ? 6 :
                         chapterData.weekNumber === 2 ? 8 :
                         chapterData.weekNumber === 3 ? 7 :
                         chapterData.weekNumber === 4 ? 6 :
                         chapterData.weekNumber === 5 ? 7 : 3;
      for (let i = 1; i <= lessonCount; i++) {
        await storage.createLesson({
          chapterId: chapter.id,
          title: `Lesson ${i}: ${getLessonTitle(chapterData.weekNumber, i)}`,
          description: `Detailed exploration of ${getLessonTitle(chapterData.weekNumber, i).toLowerCase()}`,
          videoUrl: `https://example.com/videos/week${chapterData.weekNumber}_lesson${i}.mp4`,
          durationMinutes: 10 + Math.floor(Math.random() * 15),
          content: `Comprehensive lesson content for week ${chapterData.weekNumber}, lesson ${i}`,
          orderIndex: i,
          isPublished: true,
        });
      }

      // Create a quiz for each chapter
      const quiz = await storage.createQuiz({
        chapterId: chapter.id,
        title: `Week ${chapterData.weekNumber} Quiz`,
        description: `Test your knowledge of ${chapterData.title}`,
        passingScore: 70,
      });

      // Create 5 quiz questions
      for (let i = 1; i <= 5; i++) {
        await storage.createQuizQuestion({
          quizId: quiz.id,
          question: getQuizQuestion(chapterData.weekNumber, i),
          options: getQuizOptions(chapterData.weekNumber, i),
          correctAnswer: Math.floor(Math.random() * 4),
          orderIndex: i,
        });
      }

      console.log(`✓ Chapter ${chapterData.weekNumber} created with ${lessonCount} lessons and 1 quiz`);
    }

    console.log("\n🎉 Database seeded successfully!");
    console.log(`📚 Created 1 course with ${chaptersData.length} chapters`);
    
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}

function getLessonTitle(week: number, lesson: number): string {
  const lessons: Record<number, string[]> = {
    1: ["Welcome & Course Overview", "90-Day Roadmap & Expectations", "Setting Up Your Trading Tools", "Exchange Setup & Security", "Understanding Market Basics", "Your First Chart Analysis"],
    2: ["The Math of Trading", "Risk-Reward Ratios Explained", "Position Sizing Fundamentals", "Trading Psychology Basics", "Emotional Control & Discipline", "Developing a Trading Mindset", "Common Psychological Traps", "Building Consistency"],
    3: ["Reading Price Action", "Candlestick Patterns", "Support & Resistance Basics", "Trend Identification", "Chart Patterns Introduction", "Timeframe Analysis", "Putting It All Together"],
    4: ["Why Risk Management Matters", "Stop Loss Strategies", "Position Sizing Deep Dive", "Portfolio Risk Management", "Drawdown Management", "Risk Management Mastery"],
    5: ["Introduction to ORB Strategy", "Identifying Opening Range", "Breakout Confirmation", "Entry & Exit Rules", "ORB Risk Management", "Advanced ORB Techniques", "ORB Live Trading Examples"],
    6: ["Support & Resistance Mastery", "Breakout Trading Strategies", "Advanced Trading Techniques"],
  };
  return lessons[week]?.[lesson - 1] || `Advanced Topic ${lesson}`;
}

function getQuizQuestion(week: number, question: number): string {
  return `Question ${question} for Week ${week}: What is the key concept from this week's material?`;
}

function getQuizOptions(week: number, question: number): string[] {
  return [
    `Answer A for question ${question}`,
    `Answer B for question ${question}`,
    `Answer C for question ${question}`,
    `Answer D for question ${question}`,
  ];
}

export { seedDatabase };

// Run seed immediately
seedDatabase()
  .then(() => {
    console.log("Seed complete!");
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
