import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BookOpen, CheckCircle2, ArrowRight, TrendingUp, TrendingDown, Lock } from "lucide-react";
import { Link } from "wouter";
import type { TradeJournalIntegrationConfig } from "@shared/schema";

interface TradeJournalIntegrationProps {
  config: TradeJournalIntegrationConfig;
  onSubmit: (data: { tradeCount: number }, score: number, maxScore: number) => void;
  isSubmitted?: boolean;
}

export function TradeJournalIntegration({
  config,
  onSubmit,
  isSubmitted = false,
}: TradeJournalIntegrationProps) {
  const { data: trades } = useQuery<any[]>({
    queryKey: ['/api/paper-trading/transactions'],
  });

  const completedTrades = trades?.length || 0;
  const progress = Math.min((completedTrades / config.requiredTradeCount) * 100, 100);
  const isComplete = completedTrades >= config.requiredTradeCount;

  const handleSubmit = () => {
    const score = isComplete ? 10 : Math.floor((completedTrades / config.requiredTradeCount) * 10);
    onSubmit({ tradeCount: completedTrades }, score, 10);
  };

  return (
    <Card className="glass-strong border-primary/20" data-testid="card-trade-journal-integration">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <BookOpen className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle className="text-xl">Trade Journal Assignment</CardTitle>
            <CardDescription>{config.description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-mono font-semibold" data-testid="text-trade-progress">
              {completedTrades} / {config.requiredTradeCount} trades
            </span>
          </div>
          <Progress value={progress} className="h-2" data-testid="progress-trades" />
          {isComplete ? (
            <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
              <CheckCircle2 className="h-4 w-4" />
              <span>Requirement completed!</span>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              {config.requiredTradeCount - completedTrades} more {config.requiredTradeCount - completedTrades === 1 ? 'trade' : 'trades'} needed
            </p>
          )}
        </div>

        <Card className="bg-card/50">
          <CardContent className="pt-6 space-y-3">
            <h4 className="font-semibold text-sm flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-green-500" />
              Recent Trades
            </h4>
            {trades && trades.length > 0 ? (
              <div className="space-y-2">
                {trades.slice(0, 5).map((trade: any) => (
                  <div
                    key={trade.id}
                    className="flex items-center justify-between text-sm p-2 rounded bg-background/50"
                    data-testid={`trade-item-${trade.id}`}
                  >
                    <div className="flex items-center gap-2">
                      {trade.type === 'buy' ? (
                        <TrendingUp className="h-3 w-3 text-green-500" />
                      ) : (
                        <TrendingDown className="h-3 w-3 text-red-500" />
                      )}
                      <span className="font-mono">{trade.symbol}</span>
                      <Badge variant="outline" className="text-xs">
                        {trade.type}
                      </Badge>
                    </div>
                    <span className="font-mono text-muted-foreground">
                      ${parseFloat(trade.totalAmount).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-sm text-muted-foreground">
                <Lock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No trades yet</p>
                <p className="text-xs mt-1">Visit Paper Trading to get started</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Link href="/paper-trading" className="flex-1">
            <Button variant="outline" className="w-full" data-testid="button-go-to-trading">
              <BookOpen className="mr-2 h-4 w-4" />
              Paper Trading
            </Button>
          </Link>
          {!isSubmitted && (
            <Button
              onClick={handleSubmit}
              disabled={!isComplete}
              className="flex-1 glow-orange"
              data-testid="button-submit-journal"
            >
              {isComplete ? (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Submit Assignment
                </>
              ) : (
                <>
                  <Lock className="mr-2 h-4 w-4" />
                  Complete Trades First
                </>
              )}
            </Button>
          )}
        </div>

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
