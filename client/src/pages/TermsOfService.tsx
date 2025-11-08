import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Footer } from "@/components/Footer";

export default function TermsOfService() {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="container mx-auto px-4 py-8 flex-1">
        <Link href="/">
          <Button variant="ghost" className="mb-6" data-testid="button-back-home">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        <Card>
          <CardHeader>
            <CardTitle className="text-3xl font-heading">Terms of Service</CardTitle>
            <p className="text-sm text-muted-foreground">Last updated: November 2025</p>
          </CardHeader>
          <CardContent className="prose prose-neutral dark:prose-invert max-w-none space-y-6">
            <section>
              <h2 className="text-xl font-semibold mb-3">1. Acceptance of Terms</h2>
              <p className="text-muted-foreground leading-relaxed">
                By accessing or using Bitcoin Daily Mentorship (the "Platform"), you agree to be bound by these Terms of Service. If you do not agree to these terms, you may not use the Platform.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">2. Course Enrollment and Access</h2>
              
              <h3 className="text-lg font-medium mt-4 mb-2">Enrollment</h3>
              <p className="text-muted-foreground leading-relaxed">
                Enrollment in the 90-Day Trading Bootcamp requires payment of the full course fee. Upon successful payment, you will receive immediate access to the course platform.
              </p>

              <h3 className="text-lg font-medium mt-4 mb-2">Content Delivery</h3>
              <p className="text-muted-foreground leading-relaxed">
                Course content is delivered on a drip-scheduled basis over 12 weeks. New chapters unlock weekly based on your enrollment date. Early unlock opportunities may be available for students who achieve perfect scores on Weekly Challenge quizzes.
              </p>

              <h3 className="text-lg font-medium mt-4 mb-2">Account Responsibility</h3>
              <p className="text-muted-foreground leading-relaxed">
                You are responsible for maintaining the confidentiality of your account credentials and for all activities under your account.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">3. Educational Disclaimer</h2>
              <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 my-4">
                <p className="text-muted-foreground leading-relaxed font-medium">
                  <strong>IMPORTANT:</strong> This course provides educational content only. It is not financial advice, investment advice, or a recommendation to buy, sell, or hold any cryptocurrency or financial instrument.
                </p>
              </div>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                <li>Cryptocurrency trading involves substantial risk of loss</li>
                <li>Past performance does not guarantee future results</li>
                <li>You should never invest more than you can afford to lose</li>
                <li>We are not registered financial advisors or investment professionals</li>
                <li>Always conduct your own research and consult qualified financial advisors</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">4. User Conduct</h2>
              <p className="text-muted-foreground leading-relaxed mb-2">You agree not to:</p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                <li>Share your account credentials with others</li>
                <li>Reproduce, distribute, or publicly display course materials without permission</li>
                <li>Use the platform for any illegal or unauthorized purpose</li>
                <li>Attempt to circumvent security measures or access restricted content</li>
                <li>Harass, abuse, or harm other users or instructors</li>
                <li>Upload malicious code or engage in disruptive activities</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">5. Intellectual Property</h2>
              <p className="text-muted-foreground leading-relaxed">
                All course content, including videos, lessons, quizzes, assignments, and materials, are the intellectual property of Bitcoin Daily Mentorship. You receive a limited, non-transferable license to access content for personal educational use only.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">6. Payment and Fees</h2>
              
              <h3 className="text-lg font-medium mt-4 mb-2">Pricing</h3>
              <p className="text-muted-foreground leading-relaxed">
                Course fees are listed on our website and must be paid in full before enrollment. Prices are subject to change, but enrolled students will not be affected by price increases.
              </p>

              <h3 className="text-lg font-medium mt-4 mb-2">Payment Processing</h3>
              <p className="text-muted-foreground leading-relaxed">
                Payments are processed securely through Stripe. By providing payment information, you authorize us to charge the course fee to your payment method.
              </p>

              <h3 className="text-lg font-medium mt-4 mb-2">Refunds</h3>
              <p className="text-muted-foreground leading-relaxed">
                Please refer to our <Link href="/refund-policy" className="text-primary hover:underline">Refund Policy</Link> for detailed information about refund eligibility and procedures.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">7. Paper Trading Simulator</h2>
              <p className="text-muted-foreground leading-relaxed">
                The paper trading simulator uses virtual funds and simulated market data for educational purposes. It does not involve real money or actual cryptocurrency transactions. Simulated performance does not guarantee real-world trading results.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">8. AI Mentor Feature</h2>
              <p className="text-muted-foreground leading-relaxed">
                Our AI trading mentor is powered by OpenAI technology and provides educational assistance. AI responses should not be considered professional advice. Always verify information independently.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">9. Termination</h2>
              <p className="text-muted-foreground leading-relaxed">
                We reserve the right to suspend or terminate your access for violations of these terms, fraudulent activity, or other reasons at our discretion. Upon termination, your right to access the platform ceases immediately.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">10. Limitation of Liability</h2>
              <p className="text-muted-foreground leading-relaxed">
                To the fullest extent permitted by law, Bitcoin Daily Mentorship shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including but not limited to trading losses, lost profits, or data loss.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">11. Disclaimers</h2>
              <p className="text-muted-foreground leading-relaxed">
                THE PLATFORM AND COURSE CONTENT ARE PROVIDED "AS IS" WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED. WE DO NOT GUARANTEE SPECIFIC RESULTS, PROFITS, OR TRADING SUCCESS.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">12. Governing Law</h2>
              <p className="text-muted-foreground leading-relaxed">
                These terms shall be governed by and construed in accordance with applicable laws, without regard to conflict of law principles.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">13. Changes to Terms</h2>
              <p className="text-muted-foreground leading-relaxed">
                We may modify these terms at any time. Continued use of the Platform after changes constitutes acceptance of the updated terms.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">14. Contact Information</h2>
              <p className="text-muted-foreground leading-relaxed">
                For questions about these Terms of Service, contact us at:
              </p>
              <p className="text-muted-foreground mt-2">
                <strong>Email:</strong> legal@bitcoindailymentorship.com<br />
                <strong>Support:</strong> support@bitcoindailymentorship.com
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
}
