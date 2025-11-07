import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { CheckCircle2, Loader2 } from "lucide-react";
import { triggerConfetti } from "@/components/ConfettiEffect";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";

export default function EnrollmentSuccess() {
  const [, setLocation] = useLocation();
  const [isVerifying, setIsVerifying] = useState(true);

  useEffect(() => {
    // Trigger confetti animation
    triggerConfetti('celebration');

    // Verify enrollment status
    const verifyEnrollment = async () => {
      try {
        // Invalidate enrollments cache to fetch fresh data
        await queryClient.invalidateQueries({ queryKey: ['/api/enrollments'] });
        setIsVerifying(false);
      } catch (error) {
        console.error("Error verifying enrollment:", error);
        setIsVerifying(false);
      }
    };

    const timer = setTimeout(verifyEnrollment, 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-background bg-grid-pattern flex items-center justify-center p-6">
      <div className="max-w-2xl w-full glass-strong p-12 rounded-xl text-center">
        {isVerifying ? (
          <>
            <Loader2 className="h-16 w-16 animate-spin text-primary mx-auto mb-6" data-testid="loader-verifying" />
            <h1 className="text-3xl font-serif font-bold mb-4">
              Verifying Your Enrollment...
            </h1>
            <p className="text-muted-foreground">
              Please wait while we confirm your payment
            </p>
          </>
        ) : (
          <>
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-amber-400 flex items-center justify-center mx-auto mb-6 glow-orange">
              <CheckCircle2 className="h-12 w-12 text-black" />
            </div>
            
            <h1 className="text-4xl font-serif font-bold mb-4">
              Welcome to <span className="text-gradient-orange">Bitcoin Daily</span>!
            </h1>
            
            <p className="text-xl text-muted-foreground mb-8">
              Your enrollment is complete. Get ready to master Bitcoin trading in 90 days!
            </p>

            <div className="glass p-6 rounded-xl mb-8 text-left">
              <h2 className="font-semibold text-lg mb-4">What happens next?</h2>
              <ul className="space-y-3 text-muted-foreground">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Access your dashboard with all course materials</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Week 1 content is available immediately</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>New chapters unlock weekly based on your enrollment date</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                  <span>Join our exclusive Discord community for support</span>
                </li>
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                onClick={() => setLocation('/dashboard')} 
                className="glow-orange"
                data-testid="button-go-to-dashboard"
              >
                Go to Dashboard
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setLocation('/')}
                data-testid="button-back-home"
              >
                Back to Home
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
