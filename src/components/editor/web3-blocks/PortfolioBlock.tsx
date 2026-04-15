import React from 'react';
import { AppAnimatedIcon } from '@/components/icons/AppAnimatedIcon';
import { SymbolSearch } from './SymbolSearch';
import type { PortfolioAttrs, PortfolioPosition } from '@/types/article';

const MAX_POSITIONS = 10;

const defaultPosition = (): PortfolioPosition => ({
  symbol: '',
  weight: 0,
  direction: 'long',
});

interface PortfolioBlockProps {
  attrs: PortfolioAttrs;
  onUpdate: (attrs: PortfolioAttrs) => void;
}

export const PortfolioBlock: React.FC<PortfolioBlockProps> = ({ attrs, onUpdate }) => {
  const positions = attrs.positions || [];

  const updatePosition = (index: number, patch: Partial<PortfolioPosition>) => {
    const next = positions.map((p, i) => (i === index ? { ...p, ...patch } : p));
    onUpdate({ ...attrs, positions: next });
  };

  const addPosition = () => {
    if (positions.length >= MAX_POSITIONS) return;
    onUpdate({ ...attrs, positions: [...positions, defaultPosition()] });
  };

  const removePosition = (index: number) => {
    onUpdate({ ...attrs, positions: positions.filter((_, i) => i !== index) });
  };

  return (
    <div className="web3-block web3-block--portfolio">
      <div className="web3-block-header">
        <span className="web3-block-icon" style={{ display: 'inline-flex' }}><AppAnimatedIcon kind="target" size={18} withMotion={false} /></span>
        <span className="web3-block-title">持仓展示</span>
      </div>
      <div className="web3-block-config">
        <label className="web3-block-label">持仓列表</label>
        {positions.map((pos, index) => (
          <div key={index} className="web3-block-config-row" style={{ alignItems: 'flex-end', gap: 8, marginBottom: 8 }}>
            <div className="web3-block-field" style={{ flex: 2 }}>
              {index === 0 && <label className="web3-block-label">代币</label>}
              <SymbolSearch
                value={pos.symbol}
                onChange={(symbol) => updatePosition(index, { symbol })}
                placeholder="选择代币..."
              />
            </div>
            <div className="web3-block-field" style={{ flex: 1 }}>
              {index === 0 && <label className="web3-block-label">权重 %</label>}
              <input
                className="symbol-search-input"
                type="number"
                min={0}
                max={100}
                value={pos.weight}
                onChange={(e) => updatePosition(index, { weight: Number(e.target.value) })}
                placeholder="0"
              />
            </div>
            <div className="web3-block-field">
              {index === 0 && <label className="web3-block-label">方向</label>}
              <div className="web3-block-options">
                <button
                  type="button"
                  className={`web3-option-btn ${pos.direction === 'long' ? 'active' : ''}`}
                  onClick={() => updatePosition(index, { direction: 'long' })}
                >
                  做多
                </button>
                <button
                  type="button"
                  className={`web3-option-btn ${pos.direction === 'short' ? 'active' : ''}`}
                  onClick={() => updatePosition(index, { direction: 'short' })}
                >
                  做空
                </button>
              </div>
            </div>
            <button
              type="button"
              className="web3-option-btn"
              onClick={() => removePosition(index)}
              style={{ marginBottom: 2 }}
            >
              ✕
            </button>
          </div>
        ))}
        {positions.length < MAX_POSITIONS && (
          <button type="button" className="web3-option-btn" onClick={addPosition}>
            + 添加持仓
          </button>
        )}
      </div>
      {positions.some((p) => p.symbol) && (
        <div className="web3-block-preview">
          <div className="portfolio-preview">
            {positions
              .filter((p) => p.symbol)
              .map((p, i) => (
                <div key={i} className="portfolio-preview-item">
                  <span className="portfolio-preview-symbol">{p.symbol}</span>
                  <span className="portfolio-preview-weight">{p.weight}%</span>
                  <span
                    className="portfolio-preview-direction"
                    style={{ color: p.direction === 'long' ? '#22c55e' : '#ef4444' }}
                  >
                    {p.direction === 'long' ? '做多' : '做空'}
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};
