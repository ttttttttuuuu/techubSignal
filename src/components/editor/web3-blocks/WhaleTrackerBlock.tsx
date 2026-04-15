import React from 'react';
import type { WhaleTrackerAttrs } from '@/types/article';
import { AppAnimatedIcon } from '@/components/icons/AppAnimatedIcon';

const CHAINS = [
  { value: 'ethereum', label: 'Ethereum' },
  { value: 'bsc', label: 'BSC' },
  { value: 'polygon', label: 'Polygon' },
  { value: 'arbitrum', label: 'Arbitrum' },
  { value: 'solana', label: 'Solana' },
] as const;

const TIMEFRAMES = [
  { value: '1h', label: '1小时' },
  { value: '24h', label: '24小时' },
  { value: '7d', label: '7天' },
] as const;

const SHOW_TYPES = [
  { value: 'all', label: '全部' },
  { value: 'transfer', label: '转账' },
  { value: 'swap', label: '交换' },
  { value: 'bridge', label: '跨链' },
] as const;

interface WhaleTrackerBlockProps {
  attrs: WhaleTrackerAttrs;
  onUpdate: (attrs: WhaleTrackerAttrs) => void;
}

export const WhaleTrackerBlock: React.FC<WhaleTrackerBlockProps> = ({ attrs, onUpdate }) => {
  const chainLabel = CHAINS.find((c) => c.value === attrs.chain)?.label || '--';
  const timeframeLabel = TIMEFRAMES.find((t) => t.value === attrs.timeframe)?.label || '--';
  const typeLabel = SHOW_TYPES.find((t) => t.value === attrs.showType)?.label || '全部';

  return (
    <div className="web3-block web3-block--whale">
      <div className="web3-block-header">
        <span className="web3-block-icon" style={{ display: 'inline-flex' }}><AppAnimatedIcon kind="fish" size={18} withMotion={false} /></span>
        <span className="web3-block-title">巨鲸追踪</span>
      </div>
      <div className="web3-block-config">
        <div className="web3-block-field">
          <label className="web3-block-label">链</label>
          <div className="web3-block-options">
            {CHAINS.map((c) => (
              <button
                key={c.value}
                className={`web3-option-btn ${attrs.chain === c.value ? 'active' : ''}`}
                onClick={() => onUpdate({ ...attrs, chain: c.value })}
                type="button"
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
        <div className="web3-block-field">
          <label className="web3-block-label">最小金额 (USD)</label>
          <div className="web3-block-options">
            <span style={{ lineHeight: '32px', marginRight: 4, fontWeight: 600 }}>$</span>
            <input
              className="symbol-search-input"
              type="number"
              value={attrs.minAmount || ''}
              onChange={(e) => onUpdate({ ...attrs, minAmount: Number(e.target.value) || 0 })}
              placeholder="最小金额 (USD)"
              min={0}
              style={{ flex: 1 }}
            />
          </div>
        </div>
        <div className="web3-block-field">
          <label className="web3-block-label">时间范围</label>
          <div className="web3-block-options">
            {TIMEFRAMES.map((t) => (
              <button
                key={t.value}
                className={`web3-option-btn ${attrs.timeframe === t.value ? 'active' : ''}`}
                onClick={() => onUpdate({ ...attrs, timeframe: t.value })}
                type="button"
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div className="web3-block-field">
          <label className="web3-block-label">类型筛选</label>
          <div className="web3-block-options">
            {SHOW_TYPES.map((t) => (
              <button
                key={t.value}
                className={`web3-option-btn ${attrs.showType === t.value ? 'active' : ''}`}
                onClick={() => onUpdate({ ...attrs, showType: t.value })}
                type="button"
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="web3-block-preview">
        <div className="whale-preview">
          <span className="whale-preview-chain">{chainLabel}</span>
          <span className="whale-preview-separator">·</span>
          <span className="whale-preview-amount">≥ ${attrs.minAmount ? attrs.minAmount.toLocaleString() : '--'}</span>
          <span className="whale-preview-separator">·</span>
          <span className="whale-preview-timeframe">{timeframeLabel}</span>
          <span className="whale-preview-separator">·</span>
          <span className="whale-preview-type">{typeLabel}</span>
        </div>
      </div>
    </div>
  );
};
