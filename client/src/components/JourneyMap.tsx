import { motion } from 'framer-motion';
import { CheckCircle2, Lock, Play, TrendingUp, Circle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLocation } from 'wouter';

interface JourneyMapProps {
  chapters: Array<{
    id: string;
    weekNumber: number;
    title: string;
    isUnlocked: boolean;
    isCompleted?: boolean;
    unlockDate?: Date;
  }>;
  currentChapter?: string;
}

export function JourneyMap({ chapters, currentChapter }: JourneyMapProps) {
  const [, setLocation] = useLocation();

  if (!chapters || chapters.length === 0) {
    return (
      <div className="glass p-8 rounded-xl text-center">
        <p className="text-muted-foreground">No chapters available</p>
      </div>
    );
  }

  const getChapterStatus = (chapter: typeof chapters[0]) => {
    if (chapter.isCompleted) return 'completed';
    if (chapter.isUnlocked) return 'available';
    return 'locked';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-chart-3 border-chart-3 bg-chart-3/10';
      case 'available':
        return 'text-primary border-primary bg-primary/10';
      default:
        return 'text-muted-foreground border-muted bg-muted/10';
    }
  };

  return (
    <div className="glass-strong p-8 rounded-xl border-glow" data-testid="journey-map">
      <div className="mb-8">
        <h2 className="text-3xl font-bold mb-2">
          Your <span className="text-gradient-orange">Learning Journey</span>
        </h2>
        <p className="text-muted-foreground">
          90-day path to crypto trading mastery
        </p>
      </div>

      {/* Mobile: Vertical Timeline */}
      <div className="block lg:hidden space-y-4">
        {chapters.map((chapter, index) => {
          const status = getChapterStatus(chapter);
          const isActive = chapter.id === currentChapter;

          return (
            <div key={chapter.id} className="relative">
              {/* Connector Line */}
              {index < chapters.length - 1 && (
                <div className="absolute left-6 top-16 h-full w-0.5 bg-border/40" />
              )}

              <div className="flex gap-4 relative">
                {/* Status Icon */}
                <div className={`w-12 h-12 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${getStatusColor(status)} ${status === 'completed' ? 'glow-green' : status === 'available' ? 'glow-orange' : ''}`}>
                  {status === 'completed' ? (
                    <CheckCircle2 className="w-6 h-6" />
                  ) : status === 'locked' ? (
                    <Lock className="w-6 h-6" />
                  ) : (
                    <Play className="w-6 h-6" />
                  )}
                </div>

                {/* Chapter Info */}
                <div
                  className={`flex-1 glass p-4 rounded-lg ${status !== 'locked' ? 'hover-elevate cursor-pointer' : 'opacity-60'} ${isActive ? 'border-2 border-primary' : ''}`}
                  onClick={() => status !== 'locked' && setLocation(`/chapters/${chapter.id}`)}
                  data-testid={`journey-chapter-${chapter.weekNumber}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-mono text-muted-foreground">Week {chapter.weekNumber}</span>
                    {isActive && <span className="text-xs text-primary font-medium">Current</span>}
                  </div>
                  <h3 className="font-semibold">{chapter.title}</h3>
                  {status === 'locked' && chapter.unlockDate && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Unlocks {new Date(chapter.unlockDate).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop: Horizontal Path with Trading Chart Aesthetic */}
      <div className="hidden lg:block relative pt-8">
        {/* Path Line */}
        <svg className="absolute top-0 left-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }}>
          {chapters.map((chapter, index) => {
            if (index === chapters.length - 1) return null;
            
            const x1 = `${(index / (chapters.length - 1)) * 100}%`;
            const x2 = `${((index + 1) / (chapters.length - 1)) * 100}%`;
            const status = getChapterStatus(chapter);
            const nextStatus = getChapterStatus(chapters[index + 1]);
            
            const strokeColor = status === 'completed' && nextStatus === 'completed' 
              ? 'rgb(var(--chart-3))' 
              : status !== 'locked' 
              ? 'rgb(var(--primary))' 
              : 'rgb(var(--muted))';

            return (
              <line
                key={`line-${index}`}
                x1={x1}
                y1="50%"
                x2={x2}
                y2="50%"
                stroke={strokeColor}
                strokeWidth="2"
                strokeDasharray={status === 'locked' ? '4 4' : '0'}
                opacity="0.4"
              />
            );
          })}
        </svg>

        {/* Chapter Nodes */}
        <div className="relative flex justify-between items-start" style={{ zIndex: 1 }}>
          {chapters.map((chapter, index) => {
            const status = getChapterStatus(chapter);
            const isActive = chapter.id === currentChapter;

            return (
              <motion.div
                key={chapter.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex flex-col items-center gap-4 flex-1"
                style={{ maxWidth: '120px' }}
              >
                {/* Week Number */}
                <div className="text-xs font-mono text-muted-foreground mb-2">
                  Week {chapter.weekNumber}
                </div>

                {/* Node */}
                <div
                  className={`
                    relative w-16 h-16 rounded-full border-4 flex items-center justify-center 
                    ${getStatusColor(status)}
                    ${status !== 'locked' ? 'hover-elevate cursor-pointer' : 'cursor-not-allowed'}
                    ${isActive ? 'ring-4 ring-primary/30' : ''}
                    transition-all
                  `}
                  onClick={() => status !== 'locked' && setLocation(`/chapters/${chapter.id}`)}
                  data-testid={`journey-node-${chapter.weekNumber}`}
                >
                  {status === 'completed' ? (
                    <CheckCircle2 className="w-8 h-8" />
                  ) : status === 'locked' ? (
                    <Lock className="w-8 h-8" />
                  ) : (
                    <Play className="w-8 h-8" />
                  )}

                  {/* Pulse animation for current chapter */}
                  {isActive && status === 'available' && (
                    <span className="absolute inset-0 rounded-full border-4 border-primary animate-ping opacity-75" />
                  )}

                  {/* Progress indicator for completed */}
                  {status === 'completed' && (
                    <div className="absolute -bottom-2 -right-2 w-6 h-6 rounded-full bg-chart-3 flex items-center justify-center text-white text-xs">
                      ✓
                    </div>
                  )}
                </div>

                {/* Chapter Title */}
                <div className="text-center">
                  <h4 className="text-sm font-semibold line-clamp-2">{chapter.title}</h4>
                  {status === 'locked' && chapter.unlockDate && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(chapter.unlockDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                  )}
                </div>

                {/* Progress Bar Below Node (Desktop only) */}
                {status !== 'locked' && (
                  <div className="w-full bg-accent/30 h-1 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${status === 'completed' ? 'bg-chart-3' : 'bg-primary'} transition-all`}
                      style={{ width: status === 'completed' ? '100%' : '50%' }}
                    />
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex justify-center gap-6 mt-12 text-sm">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-chart-3" />
            <span className="text-muted-foreground">Completed</span>
          </div>
          <div className="flex items-center gap-2">
            <Play className="w-4 h-4 text-primary" />
            <span className="text-muted-foreground">Available</span>
          </div>
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-muted-foreground" />
            <span className="text-muted-foreground">Locked</span>
          </div>
        </div>
      </div>
    </div>
  );
}
