import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";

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
  return (
    <section className="py-24 px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="font-serif text-4xl md:text-5xl font-bold mb-4">
            Transform Your Trading Today
          </h2>
          <p className="text-lg text-muted-foreground">
            One-time payment for lifetime access
          </p>
        </div>

        <Card className="p-8 md:p-12 text-center">
          <div className="mb-8">
            <div className="inline-block px-4 py-2 bg-primary/10 rounded-lg mb-4">
              <span className="text-sm font-medium text-primary">Limited Time Offer</span>
            </div>
            <div className="flex items-baseline justify-center gap-2 mb-2">
              <span className="text-5xl md:text-6xl font-bold">$997</span>
              <span className="text-xl text-muted-foreground line-through">$1,997</span>
            </div>
            <p className="text-muted-foreground">One-time payment • Lifetime access</p>
          </div>

          <Button
            size="lg"
            className="w-full md:w-auto text-lg px-12 h-14 mb-8"
            data-testid="button-enroll-pricing"
          >
            Enroll Now
          </Button>

          <div className="border-t pt-8">
            <h3 className="font-semibold text-lg mb-6">What's Included</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
              {features.map((feature, index) => (
                <div key={index} className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-muted-foreground">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 pt-8 border-t">
            <p className="text-sm text-muted-foreground">
              30-day money-back guarantee • Secure payment via Stripe
            </p>
          </div>
        </Card>
      </div>
    </section>
  );
}
