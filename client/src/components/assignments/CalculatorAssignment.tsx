import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calculator, CheckCircle2, AlertCircle, TrendingUp } from "lucide-react";
import type { CalculatorConfig } from "@shared/schema";

interface CalculatorAssignmentProps {
  config: CalculatorConfig;
  onSubmit: (data: Record<string, number>, score: number, maxScore: number) => void;
  existingAnswer?: Record<string, number>;
  isSubmitted?: boolean;
}

export function CalculatorAssignment({
  config,
  onSubmit,
  existingAnswer,
  isSubmitted = false,
}: CalculatorAssignmentProps) {
  const [inputs, setInputs] = useState<Record<string, string>>(
    existingAnswer ? Object.entries(existingAnswer).reduce((acc, [key, val]) => ({ ...acc, [key]: val.toString() }), {}) : {}
  );
  const [result, setResult] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const getFieldLabel = (field: string): string => {
    const labels: Record<string, string> = {
      accountBalance: "Account Balance ($)",
      riskPercentage: "Risk Percentage (%)",
      entryPrice: "Entry Price ($)",
      stopLoss: "Stop Loss ($)",
      takeProfit: "Take Profit ($)",
      positionSize: "Position Size",
      buyPrice: "Buy Price ($)",
      sellPrice: "Sell Price ($)",
      quantity: "Quantity",
      profitLoss: "Profit/Loss ($)",
      riskAmount: "Risk Amount ($)",
      rewardAmount: "Reward Amount ($)",
      riskRewardRatio: "Risk/Reward Ratio",
    };
    return labels[field] || field;
  };

  const calculateResult = () => {
    const values: Record<string, number> = {};
    const newErrors: Record<string, string> = {};

    // Parse all inputs
    for (const field of config.requiredFields) {
      const value = parseFloat(inputs[field] || "");
      if (isNaN(value)) {
        newErrors[field] = "Required";
      } else if (value <= 0) {
        newErrors[field] = "Must be positive";
      } else {
        values[field] = value;
      }
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    let calculatedResult: number = 0;
    let correctAnswer: number | null = null;

    switch (config.calculationType) {
      case "position_size":
        // Position Size = (Account Balance × Risk%) / |Entry - Stop Loss|
        const riskAmount = (values.accountBalance * values.riskPercentage) / 100;
        const priceDistance = Math.abs(values.entryPrice - values.stopLoss);
        calculatedResult = riskAmount / priceDistance;
        if (values.positionSize !== undefined) {
          correctAnswer = calculatedResult;
          setIsCorrect(Math.abs(values.positionSize - correctAnswer) < correctAnswer * 0.01); // 1% tolerance
        }
        break;

      case "risk_reward":
        // Risk/Reward Ratio = |Take Profit - Entry| / |Entry - Stop Loss|
        const reward = Math.abs(values.takeProfit - values.entryPrice);
        const risk = Math.abs(values.entryPrice - values.stopLoss);
        calculatedResult = reward / risk;
        if (values.riskRewardRatio !== undefined) {
          correctAnswer = calculatedResult;
          setIsCorrect(Math.abs(values.riskRewardRatio - correctAnswer) < 0.1); // 0.1 tolerance
        }
        break;

      case "profit_loss":
        // P/L = (Sell Price - Buy Price) × Quantity
        calculatedResult = (values.sellPrice - values.buyPrice) * values.quantity;
        if (values.profitLoss !== undefined) {
          correctAnswer = calculatedResult;
          setIsCorrect(Math.abs(values.profitLoss - correctAnswer) < 0.01); // $0.01 tolerance
        }
        break;

      case "percentage":
        // % Change = ((New - Old) / Old) × 100
        const change = ((values.sellPrice - values.buyPrice) / values.buyPrice) * 100;
        calculatedResult = change;
        break;
    }

    setResult(calculatedResult);
  };

  const handleSubmit = () => {
    if (result === null) {
      calculateResult();
      return;
    }

    const values: Record<string, number> = {};
    for (const field of config.requiredFields) {
      values[field] = parseFloat(inputs[field]);
    }

    const score = isCorrect ? 10 : 5; // Full points for correct, half points for attempting
    onSubmit(values, score, 10);
  };

  const getCalculatorTitle = () => {
    const titles: Record<string, string> = {
      position_size: "Position Size Calculator",
      risk_reward: "Risk/Reward Ratio Calculator",
      profit_loss: "Profit/Loss Calculator",
      percentage: "Percentage Change Calculator",
    };
    return titles[config.calculationType] || "Calculator";
  };

  const getCalculatorDescription = () => {
    const descriptions: Record<string, string> = {
      position_size: "Calculate the correct position size based on your risk tolerance",
      risk_reward: "Determine if a trade has favorable risk/reward ratio",
      profit_loss: "Calculate your profit or loss on a trade",
      percentage: "Calculate percentage change between two prices",
    };
    return descriptions[config.calculationType] || "Complete the calculation";
  };

  return (
    <Card className="glass-strong border-primary/20" data-testid="card-calculator-assignment">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Calculator className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle className="text-xl">{getCalculatorTitle()}</CardTitle>
            <CardDescription>{getCalculatorDescription()}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4">
          {config.requiredFields.map((field) => (
            <div key={field} className="space-y-2">
              <Label htmlFor={field} className="text-sm font-medium">
                {getFieldLabel(field)}
              </Label>
              <Input
                id={field}
                type="number"
                step="any"
                placeholder={`Enter ${getFieldLabel(field).toLowerCase()}`}
                value={inputs[field] || ""}
                onChange={(e) => {
                  setInputs({ ...inputs, [field]: e.target.value });
                  setResult(null);
                  setIsCorrect(null);
                  setErrors({ ...errors, [field]: "" });
                }}
                disabled={isSubmitted}
                className={errors[field] ? "border-destructive" : ""}
                data-testid={`input-${field}`}
              />
              {errors[field] && (
                <p className="text-xs text-destructive flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {errors[field]}
                </p>
              )}
            </div>
          ))}
        </div>

        {result !== null && (
          <Card className="bg-primary/5 border-primary/20" data-testid="card-result">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                {isCorrect !== null && (
                  isCorrect ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-yellow-500 mt-0.5" />
                  )
                )}
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-muted-foreground">Result:</span>
                    <span className="text-2xl font-bold text-primary" data-testid="text-result">
                      {config.calculationType === "percentage"
                        ? `${result.toFixed(2)}%`
                        : config.calculationType === "risk_reward"
                        ? `${result.toFixed(2)}:1`
                        : config.calculationType === "position_size"
                        ? result.toFixed(8)
                        : `$${result.toFixed(2)}`}
                    </span>
                  </div>
                  {isCorrect !== null && (
                    <Badge variant={isCorrect ? "default" : "secondary"} className="mt-2">
                      {isCorrect ? "Correct! Great job!" : "Keep practicing your calculations"}
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {!isSubmitted && (
          <div className="flex gap-3">
            <Button
              onClick={calculateResult}
              variant="outline"
              className="flex-1"
              data-testid="button-calculate"
            >
              <TrendingUp className="mr-2 h-4 w-4" />
              Calculate
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={result === null}
              className="flex-1 glow-orange"
              data-testid="button-submit-calculator"
            >
              Submit Answer
            </Button>
          </div>
        )}

        {isSubmitted && (
          <div className="text-center py-3 text-sm text-muted-foreground">
            <CheckCircle2 className="h-5 w-5 mx-auto mb-2 text-green-500" />
            Assignment submitted successfully
          </div>
        )}
      </CardContent>
    </Card>
  );
}
