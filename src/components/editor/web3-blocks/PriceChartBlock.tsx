import React, { useState } from 'react';
import { AppAnimatedIcon } from '@/components/icons/AppAnimatedIcon';
import { SymbolSearch } from './SymbolSearch';
import type { PriceChartAttrs } from '@/types/article';

const INTERVALS = [
  { value: '1h', label: '1小时' },
  { value: '4h', label: '4小时' },
  { value: '1d', label: '1天' },
  { value: '1w', label: '1周' },
] as const;

const CHART_TYPES = [
  { value: 'candlestick', label: 'K线' },
  { value: 'line', label: '折线' },
  { value: 'area', label: '面积' },
] as const;

interface PriceChartBlockProps {
  attrs: PriceChartAttrs;
  onUpdate: (attrs: PriceChartAttrs) => void;
}

export const PriceChartBlock: React.FC<PriceChartBlockProps> = ({ attrs, onUpdate }) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  return (
    <div className="web3-block web3-block--chart">
      <div className="web3-block-header">
        <span className="web3-block-icon" style={{ display: 'inline-flex' }}><AppAnimatedIcon kind="trendUp" size={18} withMotion={false} /></span>
        <span className="web3-block-title">K线/价格图表</span>
      </div>
      <div className="web3-block-config">
        <div className="web3-block-config-row">
          <div className="web3-block-field">
            <label className="web3-block-label">交易对</label>
            <SymbolSearch
              value={attrs.symbol || ''}
              onChange={(symbol) => onUpdate({ ...attrs, symbol })}
              placeholder="选择代币..."
            />
          </div>
          <div className="web3-block-field">
            <label className="web3-block-label">周期</label>
            <div className="web3-block-options">
              {INTERVALS.map((i) => (
                <button
                  key={i.value}
                  className={`web3-option-btn ${attrs.interval === i.value ? 'active' : ''}`}
                  onClick={() => onUpdate({ ...attrs, interval: i.value })}
                  type="button"
                >
                  {i.label}
                </button>
              ))}
            </div>
          </div>
          <div className="web3-block-field">
            <label className="web3-block-label">图表类型</label>
            <div className="web3-block-options">
              {CHART_TYPES.map((c) => (
                <button
                  key={c.value}
                  className={`web3-option-btn ${attrs.chartType === c.value ? 'active' : ''}`}
                  onClick={() => onUpdate({ ...attrs, chartType: c.value })}
                  type="button"
                >
                  {c.label}
                </button>
              ))}
            </div>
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
              <label className="web3-block-label">图表高度</label>
              <div className="web3-block-options">
                {([{ value: 'small', label: '小' }, { value: 'medium', label: '中' }, { value: 'large', label: '大' }] as const).map((h) => (
                  <button
                    key={h.value}
                    className={`web3-option-btn ${(attrs.height || 'medium') === h.value ? 'active' : ''}`}
                    onClick={() => onUpdate({ ...attrs, height: h.value })}
                    type="button"
                  >
                    {h.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="web3-block-field">
              <label className="web3-block-label">成交量</label>
              <button
                className={`web3-option-btn ${attrs.showVolume ? 'active' : ''}`}
                onClick={() => onUpdate({ ...attrs, showVolume: !attrs.showVolume })}
                type="button"
              >
                {attrs.showVolume ? '隐藏成交量' : '显示成交量'}
              </button>
            </div>
            <div className="web3-block-field">
              <label className="web3-block-label">均线</label>
              <button
                className={`web3-option-btn ${attrs.showMA ? 'active' : ''}`}
                onClick={() => onUpdate({ ...attrs, showMA: !attrs.showMA })}
                type="button"
              >
                {attrs.showMA ? '隐藏均线' : '显示均线'}
              </button>
            </div>
            <div className="web3-block-field">
              <label className="web3-block-label">时间范围</label>
              <div className="web3-block-options">
                {([{ value: '7d', label: '7天' }, { value: '30d', label: '30天' }, { value: '90d', label: '90天' }, { value: '1y', label: '1年' }] as const).map((t) => (
                  <button
                    key={t.value}
                    className={`web3-option-btn ${(attrs.timeRange || '30d') === t.value ? 'active' : ''}`}
                    onClick={() => onUpdate({ ...attrs, timeRange: t.value })}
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
      {attrs.symbol && (
        <div className="web3-block-preview web3-block-preview--chart">
          <div className="chart-placeholder">
            <span className="chart-placeholder-icon" style={{ display: 'inline-flex' }}><AppAnimatedIcon kind="chart" size={20} withMotion={false} /></span>
            <span>{attrs.symbol}/USDT · {attrs.interval || '1d'} · {attrs.chartType === 'candlestick' ? 'K线' : attrs.chartType === 'line' ? '折线' : '面积'}</span>
            <span className="chart-placeholder-hint">发布后展示实时图表</span>
          </div>
        </div>
      )}
    </div>
  );
};
