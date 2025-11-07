import { Button } from "@/components/ui/button";
import heroImage from "@assets/generated_images/Dark_trading_terminal_hero_24d5b81f.png";
import { ArrowRight, Calendar, Zap, TrendingUp } from "lucide-react";
import { SiBitcoin } from "react-icons/si";

export function HeroSection() {
  const handleBookCall = () => {
    window.open('https://calendly.com/joshbtcdaily/strat-call', '_blank');
  };

  return (
    <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden bg-grid-pattern">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-20"
        style={{ backgroundImage: `url(${heroImage})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background/95 to-background" />
      
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 text-center py-20">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-strong mb-8 glow-orange">
          <Zap className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium">90-Day Crypto Trading Mastery</span>
        </div>

        <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl font-black mb-6 leading-tight">
          <span className="text-gradient-orange">Master Bitcoin</span>
          <br />
          <span className="text-foreground">Trading in 90 Days</span>
        </h1>
        
        <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-3xl mx-auto leading-relaxed">
          Transform from beginner to confident trader with our proven 12-week systematic training program.
          Learn institutional strategies, risk management, and technical analysis.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
          <Button
            size="lg"
            className="text-lg px-10 h-14 glow-orange"
            data-testid="button-book-call"
            onClick={handleBookCall}
          >
            <Calendar className="mr-2 h-5 w-5" />
            Book a 60-Min Strategy Call
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="text-lg px-10 h-14 glass border-secondary/50"
            data-testid="button-preview"
            onClick={() => document.getElementById('curriculum')?.scrollIntoView({ behavior: 'smooth' })}
          >
            Watch Demo
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
          {[
            { value: "2,500+", label: "Active Traders", icon: SiBitcoin },
            { value: "4.9/5", label: "Rating", icon: TrendingUp },
            { value: "90", label: "Days", icon: Zap },
            { value: "12", label: "Weeks", icon: TrendingUp }
          ].map((stat, i) => (
            <div key={i} className="glass p-6 rounded-xl border-glow">
              <stat.icon className="h-8 w-8 text-primary mx-auto mb-3" />
              <div className="font-mono text-3xl font-bold text-gradient-orange mb-1">
                {stat.value}
              </div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
