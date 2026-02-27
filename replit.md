# Bitcoin Daily Mentorship - Replit Agent Guide

## Overview
Bitcoin Daily Mentorship is a premium 90-day cryptocurrency trading course platform delivered as a drip-content Learning Management System (LMS). It aims to transform beginners into confident crypto traders through structured content, gamification, a dark-themed, fintech-inspired UI, and features like an XP system, weekly challenges, a paper trading simulator, and an enhanced trade journal.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### UI/UX Decisions
The platform features a dark-first, fintech-inspired UI with glass morphism effects, a custom color palette, and specific typography (Space Grotesk/Outfit, JetBrains Mono). It uses Radix UI primitives with shadcn/ui for components. Visual engagement includes countdown timers, level-up animations, an interactive journey map, and a 3-tier skill tree.

### Technical Implementations
*   **Frontend**: React 18 with TypeScript and Vite, Wouter for routing, TanStack Query for state management. Uses Tailwind CSS for styling and Framer Motion for animations.
*   **Backend**: Express.js server with TypeScript in ESM mode.
*   **Authentication**: Replit Auth via OpenID Connect (OIDC) using `openid-client` and Passport.js, with `express-session` and `connect-pg-simple` for session management.
*   **Database**: Drizzle ORM with Neon serverless PostgreSQL driver.
*   **API Design**: RESTful API for all functionalities.
*   **Content Drip Logic**: Chapters unlock based on `enrollment.createdAt` plus a defined `unlockDelayDays`.
*   **Gamification**: XP and leveling system, badge framework, weekly challenges, and an early access unlock system based on perfect quiz scores. XP multipliers are also implemented.
*   **Paper Trading Simulator**: Virtual $10,000 portfolios, real-time CoinGecko price integration, secure buy/sell operations, and professional TradingView charts.
    - **Default Symbol**: BTC chart loads immediately on page visit
    - **Practice Mode Guide**: Step-by-step instructions on using TradingView's drawing tools, technical indicators, and chart analysis features for practice trading
    - **Starter Trading Guide**: Comprehensive educational section covering:
      - Support/Resistance basics and identification methods
      - LONG/SHORT setup strategies with color-coded instructions
      - **Collapsible Backtesting Guidance**: Three expandable sections to reduce page clutter
        - **Why Backtesting Matters** (open by default): Educational section explaining benefits (pattern recognition, realistic expectations, confidence building, risk management, emotional discipline) with warning about 90% trader failure rate
        - **How to Backtest Manually** (collapsed): Detailed 6-step workflow (Select Time Period, Mark Levels, Find Setups, Document Trades, Track Results, Analyze) with actionable instructions for each step
        - **Your Practice Roadmap** (collapsed): 5-step progression from backtesting to live trading (Backtest 20-30 trades, Forward test 10-20 trades, Analyze, Refine, Build confidence)
      - Color-coded section headers (purple, blue, orange) remain visible when collapsed
      - Animated chevron icons indicate expand/collapse state
      - Multiple sections can be open simultaneously for flexible learning
    - **Navigation Aid**: Visual pointer alert directing new traders to educational content at bottom of page
*   **Trade Journal**: Enhanced with risk management inputs (SL, TP, Risk%), position size auto-calculation, and educational validation warnings.
*   **Interactive Assignment System**: Flexible assignment framework supporting 6 distinct types:
    - **Text Assignments**: Traditional written submissions for analysis and reflection
    - **Calculator Assignments**: Auto-graded position sizing, risk %, and P/L calculations with real-time validation
    - **Chart Annotation**: Interactive chart marking for support/resistance levels and pattern identification
    - **Progressive Challenges**: Multi-part assignments that unlock sequentially to build complex concepts
    - **Backtest Requirement**: Weekly backtest tracking with minimum completion requirements (e.g., 20 backtests/week)
    - **Trade Journal Integration**: Links to paper trading simulator with progress tracking
    - **Smart XP Rewards**: Base 150 XP, with bonuses for high scores (75%: +50 XP, 90%: +100 XP, 100%: +150 XP)
*   **Community Features**: Hall of Fame for top performers, Study Buddy Matching, and week-based percentile ranking.
*   **Personalization**: Avatar customization via Replit Object Storage, before/after knowledge assessments, and dedicated profile settings.
*   **Mobile Responsiveness**: Fixed sidebar toggle to render as a Sheet (drawer) on mobile.
*   **Legal & Support Pages**: Comprehensive legal pages (Terms of Service, Privacy Policy, 14-day money-back Refund Policy) and Help Center with FAQs. Footer component with legal links, support contact, and community social links appears on all pages.
*   **Course Builder (Admin CMS)**: Complete content management system for admins to create and manage all course content:
    - **Chapter Management**: Create/edit/delete 12-week chapter structure with week number, title, description, unlock delay, and publish controls
    - **Lesson Management**: Full CRUD for lessons with title, description, video URL, markdown content, duration, order, and publish status
    - **Video Embedding**: Automatic YouTube and Vimeo video embedding - videos play directly on the site without external redirects
    - **Assignment Management**: Full CRUD for assignments with 6 assignment types (text, calculator, chart_annotation, progressive_challenge, backtest_requirement, trade_journal) and type-specific configuration fields
    - **Quiz Builder**: Full quiz management system in Course Builder → Quizzes tab:
      - Create chapter quizzes and phase tests with configurable time limits and passing scores
      - Support for multiple-choice questions (4 options each)
      - Question reordering via drag-and-drop using @dnd-kit/core
      - Publish controls to gate quiz availability
      - Real-time question count display
      - Immediate React Query cache invalidation on changes
    - **Tree Navigation**: Collapsible tree view showing chapters → lessons → assignments hierarchy
    - **Immediate Updates**: React Query cache invalidation ensures all changes reflect immediately in the UI
    - **Admin Protection**: All admin routes protected with isAuthenticated and isAdmin middleware
    - **Assignment Movement**: Supports moving assignments between lessons with proper cache updates for both source and destination
