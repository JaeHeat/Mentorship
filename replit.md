# Bitcoin Daily Mentorship - Replit Agent Guide

## Overview

Bitcoin Daily Mentorship is a premium 90-day cryptocurrency trading course platform delivered as a drip-content Learning Management System (LMS). It offers a 12-week curriculum with weekly chapter unlocks, interactive lessons, quizzes, progress tracking, and Stripe payment integration. The platform aims to transform beginners into confident crypto traders through structured content, gamification, and community features, featuring a dark-themed, fintech-inspired UI.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18 with TypeScript and Vite.
**Routing**: Wouter for lightweight client-side routing.
**State Management**: TanStack Query for server state management with aggressive caching.
**UI Components**: Radix UI primitives with shadcn/ui for accessible components, dark-first theme, glass morphism effects, and custom CSS variables.
**Styling**: Tailwind CSS with a custom fintech-inspired configuration, including a unique color palette, typography (Space Grotesk/Outfit, JetBrains Mono), and glass morphism utilities.
**Design Patterns**: Component composition, custom hooks (e.g., `useAuth`, `useIsMobile`), feature-based organization, and Framer Motion for animations.

### Backend Architecture

**Framework**: Express.js server with TypeScript in ESM mode.
**Authentication**: Replit Auth via OpenID Connect (OIDC) using `openid-client` and Passport.js, with `express-session` and `connect-pg-simple` for session management.
**Database Layer**: Drizzle ORM with Neon serverless PostgreSQL driver.
**Schema Design**: Relational model including users, courses, chapters, lessons, quizzes, enrollments, progress, achievements, assignments, and session storage.
**Storage Pattern**: Repository pattern via an `IStorage` interface for abstracted CRUD operations.
**API Design**: RESTful API with distinct routes for authentication, courses, enrollments, dashboard, lessons, quizzes, assignments, leaderboards, user stats, AI chat, Stripe payments, and payment verification.
**Content Drip Logic**: Chapters unlock based on `enrollment.createdAt` plus `unlockDelayDays`.

### Key Architectural Decisions

**Drip Content Strategy**: Time-based unlocking linked to enrollment date prevents overwhelm and ensures a structured learning pace.
**Monorepo Structure**: A `/shared` directory provides a single source of truth for types between client and server, ensuring type safety.
**Server-Side Rendering**: Opted for client-side SPA due to gated content not requiring SEO, simpler deployment, and faster iteration.
**Payment Flow**: Stripe Payment Intents with server-side verification for secure, customizable payment processing.
**Authentication Choice**: Replit Auth OIDC for zero-configuration, secure authentication within the Replit ecosystem.
**Database Access Pattern**: Repository pattern implemented through an `IStorage` interface for clean separation of concerns and maintainability.

## External Dependencies

**Payment Processing**: Stripe (`@stripe/stripe-js`, `@stripe/react-stripe-js`, `stripe` server SDK) for course purchases and webhook handling.
**Database**: Neon Serverless PostgreSQL (`@neondatabase/serverless`) for primary data storage.
**Authentication**: Replit Auth OIDC (`openid-client`, `passport`) for user authentication.
**AI Integration**: OpenAI GPT-4o-mini via Replit AI Integrations (`openai`) for the AI chatbot assistant.
**Third-Party UI Libraries**: `canvas-confetti` for animations, `recharts` for data visualization, `framer-motion` for animations, `react-icons` and `lucide-react` for iconography.
**Development Tools**: Replit-specific Vite plugins, Drizzle Kit for database migrations, ESBuild for server bundling.
**Session Storage**: `connect-pg-simple` for PostgreSQL-backed session management.

## Recent Changes (November 2025)

### Weekly Challenge Fixes (November 7, 2025)
**Implemented**: Resolved all three critical Weekly Challenge issues identified in testing

