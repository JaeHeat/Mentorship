import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Lock } from "lucide-react";

const curriculum = [
  {
    phase: "Phase 1: Foundation & Risk",
    weeks: "Weeks 1-4",
    description: "Build a professional base—the tools, mindset, and risk systems that separate pros from hobbyists.",
    chapters: [
      { week: 1, title: "Setup & Mindset", topics: ["Journal & broker setup", "Trading psychology 101", "Daily routine checklist"], available: true },
      { week: 2, title: "Probability & +EV Thinking", topics: ["Expected value", "Win rate & risk/reward math", "+EV trade checklist"], available: true },
      { week: 3, title: "Market Structure Basics", topics: ["Reading price action", "Support/resistance & volume", "Ranges vs trends"], available: true },
      { week: 4, title: "Risk Management", topics: ["Risk per trade & drawdown rules", "Professional journaling", "Personal risk rulebook"], available: true }
    ]
  },
  {
    phase: "Phase 2: Strategies & Edge Building",
    weeks: "Weeks 5-8",
    description: "Learn structured, rule-based setups and start collecting edge data.",
    chapters: [
      { week: 5, title: "Breakouts, Bull Flags, S/R Bounces", topics: ["Momentum & reversal setups", "Clean, repeatable patterns", "Demo trades"], available: true },
      { week: 6, title: "ORB (Opening Range Breakout)", topics: ["Day-trading strategy", "Timing, risk & confirmation", "Discipline & journaling"], available: true },
      { week: 7, title: "BOS, iFVG, Liquidity & Swing Points", topics: ["Break of Structure", "Precision entries", "Reversal spots"], available: false },
      { week: 8, title: "Selling Options (Passive Income)", topics: ["Premium income strategy", "Delta range & ROC targets", "Second income stream"], available: false }
    ]
  },
  {
    phase: "Phase 3: Application, Funding & Transition",
    weeks: "Weeks 9-12",
    description: "Apply consistently, prepare for funded trading, and transition toward full-time.",
    chapters: [
      { week: 9, title: "Crypto Halving Cycles & Investing", topics: ["Bitcoin halving cycles", "Pi Cycle, MVRV, RSI", "Accumulation & exit points"], available: false },
      { week: 10, title: "Portfolio & Capital Allocation", topics: ["Conservative vs aggressive", "Trading vs long-term holds", "Position sizing clarity"], available: false },
      { week: 11, title: "Funded Account Prep", topics: ["Live $10K funded account", "Prop firm discipline", "Consistency over big wins"], available: false },
      { week: 12, title: "Transition to Full-Time", topics: ["Personal trading plan", "90-day review", "Path to $30K+ funded account"], available: false }
    ]
  }
];

export function CurriculumSection() {
  return (
    <section className="py-24 px-6 lg:px-8 bg-muted/30">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-serif text-4xl md:text-5xl font-bold mb-4">
            12-Week Curriculum
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            A systematic path from beginner to profitable trader (Weeks 1-6 available now, 7-12 coming soon)
          </p>
        </div>

        <div className="space-y-12">
          {curriculum.map((phase, phaseIdx) => (
            <div key={phaseIdx}>
              <div className="mb-6">
                <Badge className="mb-2 text-sm px-3 py-1">{phase.weeks}</Badge>
                <h3 className="font-serif text-3xl font-semibold mb-2">{phase.phase}</h3>
                <p className="text-muted-foreground">{phase.description}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {phase.chapters.map((chapter, chIdx) => (
                  <Card 
                    key={chIdx} 
                    className={`p-6 ${!chapter.available ? 'opacity-60' : ''}`} 
                    data-testid={`card-chapter-${chapter.week}`}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`flex-shrink-0 w-12 h-12 rounded-lg ${chapter.available ? 'bg-primary/10' : 'bg-muted'} flex items-center justify-center`}>
                        {chapter.available ? (
                          <span className="text-lg font-bold text-primary">{chapter.week}</span>
                        ) : (
                          <Lock className="h-5 w-5 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-3">
                          <h4 className="font-semibold text-lg">{chapter.title}</h4>
                          {!chapter.available && (
                            <Badge variant="secondary" className="text-xs">Coming Soon</Badge>
                          )}
                        </div>
                        <ul className="space-y-2">
                          {chapter.topics.map((topic, topicIdx) => (
                            <li key={topicIdx} className="flex items-start gap-2 text-sm text-muted-foreground">
                              <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                              <span>{topic}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
