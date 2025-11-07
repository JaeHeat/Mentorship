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
import { TrendingUp, TrendingDown, Wallet, DollarSign, Activity, Plus, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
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
  const [selectedSymbol, setSelectedSymbol] = useState<string>("");
  const [tradeType, setTradeType] = useState<"buy" | "sell">("buy");
  const [quantity, setQuantity] = useState("");
  const [showCreatePortfolio, setShowCreatePortfolio] = useState(false);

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
      return await apiRequest("/api/paper-trading/portfolios", "POST", data);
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
      pricePerUnit: string;
    }) => {
      return await apiRequest("/api/paper-trading/trade", "POST", data);
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/paper-trading/portfolio", selectedPortfolioId] });
      queryClient.invalidateQueries({ queryKey: ["/api/paper-trading/portfolios"] });
      setQuantity("");
      toast({ title: data.message });
    },
    onError: (error: any) => {
      toast({ 
        title: error.message || "Trade failed", 
        variant: "destructive" 
      });
    },
  });

  useEffect(() => {
    if (portfolios && portfolios.length > 0 && !selectedPortfolioId) {
      setSelectedPortfolioId(portfolios[0].id);
    }
  }, [portfolios, selectedPortfolioId]);

  const handleTrade = () => {
    if (!selectedPortfolioId || !selectedSymbol || !quantity) {
      toast({ title: "Please fill in all fields", variant: "destructive" });
      return;
    }

    const selectedPrice = prices?.find(p => p.symbol === selectedSymbol);
    if (!selectedPrice) {
      toast({ title: "Price not available", variant: "destructive" });
      return;
    }

    tradeMutation.mutate({
      portfolioId: selectedPortfolioId,
      symbol: selectedSymbol,
      type: tradeType,
      quantity,
      pricePerUnit: selectedPrice.currentPrice.toString(),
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
  const totalCost = selectedPrice && quantity ? parseFloat(quantity) * selectedPrice.currentPrice : 0;

  return (
    <div className="container mx-auto p-6 max-w-7xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold" data-testid="heading-paper-trading">Paper Trading</h1>
          <p className="text-muted-foreground">Practice crypto trading with virtual money</p>
        </div>
        {selectedPortfolioId && (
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

      <div className="grid gap-6 lg:grid-cols-2">
        <Card data-testid="card-trading-interface">
          <CardHeader>
            <CardTitle>Trade Crypto</CardTitle>
            <CardDescription>Buy or sell cryptocurrencies</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Tabs value={tradeType} onValueChange={(v) => setTradeType(v as "buy" | "sell")}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="buy" data-testid="tab-buy">Buy</TabsTrigger>
                <TabsTrigger value="sell" data-testid="tab-sell">Sell</TabsTrigger>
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

            {selectedPrice && (
              <div className="rounded-md bg-muted p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{selectedPrice.name}</span>
                  <Badge variant={selectedPrice.priceChangePercentage24h >= 0 ? "default" : "destructive"}>
                    {formatPercentage(selectedPrice.priceChangePercentage24h)}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Current Price</span>
                  <span className="text-lg font-bold">{formatCurrency(selectedPrice.currentPrice)}</span>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                step="0.00000001"
                placeholder="0.00"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                data-testid="input-quantity"
              />
            </div>

            {totalCost > 0 && (
              <div className="rounded-md border p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Total {tradeType === "buy" ? "Cost" : "Proceeds"}</span>
                  <span className="text-lg font-bold" data-testid="text-total-cost">
                    {formatCurrency(totalCost)}
                  </span>
                </div>
              </div>
            )}

            <Button
              className="w-full"
              onClick={handleTrade}
              disabled={!selectedSymbol || !quantity || tradeMutation.isPending}
              data-testid="button-execute-trade"
            >
              {tradeMutation.isPending ? "Processing..." : `${tradeType === "buy" ? "Buy" : "Sell"} ${selectedSymbol || "Asset"}`}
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
