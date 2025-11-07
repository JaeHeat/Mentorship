import { Button } from "@/components/ui/button";
import { CheckCircle2, Zap } from "lucide-react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import type { Course } from "@shared/schema";
import { useAuth } from "@/hooks/useAuth";

const features = [
  "12 weeks of premium video content",
  "Weekly chapter unlocks with drip schedule",
  "Interactive quizzes and assignments",
  "Downloadable PDFs and spreadsheets",
  "Discord community access",
  "Progress tracking dashboard",
  "Certificate of completion",
  "Lifetime access to course materials"
];

export function PricingSection() {
  const [, setLocation] = useLocation();
  const { user, isLoading } = useAuth();

  const { data: courses } = useQuery<Course[]>({
    queryKey: ['/api/courses'],
  });

  const course = courses?.[0];

  const handleEnroll = () => {
    if (!course) return;
    
    if (!user && !isLoading) {
      // Redirect to login with return URL to checkout
      window.location.href = `/api/login?returnTo=${encodeURIComponent(`/checkout?courseId=${course.id}`)}`;
    } else if (user) {
      setLocation(`/checkout?courseId=${course.id}`);
    }
  };

  return (
    <section className="py-24 px-6 lg:px-8 relative">
      <div className="absolute inset-0 bg-grid-pattern" />
      <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
      
      <div className="max-w-4xl mx-auto relative z-10">
        <div className="text-center mb-12">
          <h2 className="font-serif text-4xl md:text-5xl font-bold mb-4">
            Transform Your <span className="text-gradient-orange">Trading Today</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            One-time investment for lifetime access
          </p>
        </div>

        <div className="glass-strong p-8 md:p-12 rounded-2xl border-glow text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/10 rounded-full blur-3xl" />
          
          <div className="relative z-10">
            <div className="mb-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full mb-6 glow-orange">
                <Zap className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-primary">Limited Time Offer - 50% Off</span>
              </div>
              <div className="flex items-baseline justify-center gap-3 mb-3">
                <span className="font-mono text-6xl md:text-7xl font-bold text-gradient-orange">${course?.price || '997'}</span>
                <span className="text-2xl text-muted-foreground line-through">$1,997</span>
              </div>
              <p className="text-muted-foreground">One-time payment • Lifetime access • No subscriptions</p>
            </div>

            <Button
              size="lg"
              className="w-full md:w-auto text-lg px-16 h-16 mb-12 glow-orange font-semibold"
              data-testid="button-enroll-pricing"
              onClick={handleEnroll}
            >
              Start Learning Now
            </Button>

            <div className="border-t border-white/10 pt-8">
              <h3 className="font-semibold text-lg mb-6">What's Included</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left max-w-2xl mx-auto">
                {features.map((feature, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-muted-foreground">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-8 border-t border-white/10">
              <p className="text-sm text-muted-foreground">
                🔒 30-day money-back guarantee • Secure payment via Stripe
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
