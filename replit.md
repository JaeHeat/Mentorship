# Bitcoin Daily Mentorship - Replit Agent Guide

## Overview

Bitcoin Daily Mentorship is a premium 90-day cryptocurrency trading course platform built as a drip-content learning management system (LMS). The application delivers a structured 12-week Bitcoin trading curriculum with weekly chapter unlocks, interactive lessons, quizzes, progress tracking, and payment integration via Stripe. The platform features a dark-themed, fintech-inspired UI drawing from Robinhood, Coinbase Pro, and TradingView aesthetics.

**Core Purpose**: Provide an engaging, time-gated educational experience that transforms beginners into confident crypto traders through structured weekly content releases, gamification elements (achievements, progress tracking), and community features.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18 with TypeScript, using Vite as the build tool and bundler.

**Routing**: Wouter for lightweight client-side routing with the following main routes:
- `/` - Landing page with course marketing
- `/dashboard` - Student dashboard showing progress and chapters
- `/lesson` - Individual lesson viewer with video and quizzes
- `/leaderboard` - Gamification leaderboards with three ranking categories
- `/assignments` - Assignment submission and tracking interface
- `/checkout` - Stripe payment integration
- `/enrollment-success` - Post-payment confirmation

**State Management**: TanStack Query (React Query) for server state management with aggressive caching strategies (staleTime: Infinity). No global client state management library needed as server state dominates.

**UI Components**: Radix UI primitives with shadcn/ui component system providing accessible, customizable components. The design system uses a dark-first theme with custom CSS variables for colors, glass morphism effects, and gradient overlays.

**Styling**: Tailwind CSS with custom configuration extending the base theme for fintech aesthetics:
- Custom color palette (orange gradients, electric blue, dark backgrounds)
- Glass morphism utilities
- Custom border radius values
- Typography system supporting Space Grotesk/Outfit (primary) and JetBrains Mono (monospace)

**Design Patterns**:
- Component composition over inheritance
- Custom hooks for auth (`useAuth`) and mobile detection (`useIsMobile`)
- Feature-based organization with page components importing specialized UI components
- Animation library: Framer Motion for scroll-triggered animations and transitions

### Backend Architecture

**Framework**: Express.js server with TypeScript in ESM mode.

**Authentication**: Replit Auth via OpenID Connect (OIDC) using `openid-client` and Passport.js strategy. Session management uses `express-session` with PostgreSQL session store (`connect-pg-simple`). All protected routes use `isAuthenticated` middleware.

**Database Layer**: 
- **ORM**: Drizzle ORM with Neon serverless PostgreSQL driver
- **Schema Design**: Relational data model with tables for users, courses, chapters, lessons, quizzes, enrollments, progress tracking, and achievements
- **Key Tables**:
  - `users` - Replit auth user profiles
  - `courses` - Course metadata (single course model)
  - `chapters` - Weekly content blocks with unlock delays
  - `lessons` - Individual lesson content within chapters
  - `quizzes` & `quiz_questions` - Assessment content
  - `enrollments` - User-course relationships with enrollment date tracking
  - `lesson_progress` - Completion tracking per lesson
  - `quiz_attempts` - Quiz scoring history with completion_time_seconds for speed tracking
  - `user_stats` - Gamification metrics (streaks, quiz scores, consistency)
  - `achievements` - Gamification badges
  - `assignments` - Homework assignments linked to lessons
  - `assignment_submissions` - Student assignment submissions with status tracking
  - `sessions` - PostgreSQL-backed session storage

**Storage Pattern**: Repository pattern abstracted through `storage.ts` interface (IStorage) providing CRUD operations for all entities. This allows for potential future database swaps without changing business logic.

