import React, { useState, useEffect } from 'react';
import type { SignalCardAttrs, Signal } from '@/types/article';
import { apiClient } from '@/api/client';

interface SignalCardRenderProps {
  attrs: SignalCardAttrs;
}

const DIMENSION_LABELS: Record<string, string> = {
  onchain: '链上',
  derivatives: '衍生品',
  sentiment: '情绪',
  prediction: '预测',
  funding: '资金费率',
  liquidation: '清算',
};

export const SignalCardRender: React.FC<SignalCardRenderProps> = ({ attrs }) => {
  const [signal, setSignal] = useState<Signal | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!attrs.signalId) return;
    setLoading(true);
    // Try to find the signal by pair name
    apiClient.getSignals({ page: 1, limit: 50 })
      .then((res) => {
        const found = res.data.find((s) => s.pair === attrs.signalId || s.id === attrs.signalId);
        setSignal(found || null);
      })
      .catch(() => setSignal(null))
      .finally(() => setLoading(false));
  }, [attrs.signalId]);

  if (loading) {
    return (
      <div className="signal-card-render signal-card-render--loading">
        <span>加载信号 {attrs.signalId}...</span>
      </div>
    );
  }

  if (!signal) {
    // Render a placeholder with the pair name
    return (
      <div className="signal-card-render signal-card-render--empty">
        <div className="signal-card-render-pair">{attrs.signalId}</div>
        <span>信号数据暂不可用</span>
      </div>
    );
  }

  const sentimentColor = signal.sentiment === 'bullish' ? 'var(--green)' : signal.sentiment === 'bearish' ? 'var(--red)' : 'var(--amber)';
  const sentimentLabel = signal.sentiment === 'bullish' ? '看多' : signal.sentiment === 'bearish' ? '看空' : '中性';

  return (
    <div className="signal-card-render">
      <div className="signal-card-render-top">
        <span className="signal-card-render-pair">{signal.pair}</span>
        <span className="signal-card-render-sentiment" style={{ color: sentimentColor }}>
          {sentimentLabel}
        </span>
      </div>
      <div className="signal-card-render-score">
        <div className="signal-score-ring" style={{ '--score-pct': `${signal.score}%` } as React.CSSProperties}>
          <span className="signal-score-value">{signal.score}</span>
        </div>
      </div>
      <div className="signal-card-render-dims">
        {Object.entries(signal.dimensions).map(([key, val]) => (
          <div key={key} className="signal-dim-item">
            <span className="signal-dim-label">{DIMENSION_LABELS[key] || key}</span>
            <div className="signal-dim-bar">
              <div className="signal-dim-bar-fill" style={{ width: `${val}%` }} />
            </div>
            <span className="signal-dim-value">{val}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
