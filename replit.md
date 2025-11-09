# Bitcoin Daily Mentorship - Replit Agent Guide

## Overview

Bitcoin Daily Mentorship is a premium 90-day cryptocurrency trading course platform delivered as a drip-content Learning Management System (LMS). It offers a 12-week curriculum with interactive lessons, quizzes, progress tracking, and Stripe payment integration. The platform aims to transform beginners into confident crypto traders through structured content, gamification, a dark-themed, fintech-inspired UI, and features like an XP system, weekly challenges, a paper trading simulator, and an enhanced trade journal.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18 with TypeScript and Vite.
**Routing**: Wouter.
**State Management**: TanStack Query for server state management with aggressive caching.
**UI Components**: Radix UI primitives with shadcn/ui, dark-first theme, glass morphism effects, and custom CSS variables.
**Styling**: Tailwind CSS with a custom fintech-inspired configuration, including a unique color palette, typography (Space Grotesk/Outfit, JetBrains Mono), and glass morphism utilities.
**Design Patterns**: Component composition, custom hooks, feature-based organization, and Framer Motion for animations.

### Backend Architecture

**Framework**: Express.js server with TypeScript in ESM mode.
**Authentication**: Replit Auth via OpenID Connect (OIDC) using `openid-client` and Passport.js, with `express-session` and `connect-pg-simple` for session management.
**Database Layer**: Drizzle ORM with Neon serverless PostgreSQL driver.
**Schema Design**: Relational model including users, courses, chapters, lessons, quizzes, enrollments, progress, achievements, assignments, session storage, user statistics (XP, level, badges), weekly challenges, paper trading portfolios, holdings, and transactions.
**Storage Pattern**: Repository pattern via an `IStorage` interface.
**API Design**: RESTful API with routes for authentication, courses, enrollments, dashboard, lessons, quizzes, assignments, leaderboards, user stats, AI chat, Stripe payments, payment verification, weekly challenges, and paper trading.
**Content Drip Logic**: Chapters unlock based on `enrollment.createdAt` plus `unlockDelayDays`.

### Key Architectural Decisions

**Drip Content Strategy**: Time-based unlocking linked to enrollment date for structured learning.
**Monorepo Structure**: A `/shared` directory for type consistency between client and server.
**Server-Side Rendering**: Opted for client-side SPA due to gated content not requiring SEO.
**Payment Flow**: Stripe Payment Intents with server-side verification.
**Authentication Choice**: Replit Auth OIDC for zero-configuration, secure authentication.
**Database Access Pattern**: Repository pattern via an `IStorage` interface for separation of concerns.
**Gamification**: Implemented an XP and leveling system, badge framework, and weekly challenges with deterministic question generation and XP exploit prevention.
**Paper Trading Simulator**: Virtual $10,000 portfolios, real-time CoinGecko price integration (server-side fetched), secure buy/sell operations, and TradingView charts with candlestick/area visualizations.
**TradingView Charts Integration (Nov 2025)**: 
  - **Library**: TradingView Lightweight Charts (`lightweight-charts` package, ~45KB gzipped, Apache 2.0 license)
  - **Features**: Candlestick and area chart types, 7-day historical OHLC data, auto-resize, dark theme integration
  - **Backend**: Historical data endpoint `GET /api/paper-trading/chart/:symbol?days=7` using CoinGecko OHLC API
  - **Component**: `client/src/components/TradingViewChart.tsx` with loading states, empty states, and proper cleanup
  - **Supported Assets**: BTC, ETH, SOL, ADA, DOT, MATIC, AVAX, LINK
  - **Performance**: Chart updates on symbol change, React Query caching for efficiency
  - **Future Improvements**: Chart data caching, responsive height, persistent chart instances for reduced flicker
**Trade Journal Enhancements**: Risk management inputs (SL, TP, Risk%), position size auto-calculation, and educational validation warnings (Poor R:R, High Risk).
**Visual Engagement (Phase 1 - Nov 2025)**:
  - **Countdown Timers**: Real-time countdown displays showing unlock times on locked chapters (Dashboard and Chapter pages)
  - **Level-Up Animations**: Confetti celebration modal with actual XP gained tracking using canvas-confetti
  - **Journey Map**: Interactive 12-week course visualization with SVG path connections (horizontal on desktop, vertical on mobile)
  - **Skill Tree**: 3-tier trading skill progression system (Foundation/Intermediate/Advanced) with prerequisite connections
  - **Implementation Details**: useLevelUp hook polls every 2 seconds to detect level changes and tracks XP delta for accurate gain display
