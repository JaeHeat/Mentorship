import { QuizCard } from '../QuizCard';

const mockQuestions = [
  {
    question: "What is the maximum supply of Bitcoin?",
    options: ["21 million", "100 million", "Unlimited", "1 billion"],
    correctAnswer: 0
  },
  {
    question: "What does HODL stand for in crypto trading?",
    options: ["Hold On for Dear Life", "High Order Data Link", "Hold or Delay Loss", "It's a misspelling of 'hold'"],
    correctAnswer: 3
  },
  {
    question: "What is a blockchain?",
    options: ["A type of cryptocurrency", "A distributed ledger technology", "A mining algorithm", "A wallet provider"],
    correctAnswer: 1
  }
];

export default function QuizCardExample() {
  return (
    <div className="p-8 max-w-2xl">
      <QuizCard 
        questions={mockQuestions}
        onComplete={(score) => console.log('Quiz completed with score:', score)}
      />
    </div>
  );
}
