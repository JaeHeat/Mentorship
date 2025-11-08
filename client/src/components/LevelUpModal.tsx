import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import confetti from 'canvas-confetti';

interface LevelUpModalProps {
  isOpen: boolean;
  onClose: () => void;
  newLevel: number;
  xpGained?: number;
}

export function LevelUpModal({ isOpen, onClose, newLevel, xpGained }: LevelUpModalProps) {
  useEffect(() => {
    if (isOpen) {
      // Trigger confetti celebration
      const duration = 3000;
      const end = Date.now() + duration;

      const colors = ['#FF8C00', '#FFA500', '#4169E1'];

      (function frame() {
        confetti({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: colors,
        });
        confetti({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: colors,
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      }());
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50"
            onClick={onClose}
            data-testid="level-up-backdrop"
          />

          {/* Modal */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 50 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-lg"
            data-testid="level-up-modal"
          >
            <div className="glass-strong p-8 rounded-2xl border-glow relative overflow-hidden">
              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 rounded-lg hover-elevate active-elevate-2"
                data-testid="button-close-level-up"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Animated background glow */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-blue-500/20 animate-pulse pointer-events-none" />

              {/* Content */}
              <div className="relative z-10 text-center space-y-6">
                {/* Icon with animation */}
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.2, type: 'spring', duration: 0.8 }}
                  className="inline-flex"
                >
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-blue-500 flex items-center justify-center glow-orange mx-auto">
                    <Trophy className="w-12 h-12 text-white" />
                  </div>
                </motion.div>

                {/* Sparkles */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="absolute top-8 left-1/2 -translate-x-1/2"
                >
                  <Sparkles className="w-6 h-6 text-primary animate-pulse" />
                </motion.div>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="absolute top-16 right-20 "
                >
                  <Sparkles className="w-4 h-4 text-blue-500 animate-pulse" style={{ animationDelay: '0.5s' }} />
                </motion.div>

                {/* Text */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <h2 className="text-4xl font-bold mb-2">
                    <span className="text-gradient-orange">Level Up!</span>
                  </h2>
                  <p className="text-muted-foreground text-lg">Congratulations! You've reached</p>
                </motion.div>

                {/* Level number */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.5, type: 'spring', duration: 0.6 }}
                  className="py-6"
                >
                  <div className="inline-block px-12 py-6 rounded-xl bg-primary/10 border-2 border-primary glow-orange">
                    <div className="text-7xl font-bold text-gradient-orange font-mono">
                      {newLevel}
                    </div>
                    <div className="text-sm text-muted-foreground mt-2">New Level</div>
                  </div>
                </motion.div>

                {/* XP gained */}
                {xpGained && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 }}
                    className="text-sm text-muted-foreground"
                  >
                    +{xpGained} XP Earned
                  </motion.div>
                )}

                {/* Message */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.8 }}
                  className="text-center space-y-2"
                >
                  <p className="text-lg font-medium">
                    You're becoming a better trader every day!
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Keep up the great work and continue your learning journey.
                  </p>
                </motion.div>

                {/* Continue button */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.9 }}
                >
                  <Button
                    onClick={onClose}
                    className="w-full glow-orange"
                    data-testid="button-continue-after-level-up"
                  >
                    Continue Learning
                  </Button>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
