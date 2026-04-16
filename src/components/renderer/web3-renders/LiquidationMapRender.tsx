import React, { useState, useEffect } from 'react';
import type { LiquidationMapAttrs } from '@/types/article';
import { apiBaseUrl } from '@/lib/apiBase';

interface LiquidationMapRenderProps {
  attrs: LiquidationMapAttrs;
}

interface LiquidationLevel {
  price: number;
  volume: number;
  side: 'long' | 'short';
}

interface LiquidationLevelRaw {
  price: number
  volume: number
}


function formatVolume(v: number): string {
  if (v >= 1e9) return `$${(v / 1e9).toFixed(1)}B`;
  if (v >= 1e6) return `$${(v / 1e6).toFixed(1)}M`;
  if (v >= 1e3) return `$${(v / 1e3).toFixed(1)}K`;
  return `$${v.toFixed(0)}`;
}

function formatPrice(p: number): string {
  if (p >= 1000) return `$${p.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
  if (p >= 1) return `$${p.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
  return `$${p.toFixed(4)}`;
}

export const LiquidationMapRender: React.FC<LiquidationMapRenderProps> = ({ attrs }) => {
  const [loading, setLoading] = useState(true);
  const [currentPrice, setCurrentPrice] = useState(0);
  const [levels, setLevels] = useState<LiquidationLevel[]>([]);

  useEffect(() => {
    if (!attrs.symbol) return;
    let cancelled = false;
    const fetchData = async () => {
      setLoading(true);
      try {
        const symbol = attrs.symbol.toUpperCase();
        const range = parseInt(attrs.range) || 10;
        const res = await fetch(`${apiBaseUrl()}/market/liquidations/${symbol}?range=${range}`);
        if (!res.ok) throw new Error(`API error: ${res.status}`);
        const data = await res.json();
        if (cancelled) return;
        // data has: currentPrice, longLevels[], shortLevels[]
        setCurrentPrice(data.currentPrice);
        const combined: LiquidationLevel[] = [
          ...(data.shortLevels || []).map((l: LiquidationLevelRaw) => ({
            price: l.price,
            volume: l.volume,
            side: 'short' as const,
          })),
          ...(data.longLevels || []).map((l: LiquidationLevelRaw) => ({
            price: l.price,
            volume: l.volume,
            side: 'long' as const,
          })),
        ]
        combined.sort((a, b) => b.price - a.price);
        setLevels(combined);
      } catch {
        if (!cancelled) {
          setCurrentPrice(0);
          setLevels([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchData();
    return () => { cancelled = true; };
  }, [attrs.symbol, attrs.range]);

  if (loading) {
    return <div className="liquidation-map-render liquidation-map-render--loading">加载中...</div>;
  }

  if (!attrs.symbol) {
    return <div className="liquidation-map-render liquidation-map-render--empty">请选择代币</div>;
  }

  if (levels.length === 0) {
    return (
      <div className="liquidation-map-render">
        <div className="liquidation-map-render-title">{attrs.title || '清算地图'}</div>
        <div style={{ color: '#999', fontSize: 13, padding: '16px 0', textAlign: 'center' }}>暂无清算数据</div>
      </div>
    );
  }

  const maxVolume = Math.max(...levels.map((l) => l.volume)) || 1;

  return (
    <div className="liquidation-map-render">
      <div className="liquidation-map-render-title">{attrs.title || '清算地图'}</div>

      <div className="liquidation-map-render-price">
        {attrs.symbol.toUpperCase()} 当前价格: <strong>{formatPrice(currentPrice)}</strong>
        <span className="liquidation-map-render-range">范围: ±{attrs.range}</span>
      </div>

      <div className="liquidation-map-render-chart">
        {levels.map((level, i) => {
          const barWidth = (level.volume / maxVolume) * 100;
          const isShort = level.side === 'short';

          return (
            <React.Fragment key={i}>
              {i > 0 &&
                levels[i - 1].side === 'short' &&
                level.side === 'long' && (
                  <div className="liquidation-map-render-current">
                    <div className="liquidation-map-render-current-line" />
                    <span className="liquidation-map-render-current-label">
                      ← 当前价格 {formatPrice(currentPrice)} →
                    </span>
                  </div>
                )}
              <div className={`liquidation-map-render-row ${isShort ? 'short' : 'long'}`}>
                <span className="liquidation-map-render-row-price">
                  {formatPrice(level.price)}
                </span>
                <div className="liquidation-map-render-row-bar-wrapper">
                  <div
                    className={`liquidation-map-render-row-bar ${isShort ? 'bar-short' : 'bar-long'}`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
                {attrs.showVolume && (
                  <span className="liquidation-map-render-row-volume">
                    {formatVolume(level.volume)}
                  </span>
                )}
                <span className="liquidation-map-render-row-label">
                  {isShort ? '空头清算' : '多头清算'}
                </span>
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {attrs.description && (
        <div className="liquidation-map-render-desc">{attrs.description}</div>
      )}
    </div>
  );
};
