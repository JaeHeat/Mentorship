import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Footer } from "@/components/Footer";

if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const CheckoutForm = ({ courseId }: { courseId: string }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/enrollment-success`,
      },
    });

    setIsProcessing(false);

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="glass p-6 rounded-xl">
        <PaymentElement />
      </div>
      <Button 
        type="submit" 
        disabled={!stripe || isProcessing} 
        className="w-full glow-orange"
        data-testid="button-submit-payment"
      >
        {isProcessing ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Processing...
          </>
        ) : (
          'Complete Enrollment - $997'
        )}
      </Button>
    </form>
  );
};

export default function Checkout() {
  const [clientSecret, setClientSecret] = useState("");
  const [error, setError] = useState("");
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const { user, isLoading } = useAuth();

  // Get courseId from URL params
  const urlParams = new URLSearchParams(window.location.search);
  const courseId = urlParams.get('courseId');

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to enroll in the course",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = `/api/login?returnTo=${encodeURIComponent(window.location.pathname + window.location.search)}`;
      }, 1500);
    }
  }, [user, isLoading, toast]);

  useEffect(() => {
    if (!courseId) {
      setError("No course selected");
      return;
    }

    if (!user) {
      return;
    }

    // Create PaymentIntent as soon as the page loads
    apiRequest<{ clientSecret: string }>("POST", "/api/create-payment-intent", { courseId })
      .then((data) => {
        setClientSecret(data.clientSecret);
      })
      .catch((err) => {
        console.error("Error creating payment intent:", err);
        if (err.message?.includes("already enrolled")) {
          toast({
            title: "Already Enrolled",
            description: "You are already enrolled in this course. Redirecting to dashboard...",
          });
          setTimeout(() => setLocation('/dashboard'), 2000);
        } else if (err.message?.includes("network") || err.message?.includes("fetch")) {
          setError("Unable to connect to payment server. Please check your internet connection and try again.");
          toast({
            title: "Connection Error",
            description: "Please check your internet connection and refresh the page.",
            variant: "destructive",
          });
        } else {
          setError("We couldn't initialize checkout. Please refresh the page or contact support if the issue persists.");
          toast({
            title: "Checkout Error",
            description: err.message || "Failed to initialize checkout. Please try again.",
            variant: "destructive",
          });
        }
      });
  }, [courseId, toast, user]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" data-testid="loader-auth" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="max-w-md w-full glass-strong p-8 rounded-xl text-center">
          <h2 className="text-2xl font-bold mb-4">Checkout Error</h2>
          <p className="text-muted-foreground mb-6">{error}</p>
          <Button onClick={() => setLocation('/')} data-testid="button-back-home">
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  if (!clientSecret) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" data-testid="loader-checkout" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background bg-grid-pattern">
      <div className="max-w-2xl mx-auto px-6 py-16">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-serif font-bold mb-3">
            Complete Your <span className="text-gradient-orange">Enrollment</span>
          </h1>
          <p className="text-muted-foreground">
            Join the 90 Day Trading Bootcamp and transform your trading skills
          </p>
        </div>

        <div className="glass-strong p-8 rounded-xl mb-6">
          <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
          <div className="flex justify-between items-center py-4 border-t border-white/10">
            <div>
              <p className="font-semibold">90 Day Trading Bootcamp</p>
              <p className="text-sm text-muted-foreground">6 weeks of intensive training</p>
            </div>
            <p className="text-2xl font-bold text-gradient-orange">$997</p>
          </div>
        </div>

        <Elements stripe={stripePromise} options={{ clientSecret }}>
          <CheckoutForm courseId={courseId || ''} />
        </Elements>

        <div className="mt-6 text-center text-sm text-muted-foreground">
          <p>Secure payment powered by Stripe</p>
          <p className="mt-2">Your payment information is encrypted and secure</p>
        </div>
      </div>
      
      <Footer />
    </div>
  );
}
