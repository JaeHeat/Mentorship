import { motion } from 'framer-motion';
import { CheckCircle2, Lock, TrendingUp, Shield, Target, Zap, Brain, LineChart } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useState } from 'react';

interface Skill {
  id: string;
  name: string;
  description: string;
  detailedDescription?: string;
  icon: React.ElementType;
  isUnlocked: boolean;
  isCompleted: boolean;
  level: number; // 0 = foundation, 1 = intermediate, 2 = advanced
  prerequisites: string[];
}

interface SkillTreeProps {
  userLevel: number;
  completedChapters: number;
}

// Trading skills organized by difficulty level
const skillsData: Skill[] = [
  // Foundation (Level 0)
  {
    id: 'chart-reading',
    name: 'Chart Reading',
    description: 'Master candlestick patterns and chart analysis',
    detailedDescription: 'Learn to read and interpret candlestick charts, identify key support and resistance levels, and understand price action. This foundational skill is essential for all traders and will be developed throughout Weeks 1-3 of the bootcamp.',
    icon: LineChart,
    isUnlocked: true,
    isCompleted: false,
    level: 0,
    prerequisites: [],
  },
  {
    id: 'risk-management',
    name: 'Risk Management',
    description: 'Learn position sizing and stop-loss strategies',
    detailedDescription: 'Master the art of protecting your capital through proper position sizing, stop-loss placement, and risk-reward ratios. You will learn to never risk more than 1-2% of your portfolio on a single trade and how to calculate optimal position sizes based on your stop-loss distance.',
    icon: Shield,
    isUnlocked: true,
    isCompleted: false,
    level: 0,
    prerequisites: [],
  },
  {
    id: 'market-basics',
    name: 'Market Fundamentals',
    description: 'Understand market structure and order types',
    detailedDescription: 'Build a solid foundation by understanding how crypto markets work, including order types (market, limit, stop orders), market structure, liquidity, and the role of exchanges. This knowledge is critical for executing trades effectively.',
    icon: Target,
    isUnlocked: true,
    isCompleted: false,
    level: 0,
    prerequisites: [],
  },
  
  // Intermediate (Level 1)
  {
    id: 'technical-analysis',
    name: 'Technical Analysis',
    description: 'Advanced indicators and pattern recognition',
    detailedDescription: 'Dive deeper into technical analysis by mastering key indicators like RSI, MACD, moving averages, and Fibonacci retracements. Learn to identify chart patterns such as head and shoulders, triangles, and flags. This skill builds on your chart reading foundation and is covered in Weeks 4-7.',
    icon: TrendingUp,
    isUnlocked: false,
    isCompleted: false,
    level: 1,
    prerequisites: ['chart-reading', 'market-basics'],
  },
  {
    id: 'trading-psychology',
    name: 'Trading Psychology',
    description: 'Master emotional discipline and mindset',
    detailedDescription: 'Develop the mental edge required for consistent trading success. Learn to manage emotions like fear and greed, stick to your trading plan, and maintain discipline during both winning and losing streaks. Trading psychology often determines the difference between success and failure.',
    icon: Brain,
    isUnlocked: false,
    isCompleted: false,
    level: 1,
    prerequisites: ['risk-management'],
  },
  
  // Advanced (Level 2)
  {
    id: 'advanced-strategies',
    name: 'Advanced Strategies',
    description: 'Complex trading systems and algorithms',
    detailedDescription: 'Master advanced trading concepts including multi-timeframe analysis, confluence zones, algorithmic thinking, and developing your own trading systems. Learn to combine all your skills into a cohesive trading strategy that fits your personality and goals. Covered in Weeks 8-12.',
    icon: Zap,
    isUnlocked: false,
    isCompleted: false,
    level: 2,
    prerequisites: ['technical-analysis', 'trading-psychology'],
  },
];

