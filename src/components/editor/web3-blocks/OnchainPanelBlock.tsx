import React, { useState } from 'react';
import { SymbolSearch } from './SymbolSearch';
import type { OnchainPanelAttrs } from '@/types/article';
import { AppAnimatedIcon, type AppIconKind } from '@/components/icons/AppAnimatedIcon';

const METRICS = [
  { value: 'whaleChange', label: '巨鲸变动', kind: 'fish' as AppIconKind },
  { value: 'exchangeFlow', label: '交易所流入/流出', kind: 'coin' as AppIconKind },
  { value: 'activeAddresses', label: '活跃地址', kind: 'activity' as AppIconKind },
  { value: 'addressConcentration', label: '地址集中度', kind: 'target' as AppIconKind },
] as const;

interface OnchainPanelBlockProps {
  attrs: OnchainPanelAttrs;
  onUpdate: (attrs: OnchainPanelAttrs) => void;
}

export const OnchainPanelBlock: React.FC<OnchainPanelBlockProps> = ({ attrs, onUpdate }) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const toggleMetric = (metric: string) => {
    const current = attrs.metrics || [];
    const next = current.includes(metric as any)
      ? current.filter((m) => m !== metric)
      : [...current, metric as OnchainPanelAttrs['metrics'][number]];
    onUpdate({ ...attrs, metrics: next });
  };

  return (
    <div className="web3-block web3-block--onchain">
      <div className="web3-block-header">
        <span className="web3-block-icon" style={{ display: 'inline-flex' }}>
          <AppAnimatedIcon kind="link" size={18} withMotion={false} />
        </span>
        <span className="web3-block-title">链上数据面板</span>
      </div>
      <div className="web3-block-config">
        <div className="web3-block-field">
          <label className="web3-block-label">选择代币</label>
          <SymbolSearch
            value={attrs.symbol || ''}
            onChange={(symbol) => onUpdate({ ...attrs, symbol })}
          />
        </div>
        <div className="web3-block-field">
          <label className="web3-block-label">展示指标（可多选）</label>
          <div className="web3-block-metrics">
            {METRICS.map((m) => (
              <button
                key={m.value}
                className={`web3-metric-btn ${(attrs.metrics || []).includes(m.value as any) ? 'active' : ''}`}
                onClick={() => toggleMetric(m.value)}
                type="button"
              >
                <span style={{ display: 'inline-flex' }}><AppAnimatedIcon kind={m.kind} size={14} withMotion={false} /></span>
                <span>{m.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="web3-block-advanced">
        <button
          className="web3-block-advanced-toggle"
          onClick={() => setShowAdvanced(!showAdvanced)}
          type="button"
        >
          {showAdvanced ? '▼' : '▶'} 高级设置
        </button>
        {showAdvanced && (
          <div className="web3-block-advanced-panel">
            <div className="web3-block-field">
              <label className="web3-block-label">自定义标题</label>
              <input
                className="web3-block-input"
                type="text"
                value={attrs.title || ''}
                onChange={(e) => onUpdate({ ...attrs, title: e.target.value })}
                placeholder="默认标题"
              />
            </div>
            <div className="web3-block-field">
              <label className="web3-block-label">描述</label>
              <input
                className="web3-block-input"
                type="text"
                value={attrs.description || ''}
                onChange={(e) => onUpdate({ ...attrs, description: e.target.value })}
                placeholder="添加描述..."
              />
            </div>
            <div className="web3-block-field">
              <label className="web3-block-label">布局</label>
              <div className="web3-block-options">
                {([{ value: 'grid', label: '网格' }, { value: 'list', label: '列表' }] as const).map((l) => (
                  <button
                    key={l.value}
                    className={`web3-option-btn ${(attrs.layout || 'grid') === l.value ? 'active' : ''}`}
                    onClick={() => onUpdate({ ...attrs, layout: l.value })}
                    type="button"
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="web3-block-field">
              <label className="web3-block-label">时间范围</label>
              <div className="web3-block-options">
                {([{ value: '24h', label: '24小时' }, { value: '7d', label: '7天' }, { value: '30d', label: '30天' }] as const).map((t) => (
                  <button
                    key={t.value}
                    className={`web3-option-btn ${(attrs.timeframe || '24h') === t.value ? 'active' : ''}`}
                    onClick={() => onUpdate({ ...attrs, timeframe: t.value })}
                    type="button"
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      {attrs.symbol && (attrs.metrics || []).length > 0 && (
        <div className="web3-block-preview">
          <div className="onchain-preview">
            {(attrs.metrics || []).map((m) => {
              const info = METRICS.find((x) => x.value === m);
              return (
                <div key={m} className="onchain-preview-item">
                  <span className="onchain-preview-icon">
                    {info ? <AppAnimatedIcon kind={info.kind} size={14} withMotion={false} /> : null}
                  </span>
                  <span className="onchain-preview-label">{info?.label}</span>
                  <span className="onchain-preview-value">--</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