**API Design**: RESTful API with route organization:
- `/api/auth/*` - Authentication endpoints (user info, login callback)
- `/api/courses/*` - Course data retrieval
- `/api/enrollments/*` - User enrollment management
- `/api/dashboard/*` - Aggregated stats and progress data
- `/api/lessons/*` - Lesson content and progress updates
- `/api/quizzes/*` - Quiz attempts and scoring
- `/api/assignments/*` - Assignment submission and retrieval
- `/api/leaderboard/*` - Gamification leaderboards (quiz scores, speed, consistency)
- `/api/stats/:userId` - User statistics and streak tracking
- `/api/chat` - AI chatbot conversation endpoint
- `/api/stripe/*` - Payment processing webhooks
- `/api/verify-payment/*` - Payment verification after checkout

**Content Drip Logic**: Chapters have `unlockDelayDays` field (0, 7, 14, 21, etc.). Unlock calculation compares `enrollment.createdAt + chapter.unlockDelayDays` against current date to determine accessibility.

### External Dependencies

**Payment Processing**: Stripe integration for one-time course purchases
- `@stripe/stripe-js` - Frontend Stripe.js library
- `@stripe/react-stripe-js` - React components for payment elements
- `stripe` (server) - Backend SDK for payment intent creation and verification
- Environment variables: `STRIPE_SECRET_KEY`, `VITE_STRIPE_PUBLIC_KEY`
- Webhook handling for payment completion events

**Database**: Neon Serverless PostgreSQL
- `@neondatabase/serverless` - PostgreSQL driver with WebSocket support
- Connection pooling via `Pool` from the driver
- Environment variable: `DATABASE_URL`
- WebSocket constructor configured to use `ws` library for Node.js compatibility

