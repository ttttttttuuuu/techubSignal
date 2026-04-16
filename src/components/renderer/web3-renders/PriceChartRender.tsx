import React, { useState, useEffect } from 'react';
import { ChartWidget } from '@/components/charts/ChartWidget'
import type { ChartDataPoint, ChartType } from '@/components/charts/ChartWidget'
import type { PriceChartAttrs } from '@/types/article';

interface PriceChartRenderProps {
  attrs: PriceChartAttrs;
}

export const PriceChartRender: React.FC<PriceChartRenderProps> = ({ attrs }) => {
  const [data, setData] = useState<ChartDataPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!attrs.symbol) return;
    let cancelled = false;

    const fetchKlines = async () => {
      setLoading(true);
      setError(null);
      try {
        const intervalMap: Record<string, string> = { '1h': '1h', '4h': '4h', '1d': '1d', '1w': '1w' };
        const binanceInterval = intervalMap[attrs.interval] || '1d';
        const symbol = (attrs.symbol || 'BTC').toUpperCase() + 'USDT';
        const limit = attrs.timeRange === '7d' ? 7 : attrs.timeRange === '30d' ? 30 : attrs.timeRange === '1y' ? 365 : 90;
        const res = await fetch(`https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=${binanceInterval}&limit=${limit}`);
        if (!res.ok) throw new Error(`API error: ${res.status}`);
        const raw = (await res.json()) as [number, string, string, string, string, ...unknown[]][]
        if (cancelled) return
        const points: ChartDataPoint[] = raw.map((k) => ({
          time: new Date(k[0]).toISOString(),
          open: parseFloat(k[1]),
          high: parseFloat(k[2]),
          low: parseFloat(k[3]),
          close: parseFloat(k[4]),
          value: parseFloat(k[4]),
        }))
        setData(points)
      } catch (e: unknown) {
        if (!cancelled) setError(e instanceof Error ? e.message : '数据加载失败')
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchKlines();
    return () => { cancelled = true; };
  }, [attrs.symbol, attrs.interval, attrs.timeRange]);

  if (!attrs.symbol) return null;

  if (loading) {
    return <div className="price-chart-render price-chart-render--loading">加载中...</div>;
  }

  if (error) {
    return (
      <div className="price-chart-render">
        <div className="price-chart-render-header">
          <span className="price-chart-render-pair">{attrs.symbol}/USDT</span>
        </div>
        <div style={{ color: '#999', fontSize: 13, padding: '24px 0', textAlign: 'center' }}>{error}</div>
      </div>
    );
  }

  const chartType: ChartType = (attrs.chartType as ChartType) || 'line';

  return (
    <div className="price-chart-render">
      <div className="price-chart-render-header">
        <span className="price-chart-render-pair">{attrs.symbol}/USDT</span>
        <span className="price-chart-render-interval">{attrs.interval || '1D'}</span>
      </div>
      <ChartWidget
        title=""
        data={data}
        type={chartType}
        height={300}
        showLegend={false}
        showGrid={true}
      />
    </div>
  );
};
