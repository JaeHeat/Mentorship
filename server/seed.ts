import { storage } from "./storage";

const courseData = {
  title: "Bitcoin Daily Mentorship - 90 Day Program",
  description: "Master Bitcoin Trading in 12 comprehensive weeks with daily lessons, quizzes, and hands-on exercises.",
  price: "997.00",
  durationWeeks: 12,
  isPublished: true,
};

const chaptersData = [
  {
    weekNumber: 1,
    title: "Bitcoin Fundamentals",
    description: "Understanding Bitcoin's core technology, blockchain basics, and the philosophy behind decentralized money.",
    unlockDelayDays: 0,
    orderIndex: 1,
  },
  {
    weekNumber: 2,
    title: "Setting Up Your Trading Foundation",
    description: "Choose exchanges, set up wallets, security best practices, and your first Bitcoin purchase.",
    unlockDelayDays: 7,
    orderIndex: 2,
  },
  {
    weekNumber: 3,
    title: "Technical Analysis Basics",
    description: "Reading charts, understanding candlesticks, support/resistance levels, and trend identification.",
    unlockDelayDays: 14,
    orderIndex: 3,
  },
  {
    weekNumber: 4,
    title: "Trading Psychology & Risk Management",
    description: "Controlling emotions, position sizing, stop losses, and developing a winning mindset.",
    unlockDelayDays: 21,
    orderIndex: 4,
  },
  {
    weekNumber: 5,
    title: "Advanced Chart Patterns",
    description: "Head and shoulders, triangles, flags, wedges, and how to trade them profitably.",
    unlockDelayDays: 28,
    orderIndex: 5,
  },
  {
    weekNumber: 6,
    title: "Indicators & Oscillators",
    description: "RSI, MACD, Moving Averages, Bollinger Bands, and combining indicators for better signals.",
    unlockDelayDays: 35,
    orderIndex: 6,
  },
  {
    weekNumber: 7,
    title: "Volume Analysis & Market Structure",
    description: "Understanding volume, order flow, market depth, and institutional trading patterns.",
    unlockDelayDays: 42,
    orderIndex: 7,
  },
  {
    weekNumber: 8,
    title: "Market Analysis Deep Dive",
    description: "On-chain metrics, news trading strategies, and sentiment analysis techniques.",
    unlockDelayDays: 49,
    orderIndex: 8,
  },
  {
    weekNumber: 9,
    title: "Advanced Trading Techniques",
    description: "Scalping, swing trading, dollar-cost averaging, and choosing your trading style.",
    unlockDelayDays: 56,
    orderIndex: 9,
  },
  {
    weekNumber: 10,
    title: "Portfolio Management",
    description: "Diversification strategies, rebalancing techniques, and tax considerations for crypto.",
    unlockDelayDays: 63,
    orderIndex: 10,
  },
  {
    weekNumber: 11,
    title: "DeFi & Advanced Strategies",
    description: "Lending, staking, yield farming, and leveraging DeFi protocols safely.",
    unlockDelayDays: 70,
    orderIndex: 11,
  },
  {
    weekNumber: 12,
    title: "Building Your Trading Business",
    description: "Creating a trading plan, journaling, continuous improvement, and long-term success.",
    unlockDelayDays: 77,
    orderIndex: 12,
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

      // Create 5 lessons per chapter
      const lessonCount = chapterData.weekNumber <= 8 ? 5 : 6;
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
    1: ["What is Bitcoin?", "Blockchain Technology", "Decentralization Explained", "Bitcoin vs Traditional Money", "The Bitcoin Whitepaper"],
    2: ["Choosing an Exchange", "Wallet Types", "Security Best Practices", "Making Your First Purchase", "2FA & Account Protection"],
    3: ["Reading Candlestick Charts", "Support & Resistance", "Trend Lines", "Chart Patterns Intro", "Timeframes Explained"],
    4: ["Trading Psychology", "Risk Management", "Position Sizing", "Stop Loss Strategies", "Developing Discipline"],
    5: ["Head & Shoulders", "Triangles", "Flags & Pennants", "Wedges", "Double Tops & Bottoms"],
    6: ["Moving Averages", "RSI Indicator", "MACD", "Bollinger Bands", "Combining Indicators"],
    7: ["Volume Basics", "Order Flow", "Market Depth", "Institutional Patterns", "Volume Confirmation"],
    8: ["On-Chain Metrics", "News Trading", "Sentiment Analysis", "Market Cycles", "Fundamental Analysis"],
    9: ["Scalping Strategies", "Swing Trading", "DCA Strategy", "Finding Your Style", "Trade Execution"],
    10: ["Portfolio Allocation", "Rebalancing", "Tax Strategies", "Record Keeping", "Risk Diversification"],
    11: ["DeFi Introduction", "Lending & Borrowing", "Yield Farming", "Staking", "DeFi Risks"],
    12: ["Creating Your Trading Plan", "Journaling", "Performance Review", "Continuous Learning", "Long-term Success", "Course Completion"],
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
