import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";

interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
}

interface QuizCardProps {
  questions: QuizQuestion[];
  onComplete?: (score: number) => void;
}

export function QuizCard({ questions, onComplete }: QuizCardProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string>("");
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [isCorrect, setIsCorrect] = useState(false);

  const question = questions[currentQuestion];
  const isLastQuestion = currentQuestion === questions.length - 1;

  const handleSubmit = () => {
    const answerIndex = parseInt(selectedAnswer);
    const correct = answerIndex === question.correctAnswer;
    setIsCorrect(correct);
    setShowResult(true);
    
    if (correct) {
      setScore(score + 1);
    }
    
    console.log('Answer submitted:', correct ? 'Correct' : 'Incorrect');
  };

  const handleNext = () => {
    if (isLastQuestion) {
      const finalScore = Math.round(((score + (isCorrect ? 1 : 0)) / questions.length) * 100);
      console.log('Quiz completed. Score:', finalScore);
      onComplete?.(finalScore);
    } else {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer("");
      setShowResult(false);
    }
  };

  return (
    <Card className="p-8" data-testid="quiz-card">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm text-muted-foreground">
            Question {currentQuestion + 1} of {questions.length}
          </span>
          <span className="text-sm font-medium">
            Score: {score}/{questions.length}
          </span>
        </div>
        
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      <h3 className="text-xl font-semibold mb-6">{question.question}</h3>

      <RadioGroup
        value={selectedAnswer}
        onValueChange={setSelectedAnswer}
        className="space-y-3 mb-6"
        disabled={showResult}
      >
        {question.options.map((option, index) => (
          <div
            key={index}
            className={`flex items-center space-x-3 p-4 rounded-lg border-2 transition-colors ${
              showResult
                ? index === question.correctAnswer
                  ? "border-green-500 bg-green-50 dark:bg-green-950/20"
                  : selectedAnswer === index.toString()
                  ? "border-red-500 bg-red-50 dark:bg-red-950/20"
                  : "border-border"
                : "border-border hover:border-primary/50"
            }`}
          >
            <RadioGroupItem value={index.toString()} id={`option-${index}`} />
            <Label
              htmlFor={`option-${index}`}
              className="flex-1 cursor-pointer font-normal"
            >
              {option}
            </Label>
            {showResult && index === question.correctAnswer && (
              <CheckCircle2 className="h-5 w-5 text-green-600" />
            )}
            {showResult && selectedAnswer === index.toString() && index !== question.correctAnswer && (
              <XCircle className="h-5 w-5 text-red-600" />
            )}
          </div>
        ))}
      </RadioGroup>

      {showResult && (
        <div className={`p-4 rounded-lg mb-4 ${
          isCorrect 
            ? "bg-green-50 dark:bg-green-950/20 text-green-900 dark:text-green-100" 
            : "bg-red-50 dark:bg-red-950/20 text-red-900 dark:text-red-100"
        }`}>
          <p className="font-medium">
            {isCorrect ? "Correct! Well done." : "Incorrect. Review the material and try again."}
          </p>
        </div>
      )}

      <div className="flex gap-3">
        {!showResult ? (
          <Button
            className="flex-1"
            onClick={handleSubmit}
            disabled={!selectedAnswer}
            data-testid="button-submit-answer"
          >
            Submit Answer
          </Button>
        ) : (
          <Button
            className="flex-1"
            onClick={handleNext}
            data-testid="button-next-question"
          >
            {isLastQuestion ? "Complete Quiz" : "Next Question"}
          </Button>
        )}
      </div>
    </Card>
  );
}
