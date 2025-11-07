import { DashboardHeader } from "@/components/DashboardHeader";
import { StatsCard } from "@/components/StatsCard";
import { ProgressCircle } from "@/components/ProgressCircle";
import { ChapterCard } from "@/components/ChapterCard";
import { DiscordWidget } from "@/components/DiscordWidget";
import { ProgressChart } from "@/components/ProgressChart";
import { ActivityHeatmap } from "@/components/ActivityHeatmap";
import { TrendingUp, CheckCircle2, Target, Award, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-background bg-grid-pattern">
      <DashboardHeader />

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        <div>
          <h2 className="text-3xl font-serif font-bold mb-2">
            Welcome back, <span className="text-gradient-orange">John</span>!
          </h2>
          <p className="text-muted-foreground">Continue your journey to trading mastery</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard
            title="Course Progress"
            value="67%"
            icon={TrendingUp}
            description="8 of 12 chapters"
            sparklineData={[10, 20, 30, 42, 50, 58, 67]}
            tooltip="Your progress over the past 8 weeks"
          />
          <StatsCard
            title="Lessons Completed"
            value="42"
            icon={CheckCircle2}
            description="Out of 60 total"
            sparklineData={[5, 12, 18, 25, 30, 36, 42]}
            tooltip="Lessons completed each week"
          />
          <StatsCard
            title="Quiz Score"
            value="85%"
            icon={Target}
            description="Average across 8 quizzes"
            sparklineData={[75, 82, 78, 88, 85, 90, 83, 87]}
            tooltip="Quiz performance trend"
          />
          <StatsCard
            title="Certificates"
            value="0"
            icon={Award}
            description="Complete course to earn"
            animated={false}
            tooltip="Earn your certificate by completing all 12 weeks"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-strong p-8 rounded-xl border-glow">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-6">
                <div className="flex-1">
                  <h3 className="text-2xl font-semibold mb-2">Current Progress</h3>
                  <p className="text-muted-foreground">
                    You're making great progress! Complete the remaining chapters to earn your certificate.
                  </p>
                </div>
                <ProgressCircle percentage={67} size={100} label="" />
              </div>
              <Button data-testid="button-continue-learning" className="glow-orange">
                <Play className="mr-2 h-5 w-5" />
                Continue Learning
              </Button>
            </div>

            <ProgressChart />
            
            <ActivityHeatmap />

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

            <div className="glass p-6 rounded-xl">
              <h3 className="font-semibold text-lg mb-4">Recent Activity</h3>
              <div className="space-y-4 text-sm">
                {[
                  { label: "Completed Quiz 7", time: "2 hours ago", active: true },
                  { label: "Watched \"Trading Psychology\"", time: "Yesterday", active: true },
                  { label: "Completed Chapter 6", time: "3 days ago", active: false }
                ].map((activity, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${activity.active ? 'bg-primary glow-orange' : 'bg-muted-foreground'}`} />
                    <div>
                      <p className="font-medium">{activity.label}</p>
                      <p className="text-muted-foreground font-mono text-xs">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