**Authentication**: Replit Auth OIDC
- `openid-client` - OIDC protocol implementation
- `passport` - Authentication middleware
- Environment variables: `ISSUER_URL` (defaults to https://replit.com/oidc), `REPL_ID`, `SESSION_SECRET`

**AI Integration**: OpenAI GPT-4o-mini via Replit AI Integrations
- `openai` - Official OpenAI SDK for chat completions
- Environment variables: `AI_INTEGRATIONS_OPENAI_API_KEY`, `AI_INTEGRATIONS_OPENAI_BASE_URL`
- Server module: `server/ai.ts` handles chat logic with trading mentor personality
- Model configuration: GPT-4o-mini, max_tokens: 500, temperature: 0.7

**Third-Party UI Libraries**:
- `canvas-confetti` - Celebration animations on achievements/completions
- `recharts` - Data visualization for progress charts
- `framer-motion` - Animation library for scroll effects
- `react-icons` - Icon library (particularly for Bitcoin and Discord icons)
- `lucide-react` - Primary icon system

**Development Tools**:
- Replit-specific Vite plugins: runtime error modal, cartographer, dev banner (dev-only)
- Drizzle Kit for database migrations
- ESBuild for server-side bundling in production

**Session Storage**: PostgreSQL-based sessions
- `connect-pg-simple` - Express session store adapter
- 7-day session TTL with automatic cleanup
- Stores serialized session data in `sessions` table

### Key Architectural Decisions

**Drip Content Strategy**: 
- **Problem**: Prevent student overwhelm and ensure proper learning pace
- **Solution**: Time-based unlocking with enrollment date as anchor point
- **Rationale**: Creates structured progression, increases completion rates, and prevents information overload

**Monorepo Structure**:
- **Problem**: Shared types between client and server
- **Solution**: `/shared` directory with schema definitions exported to both frontend and backend
- **Rationale**: Single source of truth for data models, type safety across full stack

**Server-Side Rendering Decision**:
- **Choice**: Client-side SPA over SSR
- **Rationale**: Course platform doesn't require SEO for individual lessons (gated content), simpler deployment model on Replit, faster development iteration

**Payment Flow**:
- **Problem**: Secure payment processing with enrollment creation
- **Solution**: Stripe Payment Intents with server-side verification before enrollment creation
- **Alternatives Considered**: Stripe Checkout (redirect-based) - rejected for less customization
- **Pros**: Full UI control, better user experience, fraud protection
- **Cons**: More complex implementation than hosted checkout

**Authentication Choice**:
- **Problem**: User authentication without building custom auth system
- **Solution**: Replit Auth OIDC integration
- **Rationale**: Zero-configuration auth on Replit platform, handles social logins, secure by default
- **Tradeoff**: Platform lock-in, but acceptable for Replit-hosted projects

**Database Access Pattern**:
- **Choice**: Repository pattern with storage abstraction vs. direct Drizzle queries in routes
- **Rationale**: Cleaner separation of concerns, easier testing, potential for caching layer insertion
- **Implementation**: `IStorage` interface in `storage.ts` with all data access methods

## Recent Changes (November 2025)

### Gamification System
**Implemented**: Complete leaderboard and streak tracking system
- **Leaderboard Page**: Three-tab interface showing Quiz Scores, Speed Runs, and Consistency rankings
- **Speed Tracking**: Quiz attempts now record completion_time_seconds for speed competitions
- **User Stats**: New table tracks current_streak, longest_streak, total_points, consistency_score
- **Dashboard Integration**: Streak card and leaderboard navigation added to student dashboard
- **API Endpoints**: `/api/leaderboard/quiz-scores`, `/api/leaderboard/speed`, `/api/leaderboard/consistency`
- **Bug Fix**: Corrected SQL query in speed leaderboard (removed misplaced desc() in WHERE clause)

### AI Chatbot Assistant
**Implemented**: Floating chatbot widget with OpenAI integration
- **Component**: `ChatbotWidget.tsx` - bottom-right floating interface with conversation UI
- **Integration**: Replit AI Integrations for zero-config OpenAI access (billing via Replit credits)
- **Personality**: Trading mentor with Bitcoin expertise, encouraging educational tone
- **Features**: Real-time chat, message history, loading states, auto-scroll
- **API**: POST `/api/chat` endpoint handles conversation context and GPT-4o-mini responses
- **UX**: Glass morphism styled card, responsive design, keyboard shortcuts (Enter to send)

### Assignments System
**Previously Implemented**: Full homework submission workflow
- **Database**: assignments and assignment_submissions tables
- **UI**: Modal-based submission interface with status tracking
- **API**: `/api/assignments/:assignmentId/submit` for text submissions
- **Integration**: Linked to lessons for contextual homework delivery

### Admin Dashboard System
**Implemented**: Comprehensive 5-tab instructor dashboard for course management and student monitoring
- **Access Control**: Admin-only routes protected with `isAdmin` middleware; accessible via user dropdown in dashboard header
- **Overview Tab**: Key metrics dashboard showing total students, average progress, pending assignments, average quiz scores, and recent activity feed
- **Lessons Tab**: Video URL management interface for all lessons in the course with edit capabilities
- **Chapters Tab**: Hierarchical view of course structure with chapter/lesson organization
- **Students Tab**: Student list with clickable cards showing progress summary; clicking opens detailed student view
- **Enroll Tab**: Manual enrollment interface for adding students to the course
- **Student Detail View**: Comprehensive view showing student progress, all assignment submissions with instructor feedback capability, and all quiz attempts with comment/feedback functionality
- **Feedback Workflow**: Instructors can provide written feedback on both assignments and quizzes; submissions/attempts track feedback status with reviewedAt timestamps
- **Database Schema**: Extended `assignmentSubmissions` and `quizAttempts` tables with `instructorFeedback` and `reviewedAt` fields
- **API Endpoints**: 
  - GET `/api/admin/stats` - Dashboard overview statistics
  - GET `/api/admin/students` - List of all enrolled students with progress
  - GET `/api/admin/students/:userId` - Detailed student data with submissions and attempts
  - POST `/api/admin/assignments/:submissionId/feedback` - Submit assignment feedback
  - POST `/api/admin/quizzes/:attemptId/feedback` - Submit quiz feedback/comments
- **Storage Methods**: `getAdminStats()`, `getAllStudentsProgress()`, `getStudentDetail()`, `updateAssignmentFeedback()`, `updateQuizFeedback()`
- **UI Design**: Maintains dark fintech theme with glass morphism effects, responsive cards, and modal-based feedback forms
- **Navigation**: Admin dashboard accessible from user dropdown menu (visible only to admin users)