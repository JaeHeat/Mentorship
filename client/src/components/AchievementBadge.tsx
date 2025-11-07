import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Award, Trophy, Target, Star, Zap, Rocket } from "lucide-react";
import { motion } from "framer-motion";

type BadgeType = 'first_lesson' | 'first_quiz' | 'halfway' | 'streak' | 'perfect_score' | 'completed';

interface AchievementBadgeProps {
  type: BadgeType;
  unlocked?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const badgeConfig = {
  first_lesson: {
    icon: Star,
    label: 'First Steps',
    description: 'Completed your first lesson',
    color: 'text-blue-400'
  },
  first_quiz: {
    icon: Target,
    label: 'Quiz Master',
    description: 'Completed your first quiz',
    color: 'text-purple-400'
  },
  halfway: {
    icon: Rocket,
    label: 'Halfway Hero',
    description: 'Reached 50% course completion',
    color: 'text-orange-400'
  },
  streak: {
    icon: Zap,
    label: '7 Day Streak',
    description: 'Learned for 7 consecutive days',
    color: 'text-yellow-400'
  },
  perfect_score: {
    icon: Trophy,
    label: 'Perfect Score',
    description: 'Scored 100% on a quiz',
    color: 'text-green-400'
  },
  completed: {
    icon: Award,
    label: 'Course Complete',
    description: 'Finished all 12 weeks',
    color: 'text-primary'
  }
};

export function AchievementBadge({ type, unlocked = false, size = 'md' }: AchievementBadgeProps) {
  const config = badgeConfig[type];
  const Icon = config.icon;
  
  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-12 w-12',
    lg: 'h-16 w-16'
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={{ scale: unlocked ? 1.1 : 1 }}
            transition={{ type: "spring", stiffness: 300 }}
            className="inline-block"
          >
            <div 
              className={`${sizeClasses[size]} rounded-full border-2 flex items-center justify-center
                ${unlocked 
                  ? `${config.color} border-current bg-background/50 shadow-lg shadow-current/20` 
                  : 'text-muted-foreground border-muted bg-background/30 opacity-40'
                }`}
              data-testid={`badge-${type}`}
            >
              <Icon className={size === 'sm' ? 'h-4 w-4' : size === 'md' ? 'h-6 w-6' : 'h-8 w-8'} />
            </div>
          </motion.div>
        </TooltipTrigger>
        <TooltipContent>
          <div className="text-center">
            <p className="font-semibold">{config.label}</p>
            <p className="text-xs text-muted-foreground">{config.description}</p>
            {!unlocked && <p className="text-xs text-muted-foreground mt-1">🔒 Locked</p>}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
