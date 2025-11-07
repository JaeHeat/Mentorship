import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import instructorImage from "@assets/generated_images/Instructor_professional_headshot_cd785509.png";
import { Award, TrendingUp, Users } from "lucide-react";

export function InstructorSection() {
  return (
    <section className="py-24 px-6 lg:px-8 bg-muted/30">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="order-2 lg:order-1">
            <Badge className="mb-4">Your Instructor</Badge>
            <h2 className="font-serif text-4xl md:text-5xl font-bold mb-6">
              Learn from a Proven Expert
            </h2>
            <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
              With over 10 years of experience in cryptocurrency trading and a track record of consistent returns, I've helped thousands of students achieve their financial goals through strategic Bitcoin trading.
            </p>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              My approach combines technical analysis, risk management, and trading psychology to create sustainable, long-term success in the crypto markets.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <div className="font-semibold text-2xl">10+</div>
                  <div className="text-sm text-muted-foreground">Years Trading</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <div className="font-semibold text-2xl">2,500+</div>
                  <div className="text-sm text-muted-foreground">Students Taught</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Award className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <div className="font-semibold text-2xl">4.9</div>
                  <div className="text-sm text-muted-foreground">Average Rating</div>
                </div>
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <Card className="overflow-hidden">
              <img
                src={instructorImage}
                alt="Instructor"
                className="w-full h-auto object-cover"
              />
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
