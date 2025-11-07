import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2 } from "lucide-react";

const curriculum = [
  {
    phase: "Phase 1: Foundation",
    weeks: "Weeks 1-4",
    chapters: [
      { week: 1, title: "Introduction to Bitcoin & Blockchain", topics: ["Bitcoin basics", "Blockchain technology", "Wallet setup"] },
      { week: 2, title: "Market Fundamentals", topics: ["Supply & demand", "Market cycles", "Reading charts"] },
      { week: 3, title: "Technical Analysis Basics", topics: ["Candlestick patterns", "Support & resistance", "Trend lines"] },
      { week: 4, title: "Risk Management Essentials", topics: ["Position sizing", "Stop losses", "Portfolio allocation"] }
    ]
  },
  {
    phase: "Phase 2: Strategy",
    weeks: "Weeks 5-8",
    chapters: [
      { week: 5, title: "Advanced Technical Indicators", topics: ["RSI & MACD", "Bollinger Bands", "Volume analysis"] },
      { week: 6, title: "Trading Psychology", topics: ["Emotional control", "Discipline", "Decision making"] },
      { week: 7, title: "Developing Your Strategy", topics: ["Entry/exit rules", "Backtesting", "Strategy optimization"] },
      { week: 8, title: "Market Analysis Deep Dive", topics: ["On-chain metrics", "News trading", "Sentiment analysis"] }
    ]
  },
  {
    phase: "Phase 3: Mastery",
    weeks: "Weeks 9-12",
    chapters: [
      { week: 9, title: "Advanced Trading Techniques", topics: ["Scalping", "Swing trading", "DCA strategies"] },
      { week: 10, title: "Portfolio Management", topics: ["Diversification", "Rebalancing", "Tax considerations"] },
      { week: 11, title: "Real-World Application", topics: ["Live trading review", "Case studies", "Common mistakes"] },
      { week: 12, title: "Building Your Trading Plan", topics: ["Personal strategy", "Goals & metrics", "Long-term success"] }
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
            A structured path from complete beginner to confident trader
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
