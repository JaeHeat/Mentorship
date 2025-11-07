import { Card } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

// Generate mock activity data for the last 90 days
const generateActivityData = () => {
  const data = [];
  const today = new Date();
  
  for (let i = 89; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    // Simulate activity pattern - more recent days have more activity
    const intensity = i < 60 ? Math.floor(Math.random() * 5) : 0;
    
    data.push({
      date: date.toISOString().split('T')[0],
      intensity,
      lessons: intensity > 0 ? Math.floor(Math.random() * 3) + 1 : 0
    });
  }
  
  return data;
};

const activityData = generateActivityData();

const getIntensityColor = (intensity: number) => {
  if (intensity === 0) return 'bg-muted/30';
  if (intensity === 1) return 'bg-primary/20';
  if (intensity === 2) return 'bg-primary/40';
  if (intensity === 3) return 'bg-primary/60';
  return 'bg-primary/80';
};

export function ActivityHeatmap() {
  // Group by weeks
  const weeks: Array<Array<{date: string, intensity: number, lessons: number}>> = [];
  let currentWeek: Array<{date: string, intensity: number, lessons: number}> = [];
  
  activityData.forEach((day, index) => {
    currentWeek.push(day);
    if (currentWeek.length === 7 || index === activityData.length - 1) {
      weeks.push([...currentWeek]);
      currentWeek = [];
    }
  });

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-lg">90-Day Activity</h3>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Less</span>
          <div className="flex gap-1">
            {[0, 1, 2, 3, 4].map((level) => (
              <div key={level} className={`w-3 h-3 rounded-sm ${getIntensityColor(level)}`} />
            ))}
          </div>
          <span>More</span>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <TooltipProvider>
          <div className="flex gap-1 min-w-max">
            {weeks.map((week, weekIndex) => (
              <div key={weekIndex} className="flex flex-col gap-1">
                {week.map((day, dayIndex) => (
                  <Tooltip key={dayIndex}>
                    <TooltipTrigger asChild>
                      <div
                        className={`w-3 h-3 rounded-sm ${getIntensityColor(day.intensity)} hover-elevate cursor-pointer transition-all`}
                        data-testid={`activity-${day.date}`}
                      />
                    </TooltipTrigger>
                    <TooltipContent>
                      <div className="text-xs">
                        <p className="font-semibold">{new Date(day.date).toLocaleDateString()}</p>
                        <p className="text-muted-foreground">
                          {day.lessons} lesson{day.lessons !== 1 ? 's' : ''} completed
                        </p>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                ))}
              </div>
            ))}
          </div>
        </TooltipProvider>
      </div>
    </Card>
  );
}
