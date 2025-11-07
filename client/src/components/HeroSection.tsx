import { Button } from "@/components/ui/button";
import heroImage from "@assets/generated_images/Hero_trading_dashboard_background_a12c2ea8.png";
import { ArrowRight, Play } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative h-[70vh] min-h-[600px] flex items-center justify-center overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${heroImage})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/70" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 text-center">
        <h1 className="font-serif text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
          Master Bitcoin Trading<br />in 90 Days
        </h1>
        <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-3xl mx-auto leading-relaxed">
          Transform from beginner to confident trader with our proven 12-week mentorship program
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Button
            size="lg"
            className="text-lg px-8 h-12 bg-primary text-primary-foreground border border-primary-border"
            data-testid="button-enroll"
          >
            Enroll Now
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="text-lg px-8 h-12 bg-white/10 backdrop-blur-sm border-white/30 text-white hover:bg-white/20"
            data-testid="button-preview"
          >
            <Play className="mr-2 h-5 w-5" />
            Watch Preview
          </Button>
        </div>

        <div className="mt-12 flex flex-wrap justify-center gap-8 text-white/90">
          <div className="flex items-center gap-2">
            <span className="text-3xl font-bold text-primary">2,500+</span>
            <span className="text-sm">Students</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-3xl font-bold text-primary">4.9</span>
            <span className="text-sm">Rating</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-3xl font-bold text-primary">90</span>
            <span className="text-sm">Days</span>
          </div>
        </div>
      </div>
    </section>
  );
}
