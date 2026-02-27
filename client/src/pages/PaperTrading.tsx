import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/collapsible";
import { TrendingUp, TrendingDown, Wallet, DollarSign, Activity, Plus, ArrowUpRight, ArrowDownRight, AlertTriangle, Play, Pause, BarChart3, ChevronDown, RotateCcw } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { TradingViewAdvancedChart } from "@/components/TradingViewAdvancedChart";
import type { PaperTradingPortfolio, PaperTradingHolding, PaperTradingTransaction } from "@shared/schema";

interface CryptoPrice {
  symbol: string;
  name: string;
  currentPrice: number;
  priceChange24h: number;
  priceChangePercentage24h: number;
  marketCap: number;
  volume24h: number;
  lastUpdated: Date;
}

interface PortfolioWithDetails extends PaperTradingPortfolio {
  holdings: PaperTradingHolding[];
  recentTransactions: PaperTradingTransaction[];
}

export default function PaperTrading() {
  const { toast } = useToast();
  const [selectedPortfolioId, setSelectedPortfolioId] = useState<string | null>(null);
  const [selectedSymbol, setSelectedSymbol] = useState<string>("BTC");
  const [tradeType, setTradeType] = useState<"buy" | "sell">("buy");
  const [entryPrice, setEntryPrice] = useState("");
  const [stopLoss, setStopLoss] = useState("");
  const [takeProfit, setTakeProfit] = useState("");
  const [riskPercent, setRiskPercent] = useState("1");
  const [showCreatePortfolio, setShowCreatePortfolio] = useState(false);
  const [tradingMode, setTradingMode] = useState<"live" | "backtest">("live");
  const [chartInterval, setChartInterval] = useState("D");
  const [whyBacktestingOpen, setWhyBacktestingOpen] = useState(true);
  const [howToBacktestOpen, setHowToBacktestOpen] = useState(false);
  const [practiceRoadmapOpen, setPracticeRoadmapOpen] = useState(false);

  const { data: portfolios, isLoading: loadingPortfolios } = useQuery<PaperTradingPortfolio[]>({
    queryKey: ["/api/paper-trading/portfolios"],
  });

  const { data: portfolio, isLoading: loadingPortfolio } = useQuery<PortfolioWithDetails>({
    queryKey: ["/api/paper-trading/portfolio", selectedPortfolioId],
    enabled: !!selectedPortfolioId,
  });

  const { data: prices, isLoading: loadingPrices } = useQuery<CryptoPrice[]>({
    queryKey: ["/api/paper-trading/prices"],
    refetchInterval: 30000,
  });


  const createPortfolioMutation = useMutation({
    mutationFn: async (data: { name: string; initialBalance: string }) => {
      return await apiRequest("POST", "/api/paper-trading/portfolios", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/paper-trading/portfolios"] });
      setShowCreatePortfolio(false);
      toast({ title: "Portfolio created successfully" });
    },
    onError: () => {
      toast({ title: "Failed to create portfolio", variant: "destructive" });
    },
  });

  const tradeMutation = useMutation({
    mutationFn: async (data: {
      portfolioId: string;
      symbol: string;
      type: "buy" | "sell";
      quantity: string;
    }) => {
      return await apiRequest("POST", "/api/paper-trading/trade", data);
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/paper-trading/portfolio", selectedPortfolioId] });
      queryClient.invalidateQueries({ queryKey: ["/api/paper-trading/portfolios"] });
      setEntryPrice("");
      setStopLoss("");
      setTakeProfit("");
      toast({ title: data.message });
    },
    onError: (error: any) => {
      toast({ 
        title: error.message || "Trade failed", 
        variant: "destructive" 
      });
    },
  });

  const resetPortfolioMutation = useMutation({
    mutationFn: async (portfolioId: string) => {
      return await apiRequest("POST", `/api/paper-trading/reset/${portfolioId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/paper-trading/portfolios"] });
      queryClient.invalidateQueries({ queryKey: ["/api/paper-trading/portfolio", selectedPortfolioId] });
      toast({ title: "Portfolio reset to $10,000" });
    },
    onError: () => {
      toast({ title: "Failed to reset portfolio", variant: "destructive" });
    },
  });

  useEffect(() => {
    if (portfolios && portfolios.length > 0 && !selectedPortfolioId) {
      setSelectedPortfolioId(portfolios[0].id);
    }
  }, [portfolios, selectedPortfolioId]);

  // Auto-populate entry price with current market price
  useEffect(() => {
    if (selectedSymbol && prices) {
      const price = prices.find(p => p.symbol === selectedSymbol);
      if (price && !entryPrice) {
        setEntryPrice(price.currentPrice.toString());
      }
    }
  }, [selectedSymbol, prices, entryPrice]);

  // Calculate position size based on risk management
  const calculatePositionSize = () => {
    if (!portfolio || !entryPrice || !stopLoss || !riskPercent) {
      return 0;
    }

    const entry = parseFloat(entryPrice);
    const sl = parseFloat(stopLoss);
    const risk = parseFloat(riskPercent);

    if (isNaN(entry) || isNaN(sl) || isNaN(risk) || sl === entry) {
      return 0;
    }

    const balance = parseFloat(portfolio.currentBalance);
    const riskAmount = balance * (risk / 100);
    const distanceToSL = Math.abs(entry - sl);
    const positionSize = riskAmount / distanceToSL;

    return positionSize;
  };

  const positionSize = calculatePositionSize();
  const riskAmount = portfolio ? parseFloat(portfolio.currentBalance) * (parseFloat(riskPercent || "0") / 100) : 0;
  
  // Calculate Risk:Reward ratio
  const calculateRR = () => {
    if (!entryPrice || !stopLoss || !takeProfit) return null;
    
    const entry = parseFloat(entryPrice);
    const sl = parseFloat(stopLoss);
    const tp = parseFloat(takeProfit);
    
    if (isNaN(entry) || isNaN(sl) || isNaN(tp)) return null;
    
    const risk = Math.abs(entry - sl);
    const reward = Math.abs(tp - entry);
    
    if (risk === 0) return null;
    
    return reward / risk;
  };

  const rrRatio = calculateRR();

  const handleTrade = () => {
    if (!selectedPortfolioId || !selectedSymbol || positionSize <= 0) {
      toast({ title: "Please fill in all fields correctly", variant: "destructive" });
      return;
    }

    tradeMutation.mutate({
      portfolioId: selectedPortfolioId,
      symbol: selectedSymbol,
      type: tradeType,
      quantity: positionSize.toFixed(8),
    });
  };

  const formatCurrency = (value: string | number) => {
    const num = typeof value === "string" ? parseFloat(value) : value;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  };

  const formatPercentage = (value: string | number) => {
    const num = typeof value === "string" ? parseFloat(value) : value;
    const formatted = num.toFixed(2);
    return num >= 0 ? `+${formatted}%` : `${formatted}%`;
  };

  if (loadingPortfolios) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">Loading portfolios...</div>
      </div>
    );
  }

  if (!portfolios || portfolios.length === 0) {
    return (
      <div className="container mx-auto p-6 max-w-7xl">
        <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
          <Wallet className="h-16 w-16 text-muted-foreground" />
          <h2 className="text-2xl font-bold">No Portfolios Yet</h2>
          <p className="text-muted-foreground text-center max-w-md">
            Create your first paper trading portfolio and start practicing crypto trading with virtual money.
          </p>
          <Button onClick={() => {
            createPortfolioMutation.mutate({
              name: "My Portfolio",
              initialBalance: "10000"
            });
          }} data-testid="button-create-portfolio">
            <Plus className="mr-2 h-4 w-4" />
            Create Portfolio
          </Button>
        </div>
      </div>
    );
  }

  const selectedPrice = prices?.find(p => p.symbol === selectedSymbol);
  const totalCost = selectedPrice && positionSize > 0 ? positionSize * selectedPrice.currentPrice : 0;

  return (
    <div className="container mx-auto p-6 max-w-7xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold" data-testid="heading-paper-trading">Paper Trading</h1>
          <p className="text-muted-foreground">Practice crypto trading with virtual money</p>
        </div>
        {selectedPortfolioId && (
          <div className="flex items-center gap-2 flex-wrap">
            <Select value={selectedPortfolioId} onValueChange={setSelectedPortfolioId}>
              <SelectTrigger className="w-[250px]" data-testid="select-portfolio">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {portfolios.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="outline"
                  className="text-destructive border-destructive/50"
                  data-testid="button-reset-portfolio"
                >
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Reset Portfolio
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Reset Portfolio?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will reset your portfolio to $10,000 and delete all trade history and holdings. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-destructive text-destructive-foreground"
                    data-testid="button-confirm-reset"
                    disabled={resetPortfolioMutation.isPending}
                    onClick={() => resetPortfolioMutation.mutate(selectedPortfolioId)}
                  >
                    {resetPortfolioMutation.isPending ? "Resetting..." : "Reset Portfolio"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </div>

      {portfolio && (
        <div className="grid gap-6 md:grid-cols-4">
          <Card data-testid="card-total-value">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Value</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-value">
                {formatCurrency(portfolio.totalValue)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Initial: {formatCurrency(portfolio.initialBalance)}
              </p>
            </CardContent>
          </Card>

          <Card data-testid="card-cash-balance">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Cash Balance</CardTitle>
              <Wallet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-cash-balance">
                {formatCurrency(portfolio.currentBalance)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Available to trade
              </p>
            </CardContent>
          </Card>

          <Card data-testid="card-return">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Return</CardTitle>
              {parseFloat(portfolio.returnPercentage) >= 0 ? (
                <TrendingUp className="h-4 w-4 text-green-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-destructive" />
              )}
            </CardHeader>
            <CardContent>
              <div 
                className={`text-2xl font-bold ${
                  parseFloat(portfolio.returnPercentage) >= 0 ? "text-green-500" : "text-destructive"
                }`}
                data-testid="text-return-percentage"
              >
                {formatPercentage(portfolio.returnPercentage)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {formatCurrency(
                  parseFloat(portfolio.totalValue) - parseFloat(portfolio.initialBalance)
                )}
              </p>
            </CardContent>
          </Card>

          <Card data-testid="card-holdings-count">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Holdings</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-holdings-count">
                {portfolio.holdings.length}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Active positions
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <Card data-testid="card-chart-mode">
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              <CardTitle>
                {tradingMode === "live" ? "Live Trading Chart" : "Practice Mode"}
              </CardTitle>
            </div>
            <div className="flex items-center gap-2">
              <Select value={chartInterval} onValueChange={setChartInterval}>
                <SelectTrigger className="w-[140px]" data-testid="select-interval">
                  <SelectValue placeholder="Timeframe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 Minute</SelectItem>
                  <SelectItem value="5">5 Minutes</SelectItem>
                  <SelectItem value="15">15 Minutes</SelectItem>
                  <SelectItem value="60">1 Hour</SelectItem>
                  <SelectItem value="240">4 Hours</SelectItem>
                  <SelectItem value="D">Daily</SelectItem>
                  <SelectItem value="W">Weekly</SelectItem>
                </SelectContent>
              </Select>
              <Tabs value={tradingMode} onValueChange={(v) => setTradingMode(v as "live" | "backtest")}>
                <TabsList>
                  <TabsTrigger value="live" data-testid="tab-mode-live">
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Live
                  </TabsTrigger>
                  <TabsTrigger value="backtest" data-testid="tab-mode-backtest">
                    <Play className="h-4 w-4 mr-2" />
                    Practice
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>
          {tradingMode === "live" && (
            <CardDescription>
              Professional charting with ALL indicators, drawing tools, and analysis features. Place paper trades at current market prices.
            </CardDescription>
          )}
          {tradingMode === "backtest" && (
            <CardDescription>
              Practice mode - Use the chart's drawing tools and indicators to identify setups, then place practice trades to test your strategy.
            </CardDescription>
          )}
        </CardHeader>
        <CardContent>
          {selectedSymbol ? (
            <>
              {tradingMode === "backtest" && (
                <Alert className="mb-4 bg-primary/5 border-primary/20" data-testid="alert-backtest-tip">
                  <Play className="h-4 w-4 text-primary" />
                  <AlertDescription>
                    <div className="space-y-2">
                      <p className="font-semibold text-primary">How to Use Practice Mode:</p>
                      <ol className="text-sm space-y-1 ml-4 list-decimal">
                        <li>Use the <strong>drawing tools</strong> (left sidebar) to mark support/resistance levels and trendlines</li>
                        <li>Add <strong>indicators</strong> (click the fx button at top) like RSI, MACD, or Moving Averages</li>
                        <li>Analyze historical price action to identify your setups</li>
                        <li>Place practice trades using the Trade Journal below when you spot opportunities</li>
                        <li>Track your results to see what strategies work best for you</li>
                      </ol>
                      <p className="text-xs text-muted-foreground mt-2">
                        <strong>New to trading?</strong> Scroll down to the "Starter Trading Guide" section for a simple support/resistance strategy to practice with!
                      </p>
                    </div>
                  </AlertDescription>
                </Alert>
              )}
              <TradingViewAdvancedChart 
                symbol={selectedSymbol}
                interval={chartInterval}
              />
            </>
          ) : (
            <div className="flex items-center justify-center h-[600px] border-2 border-dashed rounded-lg">
              <div className="text-center space-y-2">
                <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground" />
                <p className="text-muted-foreground">Select a cryptocurrency to view the chart</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Alert className="bg-gradient-to-r from-primary/10 to-transparent border-primary/30" data-testid="alert-education-pointer">
        <BarChart3 className="h-4 w-4 text-primary" />
        <AlertDescription className="flex items-center justify-between">
          <span className="text-sm">
            <strong className="text-primary">New to trading?</strong> Check out the <strong>Starter Trading Guide</strong> below for a simple strategy to practice with!
          </span>
        </AlertDescription>
      </Alert>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card data-testid="card-trading-interface">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Trade Journal</CardTitle>
                <CardDescription>Plan your trade with risk management</CardDescription>
              </div>
              {tradingMode === "backtest" && (
                <Badge variant="outline" className="gap-1">
                  <Play className="h-3 w-3" />
                  Practice Mode
                </Badge>
              )}
              {tradingMode === "live" && (
                <Badge variant="default" className="gap-1 bg-green-500">
                  <TrendingUp className="h-3 w-3" />
                  Live Trading
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Tabs value={tradeType} onValueChange={(v) => setTradeType(v as "buy" | "sell")}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="buy" data-testid="tab-buy">Long</TabsTrigger>
                <TabsTrigger value="sell" data-testid="tab-sell">Short</TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="space-y-2">
              <Label htmlFor="symbol">Asset</Label>
              <Select value={selectedSymbol} onValueChange={setSelectedSymbol}>
                <SelectTrigger id="symbol" data-testid="select-symbol">
                  <SelectValue placeholder="Select cryptocurrency" />
                </SelectTrigger>
                <SelectContent>
                  {prices?.map((price) => (
                    <SelectItem key={price.symbol} value={price.symbol}>
                      <div className="flex items-center justify-between gap-4">
                        <span>{price.symbol}</span>
                        <span className="text-sm text-muted-foreground">
                          {formatCurrency(price.currentPrice)}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="entry">Entry Price</Label>
                <Input
                  id="entry"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={entryPrice}
                  onChange={(e) => setEntryPrice(e.target.value)}
                  data-testid="input-entry-price"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="risk">Risk %</Label>
                <Input
                  id="risk"
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="100"
                  placeholder="1.0"
                  value={riskPercent}
                  onChange={(e) => setRiskPercent(e.target.value)}
                  data-testid="input-risk-percent"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="sl">Stop Loss</Label>
                <Input
                  id="sl"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={stopLoss}
                  onChange={(e) => setStopLoss(e.target.value)}
                  data-testid="input-stop-loss"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="tp">Take Profit</Label>
                <Input
                  id="tp"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={takeProfit}
                  onChange={(e) => setTakeProfit(e.target.value)}
                  data-testid="input-take-profit"
                />
              </div>
            </div>

            {positionSize > 0 && (
              <div className="rounded-md bg-muted p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Position Size</span>
                  <span className="text-lg font-bold" data-testid="text-position-size">
                    {positionSize.toFixed(8)} {selectedSymbol}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Total Cost</span>
                  <span className="font-semibold" data-testid="text-total-cost">
                    {formatCurrency(totalCost)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Risk Amount</span>
                  <span className="font-semibold text-destructive" data-testid="text-risk-amount">
                    {formatCurrency(riskAmount)}
                  </span>
                </div>
                {rrRatio !== null && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Risk:Reward</span>
                    <Badge variant={rrRatio >= 2 ? "default" : "secondary"} data-testid="text-rr-ratio">
                      1:{rrRatio.toFixed(2)}
                    </Badge>
                  </div>
                )}
              </div>
            )}

            {rrRatio !== null && rrRatio < 1 && (
              <Alert variant="destructive" data-testid="alert-poor-rr">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Poor Risk:Reward Setup</strong> - Your potential loss is greater than your potential gain. 
                  Mathematically, you'd need to win more than 50% of your trades just to break even. Professional traders 
                  aim for at least 1:1 R:R, meaning every winner equals every loss. This setup puts you at a statistical disadvantage.
                </AlertDescription>
              </Alert>
            )}

            {parseFloat(riskPercent) > 3 && (
              <Alert variant="destructive" data-testid="alert-high-risk">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Risk Too High</strong> - You're risking more than 3% of your portfolio. Our platform rules 
                  limit risk to 1-3% per trade because we're playing the long game. Even at 3%, losing 10 trades in a 
                  row would cost you 30% of your capital. Professional traders typically risk 1-2% to survive inevitable 
                  losing streaks while staying in the game long enough for their edge to play out.
                </AlertDescription>
              </Alert>
            )}

            <Button
              className="w-full"
              onClick={handleTrade}
              disabled={!selectedSymbol || positionSize <= 0 || tradeMutation.isPending}
              data-testid="button-execute-trade"
            >
              {tradeMutation.isPending ? "Processing..." : `Execute ${tradeType === "buy" ? "Long" : "Short"} Trade`}
            </Button>
          </CardContent>
        </Card>

        <Card data-testid="card-market-prices">
          <CardHeader>
            <CardTitle>Market Prices</CardTitle>
            <CardDescription>Live cryptocurrency prices</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {loadingPrices ? (
                <div className="text-center text-muted-foreground py-4">Loading prices...</div>
              ) : (
                prices?.map((price) => (
                  <div
                    key={price.symbol}
                    className="flex items-center justify-between p-3 rounded-md hover-elevate cursor-pointer"
                    onClick={() => setSelectedSymbol(price.symbol)}
                    data-testid={`price-card-${price.symbol}`}
                  >
                    <div>
                      <div className="font-medium">{price.symbol}</div>
                      <div className="text-sm text-muted-foreground">{price.name}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold">{formatCurrency(price.currentPrice)}</div>
                      <div className={`text-sm ${price.priceChangePercentage24h >= 0 ? "text-green-500" : "text-destructive"}`}>
                        {formatPercentage(price.priceChangePercentage24h)}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent" data-testid="card-trading-guide">
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <BarChart3 className="h-4 w-4 text-primary" />
            </div>
            <div>
              <CardTitle>Starter Trading Guide</CardTitle>
              <CardDescription>
                Learn basic Support & Resistance to start practicing before we cover advanced strategies
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                <div className="h-6 w-1 bg-green-500 rounded" />
                What is Support & Resistance?
              </h3>
              <div className="ml-3 space-y-2 text-sm text-muted-foreground">
                <p><strong className="text-foreground">Support:</strong> A price level where buying pressure historically prevents further decline. Think of it as a "floor" where buyers step in.</p>
                <p><strong className="text-foreground">Resistance:</strong> A price level where selling pressure historically prevents further advance. Think of it as a "ceiling" where sellers take profits.</p>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                <div className="h-6 w-1 bg-primary rounded" />
                How to Identify S/R Levels
              </h3>
              <div className="ml-3 space-y-2 text-sm">
                <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                  <li><strong className="text-foreground">Look for horizontal price clusters:</strong> Areas where price has bounced multiple times</li>
                  <li><strong className="text-foreground">Check previous highs/lows:</strong> Historical peaks often become resistance, bottoms become support</li>
                  <li><strong className="text-foreground">Use the drawing tools:</strong> Draw horizontal lines on the chart at these key levels</li>
                  <li><strong className="text-foreground">Watch for round numbers:</strong> Psychological levels like $30,000, $50,000 often act as S/R</li>
                </ol>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                <div className="h-6 w-1 bg-orange-500 rounded" />
                Starter Strategy: S/R Bounces
              </h3>
              <div className="ml-3 space-y-3">
                <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                  <p className="font-semibold text-sm text-green-500 mb-1 flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    LONG Setup (Buy)
                  </p>
                  <ol className="text-xs text-muted-foreground space-y-1 ml-4 list-decimal">
                    <li>Wait for price to approach a <strong className="text-foreground">support level</strong></li>
                    <li>Watch for bullish confirmation (green candles, volume increase)</li>
                    <li><strong className="text-foreground">Entry:</strong> Buy when price bounces off support</li>
                    <li><strong className="text-foreground">Stop Loss:</strong> Place just below the support level (1-2% below)</li>
                    <li><strong className="text-foreground">Take Profit:</strong> Target the next resistance level above</li>
                  </ol>
                </div>

                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                  <p className="font-semibold text-sm text-red-500 mb-1 flex items-center gap-2">
                    <TrendingDown className="h-4 w-4" />
                    SHORT Setup (Sell)
                  </p>
                  <ol className="text-xs text-muted-foreground space-y-1 ml-4 list-decimal">
                    <li>Wait for price to approach a <strong className="text-foreground">resistance level</strong></li>
                    <li>Watch for bearish confirmation (red candles, volume increase)</li>
                    <li><strong className="text-foreground">Entry:</strong> Sell when price rejects resistance</li>
                    <li><strong className="text-foreground">Stop Loss:</strong> Place just above the resistance level (1-2% above)</li>
                    <li><strong className="text-foreground">Take Profit:</strong> Target the next support level below</li>
                  </ol>
                </div>
              </div>
            </div>

            <Collapsible 
              open={whyBacktestingOpen} 
              onOpenChange={setWhyBacktestingOpen}
              data-testid="section-why-backtesting"
            >
              <CollapsibleTrigger 
                className="w-full group"
                data-testid="collapsible-trigger-why-backtesting"
              >
                <h3 className="font-semibold text-lg mb-2 flex items-center gap-2 hover-elevate cursor-pointer rounded-md -mx-1 px-1 py-1">
                  <div className="h-6 w-1 bg-purple-500 rounded" />
                  Why Backtesting Matters
                  <ChevronDown className="h-4 w-4 ml-auto transition-transform duration-200 group-data-[state=open]:rotate-180" />
                </h3>
              </CollapsibleTrigger>
              <CollapsibleContent data-testid="collapsible-content-why-backtesting">
                <div className="ml-3 space-y-3 text-sm text-muted-foreground">
                  <p className="text-foreground">
                    <strong>Backtesting is analyzing historical price data to validate trading strategies before risking real money.</strong> It's the difference between gambling and strategic trading.
                  </p>
                  <div className="space-y-2">
                    <p className="text-foreground font-semibold">What backtesting teaches you:</p>
                    <ul className="list-disc list-inside space-y-1 ml-2">
                      <li><strong className="text-foreground">Pattern Recognition:</strong> Train your eyes to spot high-probability setups instantly</li>
                      <li><strong className="text-foreground">Realistic Expectations:</strong> Discover your strategy's actual win rate and profit potential</li>
                      <li><strong className="text-foreground">Confidence Building:</strong> When you've seen a setup work 15 times historically, you'll execute with conviction</li>
                      <li><strong className="text-foreground">Risk Management:</strong> Identify where to place stops and targets based on actual price behavior</li>
                      <li><strong className="text-foreground">Emotional Discipline:</strong> Practice executing your plan without the pressure of real money</li>
                    </ul>
                  </div>
                  <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20" data-testid="warning-backtesting-importance">
                    <p className="text-xs">
                      <strong className="text-destructive">Warning:</strong> 90% of traders lose money because they skip this step. They jump into live trading without knowing if their strategy actually works. Don't be part of that statistic.
                    </p>
                  </div>
                  <p className="text-xs italic">
                    Professional traders spend months backtesting before risking a single dollar. This is non-negotiable for success.
                  </p>
                </div>
              </CollapsibleContent>
            </Collapsible>

            <Collapsible 
              open={howToBacktestOpen} 
              onOpenChange={setHowToBacktestOpen}
              data-testid="section-how-to-backtest"
            >
              <CollapsibleTrigger 
                className="w-full group"
                data-testid="collapsible-trigger-how-to-backtest"
              >
                <h3 className="font-semibold text-lg mb-2 flex items-center gap-2 hover-elevate cursor-pointer rounded-md -mx-1 px-1 py-1">
                  <div className="h-6 w-1 bg-blue-500 rounded" />
                  How to Backtest Manually
                  <ChevronDown className="h-4 w-4 ml-auto transition-transform duration-200 group-data-[state=open]:rotate-180" />
                </h3>
              </CollapsibleTrigger>
              <CollapsibleContent data-testid="collapsible-content-how-to-backtest">
                <div className="ml-3 space-y-3 text-sm text-muted-foreground">
                  <p className="text-foreground">
                    Manual backtesting means reviewing historical charts to see if your strategy would have worked. Here's your step-by-step workflow:
                  </p>
                  
                  <div className="space-y-3">
                    <div className="p-3 rounded-lg bg-card border" data-testid="backtest-step-1">
                      <p className="font-semibold text-foreground mb-2">Step 1: Select Your Time Period</p>
                      <ul className="text-xs space-y-1 ml-4 list-disc">
                        <li>Switch to <strong>Practice Mode</strong> tab above</li>
                        <li>Use your mouse scroll wheel to zoom out on the chart</li>
                        <li>Scroll back 3-6 months to see enough historical data</li>
                        <li>Choose a timeframe (Daily or 4H recommended for beginners)</li>
                      </ul>
                    </div>

                    <div className="p-3 rounded-lg bg-card border" data-testid="backtest-step-2">
                      <p className="font-semibold text-foreground mb-2">Step 2: Mark Your Levels</p>
                      <ul className="text-xs space-y-1 ml-4 list-disc">
                        <li>Look at the <strong>left sidebar</strong> - click the horizontal line tool</li>
                        <li>Draw support levels where price bounced up multiple times</li>
                        <li>Draw resistance levels where price got rejected down</li>
                        <li>Use different colors: green for support, red for resistance</li>
                      </ul>
                    </div>

                    <div className="p-3 rounded-lg bg-card border" data-testid="backtest-step-3">
                      <p className="font-semibold text-foreground mb-2">Step 3: Find Historical Setups</p>
                      <ul className="text-xs space-y-1 ml-4 list-disc">
                        <li>Scroll through the chart looking for S/R bounces</li>
                        <li>When price approached support and bounced - that's a LONG setup</li>
                        <li>When price hit resistance and rejected - that's a SHORT setup</li>
                        <li>Mark each setup with a vertical line (drawing tools)</li>
                      </ul>
                    </div>

                    <div className="p-3 rounded-lg bg-card border" data-testid="backtest-step-4">
                      <p className="font-semibold text-foreground mb-2">Step 4: Document Your Trades</p>
                      <ul className="text-xs space-y-1 ml-4 list-disc">
                        <li>For each setup, fill out the <strong>Trade Journal</strong> above</li>
                        <li>Entry: Where you would have entered (at the S/R level)</li>
                        <li>Stop Loss: 1-2% beyond the S/R level</li>
                        <li>Take Profit: The next S/R level in your direction</li>
                        <li>Risk %: Use 1-2% for practice</li>
                      </ul>
                    </div>

                    <div className="p-3 rounded-lg bg-card border" data-testid="backtest-step-5">
                      <p className="font-semibold text-foreground mb-2">Step 5: Track What Happened</p>
                      <ul className="text-xs space-y-1 ml-4 list-disc">
                        <li>After "placing" the trade, see what actually happened</li>
                        <li>Did price hit your stop loss or take profit?</li>
                        <li>Record it in notes: "Win - 2.5R" or "Loss - hit SL"</li>
                        <li>Calculate your win rate: (Wins / Total Trades) × 100</li>
                      </ul>
                    </div>

                    <div className="p-3 rounded-lg bg-card border" data-testid="backtest-step-6">
                      <p className="font-semibold text-foreground mb-2">Step 6: Analyze Your Results</p>
                      <ul className="text-xs space-y-1 ml-4 list-disc">
                        <li>Complete <strong>20-30 historical trades</strong> minimum</li>
                        <li>If win rate is above 50% - your strategy has potential</li>
                        <li>Check Transaction History to review all trades</li>
                        <li>Identify patterns: What setups work best? Which fail?</li>
                      </ul>
                    </div>
                  </div>

                  <div className="mt-3 p-3 bg-primary/5 rounded border border-primary/20" data-testid="tip-backtest-goal">
                    <p className="text-xs">
                      <strong className="text-primary">Pro Tip:</strong> The goal isn't to find a perfect strategy. It's to build <strong>pattern recognition</strong> so you can spot high-probability setups instantly when trading live. Think of this as your flight simulator hours before you pilot the real plane.
                    </p>
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>

            <Collapsible 
              open={practiceRoadmapOpen} 
              onOpenChange={setPracticeRoadmapOpen}
              data-testid="section-practice-roadmap"
            >
              <CollapsibleTrigger 
                className="w-full group"
                data-testid="collapsible-trigger-practice-roadmap"
              >
                <h3 className="font-semibold text-lg mb-2 flex items-center gap-2 hover-elevate cursor-pointer rounded-md -mx-1 px-1 py-1">
                  <div className="h-6 w-1 bg-orange-500 rounded" />
                  Your Practice Roadmap
                  <ChevronDown className="h-4 w-4 ml-auto transition-transform duration-200 group-data-[state=open]:rotate-180" />
                </h3>
              </CollapsibleTrigger>
              <CollapsibleContent data-testid="collapsible-content-practice-roadmap">
                <div className="ml-3 space-y-2 text-sm text-muted-foreground">
                  <p className="text-foreground mb-2">Follow this progression to build real trading skills:</p>
                  <ol className="list-decimal list-inside space-y-1">
                    <li><strong className="text-foreground">Backtest 20-30 trades:</strong> Review 3-6 months of historical data using the steps above</li>
                    <li><strong className="text-foreground">Forward test 10-20 trades:</strong> Switch to Live mode and paper trade in real-time (no backtesting)</li>
                    <li><strong className="text-foreground">Analyze everything:</strong> Calculate win rate, average profit, biggest losses</li>
                    <li><strong className="text-foreground">Refine your strategy:</strong> Keep what works, eliminate what doesn't</li>
                    <li><strong className="text-foreground">Build confidence:</strong> Only move to real money when you're consistently profitable in paper trading</li>
                  </ol>
                  <div className="mt-3 p-2 bg-primary/5 rounded border border-primary/20 text-xs">
                    <p><strong className="text-primary">Remember:</strong> This S/R bounce strategy is just the beginning. You'll learn breakouts, trend following, pattern trading, and institutional strategies in later weeks. Master this foundation first!</p>
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="holdings" className="space-y-4">
        <TabsList>
          <TabsTrigger value="holdings" data-testid="tab-holdings">Holdings</TabsTrigger>
          <TabsTrigger value="transactions" data-testid="tab-transactions">Transaction History</TabsTrigger>
        </TabsList>

        <TabsContent value="holdings">
          <Card>
            <CardHeader>
              <CardTitle>Current Holdings</CardTitle>
              <CardDescription>Your active cryptocurrency positions</CardDescription>
            </CardHeader>
            <CardContent>
              {portfolio?.holdings && portfolio.holdings.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Asset</TableHead>
                      <TableHead className="text-right">Quantity</TableHead>
                      <TableHead className="text-right">Avg Buy Price</TableHead>
                      <TableHead className="text-right">Current Price</TableHead>
                      <TableHead className="text-right">Value</TableHead>
                      <TableHead className="text-right">P&L</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {portfolio.holdings.map((holding) => {
                      const profitLoss = holding.profitLoss ? parseFloat(holding.profitLoss) : 0;
                      const profitLossPercentage = holding.profitLossPercentage 
                        ? parseFloat(holding.profitLossPercentage) 
                        : 0;
                      
                      return (
                        <TableRow key={holding.id} data-testid={`holding-${holding.symbol}`}>
                          <TableCell className="font-medium">{holding.symbol}</TableCell>
                          <TableCell className="text-right">{parseFloat(holding.quantity).toFixed(8)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(holding.averageBuyPrice)}</TableCell>
                          <TableCell className="text-right">
                            {holding.currentPrice ? formatCurrency(holding.currentPrice) : "-"}
                          </TableCell>
                          <TableCell className="text-right">
                            {holding.currentValue ? formatCurrency(holding.currentValue) : "-"}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className={profitLoss >= 0 ? "text-green-500" : "text-destructive"}>
                              <div>{formatCurrency(profitLoss)}</div>
                              <div className="text-xs">{formatPercentage(profitLossPercentage)}</div>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  No holdings yet. Start trading to build your portfolio!
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions">
          <Card>
            <CardHeader>
              <CardTitle>Transaction History</CardTitle>
              <CardDescription>Your recent trades</CardDescription>
            </CardHeader>
            <CardContent>
              {portfolio?.recentTransactions && portfolio.recentTransactions.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>Asset</TableHead>
                      <TableHead className="text-right">Quantity</TableHead>
                      <TableHead className="text-right">Price</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {portfolio.recentTransactions.map((tx) => (
                      <TableRow key={tx.id} data-testid={`transaction-${tx.id}`}>
                        <TableCell>
                          <Badge variant={tx.type === "buy" ? "default" : "secondary"}>
                            {tx.type === "buy" ? (
                              <><ArrowDownRight className="mr-1 h-3 w-3" />Buy</>
                            ) : (
                              <><ArrowUpRight className="mr-1 h-3 w-3" />Sell</>
                            )}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium">{tx.symbol}</TableCell>
                        <TableCell className="text-right">{parseFloat(tx.quantity).toFixed(8)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(tx.pricePerUnit)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(tx.totalAmount)}</TableCell>
                        <TableCell>{new Date(tx.createdAt).toLocaleDateString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  No transactions yet. Start trading to see your history!
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
