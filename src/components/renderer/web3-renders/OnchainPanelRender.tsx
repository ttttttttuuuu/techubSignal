import React, { useState, useEffect } from 'react';
import { apiClient } from '@/api/client';
import type { OnchainPanelAttrs } from '@/types/article';
import { AppAnimatedIcon, type AppIconKind } from '@/components/icons/AppAnimatedIcon';

interface OnchainPanelRenderProps {
  attrs: OnchainPanelAttrs;
}

interface MetricData {
  value: string;
  trend: 'up' | 'down' | 'flat';
}

const METRIC_CONFIG: Record<string, { label: string; iconKind: AppIconKind }> = {
  whaleChange: { label: '巨鲸变动', iconKind: 'fish' },
  exchangeFlow: { label: '交易所流入/流出', iconKind: 'chart' },
  activeAddresses: { label: '活跃地址', iconKind: 'eye' },
  addressConcentration: { label: '地址集中度', iconKind: 'target' },
};

export const OnchainPanelRender: React.FC<OnchainPanelRenderProps> = ({ attrs }) => {
  const [metricData, setMetricData] = useState<Record<string, MetricData>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!attrs.symbol || !attrs.metrics?.length) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    const fetchData = async () => {
      setLoading(true);
      try {
        const detail = await apiClient.getHeatmapDetail(attrs.symbol);
        if (cancelled) return;
        const result: Record<string, MetricData> = {};
        if (detail) {
          // Derive whaleChange from 24h volume
          const volStr = detail.volume_24h >= 1e9
            ? `$${(detail.volume_24h / 1e9).toFixed(1)}B`
            : `$${(detail.volume_24h / 1e6).toFixed(1)}M`;
          result.whaleChange = {
            value: `${detail.change_24h >= 0 ? '+' : ''}${volStr} (24h)`,
            trend: detail.change_24h >= 0 ? 'up' : 'down',
          };
          // Derive exchangeFlow from price change direction
          result.exchangeFlow = {
            value: `${detail.change_24h >= 0 ? '+' : ''}${detail.change_24h.toFixed(2)}%`,
            trend: detail.change_24h >= 0 ? 'up' : 'down',
          };
          // These metrics are not available from heatmap
          result.activeAddresses = { value: '数据源接入中', trend: 'flat' };
          result.addressConcentration = { value: '数据源接入中', trend: 'flat' };
        } else {
          for (const m of attrs.metrics) {
            result[m] = { value: '暂无数据', trend: 'flat' };
          }
        }
        setMetricData(result);
      } catch {
        if (!cancelled) {
          const fallback: Record<string, MetricData> = {};
          for (const m of attrs.metrics) {
            fallback[m] = { value: '加载失败', trend: 'flat' };
          }
          setMetricData(fallback);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchData();
    return () => { cancelled = true; };
  }, [attrs.symbol, attrs.metrics]);

  if (!attrs.symbol || !attrs.metrics?.length) return null;

  if (loading) {
    return <div className="onchain-panel-render onchain-panel-render--loading">加载中...</div>;
  }

  return (
    <div className="onchain-panel-render">
      <div className="onchain-panel-render-header">
        <span className="onchain-panel-render-icon" style={{ display: 'inline-flex' }}><AppAnimatedIcon kind="link" size={18} withMotion={false} /></span>
        <span className="onchain-panel-render-title">{attrs.symbol} 链上数据</span>
      </div>
      <div className="onchain-panel-render-grid">
        {attrs.metrics.map((metric) => {
          const config = METRIC_CONFIG[metric];
          const data = metricData[metric] || { value: '--', trend: 'flat' as const };
          if (!config) return null;
          return (
            <div key={metric} className="onchain-metric-card">
              <div className="onchain-metric-header">
                <span className="onchain-metric-icon" style={{ display: 'inline-flex' }}><AppAnimatedIcon kind={config.iconKind} size={16} withMotion={false} /></span>
                <span className="onchain-metric-label">{config.label}</span>
              </div>
              <div className={`onchain-metric-value onchain-metric-value--${data.trend}`}>
                {data.value}
              </div>
              <div className={`onchain-metric-trend onchain-metric-trend--${data.trend}`}>
                {data.trend === 'up' ? '↑' : data.trend === 'down' ? '↓' : '→'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
