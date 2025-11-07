import { Badge } from "@/components/ui/badge";
import instructorImage from "@assets/Blue Gadget Instagram Highlight covers_1762484835477.png";
import { Award, TrendingUp, Users } from "lucide-react";

export function InstructorSection() {
  return (
    <section className="py-24 px-6 lg:px-8 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-card/20 to-transparent" />
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="order-2 lg:order-1">
            <Badge className="mb-6 bg-primary/10 text-primary border-primary/20">Your Instructor</Badge>
            <h2 className="font-serif text-4xl md:text-5xl font-bold mb-6">
              Learn from a <span className="text-gradient-orange">Proven Expert</span>
            </h2>
            <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
              With over 10 years of experience in cryptocurrency trading and a track record of consistent returns, I've helped thousands of students achieve their financial goals through strategic Bitcoin trading.
            </p>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              My approach combines technical analysis, risk management, and trading psychology to create sustainable, long-term success in the crypto markets.
            </p>

            <div className="grid grid-cols-3 gap-6">
              {[
                { icon: TrendingUp, value: "10+", label: "Years Trading" },
                { icon: Users, value: "2,500+", label: "Students" },
                { icon: Award, value: "4.9", label: "Rating" }
              ].map((stat, i) => (
                <div key={i} className="text-center">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-3 glow-orange">
                    <stat.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div className="font-mono text-2xl font-bold text-gradient-orange mb-1">{stat.value}</div>
                  <div className="text-xs text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-2xl blur-2xl group-hover:blur-3xl transition-all" />
              <div className="relative overflow-hidden rounded-2xl border border-white/10 glow-orange">
                <img
                  src={instructorImage}
                  alt="Bitcoin Daily Instructor"
                  className="w-full h-auto object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