**Challenge Determinism**:
- Added `getOrCreateWeeklyChallengeForWeek(weekNumber, year, questionIds)` storage method
- Implemented seeded random number generator using `Math.sin(seed)` for reproducible shuffling
- Challenges now persisted in database with weekNumber + year as unique composite key
- All users in same calendar week receive identical question sets across multiple visits
- Fisher-Yates shuffle algorithm ensures consistent question ordering

**Countdown Timer Implementation**:
- Created reusable `useCountdown` custom hook (client/src/hooks/useCountdown.ts)
- Hook provides live countdown with days/hours/minutes/seconds breakdown
- Updates every second via setInterval, automatically cleans up on unmount
- formatCountdown() helper formats display as "Xd Xh Xm Xs"
- Integrated countdown display in WeeklyChallengeCard component
- Integrated countdown display in WeeklyChallenge page with expiration handling
- Visual feedback: timer changes to red when expired
- Submit button automatically disabled when challenge expires

**XP Exploit Prevention**:
- Added `getUserChallengeAttempt(userId, challengeId)` storage method
- Updated POST /api/weekly-challenge/attempt route with early validation
- Checks for existing attempt BEFORE processing submission
- Returns 400 error with message if user already attempted
- Only awards XP on first successful attempt per challenge
- Updated GET /api/weekly-challenge to return hasAttempted flag
- Frontend shows "Already Attempted" warning banner
- Submit button disabled with "Already Completed" text when hasAttempted
- WeeklyChallengeCard shows completed status with score/XP display

**Bug Fixes During Testing**:
- Fixed missing Chapter page route: Created new Chapter.tsx page and registered /chapters/:id route
- Fixed SQL array handling bug in `getQuizQuestionsByIds`: Replaced incorrect SQL interpolation with Drizzle's `inArray` helper
- Both bugs were pre-existing issues unrelated to Weekly Challenge feature

**Storage Layer Changes**:
- `getOrCreateWeeklyChallengeForWeek()`: Deterministic challenge creation with database persistence
- `seededRandom(seed)`: Private method for reproducible randomization (Math.sin based)
- `getUserChallengeAttempt()`: Query existing attempts for XP validation
- `getQuizQuestionsByIds()`: Fixed to use proper Drizzle inArray helper instead of raw SQL

**Architect Review Status**: All fixes passed architect evaluation for security, determinism, and UX compliance

### XP and Gamification System (Phase 1 - Foundation)
**Implemented**: Comprehensive XP and leveling system with automated reward distribution across all learning activities

**Database Schema Enhancements**:
- Extended `userStats` table with XP tracking fields: `totalXP`, `currentLevel`, `lastLoginDate`, `consecutiveLoginDays`
- New `badges` table: Master list of achievements with requirements, icons, categories, and XP rewards
- New `userBadges` table: Junction table tracking earned badges per user with timestamps
- New `xpTransactions` table: Complete audit trail of all XP gains with source tracking and descriptions
- New `weeklyChallenges` table: Rotating quiz challenges with random question pools
- New `weeklyChallengeAttempts` table: User submissions for weekly challenges with XP rewards

**XP Reward System**:
- Lesson completion: 100 XP
- Quiz pass: 200 XP
- Quiz perfect score: 300 XP (100% accuracy)
- Assignment submission: 150 XP
- Daily login: 50 XP
- Streak bonus: 25 XP per day multiplied by streak count
- Weekly challenge: 500 XP (700 XP for perfect score)
- Badge earned: 100 XP bonus

**Level Progression**:
- 20 levels with exponentially increasing thresholds (0 XP → 95,000 XP)
- Level titles: Novice Trader (1-4), Junior Analyst (5-9), Senior Trader (10-14), Portfolio Manager (15-19), Crypto Whale (20+)
- Automatic level calculation on every XP award
- Level-up detection triggers badge checks

**Backend Implementation**:
- `awardXP()` method: Core XP distribution with level progression and transaction logging
- `checkAndAwardBadges()` method: Automatic badge unlock detection based on user stats
- `getXPTransactions()` method: Retrieve XP history for user profiles
- Integrated XP awards into existing actions: `createOrUpdateLessonProgress`, `createQuizAttempt`, `createAssignmentSubmission`
- `getTopXPEarners()` leaderboard method: Rank students by total XP earned

