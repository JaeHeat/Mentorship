import { Button } from "@/components/ui/button";
import { Bell, Menu, Settings, LogOut, Shield, Award } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SiBitcoin } from "react-icons/si";
import { PriceTicker } from "@/components/PriceTicker";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { XPProgress } from "@/components/XPProgress";
import type { UserStats } from "@shared/schema";

interface DashboardHeaderProps {
  onMenuClick?: () => void;
}

export function DashboardHeader({ onMenuClick }: DashboardHeaderProps) {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const { data: adminCheck } = useQuery({
    queryKey: ['/api/admin/check'],
    enabled: !!user,
    retry: false,
  });

  const { data: userStats } = useQuery<UserStats>({
    queryKey: user?.id ? ['/api/stats', user.id] : ['/api/stats/none'],
    enabled: !!user?.id,
  });

  const handleLogout = () => {
    window.location.href = '/api/auth/logout';
  };

  const userInitials = user?.firstName && user?.lastName
    ? `${user.firstName[0]}${user.lastName[0]}`
    : user?.email?.[0]?.toUpperCase() || 'U';

  return (
    <header className="sticky top-0 z-50">
      <PriceTicker />
      <div className="glass-strong border-b border-white/10">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={onMenuClick}
            data-testid="button-menu"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-amber-400 flex items-center justify-center glow-orange">
              <SiBitcoin className="h-6 w-6 text-black" />
            </div>
            <div className="hidden md:block">
              <h1 className="font-serif text-lg font-bold text-gradient-orange">
                Bitcoin Daily
              </h1>
              <p className="text-xs text-muted-foreground font-mono">Dashboard</p>
            </div>
          </div>
        </div>

        {userStats && (
          <div className="hidden lg:block flex-1 max-w-md mx-6">
            <XPProgress 
              totalXP={userStats.totalXP} 
              currentLevel={userStats.currentLevel}
              size="sm"
              showTitle={true}
            />
          </div>
        )}

        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setLocation('/badges')}
            data-testid="button-badges"
          >
            <Award className="h-5 w-5" />
          </Button>
          
          <Button variant="ghost" size="icon" className="relative" data-testid="button-notifications">
            <Bell className="h-5 w-5" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full" />
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Avatar className="cursor-pointer ring-2 ring-primary/20" data-testid="avatar-user">
                <AvatarImage src={user?.profileImageUrl || ""} />
                <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                  {userInitials}
                </AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 glass-strong">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">
                    {user?.firstName} {user?.lastName}
                  </p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {user?.email}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              
              {adminCheck ? (
                <>
                  <DropdownMenuItem 
                    onClick={() => setLocation('/admin')}
                    data-testid="menu-item-admin"
                  >
                    <Shield className="mr-2 h-4 w-4" />
                    <span>Admin Dashboard</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              ) : null}
              
              <DropdownMenuItem data-testid="menu-item-settings">
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={handleLogout}
                data-testid="menu-item-logout"
              >
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      </div>
    </header>
  );
}
