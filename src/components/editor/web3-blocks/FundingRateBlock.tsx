import React from 'react';
import type { FundingRateAttrs } from '@/types/article';
import { AppAnimatedIcon } from '@/components/icons/AppAnimatedIcon';

const SYMBOLS = [
  { value: 'BTC', label: 'BTC' },
  { value: 'ETH', label: 'ETH' },
  { value: 'SOL', label: 'SOL' },
  { value: 'BNB', label: 'BNB' },
  { value: 'ARB', label: 'ARB' },
  { value: 'DOGE', label: 'DOGE' },
] as const;

const EXCHANGES = [
  { value: 'binance', label: 'Binance' },
  { value: 'okx', label: 'OKX' },
  { value: 'bybit', label: 'Bybit' },
  { value: 'bitget', label: 'Bitget' },
] as const;

interface FundingRateBlockProps {
  attrs: FundingRateAttrs;
  onUpdate: (attrs: FundingRateAttrs) => void;
}

export const FundingRateBlock: React.FC<FundingRateBlockProps> = ({ attrs, onUpdate }) => {
  const toggleSymbol = (symbol: string) => {
    const current = attrs.symbols || [];
    const next = current.includes(symbol)
      ? current.filter((s) => s !== symbol)
      : [...current, symbol];
    onUpdate({ ...attrs, symbols: next });
  };

  const toggleExchange = (exchange: string) => {
    const current = attrs.exchanges || [];
    const next = current.includes(exchange as any)
      ? current.filter((e) => e !== exchange)
      : [...current, exchange as FundingRateAttrs['exchanges'][number]];
    onUpdate({ ...attrs, exchanges: next });
  };

  const symbolCount = (attrs.symbols || []).length;
  const exchangeCount = (attrs.exchanges || []).length;

  return (
    <div className="web3-block web3-block--fundingrate">
      <div className="web3-block-header">
        <span className="web3-block-icon" style={{ display: 'inline-flex' }}><AppAnimatedIcon kind="chartLine" size={18} withMotion={false} /></span>
        <span className="web3-block-title">资金费率</span>
      </div>
      <div className="web3-block-config">
        <div className="web3-block-field">
          <label className="web3-block-label">选择币种（可多选）</label>
          <div className="web3-block-metrics">
            {SYMBOLS.map((s) => (
              <button
                key={s.value}
                className={`web3-metric-btn ${(attrs.symbols || []).includes(s.value) ? 'active' : ''}`}
                onClick={() => toggleSymbol(s.value)}
                type="button"
              >
                <span>{s.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="web3-block-field">
          <label className="web3-block-label">选择交易所（可多选）</label>
          <div className="web3-block-metrics">
            {EXCHANGES.map((e) => (
              <button
                key={e.value}
                className={`web3-metric-btn ${(attrs.exchanges || []).includes(e.value as any) ? 'active' : ''}`}
                onClick={() => toggleExchange(e.value)}
                type="button"
              >
                <span>{e.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      {(symbolCount > 0 || exchangeCount > 0) && (
        <div className="web3-block-preview">
          <div className="fundingrate-preview">
            已选 {symbolCount} 个币种 · {exchangeCount} 个交易所
          </div>
        </div>
      )}
    </div>
  );
};
