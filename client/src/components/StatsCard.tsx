import { LucideIcon } from "lucide-react";
import { AnimatedCounter } from "./AnimatedCounter";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { LineChart, Line, ResponsiveContainer } from 'recharts';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  trend?: {
    value: string;
    positive: boolean;
  };
  sparklineData?: number[];
  tooltip?: string;
  animated?: boolean;
}

export function StatsCard({ 
  title, 
  value, 
  icon: Icon, 
  description, 
  trend,
  sparklineData,
  tooltip,
  animated = true
}: StatsCardProps) {
  const numericValue = typeof value === 'string' ? parseFloat(value.replace(/[^0-9.]/g, '')) : value;
  const isPercentage = typeof value === 'string' && value.includes('%');
  const suffix = isPercentage ? '%' : '';
  
  const chartData = sparklineData?.map((val, idx) => ({ value: val, index: idx })) || [];

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="glass p-6 rounded-xl border-glow hover-elevate active-elevate-2 group cursor-default" data-testid="card-stat">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <p className="text-sm text-muted-foreground mb-2 font-medium">{title}</p>
                <p className="text-4xl font-bold font-mono text-gradient-orange">
                  {animated && !isNaN(numericValue) ? (
                    <AnimatedCounter 
                      end={numericValue} 
                      suffix={suffix}
                      decimals={isPercentage ? 0 : 0}
                    />
                  ) : (
                    value
                  )}
                </p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:glow-orange transition-all">
                <Icon className="h-6 w-6 text-primary" />
              </div>
            </div>
            
            {sparklineData && sparklineData.length > 0 && (
              <div className="h-12 -mx-2 mb-2">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <Line 
                      type="monotone" 
                      dataKey="value" 
                      stroke="hsl(28, 100%, 52%)" 
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
            
            {description && (
              <p className="text-sm text-muted-foreground font-mono">{description}</p>
            )}
            
            {trend && (
              <div className={`text-sm mt-3 font-mono font-medium ${trend.positive ? 'text-chart-3' : 'text-destructive'}`}>
                {trend.positive ? '↑' : '↓'} {trend.value}
              </div>
            )}
          </div>
        </TooltipTrigger>
        {tooltip && (
          <TooltipContent>
            <p className="text-sm">{tooltip}</p>
          </TooltipContent>
        )}
      </Tooltip>
    </TooltipProvider>
  );
}
