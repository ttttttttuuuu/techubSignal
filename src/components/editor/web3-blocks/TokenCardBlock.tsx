import React, { useState } from 'react';
import { AppAnimatedIcon } from '@/components/icons/AppAnimatedIcon';
import { SymbolSearch } from './SymbolSearch';
import type { TokenCardAttrs } from '@/types/article';

const SHOW_FIELDS = [
  { value: 'price', label: '价格' },
  { value: 'change', label: '涨跌幅' },
  { value: 'marketCap', label: '市值' },
  { value: 'volume', label: '成交量' },
  { value: 'highLow', label: '24h高低' },
  { value: 'rank', label: '排名' },
] as const;

interface TokenCardBlockProps {
  attrs: TokenCardAttrs;
  onUpdate: (attrs: TokenCardAttrs) => void;
}

export const TokenCardBlock: React.FC<TokenCardBlockProps> = ({ attrs, onUpdate }) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const toggleShowField = (field: TokenCardAttrs['showFields'] extends (infer T)[] | undefined ? T : never) => {
    const current = attrs.showFields || ['price', 'change', 'marketCap', 'volume', 'highLow', 'rank'];
    const next = current.includes(field)
      ? current.filter((f) => f !== field)
      : [...current, field];
    onUpdate({ ...attrs, showFields: next });
  };

  return (
    <div className="web3-block web3-block--token">
      <div className="web3-block-header">
        <span className="web3-block-icon" style={{ display: 'inline-flex' }}><AppAnimatedIcon kind="coin" size={18} withMotion={false} /></span>
        <span className="web3-block-title">代币行情卡片</span>
      </div>
      <div className="web3-block-config">
        <label className="web3-block-label">选择代币</label>
        <SymbolSearch
          value={attrs.symbol || ''}
          onChange={(symbol) => onUpdate({ ...attrs, symbol })}
        />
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
              <label className="web3-block-label">展示字段（可多选）</label>
              <div className="web3-block-metrics">
                {SHOW_FIELDS.map((f) => (
                  <button
                    key={f.value}
                    className={`web3-metric-btn ${(attrs.showFields || ['price', 'change', 'marketCap', 'volume', 'highLow', 'rank']).includes(f.value) ? 'active' : ''}`}
                    onClick={() => toggleShowField(f.value)}
                    type="button"
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="web3-block-field">
              <label className="web3-block-label">对比代币</label>
              <SymbolSearch
                value={attrs.compareSymbol || ''}
                onChange={(symbol) => onUpdate({ ...attrs, compareSymbol: symbol })}
                placeholder="选择对比代币..."
              />
            </div>
          </div>
        )}
      </div>
      {attrs.symbol && (
        <div className="web3-block-preview">
          <div className="token-preview-card">
            <div className="token-preview-symbol">{attrs.symbol}</div>
            <div className="token-preview-info">
              <span className="token-preview-price">$--</span>
              <span className="token-preview-change">实时数据将在发布后展示</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
