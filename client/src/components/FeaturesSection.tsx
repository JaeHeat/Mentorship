import { Video, FileText, Trophy, Users, Clock, BarChart3 } from "lucide-react";

const features = [
  {
    icon: Video,
    title: "HD Video Lessons",
    description: "Professional video content with clear explanations and real-world examples"
  },
  {
    icon: FileText,
    title: "Downloadable Resources",
    description: "PDFs, spreadsheets, and trading templates to support your learning"
  },
  {
    icon: Trophy,
    title: "Interactive Quizzes",
    description: "Test your knowledge and track your progress with engaging assessments"
  },
  {
    icon: Users,
    title: "Community Access",
    description: "Join our Discord community to connect with fellow traders"
  },
  {
    icon: Clock,
    title: "Weekly Unlocks",
    description: "New content released every week to ensure steady, sustainable learning"
  },
  {
    icon: BarChart3,
    title: "Progress Tracking",
    description: "Visual dashboards to monitor your journey and celebrate milestones"
  }
];

export function FeaturesSection() {
  return (
    <section className="py-24 px-6 lg:px-8 bg-grid-pattern relative">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <h2 className="font-serif text-4xl md:text-5xl font-bold mb-4">
            Everything You Need to <span className="text-gradient-orange">Succeed</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Comprehensive platform with institutional-grade tools and resources
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="glass p-8 rounded-xl hover-elevate border-glow group"
              data-testid={`card-feature-${index}`}
            >
              <div className="w-14 h-14 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:glow-orange transition-all">
                <feature.icon className="h-7 w-7 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
