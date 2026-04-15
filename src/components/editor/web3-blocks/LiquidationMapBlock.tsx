import React from 'react';
import { AppAnimatedIcon } from '@/components/icons/AppAnimatedIcon';
import { SymbolSearch } from './SymbolSearch';
import type { LiquidationMapAttrs } from '@/types/article';

const RANGES = [
  { value: '5%', label: '±5%' },
  { value: '10%', label: '±10%' },
  { value: '20%', label: '±20%' },
] as const;

interface LiquidationMapBlockProps {
  attrs: LiquidationMapAttrs;
  onUpdate: (attrs: LiquidationMapAttrs) => void;
}

export const LiquidationMapBlock: React.FC<LiquidationMapBlockProps> = ({ attrs, onUpdate }) => {
  return (
    <div className="web3-block web3-block--liquidation">
      <div className="web3-block-header">
        <span className="web3-block-icon" style={{ display: 'inline-flex' }}><AppAnimatedIcon kind="earth" size={18} withMotion={false} /></span>
        <span className="web3-block-title">清算地图</span>
      </div>
      <div className="web3-block-config">
        <div className="web3-block-config-row">
          <div className="web3-block-field">
            <label className="web3-block-label">选择代币</label>
            <SymbolSearch
              value={attrs.symbol || ''}
              onChange={(symbol) => onUpdate({ ...attrs, symbol })}
              placeholder="搜索代币..."
            />
          </div>
          <div className="web3-block-field">
            <label className="web3-block-label">价格范围</label>
            <div className="web3-block-options">
              {RANGES.map((r) => (
                <button
                  key={r.value}
                  className={`web3-option-btn ${attrs.range === r.value ? 'active' : ''}`}
                  onClick={() => onUpdate({ ...attrs, range: r.value })}
                  type="button"
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
          <div className="web3-block-field">
            <label className="web3-block-label">清算量显示</label>
            <div className="web3-block-options">
              <button
                className={`web3-option-btn ${attrs.showVolume ? 'active' : ''}`}
                onClick={() => onUpdate({ ...attrs, showVolume: !attrs.showVolume })}
                type="button"
              >
                {attrs.showVolume ? '显示清算量' : '隐藏清算量'}
              </button>
            </div>
          </div>
        </div>
      </div>
      {attrs.symbol && (
        <div className="web3-block-preview">
          <div className="liquidation-preview">
            <span className="liquidation-preview-symbol">{attrs.symbol}</span>
            <span className="liquidation-preview-range">范围 {RANGES.find((r) => r.value === attrs.range)?.label || '±10%'}</span>
            <span className="liquidation-preview-volume">{attrs.showVolume ? '显示清算量' : '隐藏清算量'}</span>
            <span className="liquidation-preview-hint">发布后展示实时清算数据</span>
          </div>
        </div>
      )}
    </div>
  );
};
