import { HeroSection } from "@/components/HeroSection";
import { FeaturesSection } from "@/components/FeaturesSection";
import { CurriculumSection } from "@/components/CurriculumSection";
import { InstructorSection } from "@/components/InstructorSection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { PricingSection } from "@/components/PricingSection";
import { FAQSection } from "@/components/FAQSection";
import { FadeInSection } from "@/components/FadeInSection";
import { Button } from "@/components/ui/button";
import { SiBitcoin } from "react-icons/si";
import { Calendar } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";

export default function Landing() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  const handleBookCall = () => {
    window.open('https://calendly.com/joshbtcdaily/strat-call', '_blank');
  };

  const handleLogin = () => {
    window.location.href = '/api/login';
  };

  return (
    <div className="min-h-screen">
      <nav className="fixed top-0 left-0 right-0 z-50 glass-strong border-b border-white/10 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-amber-400 flex items-center justify-center glow-orange">
              <SiBitcoin className="h-6 w-6 text-black" />
            </div>
            <div>
              <h1 className="font-serif text-xl font-bold text-gradient-orange">Bitcoin Daily</h1>
              <p className="text-xs text-muted-foreground font-mono">Trading Mentorship</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {user ? (
              <Button onClick={() => setLocation('/dashboard')} data-testid="button-dashboard" className="hidden md:inline-flex">
                Dashboard
              </Button>
            ) : (
              <Button variant="ghost" onClick={handleLogin} data-testid="button-login" className="hidden md:inline-flex">
                Log In
              </Button>
            )}
            <Button onClick={handleBookCall} data-testid="button-book-call-nav" className="glow-orange">
              <Calendar className="mr-2 h-4 w-4" />
              Book a Call
            </Button>
          </div>
        </div>
      </nav>

      <div className="pt-20">
        <HeroSection />
        <FadeInSection delay={0.1}>
          <FeaturesSection />
        </FadeInSection>
        <FadeInSection delay={0.1}>
          <CurriculumSection />
        </FadeInSection>
        <FadeInSection delay={0.1}>
          <InstructorSection />
        </FadeInSection>
        <FadeInSection delay={0.1}>
          <TestimonialsSection />
        </FadeInSection>
        <FadeInSection delay={0.1}>
          <PricingSection />
        </FadeInSection>
        <FadeInSection delay={0.1}>
          <FAQSection />
        </FadeInSection>

        <footer className="border-t border-white/10 py-16 px-6 lg:px-8 bg-grid-pattern relative">
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent" />
          <div className="max-w-7xl mx-auto text-center relative z-10">
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-amber-400 flex items-center justify-center glow-orange">
                <SiBitcoin className="h-7 w-7 text-black" />
              </div>
              <h2 className="font-serif text-2xl font-bold text-gradient-orange">Bitcoin Daily</h2>
            </div>
            <p className="text-muted-foreground mb-2">
              © 2024 Bitcoin Daily Mentorship. All rights reserved.
            </p>
            <p className="text-sm text-muted-foreground font-mono">
              Master Bitcoin Trading in 90 Days
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
