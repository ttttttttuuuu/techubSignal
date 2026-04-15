import React from 'react';
import type { FearGreedAttrs } from '@/types/article';
import { AppAnimatedIcon } from '@/components/icons/AppAnimatedIcon';

const TIME_RANGES = [
  { value: '7d', label: '7天' },
  { value: '30d', label: '30天' },
  { value: '90d', label: '90天' },
] as const;

interface FearGreedBlockProps {
  attrs: FearGreedAttrs;
  onUpdate: (attrs: FearGreedAttrs) => void;
}

export const FearGreedBlock: React.FC<FearGreedBlockProps> = ({ attrs, onUpdate }) => {
  return (
    <div className="web3-block web3-block--feargreed">
      <div className="web3-block-header">
        <span className="web3-block-icon" style={{ display: 'inline-flex' }}><AppAnimatedIcon kind="cloud" size={18} withMotion={false} /></span>
        <span className="web3-block-title">恐惧贪婪指数</span>
      </div>
      <div className="web3-block-config">
        <div className="web3-block-field">
          <label className="web3-block-label">历史数据</label>
          <div className="web3-block-options">
            <button
              className={`web3-option-btn ${attrs.showHistory ? 'active' : ''}`}
              onClick={() => onUpdate({ ...attrs, showHistory: !attrs.showHistory })}
              type="button"
            >
              {attrs.showHistory ? '显示历史' : '隐藏历史'}
            </button>
          </div>
        </div>
        {attrs.showHistory && (
          <div className="web3-block-field">
            <label className="web3-block-label">时间范围</label>
            <div className="web3-block-options">
              {TIME_RANGES.map((t) => (
                <button
                  key={t.value}
                  className={`web3-option-btn ${attrs.timeRange === t.value ? 'active' : ''}`}
                  onClick={() => onUpdate({ ...attrs, timeRange: t.value })}
                  type="button"
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="web3-block-preview">
        <div className="feargreed-preview">
          <div className="feargreed-preview-label">恐惧贪婪指数</div>
          <div className="feargreed-preview-gauge">
            <span className="feargreed-preview-value">--</span>
          </div>
          {attrs.showHistory && attrs.timeRange && (
            <div className="feargreed-preview-range">
              历史范围：{TIME_RANGES.find((t) => t.value === attrs.timeRange)?.label || '7天'}
            </div>
          )}
          <div className="feargreed-preview-hint">发布后展示实时数据</div>
        </div>
      </div>
    </div>
  );
};
