import { Link } from "wouter";
import { ArrowLeft, MessageCircle, Mail, Book, Video, Award, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Footer } from "@/components/Footer";

export default function HelpCenter() {
  return (
    <div className="min-h-screen flex flex-col">
      <div className="container mx-auto px-4 py-8 flex-1">
        <Link href="/">
          <Button variant="ghost" className="mb-6" data-testid="button-back-home">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        <div className="mb-8">
          <h1 className="text-4xl font-heading font-bold mb-3 bg-gradient-to-r from-[#FF8C00] to-[#FFA500] bg-clip-text text-transparent">
            Help Center
          </h1>
          <p className="text-lg text-muted-foreground">
            Find answers to common questions and get support
          </p>
        </div>

        {/* Contact Support */}
        <Card className="mb-8 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-primary" />
              Need Immediate Help?
            </CardTitle>
            <CardDescription>Our support team is here to assist you</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="font-medium">Email Support</p>
                <a href="mailto:support@bitcoindailymentorship.com" className="text-sm text-primary hover:underline">
                  support@bitcoindailymentorship.com
                </a>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Average response time: 24-48 hours
            </p>
          </CardContent>
        </Card>

        {/* Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="hover-elevate">
            <CardHeader>
              <Book className="h-8 w-8 text-primary mb-2" />
              <CardTitle className="text-lg">Getting Started</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Learn how to navigate the platform and access your course content
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardHeader>
              <Video className="h-8 w-8 text-primary mb-2" />
              <CardTitle className="text-lg">Technical Issues</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Troubleshoot video playback, login problems, and platform errors
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardHeader>
              <Award className="h-8 w-8 text-primary mb-2" />
              <CardTitle className="text-lg">Billing & Refunds</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Questions about payments, invoices, and refund policy
              </p>
            </CardContent>
          </Card>
        </div>

        {/* FAQs */}
        <Card>
          <CardHeader>
            <CardTitle>Frequently Asked Questions</CardTitle>
            <CardDescription>Quick answers to common questions</CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              {/* Getting Started */}
              <AccordionItem value="item-1" data-testid="faq-how-to-start">
                <AccordionTrigger className="text-left">How do I get started after enrolling?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  After successful payment, you'll receive immediate access to the platform. Start by completing Week 1 lessons in order. New chapters unlock weekly based on your enrollment date.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-2" data-testid="faq-chapter-unlock">
                <AccordionTrigger className="text-left">When do new chapters unlock?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Chapters unlock weekly based on your enrollment date. Week 1 is available immediately, Week 2 unlocks after 7 days, and so on. You can unlock chapters early by scoring 100% on the previous week's Weekly Challenge quiz.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-3" data-testid="faq-early-unlock">
                <AccordionTrigger className="text-left">How do I unlock chapters early?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Score 100% (perfect score) on the Weekly Challenge quiz for the previous week. For example, to unlock Week 3 early, get a perfect score on the Week 2 Weekly Challenge. The chapter unlocks automatically when you achieve this.
                </AccordionContent>
              </AccordionItem>

              {/* XP & Gamification */}
              <AccordionItem value="item-4" data-testid="faq-earn-xp">
                <AccordionTrigger className="text-left">How do I earn XP?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Earn XP by completing lessons (50 XP), passing quizzes (100 XP), submitting assignments (75 XP), completing Weekly Challenges (500 XP + 200 bonus for perfect scores), and daily logins (10 XP). XP multiplier events can boost your earnings.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-5" data-testid="faq-badges">
                <AccordionTrigger className="text-left">What are badges and how do I earn them?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Badges are achievements that recognize milestones like completing your first lesson, maintaining study streaks, achieving perfect quiz scores, and finishing the course. Check the Badges page to see all available badges and their requirements.
                </AccordionContent>
              </AccordionItem>

              {/* Paper Trading */}
              <AccordionItem value="item-6" data-testid="faq-paper-trading">
                <AccordionTrigger className="text-left">Is the paper trading simulator real money?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  No, the paper trading simulator uses virtual funds (starting with $10,000) for practice. It tracks real cryptocurrency prices but does not involve actual money or real trades. It's designed to help you practice strategies risk-free.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-7" data-testid="faq-reset-portfolio">
                <AccordionTrigger className="text-left">Can I reset my paper trading portfolio?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Yes. On the Paper Trading page, use the "Reset Portfolio" button to start fresh with $10,000 virtual balance. You'll be asked to confirm before the reset takes effect, as this action cannot be undone. All previous trade history will be cleared.
                </AccordionContent>
              </AccordionItem>

              {/* AI Mentor */}
              <AccordionItem value="item-8" data-testid="faq-ai-mentor">
                <AccordionTrigger className="text-left">How does the AI Trading Mentor work?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  The AI Mentor is powered by advanced AI and has context about crypto trading concepts. Ask questions about trading strategies, technical analysis, risk management, or course content. It's available 24/7 via the chat button in the bottom-right corner (enrolled students only).
                </AccordionContent>
              </AccordionItem>

              {/* Technical */}
              <AccordionItem value="item-9" data-testid="faq-video-not-playing">
                <AccordionTrigger className="text-left">What if a video won't play?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Try refreshing the page, clearing your browser cache, or switching browsers. Ensure you have a stable internet connection. If the problem persists, contact support with the specific lesson name and error message.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-10" data-testid="faq-login-issues">
                <AccordionTrigger className="text-left">I can't log in. What should I do?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Ensure you're using the same email address you enrolled with. We use Replit authentication, so you'll log in through their system. Clear your cookies and try again. If still having issues, contact support@bitcoindailymentorship.com.
                </AccordionContent>
              </AccordionItem>

              {/* Progress */}
              <AccordionItem value="item-11" data-testid="faq-track-progress">
                <AccordionTrigger className="text-left">How do I track my progress?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Your Dashboard shows overall progress, current XP, level, and recent activity. The Journey Map provides a visual representation of your 12-week journey. Individual chapter pages show lesson completion status.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-12" data-testid="faq-completion-time">
                <AccordionTrigger className="text-left">How long does the course take to complete?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  The course is designed as a 90-day (12-week) program with content unlocking weekly. Plan to spend 5-10 hours per week on lessons, quizzes, and practice. You maintain access after the 90 days to review content.
                </AccordionContent>
              </AccordionItem>

              {/* Billing */}
              <AccordionItem value="item-13" data-testid="faq-refund-eligible">
                <AccordionTrigger className="text-left">Am I eligible for a refund?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  We offer a 14-day money-back guarantee if you've completed less than 25% of Week 1 content. See our <Link href="/refund-policy" className="text-primary hover:underline">Refund Policy</Link> for full details.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-14" data-testid="faq-payment-methods">
                <AccordionTrigger className="text-left">What payment methods are accepted?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  We accept all major credit cards (Visa, Mastercard, American Express) through our secure payment processor, Stripe. We do not currently accept cryptocurrency payments.
                </AccordionContent>
              </AccordionItem>

              {/* Course Content */}
              <AccordionItem value="item-15" data-testid="faq-lifetime-access">
                <AccordionTrigger className="text-left">Do I get lifetime access?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Yes, you maintain access to all course materials indefinitely after enrollment. You can revisit lessons, retake quizzes, and continue using the paper trading simulator and AI mentor.
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="item-16" data-testid="faq-prerequisites">
                <AccordionTrigger className="text-left">Are there any prerequisites?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  No prior trading experience is required. The course starts from fundamentals and progressively builds advanced skills. However, you should be comfortable with basic computer/internet usage and committed to learning.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </CardContent>
        </Card>

        {/* Still Need Help */}
        <Card className="mt-8 bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              Still Need Help?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Can't find what you're looking for? Our support team is ready to help you succeed.
            </p>
            <Button asChild data-testid="button-contact-support">
              <a href="mailto:support@bitcoindailymentorship.com">
                <Mail className="h-4 w-4 mr-2" />
                Contact Support
              </a>
            </Button>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
}
