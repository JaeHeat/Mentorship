import { useLocation } from "wouter";
import {
  LayoutDashboard,
  BookOpen,
  Trophy,
  Award,
  Calendar,
  FileText,
  TrendingUp,
  LogOut,
  Settings,
  Map,
  Network,
  Crown,
  Users,
  BookText,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";

type WeeklyChallengeStatus = {
  id: string;
  isCompleted: boolean;
  endsAt: string;
} | null;

const menuItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Journey Map",
    url: "/journey-map",
    icon: Map,
  },
  {
    title: "Skills",
    url: "/skills",
    icon: Network,
  },
  {
    title: "Paper Trading",
    url: "/paper-trading",
    icon: TrendingUp,
  },
  {
    title: "Leaderboard",
    url: "/leaderboard",
    icon: Trophy,
  },
  {
    title: "Hall of Fame",
    url: "/hall-of-fame",
    icon: Crown,
  },
  {
    title: "Study Buddies",
    url: "/study-buddies",
    icon: Users,
  },
  {
    title: "Badges",
    url: "/badges",
    icon: Award,
  },
  {
    title: "Weekly Challenge",
    url: "/weekly-challenge",
    icon: Calendar,
  },
  {
    title: "Assignments",
    url: "/assignments",
    icon: FileText,
  },
  {
    title: "Profile Settings",
    url: "/profile",
    icon: Settings,
  },
];

export function AppSidebar() {
  const [location, setLocation] = useLocation();
  const { user } = useAuth();

  // Check if user is admin
  const { data: adminCheck } = useQuery<{ isAdmin: boolean }>({
    queryKey: ['/api/admin/check'],
    enabled: !!user,
  });

  // Check if weekly challenge is available and not yet completed
  const { data: weeklyChallenge } = useQuery<WeeklyChallengeStatus>({
    queryKey: ['/api/weekly-challenge'],
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
  });

  const hasActiveChallenge = weeklyChallenge && !weeklyChallenge.isCompleted;

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  };

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-border/40 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-orange-500">
            <BookOpen className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h2 className="text-sm font-semibold">Bitcoin Daily</h2>
            <p className="text-xs text-muted-foreground">Trading Bootcamp</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    <a href={item.url} onClick={(e) => {
                      e.preventDefault();
                      setLocation(item.url);
                    }}>
                      <item.icon />
                      <span>{item.title}</span>
                      {item.title === "Weekly Challenge" && hasActiveChallenge && (
                        <span
                          className="ml-auto flex h-2 w-2 rounded-full bg-primary animate-pulse"
                          data-testid="indicator-challenge-available"
                        />
                      )}
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {adminCheck?.isAdmin && (
          <SidebarGroup>
            <SidebarGroupLabel>Admin</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={location === "/course-builder"}
                    data-testid="nav-course-builder"
                  >
                    <a href="/course-builder" onClick={(e) => {
                      e.preventDefault();
                      setLocation("/course-builder");
                    }}>
                      <BookText />
                      <span>Course Builder</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={location === "/admin"}
                    data-testid="nav-admin"
                  >
                    <a href="/admin" onClick={(e) => {
                      e.preventDefault();
                      setLocation("/admin");
                    }}>
                      <Settings />
                      <span>Admin Panel</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="border-t border-border/40 p-4">
        {user && (
          <div className="space-y-3">
            <div className="rounded-md bg-muted/50 p-3">
              <p className="text-sm font-medium truncate">{user.firstName} {user.lastName}</p>
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
            </div>
            <Button
              variant="ghost"
              className="w-full justify-start"
              onClick={handleLogout}
              data-testid="button-logout"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
