import React, { useState, useEffect, useMemo } from 'react';
import type { FundingRateAttrs } from '@/types/article';
import { AppAnimatedIcon } from '@/components/icons/AppAnimatedIcon';
import { apiBaseUrl } from '@/lib/apiBase';

interface FundingRateRenderProps {
  attrs: FundingRateAttrs;
}

type RateMap = Record<string, Record<string, number>>;

const EXCHANGE_LABELS: Record<string, string> = {
  binance: 'Binance',
  okx: 'OKX',
  bybit: 'Bybit',
  bitget: 'Bitget',
};

export const FundingRateRender: React.FC<FundingRateRenderProps> = ({ attrs }) => {
  const [loading, setLoading] = useState(true);
  const [rates, setRates] = useState<RateMap>({});

  useEffect(() => {
    if (!attrs.symbols || attrs.symbols.length === 0) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    const fetchRates = async () => {
      setLoading(true);
      try {
        const symbols = attrs.symbols.join(',');
        const res = await fetch(`${apiBaseUrl()}/market/funding-rates?symbols=${symbols}`);
        if (!res.ok) throw new Error(`API error: ${res.status}`);
        const data: { symbol: string; exchange: string; rate: number }[] = await res.json();
        if (cancelled) return;
        // Group by symbol then exchange
        const map: RateMap = {};
        for (const item of data) {
          if (!map[item.symbol]) map[item.symbol] = {};
          map[item.symbol][item.exchange] = item.rate;
        }
        // Ensure all requested symbols/exchanges have entries
        for (const symbol of attrs.symbols) {
          if (!map[symbol]) map[symbol] = {};
          for (const exchange of attrs.exchanges) {
            if (map[symbol][exchange] === undefined) map[symbol][exchange] = 0;
          }
        }
        setRates(map);
      } catch {
        // On error, set empty rates so UI shows zeros rather than crashing
        if (!cancelled) {
          const map: RateMap = {};
          for (const symbol of attrs.symbols) {
            map[symbol] = {};
            for (const exchange of attrs.exchanges) {
              map[symbol][exchange] = 0;
            }
          }
          setRates(map);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchRates();
    return () => { cancelled = true; };
  }, [attrs.symbols, attrs.exchanges]);

  const arbitrage = useMemo(() => {
    let bestSymbol = '';
    let bestSpread = 0;
    let bestLow = '';
    let bestHigh = '';

    for (const symbol of Object.keys(rates)) {
      const values = Object.entries(rates[symbol]);
      if (values.length < 2) continue;
      let min = Infinity, max = -Infinity;
      let minEx = '', maxEx = '';
      for (const [ex, rate] of values) {
        if (rate < min) { min = rate; minEx = ex; }
        if (rate > max) { max = rate; maxEx = ex; }
      }
      const spread = max - min;
      if (spread > bestSpread) {
        bestSpread = spread;
        bestSymbol = symbol;
        bestLow = minEx;
        bestHigh = maxEx;
      }
    }

    if (bestSpread > 0.0005) {
      return { symbol: bestSymbol, spread: bestSpread, low: bestLow, high: bestHigh };
    }
    return null;
  }, [rates]);

  if (loading) {
    return <div className="funding-rate-render funding-rate-render--loading">加载中...</div>;
  }

  if (!attrs.symbols || attrs.symbols.length === 0) {
    return <div className="funding-rate-render funding-rate-render--empty">请选择币种</div>;
  }

  return (
    <div className="funding-rate-render">
      <div className="funding-rate-render-title">{attrs.title || '资金费率对比'}</div>

      <div className="funding-rate-render-table">
        <table>
          <thead>
            <tr>
              <th>币种</th>
              {attrs.exchanges.map((ex) => (
                <th key={ex}>{EXCHANGE_LABELS[ex] || ex}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {attrs.symbols.map((symbol) => (
              <tr key={symbol}>
                <td className="funding-rate-render-symbol">{symbol}</td>
                {attrs.exchanges.map((ex) => {
                  const rate = rates[symbol]?.[ex] ?? 0;
                  const isPositive = rate >= 0;
                  return (
                    <td
                      key={ex}
                      className={`funding-rate-render-cell ${isPositive ? 'positive' : 'negative'}`}
                    >
                      {isPositive ? '+' : ''}{(rate * 100).toFixed(4)}%
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {arbitrage && (
        <div className="funding-rate-render-arbitrage" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <AppAnimatedIcon kind="sparkles" size={16} withMotion={false} />
          <span>套利机会: <strong>{arbitrage.symbol}</strong> 在{' '}
          {EXCHANGE_LABELS[arbitrage.low]} 与 {EXCHANGE_LABELS[arbitrage.high]} 之间价差{' '}
          <strong>{(arbitrage.spread * 100).toFixed(4)}%</strong></span>
        </div>
      )}

      {attrs.description && (
        <div className="funding-rate-render-desc">{attrs.description}</div>
      )}
    </div>
  );
};
