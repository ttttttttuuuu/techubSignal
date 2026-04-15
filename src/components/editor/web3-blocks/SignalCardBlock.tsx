import React, { useState } from 'react';
import type { SignalCardAttrs } from '@/types/article';
import { AppAnimatedIcon } from '@/components/icons/AppAnimatedIcon';

// Mock signal pairs for selection (matches existing platform signals)
const SIGNAL_PAIRS = ['BTC/USDT', 'ETH/USDT', 'SOL/USDT', 'BNB/USDT', 'ARB/USDT', 'TON/USDT', 'XRP/USDT', 'AVAX/USDT', 'LINK/USDT', 'DOGE/USDT', 'OP/USDT', 'INJ/USDT'];

interface SignalCardBlockProps {
  attrs: SignalCardAttrs;
  onUpdate: (attrs: SignalCardAttrs) => void;
}

const SHOW_DIMENSIONS = [
  { value: 'onchain', label: '链上' },
  { value: 'derivatives', label: '衍生品' },
  { value: 'sentiment', label: '情绪' },
  { value: 'prediction', label: '预测' },
  { value: 'funding', label: '资金' },
  { value: 'liquidation', label: '清算' },
] as const;

export const SignalCardBlock: React.FC<SignalCardBlockProps> = ({ attrs, onUpdate }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const filtered = SIGNAL_PAIRS.filter((p) =>
    p.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="web3-block web3-block--signal">
      <div className="web3-block-header">
        <span className="web3-block-icon" style={{ display: 'inline-flex' }}><AppAnimatedIcon kind="chart" size={18} withMotion={false} /></span>
        <span className="web3-block-title">交易信号卡片</span>
      </div>
      <div className="web3-block-config">
        <label className="web3-block-label">选择交易信号</label>
        <input
          className="symbol-search-input"
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="搜索交易对..."
        />
        <div className="signal-pair-grid">
          {filtered.map((pair) => (
            <button
              key={pair}
              className={`signal-pair-btn ${attrs.signalId === pair ? 'active' : ''}`}
              onClick={() => onUpdate({ signalId: pair })}
              type="button"
            >
              {pair}
            </button>
          ))}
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
              <label className="web3-block-label">展示维度（可多选）</label>
              <div className="web3-block-metrics">
                {SHOW_DIMENSIONS.map((d) => {
                  const current = attrs.showDimensions || ['onchain', 'derivatives', 'sentiment', 'prediction', 'funding', 'liquidation'];
                  return (
                    <button
                      key={d.value}
                      className={`web3-metric-btn ${current.includes(d.value) ? 'active' : ''}`}
                      onClick={() => {
                        const next = current.includes(d.value)
                          ? current.filter((v) => v !== d.value)
                          : [...current, d.value as SignalCardAttrs['showDimensions'] extends (infer T)[] | undefined ? T : never];
                        onUpdate({ ...attrs, showDimensions: next as SignalCardAttrs['showDimensions'] });
                      }}
                      type="button"
                    >
                      {d.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="web3-block-field">
              <label className="web3-block-label">布局</label>
              <div className="web3-block-options">
                {([{ value: 'card', label: '卡片' }, { value: 'detailed', label: '详细' }] as const).map((l) => (
                  <button
                    key={l.value}
                    className={`web3-option-btn ${(attrs.layout || 'card') === l.value ? 'active' : ''}`}
                    onClick={() => onUpdate({ ...attrs, layout: l.value })}
                    type="button"
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      {attrs.signalId && (
        <div className="web3-block-preview">
          <div className="signal-preview-card">
            <div className="signal-preview-pair">{attrs.signalId}</div>
            <div className="signal-preview-score">
              <span className="signal-preview-label">综合评分</span>
              <span className="signal-preview-value">--</span>
            </div>
            <div className="signal-preview-dims">
              {['链上', '衍生品', '情绪', '预测', '资金费率', '清算'].map((d) => (
                <span key={d} className="signal-preview-dim">{d}: --</span>
              ))}
            </div>
            <span className="signal-preview-hint">发布后展示实时信号数据</span>
          </div>
        </div>
      )}
    </div>
  );
};
