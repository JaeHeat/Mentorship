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

      // Create assignments for each chapter
      const assignments = getAssignments(chapterData.weekNumber);
      for (let i = 0; i < assignments.length; i++) {
        await storage.createAssignment({
          chapterId: chapter.id,
          title: assignments[i].title,
          description: assignments[i].description,
          instructions: assignments[i].instructions,
          dueAfterUnlockDays: 7,
          orderIndex: i + 1,
          isPublished: true,
        });
      }

      console.log(`✓ Chapter ${chapterData.weekNumber} created with ${lessonCount} lessons, 1 quiz, and ${assignments.length} assignments`);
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

function getAssignments(week: number): Array<{ title: string; description: string; instructions: string }> {
  const assignments: Record<number, Array<{ title: string; description: string; instructions: string }>> = {
    1: [
      {
        title: "Trading Journal Setup",
        description: "Set up your trading journal and document your trading goals",
        instructions: "Create a trading journal (physical or digital) and write:\n\n1. Your trading goals for the next 90 days\n2. Why you want to become a trader\n3. Your current knowledge level (be honest)\n4. What success looks like to you\n5. Your biggest fears about trading\n\nBe detailed and honest. This journal will be your companion throughout the program."
      },
      {
        title: "Exchange Setup Documentation",
        description: "Document your exchange setup and security measures",
        instructions: "Complete the following:\n\n1. Screenshot your exchange account setup (remove sensitive info)\n2. List all security measures you've implemented (2FA, whitelist, etc.)\n3. Describe your process for keeping your account secure\n4. What backup plans do you have if you lose access?\n\nSubmit a summary of your setup and security practices."
      }
    ],
    2: [
      {
        title: "Risk-Reward Calculation Exercise",
        description: "Practice calculating risk-reward ratios for different scenarios",
        instructions: "Calculate and explain risk-reward for these scenarios:\n\n1. Entry at $50,000, Stop Loss at $49,500, Target at $51,500\n2. Entry at $45,000, Stop Loss at $44,200, Target at $47,400\n3. Entry at $60,000, Stop Loss at $59,000, Target at $63,000\n\nFor each:\n- Calculate the R:R ratio\n- Determine if it's a good trade (explain why)\n- What win rate would you need to be profitable?\n\nShow your work and reasoning."
      },
      {
        title: "Expected Value Analysis",
        description: "Analyze trading strategies using expected value",
        instructions: "Given a strategy with:\n- 40% win rate\n- Average win: $300\n- Average loss: $100\n\nCalculate:\n1. Expected value per trade\n2. Expected profit/loss over 100 trades\n3. Is this a profitable strategy? Why or why not?\n4. What would happen if win rate dropped to 35%?\n\nExplain your calculations and conclusions."
      }
    ],
    3: [
      {
        title: "Chart Analysis Practice",
        description: "Analyze Bitcoin charts and identify key structures",
        instructions: "Using TradingView or your charting platform:\n\n1. Take screenshots of 3 different Bitcoin charts (4H or Daily timeframe)\n2. Mark up each chart identifying:\n   - Support and resistance levels\n   - Current trend direction\n   - Key candlestick patterns\n   - Volume patterns\n\n3. Write a brief analysis for each chart (2-3 paragraphs)\n\nSubmit your marked-up charts with analysis."
      }
    ],
    4: [
      {
        title: "Risk Management Plan",
        description: "Create your personal risk management rules",
        instructions: "Develop your risk management plan:\n\n1. What % of your account will you risk per trade? (Explain why)\n2. What's your maximum daily loss limit?\n3. What's your maximum weekly drawdown before you stop trading?\n4. How will you size your positions?\n5. What are your rules for increasing position sizes?\n\nBe specific and realistic. This will be your rulebook."
      }
    ],
    5: [
      {
        title: "Breakout Pattern Identification",
        description: "Find and analyze breakout patterns in real charts",
        instructions: "Find 5 examples of breakout patterns on Bitcoin charts:\n\n1. Screenshot each pattern\n2. Identify the pattern type (bull flag, support/resistance break, etc.)\n3. Mark your ideal entry, stop loss, and target\n4. Calculate the risk-reward\n5. Did the breakout succeed? (if historical data available)\n\nSubmit your analysis with screenshots."
      }
    ],
    6: [
      {
        title: "ORB Strategy Analysis",
        description: "Backtest the Opening Range Breakout strategy",
        instructions: "Analyze 10 recent trading days using ORB:\n\n1. Define your opening range period (e.g., first 30 min)\n2. For each day, identify:\n   - Opening range high/low\n   - Did price break out? (Direction?)\n   - Entry point based on ORB rules\n   - Theoretical exit\n   - Win or loss?\n\n3. Calculate:\n   - Win rate\n   - Average winner vs average loser\n   - Overall profitability\n\nSubmit your detailed analysis."
      }
    ]
  };
  return assignments[week] || [];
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
