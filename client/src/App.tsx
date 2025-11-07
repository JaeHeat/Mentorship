import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ChatbotWidget } from "@/components/ChatbotWidget";
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import Assignments from "@/pages/Assignments";
import Leaderboard from "@/pages/Leaderboard";
import Badges from "@/pages/Badges";
import WeeklyChallenge from "@/pages/WeeklyChallenge";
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
      <Route path="/assignments" component={Assignments} />
      <Route path="/leaderboard" component={Leaderboard} />
      <Route path="/badges" component={Badges} />
      <Route path="/weekly-challenge" component={WeeklyChallenge} />
      <Route path="/chapters/:id" component={Chapter} />
      <Route path="/lesson" component={Lesson} />
      <Route path="/checkout" component={Checkout} />
      <Route path="/enrollment-success" component={EnrollmentSuccess} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
          <ChatbotWidget />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