**Badge System Framework**:
- Flexible requirement system supporting: streak count, total lessons, quiz average, level milestones
- Category tags: completion, performance, consistency, special
- Icon-based visual identification using lucide-react icon names
- Bonus XP rewards for badge unlocks creating positive feedback loops

**Weekly Challenge System Foundation**:
- Random 10-question quiz generation from previously completed quizzes
- Time-bound challenges (weekly rotation with start/end timestamps)
- Score-based XP rewards with perfect score bonuses
- Attempt tracking and leaderboard support

**Storage Layer**:
- Added 8 new interface methods to `IStorage` for XP and gamification operations
- Complete implementations in `DatabaseStorage` class
- **Transaction Safety**: `awardXP()` uses `SELECT ... FOR UPDATE` row locking within database transactions to prevent race conditions, duplicate level-ups, and audit trail inconsistencies
- Atomic SQL increments ensure concurrent XP awards never overwrite each other

### Paper Trading Simulator (November 7, 2025)
**Implemented**: Full-featured virtual crypto trading simulator allowing students to practice trading with $10,000 virtual portfolios

**Database Schema**:
- New `paperTradingPortfolios` table: User portfolios with initial balance, current balance, total value, and return percentage tracking
- New `paperTradingHoldings` table: Current asset positions with quantity, average buy price, current price, and P&L calculations
- New `paperTradingTransactions` table: Complete audit trail of all buy/sell trades with timestamps

**Crypto Price Integration**:
- CoinGecko free API integration via `server/cryptoPriceService.ts`
- Supports 8 major cryptocurrencies: BTC, ETH, SOL, ADA, DOT, MATIC, AVAX, LINK
- 1-minute server-side caching for performance
- 30-second frontend refresh interval for live prices
- **Security**: Server fetches prices server-side to prevent client price manipulation attacks

**Trading Features**:
- Virtual $10,000 starting balance per portfolio
- Buy and sell operations with real-time pricing
- Average buy price calculation for cost basis tracking
- Profit/Loss calculations on holdings
- Transaction history with complete trade records
- Portfolio value and return percentage tracking

**API Routes** (all require authentication):
- POST /api/paper-trading/portfolios - Create new portfolio
- GET /api/paper-trading/portfolios - Get user's portfolios
- GET /api/paper-trading/portfolio/:id - Get portfolio details with holdings and transactions
- POST /api/paper-trading/trade - Execute buy/sell trade with server-side price validation
- GET /api/paper-trading/prices - Get live crypto prices from CoinGecko
- GET /api/paper-trading/price/:symbol - Get single asset price

**Security Measures**:
- Server-side price fetching prevents price manipulation
- Quantity validation rejects non-numeric or non-positive values
- Portfolio ownership verification prevents cross-user access
- Balance validation prevents overselling and insufficient fund errors

**Storage Layer Methods**:
- `createPortfolio()`: Initialize new portfolio with starting balance
- `getPortfolio()`: Retrieve portfolio by ID with authorization check
- `getUserPortfolios()`: Get all portfolios for current user
- `createTransaction()`: Record buy/sell trades
- `getPortfolioTransactions()`: Retrieve trade history
- `createOrUpdateHolding()`: Manage asset positions with average price calculations
- `getPortfolioHoldings()`: Get current holdings with P&L
- `updatePortfolioBalance()`: Update cash and total value after trades

**Frontend Components**:
- Comprehensive Paper Trading page at `/paper-trading`
- Portfolio overview cards: Total value, cash balance, return %, holdings count
- Buy/sell trading interface with real-time price display
- Live market prices panel with 30-second auto-refresh
- Holdings table with quantity, prices, and P&L
- Transaction history table with buy/sell indicators
- Navigation integration with TrendingUp icon in sidebar

**Architect Review Status**: Passed evaluation with security fix confirmed, accurate buy/sell calculations validated, proper authorization enforced