*   **Quiz System**: Comprehensive quiz and assessment infrastructure for chapter knowledge checks and phase evaluations:
    - **Quiz Types**: Chapter quizzes (5-10 questions per week) and phase tests (20+ comprehensive questions)
    - **Quiz Player**: Timer-based interface with auto-submit, question navigation, and results modal showing score, pass/fail status, and XP earned
    - **Smart XP Rewards**: Base 100 XP + bonus for high scores (80%: +50 XP, 90%: +75 XP, 100%: +100 XP)
    - **Quiz Attempts**: Tracks all student attempts with timestamps, scores, and answers for review
    - **Backend Infrastructure**: 10 storage methods and 17 API endpoints with enrollment verification
    - **Database Schema**: Separate tables for quizzes, quiz_questions, and quiz_attempts with proper foreign key relationships
    - **Student Routes**: GET /api/quizzes/:quizId (quiz details), GET /api/quizzes/:quizId/questions, POST /api/quizzes/:quizId/attempts, GET /api/quizzes/:quizId/attempts

### System Design Choices
*   **Drip Content Strategy**: Time-based unlocking linked to enrollment date.
*   **Monorepo Structure**: `/shared` directory for type consistency.
*   **Payment Flow**: Stripe Payment Intents with server-side verification.
*   **Database Access Pattern**: Repository pattern via an `IStorage` interface.
*   **Advanced Charting**: Integration of TradingView Advanced Chart Widget for professional charting with 100+ indicators, drawing tools, and a Bar Replay feature.
*   **Early Access Unlock**: Students can unlock the next chapter by scoring 100% on the previous week's Weekly Challenge.

## External Dependencies
*   **Payment Processing**: Stripe (`@stripe/stripe-js`, `@stripe/react-stripe-js`, `stripe`).
*   **Database**: Neon Serverless PostgreSQL (`@neondatabase/serverless`).
*   **Authentication**: Replit Auth OIDC (`openid-client`, `passport`).
*   **AI Integration**: OpenAI GPT-4o-mini via Replit AI Integrations (`openai`).
*   **Third-Party UI Libraries**: `canvas-confetti`, `recharts`, `framer-motion`, `react-icons`, `lucide-react`.
*   **Session Storage**: `connect-pg-simple`.
*   **Crypto Prices**: CoinGecko API.
*   **Chart Visualization**: TradingView Advanced Chart Widget (FREE iframe embed with 100+ indicators, drawing tools, and Bar Replay feature).
*   **Security**: `express-rate-limit`.

### Quality of Life Features
*   **Smart Continue Learning**: Dashboard button navigates directly to next incomplete lesson (not just chapter), with subtitle showing lesson title. Falls back to first unlocked chapter. API: `GET /api/continue-learning`.
*   **Specific Lock Reasons**: Locked chapters show exactly what's needed to unlock (e.g., "Complete 2 more lessons in Week 1" or "Pass the Week 1 quiz") instead of generic messages. Lock details include `lockReason` ('time' or 'completion') and `lockDetails` with remaining lessons count and quiz status.
*   **XP Toast Notifications**: Every XP-earning action (lesson completion, quiz pass) shows a toast with exact XP amount. API responses include `xpInfo` field with `xpAwarded`, `totalXP`, and `currentLevel`.
*   **Lesson Mark as Complete**: Functional "Mark as Complete" button replaces static checklist, calls `POST /api/progress` and shows XP feedback. Individual lesson progress via `GET /api/progress/:lessonId`.
*   **Post-Last-Lesson Quiz Prompt**: After completing all lessons in a chapter, sidebar shows a prompt to take the chapter quiz.
*   **Streak Warning**: Dashboard streak card warns when active streak is at risk (no activity today).
*   **Badge Progress Indicators**: Locked badges show progress bars with current/target values based on user stats (streak, lessons, quiz average, level).
*   **While You Wait Suggestions**: When between chapters, dashboard suggests activities (paper trading, weekly challenge, skill tree, badges).
*   **Chapter Unlock Banner**: Dismissible celebration banner when a new chapter unlocks, using user-scoped localStorage.
*   **Welcome Onboarding**: First-time users see a getting-started card with key platform features, dismissible and user-scoped.
*   **Dynamic Recent Activity Feed**: Dashboard shows real user activity (lesson completions, quiz attempts, assignment submissions) from `GET /api/activity/recent` with relative timestamps, replacing previous static data.
*   **Streak Tracking on Actions**: `updateUserActivity()` called on lesson completion, quiz attempts, and assignment submissions to correctly maintain daily streaks.
*   **Breadcrumb Navigation**: Chapter, Lesson, and Quiz pages show hierarchical breadcrumbs (Dashboard > Week X > Lesson/Quiz) using the shadcn breadcrumb components.
*   **Quiz Redirect to Chapter**: After viewing quiz results, "Return to Course" navigates back to the chapter page (not dashboard) so users see their completion state.
*   **Chapter Quiz Celebration**: Passing a quiz triggers confetti animation using the existing ConfettiEffect component.
*   **Course Graduation Banner**: Dashboard shows a graduation celebration card with stats summary (Total XP, Lessons, Level, Best Streak) when course progress reaches 100%.
*   **Paper Trading Portfolio Reset**: Users can reset their paper trading portfolio back to $10,000 via `POST /api/paper-trading/reset/:portfolioId` with a confirmation dialog.