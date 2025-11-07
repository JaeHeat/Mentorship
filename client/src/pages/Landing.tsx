import { HeroSection } from "@/components/HeroSection";
import { FeaturesSection } from "@/components/FeaturesSection";
import { CurriculumSection } from "@/components/CurriculumSection";
import { InstructorSection } from "@/components/InstructorSection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { PricingSection } from "@/components/PricingSection";
import { FAQSection } from "@/components/FAQSection";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function Landing() {
  return (
    <div className="min-h-screen">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
          <h1 className="font-serif text-xl font-bold">Bitcoin Daily</h1>
          <div className="flex items-center gap-4">
            <Button variant="ghost" data-testid="button-login">
              Log In
            </Button>
            <ThemeToggle />
            <Button data-testid="button-enroll-nav">
              Enroll Now
            </Button>
          </div>
        </div>
      </nav>

      <div className="pt-16">
        <HeroSection />
        <FeaturesSection />
        <CurriculumSection />
        <InstructorSection />
        <TestimonialsSection />
        <PricingSection />
        <FAQSection />

        <footer className="bg-muted/30 py-12 px-6 lg:px-8">
          <div className="max-w-7xl mx-auto text-center">
            <p className="text-muted-foreground">
              © 2024 Bitcoin Daily Mentorship. All rights reserved.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
