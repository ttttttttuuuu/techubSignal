import React from 'react';
import { AppAnimatedIcon } from '@/components/icons/AppAnimatedIcon';
import { SymbolSearch } from './SymbolSearch';
import type { YieldCalcAttrs } from '@/types/article';

const PERIODS = [
  { value: '7d', label: '7天' },
  { value: '30d', label: '30天' },
  { value: '90d', label: '90天' },
  { value: '1y', label: '1年' },
] as const;

const STRATEGIES = [
  { value: 'hold', label: '持有' },
  { value: 'dca', label: '定投' },
  { value: 'stake', label: '质押' },
] as const;

interface YieldCalcBlockProps {
  attrs: YieldCalcAttrs;
  onUpdate: (attrs: YieldCalcAttrs) => void;
}

export const YieldCalcBlock: React.FC<YieldCalcBlockProps> = ({ attrs, onUpdate }) => {
  return (
    <div className="web3-block web3-block--yield">
      <div className="web3-block-header">
        <span className="web3-block-icon" style={{ display: 'inline-flex' }}><AppAnimatedIcon kind="cpu" size={18} withMotion={false} /></span>
        <span className="web3-block-title">收益计算器</span>
      </div>
      <div className="web3-block-config">
        <div className="web3-block-config-row">
          <div className="web3-block-field" style={{ flex: 1 }}>
            <label className="web3-block-label">选择代币</label>
            <SymbolSearch
              value={attrs.symbol || ''}
              onChange={(symbol) => onUpdate({ ...attrs, symbol })}
              placeholder="选择代币..."
            />
          </div>
          <div className="web3-block-field" style={{ flex: 1 }}>
            <label className="web3-block-label">投资金额 ($)</label>
            <input
              className="symbol-search-input"
              type="number"
              min={0}
              value={attrs.investment || 0}
              onChange={(e) => onUpdate({ ...attrs, investment: Number(e.target.value) })}
              placeholder="0"
            />
          </div>
        </div>
        <div className="web3-block-field">
          <label className="web3-block-label">投资周期</label>
          <div className="web3-block-options">
            {PERIODS.map((p) => (
              <button
                key={p.value}
                type="button"
                className={`web3-option-btn ${attrs.period === p.value ? 'active' : ''}`}
                onClick={() => onUpdate({ ...attrs, period: p.value })}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <div className="web3-block-field">
          <label className="web3-block-label">投资策略</label>
          <div className="web3-block-options">
            {STRATEGIES.map((s) => (
              <button
                key={s.value}
                type="button"
                className={`web3-option-btn ${attrs.strategy === s.value ? 'active' : ''}`}
                onClick={() => onUpdate({ ...attrs, strategy: s.value })}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      {attrs.symbol && (
        <div className="web3-block-preview">
          <div className="yield-preview">
            <div className="yield-preview-symbol">{attrs.symbol}</div>
            <div className="yield-preview-info">
              <span className="yield-preview-amount">${attrs.investment || 0}</span>
              <span className="yield-preview-period">
                {PERIODS.find((p) => p.value === attrs.period)?.label || '30天'}
              </span>
              <span className="yield-preview-strategy">
                {STRATEGIES.find((s) => s.value === attrs.strategy)?.label || '持有'}
              </span>
            </div>
            <span className="yield-preview-hint">发布后展示收益模拟数据</span>
          </div>
        </div>
      )}
    </div>
  );
};
