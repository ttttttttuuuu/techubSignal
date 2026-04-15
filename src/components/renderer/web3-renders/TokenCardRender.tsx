import React, { useState, useEffect } from 'react';
import type { TokenCardAttrs } from '@/types/article';
import type { CoinHeatmapAPI } from '@/api/client';
import { apiClient } from '@/api/client';

interface TokenCardRenderProps {
  attrs: TokenCardAttrs;
}

export const TokenCardRender: React.FC<TokenCardRenderProps> = ({ attrs }) => {
  const [data, setData] = useState<CoinHeatmapAPI | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!attrs.symbol) return;
    setLoading(true);
    apiClient.getHeatmap({ sort: 'volume', limit: 50 })
      .then((coins) => {
        const coin = coins.find((c) => c.symbol.toUpperCase() === attrs.symbol.toUpperCase());
        setData(coin || null);
      })
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [attrs.symbol]);

  if (loading) {
    return (
      <div className="token-card-render token-card-render--loading">
        <span className="token-card-render-symbol">{attrs.symbol}</span>
        <span>加载中...</span>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="token-card-render token-card-render--empty">
        <span className="token-card-render-symbol">{attrs.symbol}</span>
        <span>暂无数据</span>
      </div>
    );
  }

  const isPositive = data.change_24h >= 0;

  return (
    <div className="token-card-render">
      <div className="token-card-render-top">
        <span className="token-card-render-symbol">{data.symbol}</span>
        <span className="token-card-render-name">{data.name}</span>
        {data.rank && <span className="token-card-render-rank">#{data.rank}</span>}
      </div>
      <div className="token-card-render-price">
        <span className="token-card-render-price-value">${data.price.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
        <span className={`token-card-render-change ${isPositive ? 'positive' : 'negative'}`}>
          {isPositive ? '+' : ''}{data.change_24h.toFixed(2)}%
        </span>
      </div>
      <div className="token-card-render-stats">
        <div className="token-card-render-stat">
          <span className="stat-label">市值</span>
          <span className="stat-value">${(data.market_cap / 1e9).toFixed(2)}B</span>
        </div>
        <div className="token-card-render-stat">
          <span className="stat-label">24h 成交</span>
          <span className="stat-value">${(data.volume_24h / 1e9).toFixed(2)}B</span>
        </div>
        <div className="token-card-render-stat">
          <span className="stat-label">24h 高/低</span>
          <span className="stat-value">${data.high_24h.toLocaleString()} / ${data.low_24h.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
};
