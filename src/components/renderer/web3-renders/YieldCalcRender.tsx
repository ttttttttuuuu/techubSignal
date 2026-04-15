import React, { useState, useEffect } from 'react';
import type { YieldCalcAttrs } from '@/types/article';

interface YieldCalcRenderProps {
  attrs: YieldCalcAttrs;
}

interface YieldResult {
  expectedReturn: number;
  returnRate: number;
  finalValue: number;
  periodLabel: string;
  strategyLabel: string;
}

const PERIOD_LABELS: Record<string, string> = {
  '7d': '7 天',
  '30d': '30 天',
  '90d': '90 天',
  '1y': '1 年',
};

const STRATEGY_LABELS: Record<string, string> = {
  hold: '持有',
  dca: '定投',
  stake: '质押',
};

const PERIOD_MULTIPLIERS: Record<string, number> = {
  '7d': 7 / 365,
  '30d': 30 / 365,
  '90d': 90 / 365,
  '1y': 1,
};

export const YieldCalcRender: React.FC<YieldCalcRenderProps> = ({ attrs }) => {
  const [result, setResult] = useState<YieldResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!attrs.symbol) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const timer = setTimeout(() => {
      const strategy = attrs.strategy || 'hold';
      const period = attrs.period || '30d';
      const investment = attrs.investment || 0;
      const periodMul = PERIOD_MULTIPLIERS[period] || 1;

      let annualRate: number;
      if (strategy === 'hold') {
        annualRate = 0.05 + Math.random() * 0.25;
      } else if (strategy === 'dca') {
        annualRate = 0.10 + Math.random() * 0.15;
      } else {
        annualRate = 0.08 + Math.random() * 0.07;
      }

      const returnRate = annualRate * periodMul;
      const expectedReturn = investment * returnRate;
      const finalValue = investment + expectedReturn;

      setResult({
        expectedReturn: parseFloat(expectedReturn.toFixed(2)),
        returnRate: parseFloat((returnRate * 100).toFixed(2)),
        finalValue: parseFloat(finalValue.toFixed(2)),
        periodLabel: PERIOD_LABELS[period] || period,
        strategyLabel: STRATEGY_LABELS[strategy] || strategy,
      });
      setLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [attrs.symbol, attrs.investment, attrs.period, attrs.strategy]);

  if (loading) {
    return (
      <div className="yield-calc-render yield-calc-render--loading">
        <span>{attrs.title || '收益计算'}</span>
        <span>加载中...</span>
      </div>
    );
  }

  if (!attrs.symbol) {
    return (
      <div className="yield-calc-render yield-calc-render--empty">
        <span>请选择代币</span>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="yield-calc-render yield-calc-render--empty">
        <span>暂无计算结果</span>
      </div>
    );
  }

  const investment = attrs.investment || 0;
  const barTotal = result.finalValue > 0 ? result.finalValue : 1;
  const investmentPct = (investment / barTotal) * 100;

  return (
    <div className="yield-calc-render">
      <div className="yield-calc-render-header">
        {attrs.title && (
          <span className="yield-calc-render-title">{attrs.title}</span>
        )}
        {attrs.description && (
          <span className="yield-calc-render-desc">{attrs.description}</span>
        )}
        <div className="yield-calc-render-tags">
          <span className="yield-calc-render-symbol">{attrs.symbol.toUpperCase()}</span>
          <span className="yield-calc-render-strategy">{result.strategyLabel}</span>
        </div>
      </div>

      <div className="yield-calc-render-investment">
        <span className="investment-label">投入金额</span>
        <span className="investment-value">
          ${investment.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
      </div>

      <div className="yield-calc-render-results">
        <div className="yield-calc-render-result">
          <span className="result-label">预期收益</span>
          <span className="result-value" style={{ color: result.expectedReturn >= 0 ? '#22c55e' : '#ef4444' }}>
            {result.expectedReturn >= 0 ? '+' : ''}${result.expectedReturn.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
        <div className="yield-calc-render-result">
          <span className="result-label">预期回报率</span>
          <span className="result-value" style={{ color: result.returnRate >= 0 ? '#22c55e' : '#ef4444' }}>
            {result.returnRate >= 0 ? '+' : ''}{result.returnRate}%
          </span>
        </div>
        <div className="yield-calc-render-result">
          <span className="result-label">最终价值</span>
          <span className="result-value">
            ${result.finalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
        <div className="yield-calc-render-result">
          <span className="result-label">时间周期</span>
          <span className="result-value">{result.periodLabel}</span>
        </div>
      </div>

      <div className="yield-calc-render-bar">
        <div
          className="yield-calc-render-bar-investment"
          style={{ width: `${investmentPct}%`, backgroundColor: '#3b82f6' }}
        />
        <div
          className="yield-calc-render-bar-return"
          style={{ width: `${100 - investmentPct}%`, backgroundColor: '#22c55e' }}
        />
      </div>
      <div className="yield-calc-render-bar-labels">
        <span style={{ color: '#3b82f6' }}>投入</span>
        <span style={{ color: '#22c55e' }}>收益</span>
      </div>
    </div>
  );
};
