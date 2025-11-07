import { Card } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import michaelChen from "@assets/generated_images/Michael_Chen_professional_headshot_5b2e6c4b.png";
import student2 from "@assets/generated_images/Student_testimonial_2_d77ecf66.png";
import student3 from "@assets/generated_images/Student_testimonial_3_2fd69e2c.png";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Michael Chen",
    role: "Software Engineer",
    image: michaelChen,
    content: "This course completely changed how I approach trading. The weekly structure kept me accountable, and the community support was invaluable. I'm now confidently managing my own portfolio.",
    rating: 5
  },
  {
    name: "Sarah Johnson",
    role: "Marketing Director",
    image: student2,
    content: "As someone with zero trading experience, I was nervous starting out. But the curriculum is so well-structured and beginner-friendly. The instructor's expertise really shines through in every lesson.",
    rating: 5
  },
  {
    name: "David Martinez",
    role: "Entrepreneur",
    image: student3,
    content: "The practical assignments and real-world examples made all the difference. I'm not just learning theory—I'm actually applying these strategies and seeing results. Best investment I've made.",
    rating: 5
  }
];

export function TestimonialsSection() {
  return (
    <section className="py-24 px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-serif text-4xl md:text-5xl font-bold mb-4">
            Success Stories
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Join thousands of students who have transformed their trading journey
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="p-8" data-testid={`card-testimonial-${index}`}>
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-primary text-primary" />
                ))}
              </div>
              
              <p className="text-muted-foreground mb-6 leading-relaxed">
                "{testimonial.content}"
              </p>
              
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={testimonial.image} alt={testimonial.name} />
                  <AvatarFallback>{testimonial.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-semibold">{testimonial.name}</div>
                  <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
