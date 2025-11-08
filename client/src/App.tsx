import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AIMentorChatButton } from "@/components/AIMentorChat";
import { LevelUpModal } from "@/components/LevelUpModal";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { useAuth } from "@/hooks/useAuth";
import { useLevelUp } from "@/hooks/useLevelUp";
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import Assignments from "@/pages/Assignments";
import Leaderboard from "@/pages/Leaderboard";
import Badges from "@/pages/Badges";
import Skills from "@/pages/Skills";
import WeeklyChallenge from "@/pages/WeeklyChallenge";
import PaperTrading from "@/pages/PaperTrading";
import JourneyMapPage from "@/pages/JourneyMapPage";
import HallOfFame from "@/pages/HallOfFame";
import StudyBuddies from "@/pages/StudyBuddies";
import ProfileSettings from "@/pages/ProfileSettings";
import Assessment from "@/pages/Assessment";
import AssessmentsList from "@/pages/AssessmentsList";
import Chapter from "@/pages/Chapter";
import Lesson from "@/pages/Lesson";
import Checkout from "@/pages/Checkout";
import EnrollmentSuccess from "@/pages/EnrollmentSuccess";
import Admin from "@/pages/Admin";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/admin" component={Admin} />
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
      <Route path="/lesson" component={Lesson} />
      <Route path="/checkout" component={Checkout} />
      <Route path="/enrollment-success" component={EnrollmentSuccess} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();
  const { levelUpEvent, clearLevelUpEvent } = useLevelUp();
  const [location] = useLocation();
  
  const publicRoutes = ["/", "/checkout", "/enrollment-success"];
  const isPublicRoute = publicRoutes.includes(location);

  if (isLoading && !isPublicRoute) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated || isPublicRoute) {
    return <Router />;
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
          <main className="flex-1 overflow-auto">
            <Router />
          </main>
        </div>
      </div>
      <AIMentorChatButton />
      
      {/* Level Up Modal - shown globally when user levels up */}
      <LevelUpModal
        isOpen={!!levelUpEvent}
        onClose={clearLevelUpEvent}
        newLevel={levelUpEvent?.newLevel || 1}
        xpGained={levelUpEvent?.xpGained}
      />
    </SidebarProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <AppContent />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
