import { DashboardHeader } from "@/components/DashboardHeader";
import { StatsCard } from "@/components/StatsCard";
import { ProgressCircle } from "@/components/ProgressCircle";
import { ChapterCard } from "@/components/ChapterCard";
import { DiscordWidget } from "@/components/DiscordWidget";
import { TrendingUp, CheckCircle2, Target, Award } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        <div>
          <h2 className="text-3xl font-serif font-bold mb-2">Welcome back, John!</h2>
          <p className="text-muted-foreground">Continue your journey to trading mastery</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Course Progress"
            value="67%"
            icon={TrendingUp}
            description="8 of 12 chapters"
          />
          <StatsCard
            title="Lessons Completed"
            value="42"
            icon={CheckCircle2}
            description="Out of 60 total"
          />
          <StatsCard
            title="Quiz Score"
            value="85%"
            icon={Target}
            description="Average across 8 quizzes"
          />
          <StatsCard
            title="Certificates"
            value="0"
            icon={Award}
            description="Complete course to earn"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-semibold">Current Progress</h3>
                <ProgressCircle percentage={67} size={100} label="" />
              </div>
              <p className="text-muted-foreground mb-6">
                You're making great progress! Complete the remaining chapters to earn your certificate.
              </p>
              <Button data-testid="button-continue-learning">
                Continue Learning
              </Button>
            </Card>

            <div>
              <h3 className="text-2xl font-semibold mb-6">Your Chapters</h3>
              <div className="space-y-4">
                <ChapterCard
                  week={8}
                  title="Market Analysis Deep Dive"
                  description="Learn on-chain metrics, news trading strategies, and sentiment analysis techniques."
                  status="available"
                  lessonCount={6}
                  duration="58 min"
                  onClick={() => console.log('Chapter 8 clicked')}
                />
                <ChapterCard
                  week={9}
                  title="Advanced Trading Techniques"
                  description="Master scalping, swing trading, and dollar-cost averaging strategies."
                  status="locked"
                  lessonCount={7}
                  duration="1h 12min"
                  unlockDate="Dec 20"
                />
                <ChapterCard
                  week={10}
                  title="Portfolio Management"
                  description="Diversification strategies, rebalancing techniques, and tax considerations."
                  status="locked"
                  lessonCount={6}
                  duration="55 min"
                  unlockDate="Dec 27"
                />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <DiscordWidget />

            <Card className="p-6">
              <h3 className="font-semibold text-lg mb-4">Recent Activity</h3>
              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Completed Quiz 7</p>
                    <p className="text-muted-foreground">2 hours ago</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Watched "Trading Psychology"</p>
                    <p className="text-muted-foreground">Yesterday</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-muted-foreground mt-2 flex-shrink-0" />
                  <div>
                    <p className="font-medium">Completed Chapter 6</p>
                    <p className="text-muted-foreground">3 days ago</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
