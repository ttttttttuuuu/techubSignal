import React, { useState, useEffect, useMemo } from 'react';
import type { WhaleTrackerAttrs } from '@/types/article';
import { AppAnimatedIcon, type AppIconKind } from '@/components/icons/AppAnimatedIcon';
import { apiBaseUrl } from '@/lib/apiBase';

interface WhaleTrackerRenderProps {
  attrs: WhaleTrackerAttrs;
}

interface WhaleTransaction {
  id: string;
  type: 'transfer' | 'swap' | 'bridge';
  amount: number;
  from: string;
  to: string;
  timeAgo: string;
  direction: 'in' | 'out';
  token: string;
}

const CHAIN_LABELS: Record<string, string> = {
  ethereum: 'Ethereum',
  bsc: 'BSC',
  polygon: 'Polygon',
  arbitrum: 'Arbitrum',
  solana: 'Solana',
};

const TYPE_LABELS: Record<string, string> = {
  transfer: '转账',
  swap: '交换',
  bridge: '跨链',
};

const TYPE_ICON_KIND: Record<string, AppIconKind> = {
  transfer: 'activity',
  swap: 'refresh',
  bridge: 'link',
};

const TIMEFRAME_LABELS: Record<string, string> = {
  '1h': '1小时',
  '24h': '24小时',
  '7d': '7天',
};

function formatAmount(v: number): string {
  if (v >= 1e9) return `$${(v / 1e9).toFixed(1)}B`;
  if (v >= 1e6) return `$${(v / 1e6).toFixed(1)}M`;
  if (v >= 1e3) return `$${(v / 1e3).toFixed(0)}K`;
  return `$${v.toFixed(0)}`;
}

function truncateAddr(addr: string): string {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}


export const WhaleTrackerRender: React.FC<WhaleTrackerRenderProps> = ({ attrs }) => {
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<WhaleTransaction[]>([]);

  useEffect(() => {
    let cancelled = false;
    const fetchTransactions = async () => {
      setLoading(true);
      try {
        const chain = attrs.chain || 'ethereum';
        const minAmount = attrs.minAmount || 100000;
        const res = await fetch(`${apiBaseUrl()}/market/whale-transactions?chain=${chain}&minAmount=${minAmount}&limit=20`);
        if (!res.ok) throw new Error(`API error: ${res.status}`);
        const data: WhaleTransaction[] = await res.json();
        if (cancelled) return;
        let filtered = data;
        if (attrs.showType && attrs.showType !== 'all') {
          filtered = filtered.filter((tx) => tx.type === attrs.showType);
        }
        setTransactions(filtered);
      } catch {
        if (!cancelled) setTransactions([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchTransactions();
    return () => { cancelled = true; };
  }, [attrs.chain, attrs.minAmount, attrs.timeframe, attrs.showType]);

  const summary = useMemo(() => {
    const total = transactions.length;
    let netFlow = 0;
    for (const tx of transactions) {
      netFlow += tx.direction === 'in' ? tx.amount : -tx.amount;
    }
    return { total, netFlow };
  }, [transactions]);

  if (loading) {
    return <div className="whale-tracker-render whale-tracker-render--loading">加载中...</div>;
  }

  return (
    <div className="whale-tracker-render">
      <div className="whale-tracker-render-title">{attrs.title || '巨鲸追踪'}</div>

      <div className="whale-tracker-render-filters">
        <span className="whale-tracker-render-badge">{CHAIN_LABELS[attrs.chain]}</span>
        <span className="whale-tracker-render-badge">
          {TIMEFRAME_LABELS[attrs.timeframe || '24h']}
        </span>
        <span className="whale-tracker-render-badge">
          ≥ {formatAmount(attrs.minAmount)}
        </span>
      </div>

      {transactions.length === 0 ? (
        <div className="whale-tracker-render-empty">当前筛选条件下暂无大额交易</div>
      ) : (
        <>
          <div className="whale-tracker-render-list">
            {transactions.map((tx) => (
              <div key={tx.id} className="whale-tracker-render-item">
                <div className="whale-tracker-render-item-left">
                  <span className="whale-tracker-render-item-icon" style={{ display: 'inline-flex' }}>
                    <AppAnimatedIcon kind={TYPE_ICON_KIND[tx.type] ?? 'activity'} size={16} withMotion={false} />
                  </span>
                  <span className="whale-tracker-render-item-type">
                    {TYPE_LABELS[tx.type]}
                  </span>
                  <span className="whale-tracker-render-item-token">{tx.token}</span>
                </div>
                <div className="whale-tracker-render-item-center">
                  <span className="whale-tracker-render-item-amount">
                    {formatAmount(tx.amount)}
                  </span>
                  <span className="whale-tracker-render-item-addrs">
                    {truncateAddr(tx.from)} → {truncateAddr(tx.to)}
                  </span>
                </div>
                <div className="whale-tracker-render-item-right">
                  <span
                    className={`whale-tracker-render-item-direction ${tx.direction === 'in' ? 'inflow' : 'outflow'}`}
                  >
                    {tx.direction === 'in' ? '↓ 流入' : '↑ 流出'}
                  </span>
                  <span className="whale-tracker-render-item-time">{tx.timeAgo}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="whale-tracker-render-summary">
            共 <strong>{summary.total}</strong> 笔大额交易 ·{' '}
            <span className={summary.netFlow >= 0 ? 'inflow' : 'outflow'}>
              净{summary.netFlow >= 0 ? '流入' : '流出'}{' '}
              <strong>{formatAmount(Math.abs(summary.netFlow))}</strong>
            </span>
          </div>
        </>
      )}

      {attrs.description && (
        <div className="whale-tracker-render-desc">{attrs.description}</div>
      )}
    </div>
  );
};
