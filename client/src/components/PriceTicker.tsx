import { TrendingUp, TrendingDown } from 'lucide-react';
import { useEffect, useState } from 'react';

interface CryptoPrice {
  symbol: string;
  name: string;
  price: number;
  change24h: number;
}

// Mock price data with slight variations
const generateMockPrices = (): CryptoPrice[] => {
  const baseData = [
    { symbol: 'BTC', name: 'Bitcoin', basePrice: 43250, baseChange: 2.4 },
    { symbol: 'ETH', name: 'Ethereum', basePrice: 2280, baseChange: 1.8 },
    { symbol: 'SOL', name: 'Solana', basePrice: 98.5, baseChange: 5.2 },
    { symbol: 'BNB', name: 'BNB', basePrice: 312, baseChange: -0.8 },
    { symbol: 'XRP', name: 'Ripple', basePrice: 0.62, baseChange: 3.1 },
  ];

  return baseData.map(coin => ({
    ...coin,
    price: coin.basePrice + (Math.random() - 0.5) * coin.basePrice * 0.01,
    change24h: coin.baseChange + (Math.random() - 0.5) * 0.5,
  }));
};

export function PriceTicker() {
  const [prices, setPrices] = useState<CryptoPrice[]>(generateMockPrices());

  useEffect(() => {
    const interval = setInterval(() => {
      setPrices(generateMockPrices());
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-card/50 border-b border-border overflow-hidden">
      <div className="ticker-wrapper">
        <div className="ticker-content">
          {[...prices, ...prices].map((crypto, index) => (
            <div
              key={`${crypto.symbol}-${index}`}
              className="inline-flex items-center gap-2 px-6 py-2"
              data-testid={`ticker-${crypto.symbol}`}
            >
              <span className="font-semibold text-foreground">{crypto.symbol}</span>
              <span className="font-mono text-sm text-foreground">
                ${crypto.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span
                className={`flex items-center gap-1 text-xs font-mono ${
                  crypto.change24h >= 0 ? 'text-green-400' : 'text-red-400'
                }`}
              >
                {crypto.change24h >= 0 ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                {Math.abs(crypto.change24h).toFixed(2)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
