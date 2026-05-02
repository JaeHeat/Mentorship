import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { triggerConfetti } from "@/components/ConfettiEffect";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { Footer } from "@/components/Footer";

export default function EnrollmentSuccess() {
  const [, setLocation] = useLocation();
  const [isVerifying, setIsVerifying] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const verifyPayment = async () => {
      try {
        // Get payment_intent from URL
        const urlParams = new URLSearchParams(window.location.search);
        const paymentIntentId = urlParams.get('payment_intent');

        if (!paymentIntentId) {
          setError("No payment information found. Please contact support if you completed payment.");
          setIsVerifying(false);
          return;
        }

        // Verify payment with backend
        const result = await apiRequest<{ success: boolean; paymentStatus: string }>(
          "GET",
          `/api/verify-payment/${paymentIntentId}`
        );

        if (result.success && result.paymentStatus === 'succeeded') {
          // Payment verified successfully
          await queryClient.invalidateQueries({ queryKey: ['/api/enrollments'] });
          await queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
          triggerConfetti('celebration');
          setIsVerifying(false);
        } else {
          setError("Payment verification failed. Please contact support.");
          setIsVerifying(false);
        }
      } catch (err: any) {
        console.error("Error verifying payment:", err);
        if (err.message?.includes("Payment not found")) {
          setError("We couldn't find your payment. If you were charged, please contact support with your payment confirmation.");
        } else if (err.message?.includes("not completed")) {
          setError("Your payment wasn't completed. You haven't been charged. Please try again or contact support.");
        } else {
          setError(err.message || "We couldn't verify your payment. If you were charged, please contact support.");
        }
        setIsVerifying(false);
      }
    };

    verifyPayment();
  }, []);

  if (error) {
    return (
      <div className="min-h-screen bg-background bg-grid-pattern flex items-center justify-center p-6">
        <div className="max-w-2xl w-full glass-strong p-12 rounded-xl text-center">
          <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="h-12 w-12 text-destructive" />
          </div>
          
          <h1 className="text-3xl font-serif font-bold mb-4">
            Payment Verification Issue
          </h1>
          
          <p className="text-muted-foreground mb-8">
            {error}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              onClick={() => setLocation('/')} 
              data-testid="button-back-home"
            >
              Back to Home
            </Button>
            <Button 
              variant="outline"
              onClick={() => window.location.href = 'mailto:support@bitcoindailymentorship.com'}
              data-testid="button-contact-support"
            >
              Contact Support
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background bg-grid-pattern flex items-center justify-center p-6">
      <div className="max-w-2xl w-full glass-strong p-12 rounded-xl text-center">
        {isVerifying ? (
          <>
            <Loader2 className="h-16 w-16 animate-spin text-primary mx-auto mb-6" data-testid="loader-verifying" />
            <h1 className="text-3xl font-serif font-bold mb-4">
              Verifying Your Payment...
            </h1>
            <p className="text-muted-foreground">
              Please wait while we confirm your enrollment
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
      
      <Footer />
    </div>
  );
}
