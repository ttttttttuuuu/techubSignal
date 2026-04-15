import React from 'react';
import type { ContractInfoAttrs } from '@/types/article';
import { AppAnimatedIcon } from '@/components/icons/AppAnimatedIcon';

const CHAINS = [
  { value: 'ethereum', label: 'Ethereum' },
  { value: 'bsc', label: 'BSC' },
  { value: 'polygon', label: 'Polygon' },
  { value: 'arbitrum', label: 'Arbitrum' },
  { value: 'solana', label: 'Solana' },
] as const;

const METRICS = [
  { value: 'tvl', label: 'TVL' },
  { value: 'holders', label: '持有者' },
  { value: 'txCount', label: '交易数' },
  { value: 'auditStatus', label: '审计状态' },
] as const;

interface ContractInfoBlockProps {
  attrs: ContractInfoAttrs;
  onUpdate: (attrs: ContractInfoAttrs) => void;
}

export const ContractInfoBlock: React.FC<ContractInfoBlockProps> = ({ attrs, onUpdate }) => {
  const toggleMetric = (metric: string) => {
    const current = attrs.showMetrics || [];
    const next = current.includes(metric as any)
      ? current.filter((m) => m !== metric)
      : [...current, metric as ContractInfoAttrs['showMetrics'] extends (infer U)[] | undefined ? U : never];
    onUpdate({ ...attrs, showMetrics: next as ContractInfoAttrs['showMetrics'] });
  };

  const truncateAddress = (addr: string) => {
    if (!addr || addr.length <= 12) return addr;
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <div className="web3-block web3-block--contract">
      <div className="web3-block-header">
        <span className="web3-block-icon" style={{ display: 'inline-flex' }}><AppAnimatedIcon kind="file" size={18} withMotion={false} /></span>
        <span className="web3-block-title">合约信息</span>
      </div>
      <div className="web3-block-config">
        <div className="web3-block-field">
          <label className="web3-block-label">链</label>
          <div className="web3-block-options">
            {CHAINS.map((c) => (
              <button
                key={c.value}
                type="button"
                className={`web3-option-btn ${attrs.chain === c.value ? 'active' : ''}`}
                onClick={() => onUpdate({ ...attrs, chain: c.value })}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
        <div className="web3-block-field">
          <label className="web3-block-label">合约地址</label>
          <input
            className="symbol-search-input"
            type="text"
            value={attrs.address || ''}
            onChange={(e) => onUpdate({ ...attrs, address: e.target.value })}
            placeholder="0x..."
          />
        </div>
        <div className="web3-block-field">
          <label className="web3-block-label">展示指标（可多选）</label>
          <div className="web3-block-metrics">
            {METRICS.map((m) => (
              <button
                key={m.value}
                type="button"
                className={`web3-metric-btn ${(attrs.showMetrics || []).includes(m.value as any) ? 'active' : ''}`}
                onClick={() => toggleMetric(m.value)}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      {attrs.address && (
        <div className="web3-block-preview">
          <div className="contract-preview">
            <div className="contract-preview-chain">
              {CHAINS.find((c) => c.value === attrs.chain)?.label || 'Ethereum'}
            </div>
            <div className="contract-preview-address">{truncateAddress(attrs.address)}</div>
            {(attrs.showMetrics || []).length > 0 && (
              <div className="contract-preview-metrics">
                {(attrs.showMetrics || []).map((m) => {
                  const info = METRICS.find((x) => x.value === m);
                  return (
                    <span key={m} className="contract-preview-metric">{info?.label}: --</span>
                  );
                })}
              </div>
            )}
            <span className="contract-preview-hint">发布后展示实时合约数据</span>
          </div>
        </div>
      )}
    </div>
  );
};