**Community Features (Phase 2 - Nov 2025)**:
  - **Hall of Fame**: Showcases top performers by XP, recent badge unlocks, and course completers (60+ lessons threshold)
  - **Study Buddy Matching**: Pairs students with similar progress levels (course-scoped lesson counting via inArray filter)
  - **Week-Based Percentile Ranking**: Displays user's rank among students at the same point in their course journey (e.g., "75%", "75th percentile · Rank #3 of 12")
    - Compares students within ±1 week range for fairness (Week 1 students vs Week 1-2, not Week 12)
    - Enrollment date determines course week, ensuring even comparison regardless of start date
  - **Backend**: Storage methods (getRecentBadgeUnlocks, getCourseCompleters, getStudyBuddies, getUserPercentileRank with week-based cohort filtering) with SQL aggregations
  - **Frontend**: HallOfFame.tsx, StudyBuddies.tsx pages, Dashboard percentile card with Trophy icon
**Personalization Features (Phase 3 - Nov 2025)**:
  - **Avatar Customization**: Users can upload custom profile pictures (JPEG, PNG, GIF, WebP up to 5MB)
  - **Object Storage Integration**: Avatar images stored in Replit Object Storage `/public/avatars/` directory
  - **Before/After Assessments**: Pre-course and post-course knowledge assessments to measure learning progress
  - **Assessment System**: Quiz-style interface with multiple-choice questions, scoring, and pass/fail results
  - **Profile Settings**: Dedicated page for avatar management and account information
  - **Backend**: Storage methods (updateUserAvatar, getAssessmentsByCourse, createAssessmentAttempt, getUserAssessmentHistory)
  - **API Routes**: Avatar upload (POST /api/user/avatar), assessment endpoints (GET/POST /api/assessments/*)
  - **Frontend**: ProfileSettings.tsx, Assessment.tsx pages with upload UI and quiz interface
  - **Database Schema**: Four new tables (assessments, assessmentQuestions, assessmentAttempts, assessmentAnswers)
**Advanced Gamification (Phase 4 - Nov 2025)**:
  - **Early Access Unlock System**: Students unlock next chapter by scoring 100% perfect on Weekly Challenge quizzes
    - **NEW Criteria**: To unlock Week N chapter, score 100% on Week N-1 Weekly Challenge (not chapter progress)
    - Logic: checkEarlyUnlockEligibility checks for perfect score (score === totalQuestions) on previous week's challenge
    - Auto-unlock: POST /api/weekly-challenge/attempt automatically unlocks next chapter when isPerfect === true
    - Cross-year support: Queries ALL challenges for week number (not filtered by year), supporting December-January cohorts
    - earlyUnlockedChapters array stored in enrollments table
    - All three content endpoints (chapter list, lessons-by-chapter, individual lesson) respect early unlocks
    - isEarlyUnlocked flag added to chapter responses for UI indication
    - Response includes unlockedChapter data for success messages
    - **Critical Fix**: Chapter.tsx uses refetchOnMount: 'always' to fetch fresh early unlock status on navigation (prevents stale cache bug)
  - **XP Multipliers**: Limited-time bonus system with multiplier, type, and time window tracking
    - xpMultipliers table with multiplier value, type (global/lesson/quiz/challenge), start/end times
    - Active multipliers fetched via getActiveMultipliers
    - Admin methods: createMultiplier, deactivateMultiplier
    - Multipliers automatically applied in awardXP method (checks source type mapping)
    - Student UI: ActiveMultiplierBanner on Dashboard with live countdown timers
    - Admin UI: MultipliersManager tab with create/deactivate functionality
  - **API Routes**: Early unlock endpoints (GET/POST /api/early-unlock/*), multipliers (GET/POST/DELETE /api/admin/multipliers, GET /api/multipliers)
**Mobile Responsiveness Fixes (Nov 2025)**:
  - **Sidebar Toggle Fix**: Fixed mobile sidebar not rendering as Sheet (drawer)
    - Root cause: useIsMobile hook initialized with undefined, coerced to false
    - Solution: Changed useState initialization to use callback that checks window.innerWidth immediately
    - Result: Sidebar now correctly renders as Sheet on mobile (<768px), closed by default with working toggle button
    - Implementation: client/src/hooks/use-mobile.tsx now uses lazy initializer with SSR guard

## External Dependencies

**Payment Processing**: Stripe (`@stripe/stripe-js`, `@stripe/react-stripe-js`, `stripe` server SDK).
**Database**: Neon Serverless PostgreSQL (`@neondatabase/serverless`).
**Authentication**: Replit Auth OIDC (`openid-client`, `passport`).
**AI Integration**: OpenAI GPT-4o-mini via Replit AI Integrations (`openai`).
**Third-Party UI Libraries**: `canvas-confetti`, `recharts`, `framer-motion`, `react-icons`, `lucide-react`, `lightweight-charts`.
**Development Tools**: Replit-specific Vite plugins, Drizzle Kit, ESBuild.
**Session Storage**: `connect-pg-simple`.
**Crypto Prices**: CoinGecko API (integrated via `server/cryptoPriceService.ts`).
**Chart Visualization**: TradingView Lightweight Charts for OHLC candlestick and area charts.
**Security**: Rate limiting via `express-rate-limit` (auth: 5/15min, API: 100/15min, payments: 10/hour, uploads: 20/hour, AI: 30/hour, trading: 100/hour).

## Production Deployment

### Required Environment Variables

**Critical Secrets** (must be configured before launch):
- `STRIPE_WEBHOOK_SECRET`: Webhook signing secret from Stripe Dashboard (format: `whsec_...`)
  - Obtain from: Stripe Dashboard → Developers → Webhooks → [Your endpoint] → Click to reveal signing secret
  - Purpose: Verifies webhook events are genuinely from Stripe (prevents spoofing)
  - Note: Use LIVE mode secret for production (test mode secret for development)
- `STRIPE_SECRET_KEY`: Stripe API secret key (already configured)
- `VITE_STRIPE_PUBLIC_KEY`: Stripe publishable key (already configured)
- `OPENAI_API_KEY`: OpenAI API key for AI Mentor chat (already configured)
- `SESSION_SECRET`: Session encryption secret (already configured)
- `DATABASE_URL`: PostgreSQL connection string (already configured via Replit database integration)

### Stripe Webhook Setup Instructions

**Step 1: Create Webhook Endpoint in Stripe Dashboard**
1. Log into Stripe Dashboard (https://dashboard.stripe.com)
2. Switch to LIVE mode (toggle in top-right corner)
3. Navigate to: Developers → Webhooks
4. Click "Add endpoint"
5. Enter your production URL: `https://[your-replit-domain].replit.app/api/stripe-webhook`
6. Select events to listen for: `payment_intent.succeeded`
7. Click "Add endpoint"

**Step 2: Retrieve and Configure Webhook Secret**
1. On the webhook detail page, find "Signing secret" section
2. Click "Click to reveal" to display the secret (format: `whsec_...`)
3. Copy the secret
4. Add to Replit Secrets: Key = `STRIPE_WEBHOOK_SECRET`, Value = [your secret]

**Step 3: Verify Webhook Configuration**
- The webhook handler is at `/api/stripe-webhook`
- Signature verification is implemented using `stripe.webhooks.constructEvent()` with raw request body
- Webhook creates enrollments automatically when `payment_intent.succeeded` fires
- Duplicate enrollment prevention is built-in (checks if enrollment exists before creating)

### Security Features

**Rate Limiting** (applied to all API endpoints):
- Authentication endpoints: 5 requests per 15 minutes (prevents brute force)
- Payment endpoints: 10 requests per hour (prevents payment abuse)
- Avatar uploads: 20 uploads per hour (prevents storage abuse)
- AI Chat: 30 requests per hour (prevents OpenAI API abuse)
- Paper trading: 100 trades per hour (prevents bot abuse)
- General API: 100 requests per 15 minutes (prevents DDoS)

**Error Handling**:
- Error boundary wraps entire app for graceful degradation
- Dashboard includes retry functionality for failed API calls
- All payment operations have transaction rollback support

**Avatar Upload Security**:
- File type validation (JPEG, PNG, GIF, WebP only)
- 5MB file size limit
- Unique filenames with crypto-random generation
- Rate limiting (20 uploads/hour per IP)

### Admin Setup

To promote a user to admin (required for admin panel access):
```bash
tsx server/setupAdmin.ts [user_email_or_id]
```

### Known Configuration Notes

- Stripe webhook endpoint must be configured in LIVE mode for production
- Rate limiting is IP-based (shared corporate IPs may hit limits faster)
- Session storage uses PostgreSQL (no Redis required)
- Object storage is configured via Replit integration (PUBLIC_OBJECT_SEARCH_PATHS, DEFAULT_OBJECT_STORAGE_BUCKET_ID)
- Course ID for testing: `719d032d-deaf-44bc-a0d0-c3556f2b44f8`