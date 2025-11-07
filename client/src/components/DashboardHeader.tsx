import { Button } from "@/components/ui/button";
import { Bell, Menu } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SiBitcoin } from "react-icons/si";
import { PriceTicker } from "@/components/PriceTicker";

interface DashboardHeaderProps {
  onMenuClick?: () => void;
}

export function DashboardHeader({ onMenuClick }: DashboardHeaderProps) {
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

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="relative" data-testid="button-notifications">
            <Bell className="h-5 w-5" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full" />
          </Button>
          <Avatar className="cursor-pointer ring-2 ring-primary/20" data-testid="avatar-user">
            <AvatarImage src="" />
            <AvatarFallback className="bg-primary/10 text-primary font-semibold">JD</AvatarFallback>
          </Avatar>
        </div>
      </div>
      </div>
    </header>
  );
}
