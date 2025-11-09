import { useEffect, useRef, memo, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";

interface TradingViewAdvancedChartProps {
  symbol: string;
  interval?: string;
}

declare global {
  interface Window {
    TradingView: any;
  }
}

export const TradingViewAdvancedChart = memo(function TradingViewAdvancedChart({
  symbol,
  interval = "D",
}: TradingViewAdvancedChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<any>(null);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (window.TradingView) {
      setScriptLoaded(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/tv.js";
    script.async = true;
    script.onload = () => setScriptLoaded(true);
    script.onerror = () => setError("Failed to load TradingView charts. Please check your internet connection.");
    
    document.head.appendChild(script);

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, []);

  useEffect(() => {
    if (!scriptLoaded || !containerRef.current) return;

    const containerId = `tradingview_${Math.random().toString(36).substring(7)}`;
    const container = containerRef.current;
    container.id = containerId;
    container.innerHTML = '';

    try {
      widgetRef.current = new window.TradingView.widget({
        autosize: true,
        symbol: `BINANCE:${symbol}USDT`,
        interval,
        timezone: "Etc/UTC",
        theme: "dark",
        style: "1",
        locale: "en",
        toolbar_bg: "#0a0a0a",
        enable_publishing: false,
        backgroundColor: "#0a0a0a",
        gridColor: "#1a1a1a",
        allow_symbol_change: true,
        container_id: containerId,
        hide_side_toolbar: false,
        studies: [],
        disabled_features: [],
        enabled_features: [
          "study_templates",
          "use_localstorage_for_settings",
        ],
        overrides: {
          "paneProperties.background": "#0a0a0a",
          "paneProperties.backgroundType": "solid",
          "paneProperties.vertGridProperties.color": "#1a1a1a",
          "paneProperties.horzGridProperties.color": "#1a1a1a",
          "mainSeriesProperties.candleStyle.upColor": "#22c55e",
          "mainSeriesProperties.candleStyle.downColor": "#ef4444",
          "mainSeriesProperties.candleStyle.borderUpColor": "#22c55e",
          "mainSeriesProperties.candleStyle.borderDownColor": "#ef4444",
          "mainSeriesProperties.candleStyle.wickUpColor": "#22c55e",
          "mainSeriesProperties.candleStyle.wickDownColor": "#ef4444",
        },
      });
    } catch (err) {
      setError("Failed to initialize TradingView chart.");
      console.error(err);
    }

    return () => {
      if (widgetRef.current) {
        try {
          widgetRef.current.remove();
        } catch (e) {
          console.error("Error removing widget:", e);
        }
        widgetRef.current = null;
      }
    };
  }, [symbol, interval, scriptLoaded]);

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div
      ref={containerRef}
      data-testid="chart-container-advanced"
      style={{ height: "600px", width: "100%" }}
    />
  );
});