export function SkillTree({ userLevel, completedChapters }: SkillTreeProps) {
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);

  // Determine skill unlock status based on user progress
  const skills = skillsData.map(skill => {
    let isUnlocked = skill.level === 0; // Foundation skills always unlocked
    let isCompleted = false;

    // Intermediate skills unlock at week 4
    if (skill.level === 1 && completedChapters >= 4) {
      isUnlocked = true;
    }

    // Advanced skills unlock at week 8
    if (skill.level === 2 && completedChapters >= 8) {
      isUnlocked = true;
    }

    // Mark as completed based on chapters
    if (skill.level === 0 && completedChapters >= 3) {
      isCompleted = true;
    } else if (skill.level === 1 && completedChapters >= 7) {
      isCompleted = true;
    } else if (skill.level === 2 && completedChapters >= 12) {
      isCompleted = true;
    }

    return { ...skill, isUnlocked, isCompleted };
  });

  const foundationSkills = skills.filter(s => s.level === 0);
  const intermediateSkills = skills.filter(s => s.level === 1);
  const advancedSkills = skills.filter(s => s.level === 2);

  const getSkillStyle = (skill: Skill) => {
    if (skill.isCompleted) {
      return 'bg-chart-3/20 border-chart-3 text-chart-3';
    }
    if (skill.isUnlocked) {
      return 'bg-primary/20 border-primary text-primary';
    }
    return 'bg-muted/20 border-muted text-muted-foreground';
  };

  const SkillNode = ({ skill, index }: { skill: Skill; index: number }) => {
    const Icon = skill.icon;

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: index * 0.1 }}
        className="relative group"
      >
        <div
          className={`
            glass p-6 rounded-xl border-2 transition-all
            ${getSkillStyle(skill)}
            ${skill.isUnlocked ? 'hover-elevate cursor-pointer' : 'opacity-50'}
          `}
          onClick={() => skill.isUnlocked && setSelectedSkill(skill)}
          data-testid={`skill-${skill.id}`}
        >
          {/* Icon */}
          <div className="flex items-center justify-center mb-4">
            <div className={`
              w-16 h-16 rounded-full border-2 flex items-center justify-center
              ${skill.isCompleted ? 'border-chart-3 bg-chart-3/10' : skill.isUnlocked ? 'border-primary bg-primary/10' : 'border-muted bg-muted/10'}
            `}>
              {skill.isCompleted ? (
                <CheckCircle2 className="w-8 h-8" />
              ) : skill.isUnlocked ? (
                <Icon className="w-8 h-8" />
              ) : (
                <Lock className="w-8 h-8" />
              )}
            </div>
          </div>

          {/* Content */}
          <div className="text-center space-y-2">
            <h3 className="font-semibold text-lg">{skill.name}</h3>
            <p className="text-sm text-muted-foreground line-clamp-2">
              {skill.description}
            </p>

            {/* Status Badge */}
            <Badge variant={skill.isCompleted ? 'default' : 'secondary'} className="mt-3">
              {skill.isCompleted ? 'Mastered' : skill.isUnlocked ? 'Available' : 'Locked'}
            </Badge>
          </div>

          {/* Completion Indicator */}
          {skill.isCompleted && (
            <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-chart-3 flex items-center justify-center text-white text-xs border-2 border-background">
              ✓
            </div>
          )}
        </div>

        {/* Tooltip on hover */}
        {skill.isUnlocked && (
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10">
            <div className="glass-strong p-3 rounded-lg text-sm whitespace-nowrap border border-primary/20">
              Click to learn more
            </div>
          </div>
        )}
      </motion.div>
    );
  };

  return (
    <div className="space-y-12" data-testid="skill-tree">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-2">
          <span className="text-gradient-orange">Skill Tree</span>
        </h2>
        <p className="text-muted-foreground">
          Master these trading skills to become a professional trader
        </p>
      </div>

      {/* Level Progress */}
      <div className="flex items-center justify-center gap-8 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-chart-3" />
          <span className="text-muted-foreground">Mastered</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-primary" />
          <span className="text-muted-foreground">Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-muted" />
          <span className="text-muted-foreground">Locked</span>
        </div>
      </div>

      {/* Tree Structure - Mobile: Vertical, Desktop: Pyramid */}
      <div className="relative">
        {/* Connection Lines (Desktop only) */}
        <div className="hidden lg:block absolute inset-0 pointer-events-none">
          <svg className="w-full h-full" style={{ minHeight: '600px' }}>
            {/* Lines from Foundation to Intermediate */}
            {intermediateSkills.flatMap((skill, index) => 
              skill.prerequisites.map(prereqId => {
                const foundationIndex = foundationSkills.findIndex(s => s.id === prereqId);
                if (foundationIndex === -1) return null;

                const x1 = `${(foundationIndex / (foundationSkills.length - 1)) * 80 + 10}%`;
                const y1 = "25%";
                const x2 = `${(index / (intermediateSkills.length - 1)) * 60 + 20}%`;
                const y2 = "50%";

                const isComplete = skill.isCompleted && foundationSkills[foundationIndex].isCompleted;

                return (
                  <line
                    key={`${prereqId}-${skill.id}`}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={isComplete ? 'rgb(var(--chart-3))' : 'rgb(var(--primary))'}
                    strokeWidth="2"
                    opacity="0.3"
                    strokeDasharray={skill.isUnlocked ? '0' : '4 4'}
                  />
                );
              }).filter(Boolean)
            )}

            {/* Lines from Intermediate to Advanced */}
            {advancedSkills.flatMap((skill, index) => 
              skill.prerequisites.map(prereqId => {
                const intermediateIndex = intermediateSkills.findIndex(s => s.id === prereqId);
                if (intermediateIndex === -1) return null;

                const x1 = `${(intermediateIndex / (intermediateSkills.length - 1)) * 60 + 20}%`;
                const y1 = "50%";
                const x2 = "50%";
                const y2 = "75%";

                const isComplete = skill.isCompleted && intermediateSkills[intermediateIndex].isCompleted;

                return (
                  <line
                    key={`${prereqId}-${skill.id}`}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={isComplete ? 'rgb(var(--chart-3))' : 'rgb(var(--primary))'}
                    strokeWidth="2"
                    opacity="0.3"
                    strokeDasharray={skill.isUnlocked ? '0' : '4 4'}
                  />
                );
              }).filter(Boolean)
            )}
          </svg>
        </div>

        {/* Skills Grid */}
        <div className="space-y-16 relative">
          {/* Foundation Level */}
          <div>
            <h3 className="text-xl font-semibold text-center mb-6 text-muted-foreground">
              Foundation
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {foundationSkills.map((skill, index) => (
                <SkillNode key={skill.id} skill={skill} index={index} />
              ))}
            </div>
          </div>

          {/* Intermediate Level */}
          <div>
            <h3 className="text-xl font-semibold text-center mb-6 text-muted-foreground">
              Intermediate
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
              {intermediateSkills.map((skill, index) => (
                <SkillNode key={skill.id} skill={skill} index={index + foundationSkills.length} />
              ))}
            </div>
          </div>

          {/* Advanced Level */}
          <div>
            <h3 className="text-xl font-semibold text-center mb-6 text-muted-foreground">
              Advanced
            </h3>
            <div className="grid grid-cols-1 gap-6 max-w-md mx-auto">
              {advancedSkills.map((skill, index) => (
                <SkillNode key={skill.id} skill={skill} index={index + foundationSkills.length + intermediateSkills.length} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Progress Summary */}
      <div className="glass-strong p-6 rounded-xl border-glow text-center">
        <div className="text-4xl font-bold text-gradient-orange mb-2">
          {skills.filter(s => s.isCompleted).length}/{skills.length}
        </div>
        <p className="text-muted-foreground">Skills Mastered</p>
      </div>

      {/* Skill Details Dialog */}
      <Dialog open={!!(selectedSkill && selectedSkill.isUnlocked)} onOpenChange={(open) => !open && setSelectedSkill(null)}>
        <DialogContent className="max-w-2xl" data-testid="dialog-skill-details">
          {selectedSkill && selectedSkill.isUnlocked && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-4 mb-2">
                  <div className={`
                    w-14 h-14 rounded-full border-2 flex items-center justify-center
                    ${selectedSkill.isCompleted ? 'border-chart-3 bg-chart-3/10 text-chart-3' : 'border-primary bg-primary/10 text-primary'}
                  `}>
                    {selectedSkill.isCompleted ? (
                      <CheckCircle2 className="w-7 h-7" />
                    ) : (
                      <selectedSkill.icon className="w-7 h-7" />
                    )}
                  </div>
                  <div>
                    <DialogTitle className="text-2xl" data-testid="dialog-title">
                      {selectedSkill.name}
                    </DialogTitle>
                    <Badge 
                      variant={selectedSkill.isCompleted ? 'default' : 'secondary'} 
                      className="mt-2"
                      data-testid="dialog-status-badge"
                    >
                      {selectedSkill.isCompleted ? 'Mastered' : 'Available'}
                    </Badge>
                  </div>
                </div>
              </DialogHeader>
              
              <DialogDescription className="text-base leading-relaxed" data-testid="dialog-description">
                {selectedSkill.detailedDescription || selectedSkill.description}
              </DialogDescription>

              <div className="space-y-4 mt-4">
                <div>
                  <h4 className="font-semibold mb-2 text-sm text-muted-foreground">Skill Level</h4>
                  <p className="text-base">
                    {selectedSkill.level === 0 ? 'Foundation' : selectedSkill.level === 1 ? 'Intermediate' : 'Advanced'}
                  </p>
                </div>

                {selectedSkill.prerequisites.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2 text-sm text-muted-foreground">Prerequisites</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedSkill.prerequisites.map(prereqId => {
                        const prereq = skills.find(s => s.id === prereqId);
                        return prereq ? (
                          <Badge key={prereqId} variant="outline" data-testid={`prereq-${prereqId}`}>
                            {prereq.name}
                          </Badge>
                        ) : null;
                      })}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
