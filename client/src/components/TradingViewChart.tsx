import { useEffect, useRef, useState } from 'react';
import { createChart, ColorType, IChartApi, ISeriesApi, CandlestickData, Time } from 'lightweight-charts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';

interface TradingViewChartProps {
  symbol: string;
  data: CandlestickData<Time>[];
  isLoading?: boolean;
}

export function TradingViewChart({ symbol, data, isLoading }: TradingViewChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const [chartType, setChartType] = useState<'candlestick' | 'area'>('candlestick');

  useEffect(() => {
    if (!chartContainerRef.current || isLoading || data.length === 0) return;

    const handleResize = () => {
      if (chartRef.current && chartContainerRef.current) {
        chartRef.current.applyOptions({
          width: chartContainerRef.current.clientWidth,
        });
      }
    };

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: 'hsl(var(--foreground))',
      },
      grid: {
        vertLines: { color: 'hsl(var(--border))' },
        horzLines: { color: 'hsl(var(--border))' },
      },
      width: chartContainerRef.current.clientWidth,
      height: 400,
      timeScale: {
        borderColor: 'hsl(var(--border))',
        timeVisible: true,
        secondsVisible: false,
      },
      rightPriceScale: {
        borderColor: 'hsl(var(--border))',
      },
    });

    chartRef.current = chart;

    if (chartType === 'candlestick') {
      const candlestickSeries = chart.addCandlestickSeries({
        upColor: '#22c55e',
        downColor: '#ef4444',
        borderUpColor: '#22c55e',
        borderDownColor: '#ef4444',
        wickUpColor: '#22c55e',
        wickDownColor: '#ef4444',
      });
      candlestickSeries.setData(data);
      seriesRef.current = candlestickSeries;
    } else {
      const areaSeries = chart.addAreaSeries({
        lineColor: '#FF8C00',
        topColor: 'rgba(255, 140, 0, 0.4)',
        bottomColor: 'rgba(255, 140, 0, 0.0)',
        lineWidth: 2,
      });
      const areaData = data.map(d => ({
        time: d.time,
        value: d.close,
      }));
      areaSeries.setData(areaData);
    }

    chart.timeScale().fitContent();

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (chartRef.current) {
        chartRef.current.remove();
        chartRef.current = null;
        seriesRef.current = null;
      }
    };
  }, [data, isLoading, chartType]);

  if (isLoading) {
    return (
      <Card data-testid="card-chart-loading">
        <CardHeader>
          <CardTitle>Price Chart</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[400px] w-full" />
        </CardContent>
      </Card>
    );
  }

  if (data.length === 0) {
    return (
      <Card data-testid="card-chart-no-data">
        <CardHeader>
          <CardTitle>Price Chart</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-[400px] text-muted-foreground">
            Select a cryptocurrency to view price chart
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="card-price-chart">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle>{symbol} Price Chart</CardTitle>
        <Tabs value={chartType} onValueChange={(v) => setChartType(v as 'candlestick' | 'area')}>
          <TabsList>
            <TabsTrigger value="candlestick" data-testid="tab-candlestick">Candlestick</TabsTrigger>
            <TabsTrigger value="area" data-testid="tab-area">Area</TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent>
        <div ref={chartContainerRef} data-testid="chart-container" />
        <div className="text-xs text-muted-foreground mt-2 text-center">
          Powered by TradingView Lightweight Charts
        </div>
      </CardContent>
    </Card>
  );
}
