import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Plus, TrendingUp, TrendingDown, CheckCircle2, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface BacktestEntry {
  symbol: string;
  timeframe: string;
  result: 'win' | 'loss' | 'breakeven';
  notes: string;
  timestamp: string;
}

interface BacktestConfig {
  minimumBacktests: number;
  description?: string;
}

interface BacktestRequirementProps {
  config: BacktestConfig;
  existingAnswerData?: {
    backtests: BacktestEntry[];
    totalCompleted: number;
  };
  onSubmit: (data: { content: string; answerData: any; score: number; maxScore: number }) => void;
  isPending: boolean;
  isSubmitted: boolean;
}

export function BacktestRequirement({ 
  config, 
  existingAnswerData, 
  onSubmit, 
  isPending,
  isSubmitted 
}: BacktestRequirementProps) {
  const { toast } = useToast();
  const [backtests, setBacktests] = useState<BacktestEntry[]>(existingAnswerData?.backtests || []);
  const [isAddingBacktest, setIsAddingBacktest] = useState(false);
  
  // Form state for new backtest
  const [symbol, setSymbol] = useState('');
  const [timeframe, setTimeframe] = useState('');
  const [result, setResult] = useState<'win' | 'loss' | 'breakeven'>('win');
  const [notes, setNotes] = useState('');

  const minimumRequired = config.minimumBacktests || 20;
  const completed = backtests.length;
  const progressPercent = Math.min((completed / minimumRequired) * 100, 100);
  const isComplete = completed >= minimumRequired;

  const handleAddBacktest = () => {
    if (!symbol.trim() || !timeframe.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter symbol and timeframe",
        variant: "destructive",
      });
      return;
    }

    const newBacktest: BacktestEntry = {
      symbol: symbol.trim(),
      timeframe: timeframe.trim(),
      result,
      notes: notes.trim(),
      timestamp: new Date().toISOString(),
    };

    setBacktests([...backtests, newBacktest]);
    
    // Reset form
    setSymbol('');
    setTimeframe('');
    setResult('win');
    setNotes('');
    setIsAddingBacktest(false);

    toast({
      title: "Backtest Added!",
      description: `${backtests.length + 1}/${minimumRequired} completed`,
    });
  };

  const handleRemoveBacktest = (index: number) => {
    setBacktests(backtests.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    if (completed < minimumRequired) {
      toast({
        title: "Requirement Not Met",
        description: `You need ${minimumRequired - completed} more backtests to submit`,
        variant: "destructive",
      });
      return;
    }

    const score = Math.min(completed, minimumRequired);
    const maxScore = minimumRequired;

    const summary = `Completed ${completed} backtests (${backtests.filter(b => b.result === 'win').length} wins, ${backtests.filter(b => b.result === 'loss').length} losses, ${backtests.filter(b => b.result === 'breakeven').length} breakeven)`;

    onSubmit({
      content: summary,
      answerData: {
        backtests,
        totalCompleted: completed,
      },
      score,
      maxScore,
    });
  };

  if (isSubmitted && existingAnswerData) {
    const wins = existingAnswerData.backtests.filter(b => b.result === 'win').length;
    const losses = existingAnswerData.backtests.filter(b => b.result === 'loss').length;
    const breakeven = existingAnswerData.backtests.filter(b => b.result === 'breakeven').length;

    return (
      <div className="space-y-6">
        <Card className="glass border-primary/20">
          <CardHeader>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-6 w-6 text-primary" />
              <div>
                <CardTitle>Backtest Requirement Completed</CardTitle>
                <CardDescription>
                  You completed {existingAnswerData.totalCompleted} backtests
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 glass rounded-lg">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  <span className="text-2xl font-bold">{wins}</span>
                </div>
                <p className="text-sm text-muted-foreground">Wins</p>
              </div>
              <div className="text-center p-4 glass rounded-lg">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <TrendingDown className="h-4 w-4 text-destructive" />
                  <span className="text-2xl font-bold">{losses}</span>
                </div>
                <p className="text-sm text-muted-foreground">Losses</p>
              </div>
              <div className="text-center p-4 glass rounded-lg">
                <span className="text-2xl font-bold block mb-2">{breakeven}</span>
                <p className="text-sm text-muted-foreground">Breakeven</p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold">Your Backtests:</h4>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {existingAnswerData.backtests.map((bt, idx) => (
                  <div key={idx} className="glass p-3 rounded-lg text-sm">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold">{bt.symbol} ({bt.timeframe})</span>
                      <Badge variant={bt.result === 'win' ? 'default' : bt.result === 'loss' ? 'destructive' : 'secondary'}>
                        {bt.result.toUpperCase()}
                      </Badge>
                    </div>
                    {bt.notes && <p className="text-muted-foreground text-xs">{bt.notes}</p>}
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="glass">
        <CardHeader>
          <CardTitle>Backtest Requirement</CardTitle>
          <CardDescription>
            {config.description || `Complete at least ${minimumRequired} backtests to submit this assignment`}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Progress</span>
              <span className="text-sm text-muted-foreground">
                {completed}/{minimumRequired} backtests
              </span>
            </div>
            <Progress value={progressPercent} className="h-3" />
            {isComplete ? (
              <div className="flex items-center gap-2 text-sm text-primary">
                <CheckCircle2 className="h-4 w-4" />
                <span>Requirement met! You can submit now.</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <AlertCircle className="h-4 w-4" />
                <span>{minimumRequired - completed} more backtests needed</span>
              </div>
            )}
          </div>

          <Separator />

          {backtests.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-semibold text-sm">Your Backtests:</h4>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {backtests.map((bt, idx) => (
                  <div key={idx} className="glass p-3 rounded-lg flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-sm">{bt.symbol} ({bt.timeframe})</span>
                        <Badge 
                          variant={bt.result === 'win' ? 'default' : bt.result === 'loss' ? 'destructive' : 'secondary'}
                          className="text-xs"
                        >
                          {bt.result.toUpperCase()}
                        </Badge>
                      </div>
                      {bt.notes && <p className="text-muted-foreground text-xs">{bt.notes}</p>}
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(bt.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveBacktest(idx)}
                      className="text-destructive hover:text-destructive"
                      data-testid={`button-remove-backtest-${idx}`}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!isAddingBacktest ? (
            <Button
              onClick={() => setIsAddingBacktest(true)}
              variant="outline"
              className="w-full"
              data-testid="button-add-backtest"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Backtest
            </Button>
          ) : (
            <Card className="glass-strong border-primary/30">
              <CardHeader>
                <CardTitle className="text-base">Add New Backtest</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="symbol">Symbol</Label>
                    <Input
                      id="symbol"
                      placeholder="BTC/USD"
                      value={symbol}
                      onChange={(e) => setSymbol(e.target.value)}
                      data-testid="input-backtest-symbol"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="timeframe">Timeframe</Label>
                    <Input
                      id="timeframe"
                      placeholder="1H, 4H, 1D..."
                      value={timeframe}
                      onChange={(e) => setTimeframe(e.target.value)}
                      data-testid="input-backtest-timeframe"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Result</Label>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant={result === 'win' ? 'default' : 'outline'}
                      className="flex-1"
                      onClick={() => setResult('win')}
                      data-testid="button-result-win"
                    >
                      <TrendingUp className="h-4 w-4 mr-2" />
                      Win
                    </Button>
                    <Button
                      type="button"
                      variant={result === 'loss' ? 'destructive' : 'outline'}
                      className="flex-1"
                      onClick={() => setResult('loss')}
                      data-testid="button-result-loss"
                    >
                      <TrendingDown className="h-4 w-4 mr-2" />
                      Loss
                    </Button>
                    <Button
                      type="button"
                      variant={result === 'breakeven' ? 'secondary' : 'outline'}
                      className="flex-1"
                      onClick={() => setResult('breakeven')}
                      data-testid="button-result-breakeven"
                    >
                      Breakeven
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    placeholder="What did you learn from this backtest?"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    data-testid="textarea-backtest-notes"
                  />
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={handleAddBacktest}
                    className="flex-1 glow-orange"
                    data-testid="button-save-backtest"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Save Backtest
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsAddingBacktest(false);
                      setSymbol('');
                      setTimeframe('');
                      setResult('win');
                      setNotes('');
                    }}
                    data-testid="button-cancel-backtest"
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <Separator />

          <div className="flex justify-end">
            <Button
              onClick={handleSubmit}
              disabled={!isComplete || isPending}
              className="glow-orange"
              data-testid="button-submit-backtests"
            >
              {isPending ? "Submitting..." : `Submit ${completed} Backtests`}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="glass border-blue-500/20 bg-blue-500/5">
        <CardContent className="pt-6">
          <div className="flex gap-3">
            <AlertCircle className="h-5 w-5 text-blue-400 flex-shrink-0 mt-0.5" />
            <div className="space-y-2 text-sm">
              <p className="font-semibold text-blue-400">Backtesting Tips:</p>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                <li>Use historical data to test your strategies</li>
                <li>Document what you learn from each backtest</li>
                <li>Track patterns that lead to wins vs losses</li>
                <li>Quality over quantity - focus on learning, not just hitting numbers</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
