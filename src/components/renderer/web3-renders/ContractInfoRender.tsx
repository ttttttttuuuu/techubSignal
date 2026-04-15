import React, { useState, useEffect } from 'react';
import type { ContractInfoAttrs } from '@/types/article';
import { AppAnimatedIcon } from '@/components/icons/AppAnimatedIcon';

interface ContractInfoRenderProps {
  attrs: ContractInfoAttrs;
}

interface ContractMetrics {
  tvl: string;
  holders: string;
  txCount: string;
  auditStatus: string;
}

const CHAIN_COLORS: Record<string, string> = {
  ethereum: '#627eea',
  bsc: '#f0b90b',
  polygon: '#8247e5',
  arbitrum: '#28a0f0',
  solana: '#9945ff',
};

const CHAIN_LABELS: Record<string, string> = {
  ethereum: 'Ethereum',
  bsc: 'BSC',
  polygon: 'Polygon',
  arbitrum: 'Arbitrum',
  solana: 'Solana',
};

export const ContractInfoRender: React.FC<ContractInfoRenderProps> = ({ attrs }) => {
  const [metrics, setMetrics] = useState<ContractMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!attrs.address) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    const fetchMetrics = async () => {
      setLoading(true);
      try {
        let tvl = '数据源接入中';
        // Try DefiLlama for TVL
        try {
          const res = await fetch(`https://api.llama.fi/protocol/${attrs.address}`);
          if (res.ok) {
            const data = await res.json();
            const latestTvl = data.tvl?.[data.tvl.length - 1]?.totalLiquidityUSD;
            if (latestTvl) {
              tvl = latestTvl >= 1e9
                ? `$${(latestTvl / 1e9).toFixed(1)}B`
                : latestTvl >= 1e6
                ? `$${(latestTvl / 1e6).toFixed(1)}M`
                : `$${latestTvl.toLocaleString()}`;
            }
          }
        } catch { /* DefiLlama unavailable, keep placeholder */ }

        if (cancelled) return;
        setMetrics({
          tvl,
          holders: '数据源接入中',
          txCount: '数据源接入中',
          auditStatus: '数据源接入中',
        });
      } catch {
        if (!cancelled) {
          setMetrics({
            tvl: '加载失败',
            holders: '加载失败',
            txCount: '加载失败',
            auditStatus: '加载失败',
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchMetrics();
    return () => { cancelled = true; };
  }, [attrs.address, attrs.chain]);

  const truncateAddress = (addr: string): string => {
    if (addr.length <= 12) return addr;
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const visibleMetrics = attrs.showMetrics || ['tvl', 'holders', 'txCount', 'auditStatus'];

  if (loading) {
    return (
      <div className="contract-info-render contract-info-render--loading">
        <span>{attrs.title || '合约信息'}</span>
        <span>加载中...</span>
      </div>
    );
  }

  if (!attrs.address) {
    return (
      <div className="contract-info-render contract-info-render--empty">
        <span>请输入合约地址</span>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="contract-info-render contract-info-render--empty">
        <span>暂无合约数据</span>
      </div>
    );
  }

  const chainColor = CHAIN_COLORS[attrs.chain] || '#888';
  const chainLabel = CHAIN_LABELS[attrs.chain] || attrs.chain;

  return (
    <div className="contract-info-render">
      <div className="contract-info-render-header">
        {attrs.title && (
          <span className="contract-info-render-title">{attrs.title}</span>
        )}
        {attrs.description && (
          <span className="contract-info-render-desc">{attrs.description}</span>
        )}
        <div className="contract-info-render-address-row">
          <span
            className="contract-info-render-chain-badge"
            style={{ backgroundColor: chainColor, color: '#fff' }}
          >
            {chainLabel}
          </span>
          <span className="contract-info-render-address">
            {truncateAddress(attrs.address)}
          </span>
        </div>
      </div>

      <div className="contract-info-render-metrics">
        {visibleMetrics.includes('tvl') && (
          <div className="contract-info-render-metric">
            <span className="metric-label">TVL</span>
            <span className="metric-value">{metrics.tvl}</span>
          </div>
        )}
        {visibleMetrics.includes('holders') && (
          <div className="contract-info-render-metric">
            <span className="metric-label">持有者</span>
            <span className="metric-value">{metrics.holders}</span>
          </div>
        )}
        {visibleMetrics.includes('txCount') && (
          <div className="contract-info-render-metric">
            <span className="metric-label">交易数</span>
            <span className="metric-value">{metrics.txCount}</span>
          </div>
        )}
        {visibleMetrics.includes('auditStatus') && (
          <div className="contract-info-render-metric">
            <span className="metric-label">审计状态</span>
            <span className="metric-value" style={{ color: '#22c55e', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              {metrics.auditStatus}
              <AppAnimatedIcon kind="check" size={14} withMotion={false} />
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
