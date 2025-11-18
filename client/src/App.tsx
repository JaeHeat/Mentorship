import { lazy, Suspense } from "react";
import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AIMentorChatButton } from "@/components/AIMentorChat";
import { LevelUpModal } from "@/components/LevelUpModal";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Footer } from "@/components/Footer";
import { useAuth } from "@/hooks/useAuth";
import { useLevelUp } from "@/hooks/useLevelUp";
import { Loader2 } from "lucide-react";

// Eager load critical pages
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import NotFound from "@/pages/not-found";

// Lazy load remaining pages for better code splitting
const Assignments = lazy(() => import("@/pages/Assignments"));
const Leaderboard = lazy(() => import("@/pages/Leaderboard"));
const Badges = lazy(() => import("@/pages/Badges"));
const Skills = lazy(() => import("@/pages/Skills"));
const WeeklyChallenge = lazy(() => import("@/pages/WeeklyChallenge"));
const PaperTrading = lazy(() => import("@/pages/PaperTrading"));
const JourneyMapPage = lazy(() => import("@/pages/JourneyMapPage"));
const HallOfFame = lazy(() => import("@/pages/HallOfFame"));
const StudyBuddies = lazy(() => import("@/pages/StudyBuddies"));
const ProfileSettings = lazy(() => import("@/pages/ProfileSettings"));
const Assessment = lazy(() => import("@/pages/Assessment"));
const AssessmentsList = lazy(() => import("@/pages/AssessmentsList"));
const Chapter = lazy(() => import("@/pages/Chapter"));
const Lesson = lazy(() => import("@/pages/Lesson"));
const Checkout = lazy(() => import("@/pages/Checkout"));
const EnrollmentSuccess = lazy(() => import("@/pages/EnrollmentSuccess"));
const Admin = lazy(() => import("@/pages/Admin"));
const PrivacyPolicy = lazy(() => import("@/pages/PrivacyPolicy"));
const TermsOfService = lazy(() => import("@/pages/TermsOfService"));
const RefundPolicy = lazy(() => import("@/pages/RefundPolicy"));
const HelpCenter = lazy(() => import("@/pages/HelpCenter"));
const CourseBuilder = lazy(() => import("@/pages/CourseBuilder"));
const QuizPlayer = lazy(() => import("@/pages/QuizPlayer"));

// Loading fallback component
function PageLoader() {
  return (
    <div className="flex h-screen items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}

function Router() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Switch>
        <Route path="/" component={Landing} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/admin" component={Admin} />
        <Route path="/course-builder" component={CourseBuilder} />
        <Route path="/assignments" component={Assignments} />
        <Route path="/leaderboard" component={Leaderboard} />
        <Route path="/badges" component={Badges} />
        <Route path="/skills" component={Skills} />
        <Route path="/weekly-challenge" component={WeeklyChallenge} />
        <Route path="/paper-trading" component={PaperTrading} />
        <Route path="/journey-map" component={JourneyMapPage} />
        <Route path="/hall-of-fame" component={HallOfFame} />
        <Route path="/study-buddies" component={StudyBuddies} />
        <Route path="/profile" component={ProfileSettings} />
        <Route path="/assessments" component={AssessmentsList} />
        <Route path="/assessment/:id" component={Assessment} />
        <Route path="/chapters/:id" component={Chapter} />
        <Route path="/quiz/:quizId" component={QuizPlayer} />
        <Route path="/lesson/:id" component={Lesson} />
        <Route path="/checkout" component={Checkout} />
        <Route path="/enrollment-success" component={EnrollmentSuccess} />
        <Route path="/privacy" component={PrivacyPolicy} />
        <Route path="/terms" component={TermsOfService} />
        <Route path="/refund-policy" component={RefundPolicy} />
        <Route path="/help" component={HelpCenter} />
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();
  const { levelUpEvent, clearLevelUpEvent } = useLevelUp();
  const [location] = useLocation();
  
  const publicRoutes = ["/", "/checkout", "/enrollment-success", "/privacy", "/terms", "/refund-policy", "/help"];
  const isPublicRoute = publicRoutes.includes(location);

  if (isLoading && !isPublicRoute) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <Router />
        <LevelUpModal
          isOpen={!!levelUpEvent}
          onClose={clearLevelUpEvent}
          newLevel={levelUpEvent?.newLevel || 1}
          xpGained={levelUpEvent?.xpGained}
        />
      </>
    );
  }

  if (isPublicRoute) {
    return (
      <>
        <Router />
        <LevelUpModal
          isOpen={!!levelUpEvent}
          onClose={clearLevelUpEvent}
          newLevel={levelUpEvent?.newLevel || 1}
          xpGained={levelUpEvent?.xpGained}
        />
        <AIMentorChatButton />
      </>
    );
  }

  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 min-w-0">
          <header className="flex items-center justify-between border-b border-border/40 px-4 py-2 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
          </header>
          <div className="flex-1 overflow-auto flex flex-col min-h-0">
            <main className="flex-1">
              <Router />
            </main>
            <Footer />
          </div>
        </div>
      </div>
      
      {/* Level Up Modal - shown globally when user levels up */}
      <LevelUpModal
        isOpen={!!levelUpEvent}
        onClose={clearLevelUpEvent}
        newLevel={levelUpEvent?.newLevel || 1}
        xpGained={levelUpEvent?.xpGained}
      />
      
      {/* AI Mentor Chat - visible to authenticated users */}
      <AIMentorChatButton />
    </SidebarProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <ErrorBoundary>
            <Toaster />
            <AppContent />
          </ErrorBoundary>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
