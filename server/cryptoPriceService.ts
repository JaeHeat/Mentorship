// Crypto price service using CoinGecko free API
// No API key required for basic price data

const COINGECKO_API_BASE = 'https://api.coingecko.com/api/v3';

// Map of supported crypto symbols to CoinGecko IDs
const SYMBOL_TO_ID: Record<string, string> = {
  BTC: 'bitcoin',
  ETH: 'ethereum',
  SOL: 'solana',
  ADA: 'cardano',
  DOT: 'polkadot',
  MATIC: 'matic-network',
  AVAX: 'avalanche-2',
  LINK: 'chainlink',
};

export interface CryptoPrice {
  symbol: string;
  name: string;
  currentPrice: number;
  priceChange24h: number;
  priceChangePercentage24h: number;
  marketCap: number;
  volume24h: number;
  lastUpdated: Date;
}

export interface OHLCData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

class CryptoPriceService {
  private cache: Map<string, { data: CryptoPrice; timestamp: number }> = new Map();
  private cacheTimeout = 60000; // 1 minute cache

  async getPrices(symbols: string[]): Promise<CryptoPrice[]> {
    const ids = symbols
      .map(symbol => SYMBOL_TO_ID[symbol.toUpperCase()])
      .filter(id => id !== undefined);

    if (ids.length === 0) {
      return [];
    }

    try {
      const response = await fetch(
        `${COINGECKO_API_BASE}/coins/markets?vs_currency=usd&ids=${ids.join(',')}&order=market_cap_desc&per_page=100&page=1&sparkline=false&price_change_percentage=24h`
      );

      if (!response.ok) {
        throw new Error(`CoinGecko API error: ${response.statusText}`);
      }

      const data = await response.json();

      return data.map((coin: any) => ({
        symbol: this.getSymbolFromId(coin.id),
        name: coin.name,
        currentPrice: coin.current_price,
        priceChange24h: coin.price_change_24h || 0,
        priceChangePercentage24h: coin.price_change_percentage_24h || 0,
        marketCap: coin.market_cap || 0,
        volume24h: coin.total_volume || 0,
        lastUpdated: new Date(coin.last_updated),
      }));
    } catch (error) {
      console.error('Error fetching crypto prices:', error);
      return [];
    }
  }

  async getPrice(symbol: string): Promise<CryptoPrice | null> {
    const upperSymbol = symbol.toUpperCase();
    
    // Check cache first
    const cached = this.cache.get(upperSymbol);
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data;
    }

    const id = SYMBOL_TO_ID[upperSymbol];
    if (!id) {
      return null;
    }

    try {
      const response = await fetch(
        `${COINGECKO_API_BASE}/coins/markets?vs_currency=usd&ids=${id}&order=market_cap_desc&per_page=1&page=1&sparkline=false&price_change_percentage=24h`
      );

      if (!response.ok) {
        throw new Error(`CoinGecko API error: ${response.statusText}`);
      }

      const [data] = await response.json();

      if (!data) {
        return null;
      }

      const price: CryptoPrice = {
        symbol: upperSymbol,
        name: data.name,
        currentPrice: data.current_price,
        priceChange24h: data.price_change_24h || 0,
        priceChangePercentage24h: data.price_change_percentage_24h || 0,
        marketCap: data.market_cap || 0,
        volume24h: data.total_volume || 0,
        lastUpdated: new Date(data.last_updated),
      };

      // Update cache
      this.cache.set(upperSymbol, { data: price, timestamp: Date.now() });

      return price;
    } catch (error) {
      console.error(`Error fetching price for ${symbol}:`, error);
      return null;
    }
  }

  async getHistoricalData(symbol: string, days: number = 7): Promise<OHLCData[]> {
    const upperSymbol = symbol.toUpperCase();
    const id = SYMBOL_TO_ID[upperSymbol];
    
    if (!id) {
      return [];
    }

    try {
      const response = await fetch(
        `${COINGECKO_API_BASE}/coins/${id}/ohlc?vs_currency=usd&days=${days}`
      );

      if (!response.ok) {
        throw new Error(`CoinGecko API error: ${response.statusText}`);
      }

      const data: [number, number, number, number, number][] = await response.json();
      
      return data.map(([timestamp, open, high, low, close]) => ({
        time: Math.floor(timestamp / 1000),
        open,
        high,
        low,
        close,
      }));
    } catch (error) {
      console.error(`Error fetching historical data for ${symbol}:`, error);
      return [];
    }
  }

  getSupportedSymbols(): string[] {
    return Object.keys(SYMBOL_TO_ID);
  }

  private getSymbolFromId(id: string): string {
    const entry = Object.entries(SYMBOL_TO_ID).find(([_, coinId]) => coinId === id);
    return entry ? entry[0] : id.toUpperCase();
  }
}

export const cryptoPriceService = new CryptoPriceService();
