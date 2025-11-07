import { Card } from "@/components/ui/card";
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
    <section className="py-24 px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-serif text-4xl md:text-5xl font-bold mb-4">
            Everything You Need to Succeed
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Our comprehensive platform provides all the tools and resources for your trading education
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="p-8 hover-elevate" data-testid={`card-feature-${index}`}>
              <feature.icon className="h-12 w-12 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
