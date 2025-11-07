import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  trend?: {
    value: string;
    positive: boolean;
  };
}

export function StatsCard({ title, value, icon: Icon, description, trend }: StatsCardProps) {
  return (
    <div className="glass p-6 rounded-xl border-glow hover-elevate group" data-testid="card-stat">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <p className="text-sm text-muted-foreground mb-2 font-medium">{title}</p>
          <p className="text-4xl font-bold font-mono text-gradient-orange">{value}</p>
        </div>
        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:glow-orange transition-all">
          <Icon className="h-6 w-6 text-primary" />
        </div>
      </div>
      
      {description && (
        <p className="text-sm text-muted-foreground font-mono">{description}</p>
      )}
      
      {trend && (
        <div className={`text-sm mt-3 font-mono font-medium ${trend.positive ? 'text-chart-3' : 'text-destructive'}`}>
          {trend.positive ? '↑' : '↓'} {trend.value}
        </div>
      )}
    </div>
  );
}
