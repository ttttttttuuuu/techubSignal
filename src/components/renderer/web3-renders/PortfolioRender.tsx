import React, { useState, useEffect } from 'react';
import { apiClient } from '@/api/client';
import type { PortfolioAttrs } from '@/types/article';

interface PortfolioRenderProps {
  attrs: PortfolioAttrs;
}

interface PositionData {
  symbol: string;
  weight: number;
  direction: 'long' | 'short';
  price: number;
  pnl: number;
}

export const PortfolioRender: React.FC<PortfolioRenderProps> = ({ attrs }) => {
  const [data, setData] = useState<PositionData[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!attrs.positions || attrs.positions.length === 0) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    const fetchPrices = async () => {
      setLoading(true);
      try {
        const prices: Record<string, number> = {};
        for (const pos of attrs.positions) {
          try {
            const detail = await apiClient.getHeatmapDetail(pos.symbol);
            prices[pos.symbol] = detail?.price || 0;
          } catch {
            prices[pos.symbol] = 0;
          }
        }
        if (cancelled) return;
        const positionData: PositionData[] = attrs.positions.map((pos) => ({
          symbol: pos.symbol,
          weight: pos.weight,
          direction: pos.direction,
          price: prices[pos.symbol] || 0,
          pnl: 0, // PnL requires entry price which is not tracked; show 0
        }));
        setData(positionData);
      } catch {
        if (!cancelled) setData(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchPrices();
    return () => { cancelled = true; };
  }, [attrs.positions]);

  if (loading) {
    return (
      <div className="portfolio-render portfolio-render--loading">
        <span>{attrs.title || '持仓组合'}</span>
        <span>加载中...</span>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="portfolio-render portfolio-render--empty">
        <span>{attrs.title || '持仓组合'}</span>
        <span>暂无持仓数据</span>
      </div>
    );
  }

  const totalWeight = data.reduce((sum, p) => sum + p.weight, 0);

  return (
    <div className="portfolio-render">
      <div className="portfolio-render-header">
        <span className="portfolio-render-title">{attrs.title || '持仓组合'}</span>
        {attrs.description && (
          <span className="portfolio-render-desc">{attrs.description}</span>
        )}
      </div>

      <div className="portfolio-render-table">
        <div className="portfolio-render-row portfolio-render-row--header">
          <span className="portfolio-render-cell">代币</span>
          <span className="portfolio-render-cell">权重</span>
          <span className="portfolio-render-cell">方向</span>
          <span className="portfolio-render-cell">价格</span>
          <span className="portfolio-render-cell">盈亏</span>
        </div>

        {data.map((pos, idx) => {
          const isProfit = pos.pnl >= 0;
          return (
            <div className="portfolio-render-row" key={idx}>
              <span className="portfolio-render-cell portfolio-render-symbol">
                {pos.symbol.toUpperCase()}
              </span>
              <span className="portfolio-render-cell">
                {pos.weight}%
              </span>
              <span
                className="portfolio-render-cell"
                style={{ color: pos.direction === 'long' ? '#22c55e' : '#ef4444' }}
              >
                {pos.direction === 'long' ? '做多' : '做空'}
              </span>
              <span className="portfolio-render-cell">
                ${pos.price.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </span>
              <span
                className="portfolio-render-cell"
                style={{ color: isProfit ? '#22c55e' : '#ef4444' }}
              >
                {isProfit ? '+' : ''}{pos.pnl}%
              </span>
            </div>
          );
        })}
      </div>

      <div className="portfolio-render-summary">
        <span>总权重: {totalWeight}%</span>
        <span>持仓数: {data.length}</span>
      </div>
    </div>
  );
};
