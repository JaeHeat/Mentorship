import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Footer } from "@/components/Footer";

export default function RefundPolicy() {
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
            <CardTitle className="text-3xl font-heading">Refund Policy</CardTitle>
            <p className="text-sm text-muted-foreground">Last updated: November 2025</p>
          </CardHeader>
          <CardContent className="prose prose-neutral dark:prose-invert max-w-none space-y-6">
            <section>
              <h2 className="text-xl font-semibold mb-3">1. Overview</h2>
              <p className="text-muted-foreground leading-relaxed">
                We stand behind the quality of our 90-Day Trading Bootcamp. This Refund Policy outlines the conditions under which refunds are available.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">2. 14-Day Money-Back Guarantee</h2>
              
              <h3 className="text-lg font-medium mt-4 mb-2">Eligibility</h3>
              <p className="text-muted-foreground leading-relaxed">
                You are eligible for a full refund if you request it within <strong>14 days</strong> of your enrollment date, provided you meet the following conditions:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                <li>You have completed no more than 25% of Week 1 content (maximum 3 lessons)</li>
                <li>You have not submitted any assignments for grading</li>
                <li>Your refund request is submitted via email to support@bitcoindailymentorship.com</li>
              </ul>

              <h3 className="text-lg font-medium mt-4 mb-2">Refund Processing</h3>
              <p className="text-muted-foreground leading-relaxed">
                Approved refunds will be processed within 5-10 business days and returned to your original payment method. Upon approval, your platform access will be immediately revoked.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">3. After 14 Days</h2>
              <div className="bg-muted/50 border border-border rounded-lg p-4 my-4">
                <p className="text-muted-foreground leading-relaxed">
                  <strong>No refunds are available after 14 days from enrollment</strong>, except in cases of technical issues preventing platform access (see Section 5).
                </p>
              </div>
              <p className="text-muted-foreground leading-relaxed">
                This policy exists because the course provides immediate access to comprehensive educational content, and students who have progressed significantly through the material have already received substantial value.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">4. Non-Refundable Situations</h2>
              <p className="text-muted-foreground leading-relaxed mb-2">Refunds will <strong>not</strong> be granted in the following cases:</p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                <li>You changed your mind about taking the course after the 14-day period</li>
                <li>You did not achieve expected trading results (the course is educational, not a guarantee of profits)</li>
                <li>You violated the Terms of Service</li>
                <li>You completed more than 25% of Week 1 content within the first 14 days</li>
                <li>You are seeking a refund due to lack of time or motivation to complete the course</li>
                <li>You purchased the course during a promotional period (same refund terms apply regardless of price paid)</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">5. Technical Issues</h2>
              <p className="text-muted-foreground leading-relaxed">
                If you experience technical issues that prevent you from accessing the platform, we will work with you to resolve the problem. If we cannot resolve the issue within 30 days, you may be eligible for a refund regardless of the 14-day window.
              </p>
              <p className="text-muted-foreground leading-relaxed mt-2">
                To request technical support, contact support@bitcoindailymentorship.com with details about the issue.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">6. How to Request a Refund</h2>
              <p className="text-muted-foreground leading-relaxed mb-2">To request a refund:</p>
              <ol className="list-decimal list-inside text-muted-foreground space-y-2 ml-4">
                <li>Send an email to <strong>support@bitcoindailymentorship.com</strong></li>
                <li>Include your full name, email address used for enrollment, and enrollment date</li>
                <li>Provide a brief reason for your refund request</li>
                <li>Our team will review your request and respond within 2-3 business days</li>
              </ol>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">7. Partial Refunds</h2>
              <p className="text-muted-foreground leading-relaxed">
                We do not offer partial refunds for partially completed courses. Refunds are either full (100%) or not granted.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">8. Chargebacks</h2>
              <p className="text-muted-foreground leading-relaxed">
                If you initiate a chargeback through your bank or credit card company without first contacting us to resolve the issue, your platform access will be immediately terminated and you may be permanently banned from future enrollment.
              </p>
              <p className="text-muted-foreground leading-relaxed mt-2">
                Please contact us first at support@bitcoindailymentorship.com before initiating any chargeback.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">9. Course Updates</h2>
              <p className="text-muted-foreground leading-relaxed">
                If we make significant changes to the course structure or content after your enrollment, you will receive these updates at no additional charge. Changes to course content do not qualify for refunds.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">10. Questions</h2>
              <p className="text-muted-foreground leading-relaxed">
                If you have questions about our refund policy or need assistance, please contact:
              </p>
              <p className="text-muted-foreground mt-2">
                <strong>Email:</strong> support@bitcoindailymentorship.com<br />
                <strong>Response Time:</strong> Within 24-48 hours
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">11. Policy Changes</h2>
              <p className="text-muted-foreground leading-relaxed">
                We reserve the right to modify this refund policy at any time. Changes will not affect refund eligibility for students already enrolled at the time of the change.
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
}
