import React, { useState, useEffect } from 'react';
import type { FearGreedAttrs } from '@/types/article';
import { apiBaseUrl } from '@/lib/apiBase';

interface FearGreedRenderProps {
  attrs: FearGreedAttrs;
}

interface FearGreedData {
  value: number;
  label: string;
  color: string;
  history: { label: string; value: number }[];
}

interface FearGreedApiItem {
  value: number
  label?: string
  timestamp?: number
}

function getLabel(value: number): string {
  if (value < 25) return '极度恐惧';
  if (value < 45) return '恐惧';
  if (value < 55) return '中性';
  if (value < 75) return '贪婪';
  return '极度贪婪';
}

function getColor(value: number): string {
  if (value < 25) return '#e74c3c';
  if (value < 45) return '#e67e22';
  if (value < 55) return '#f1c40f';
  if (value < 75) return '#2ecc71';
  return '#27ae60';
}

export const FearGreedRender: React.FC<FearGreedRenderProps> = ({ attrs }) => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<FearGreedData | null>(null);

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      setLoading(true);
      try {
        const days = attrs.showHistory ? (attrs.timeRange === '7d' ? 7 : attrs.timeRange === '30d' ? 30 : 90) : 1;
        const res = await fetch(`${apiBaseUrl()}/market/fear-greed?days=${days}`);
        if (!res.ok) throw new Error(`API error: ${res.status}`);
        const raw = (await res.json()) as FearGreedApiItem[]
        if (cancelled) return
        const current = raw[0]
        const history = raw.slice(1).map((item) => ({
          label: item.label || new Date(item.timestamp ?? 0).toLocaleDateString('zh-CN'),
          value: item.value,
        }))
        setData({
          value: current.value,
          label: getLabel(current.value),
          color: getColor(current.value),
          history,
        });
      } catch {
        // On error, show fallback empty state
        if (!cancelled) setData(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchData();
    return () => { cancelled = true; };
  }, [attrs.timeRange, attrs.showHistory]);

  if (loading) {
    return <div className="fear-greed-render fear-greed-render--loading">加载中...</div>;
  }

  if (!data) {
    return <div className="fear-greed-render fear-greed-render--empty">暂无数据</div>;
  }

  return (
    <div className="fear-greed-render">
      <div className="fear-greed-render-title">{attrs.title || '恐惧贪婪指数'}</div>

      <div className="fear-greed-render-gauge">
        <div className="fear-greed-render-value" style={{ color: data.color }}>
          {data.value}
        </div>
        <div className="fear-greed-render-label" style={{ color: data.color }}>
          {data.label}
        </div>
      </div>

      <div className="fear-greed-render-bar">
        <div
          className="fear-greed-render-bar-track"
          style={{ background: 'linear-gradient(to right, #e74c3c, #e67e22, #f1c40f, #2ecc71, #27ae60)' }}
        >
          <div
            className="fear-greed-render-bar-indicator"
            style={{ left: `${data.value}%` }}
          />
        </div>
        <div className="fear-greed-render-bar-labels">
          <span>极度恐惧</span>
          <span>中性</span>
          <span>极度贪婪</span>
        </div>
      </div>

      {attrs.showHistory && (
        <div className="fear-greed-render-history">
          {data.history.map((item, i) => (
            <span key={i} className="fear-greed-render-history-item">
              {item.label}: <strong style={{ color: getColor(item.value) }}>{item.value}</strong>
              {i < data.history.length - 1 && ' · '}
            </span>
          ))}
        </div>
      )}

      {attrs.description && (
        <div className="fear-greed-render-desc">{attrs.description}</div>
      )}
    </div>
  );
};
