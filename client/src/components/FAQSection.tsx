import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "What if I'm a complete beginner?",
    answer: "This course is designed for beginners! We start with the absolute basics and gradually build your knowledge week by week. No prior trading experience is required."
  },
  {
    question: "How does the weekly unlock system work?",
    answer: "Each week, a new chapter automatically unlocks with fresh content. This drip schedule ensures you have time to absorb and practice what you learn before moving forward, preventing overwhelm and promoting retention."
  },
  {
    question: "Do I need a lot of money to start trading?",
    answer: "No! We teach you strategies that work with any budget. You can start practicing with as little as $100-$500. The focus is on learning proper techniques, not requiring large capital."
  },
  {
    question: "How much time do I need to dedicate each week?",
    answer: "Plan for 3-5 hours per week. This includes watching video lessons, completing assignments, taking quizzes, and engaging with the community. The schedule is flexible to fit your lifestyle."
  },
  {
    question: "What if I fall behind?",
    answer: "No problem! While new chapters unlock weekly, you have lifetime access to all materials. You can always go back and review previous weeks or catch up at your own pace."
  },
  {
    question: "Is there a money-back guarantee?",
    answer: "Yes! We offer a 30-day money-back guarantee. If you're not satisfied with the course for any reason within the first 30 days, we'll refund your payment in full."
  }
];

export function FAQSection() {
  return (
    <section className="py-24 px-6 lg:px-8 bg-muted/30">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="font-serif text-4xl md:text-5xl font-bold mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-lg text-muted-foreground">
            Everything you need to know about the course
          </p>
        </div>

        <Accordion type="single" collapsible className="space-y-4">
          {faqs.map((faq, index) => (
            <AccordionItem
              key={index}
              value={`item-${index}`}
              className="border rounded-lg px-6 bg-card"
              data-testid={`accordion-faq-${index}`}
            >
              <AccordionTrigger className="text-left font-semibold hover:no-underline py-6">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground pb-6 leading-relaxed">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
