import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2 } from "lucide-react";

const curriculum = [
  {
    phase: "Phase 1: Foundation",
    weeks: "Weeks 1-4",
    chapters: [
      { week: 1, title: "Foundations & Tools", topics: ["90-day roadmap", "Trading tools setup", "Market basics"] },
      { week: 2, title: "Trading Math & Psychology", topics: ["Risk-reward ratios", "Position sizing", "Emotional control"] },
      { week: 3, title: "Technical Analysis Basics", topics: ["Price action", "Support & resistance", "Chart patterns"] },
      { week: 4, title: "Risk Management Mastery", topics: ["Stop loss strategies", "Portfolio risk", "Drawdown management"] }
    ]
  },
  {
    phase: "Phase 2: Advanced Strategies",
    weeks: "Weeks 5-6",
    chapters: [
      { week: 5, title: "ORB (Opening Range Breakout)", topics: ["ORB strategy fundamentals", "Entry & exit rules", "Live trading examples"] },
      { week: 6, title: "Support/Resistance & Breakouts", topics: ["Key level identification", "Breakout strategies", "Advanced techniques"] }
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
                <h3 className="font-serif text-3xl font-semibold">{phase.phase}</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {phase.chapters.map((chapter, chIdx) => (
                  <Card key={chIdx} className="p-6" data-testid={`card-chapter-${chapter.week}`}>
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                        <span className="text-lg font-bold text-primary">{chapter.week}</span>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-lg mb-3">{chapter.title}</h4>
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
