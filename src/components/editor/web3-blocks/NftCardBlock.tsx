import React from 'react';
import type { NftCardAttrs } from '@/types/article';
import { AppAnimatedIcon } from '@/components/icons/AppAnimatedIcon';

const DETAILS = [
  { value: 'floorPrice', label: '地板价' },
  { value: 'holders', label: '持有量' },
  { value: 'rarity', label: '稀有度' },
  { value: 'history', label: '历史价格' },
] as const;

interface NftCardBlockProps {
  attrs: NftCardAttrs;
  onUpdate: (attrs: NftCardAttrs) => void;
}

export const NftCardBlock: React.FC<NftCardBlockProps> = ({ attrs, onUpdate }) => {
  const toggleDetail = (detail: string) => {
    const current = attrs.showDetails || [];
    const next = current.includes(detail as any)
      ? current.filter((d) => d !== detail)
      : [...current, detail as NftCardAttrs['showDetails'] extends (infer U)[] | undefined ? U : never];
    onUpdate({ ...attrs, showDetails: next as NftCardAttrs['showDetails'] });
  };

  return (
    <div className="web3-block web3-block--nft">
      <div className="web3-block-header">
        <span className="web3-block-icon" style={{ display: 'inline-flex' }}>
          <AppAnimatedIcon kind="upload" size={18} withMotion={false} />
        </span>
        <span className="web3-block-title">NFT 展示</span>
      </div>
      <div className="web3-block-config">
        <div className="web3-block-config-row">
          <div className="web3-block-field" style={{ flex: 1 }}>
            <label className="web3-block-label">Collection</label>
            <input
              className="symbol-search-input"
              type="text"
              value={attrs.collection || ''}
              onChange={(e) => onUpdate({ ...attrs, collection: e.target.value })}
              placeholder="例如: Bored Ape Yacht Club"
            />
          </div>
          <div className="web3-block-field" style={{ flex: 1 }}>
            <label className="web3-block-label">Token ID</label>
            <input
              className="symbol-search-input"
              type="text"
              value={attrs.tokenId || ''}
              onChange={(e) => onUpdate({ ...attrs, tokenId: e.target.value })}
              placeholder="例如: 1234"
            />
          </div>
        </div>
        <div className="web3-block-field">
          <label className="web3-block-label">展示详情（可多选）</label>
          <div className="web3-block-metrics">
            {DETAILS.map((d) => (
              <button
                key={d.value}
                type="button"
                className={`web3-metric-btn ${(attrs.showDetails || []).includes(d.value as any) ? 'active' : ''}`}
                onClick={() => toggleDetail(d.value)}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
        <div className="web3-block-config-row">
          <div className="web3-block-field" style={{ flex: 1 }}>
            <label className="web3-block-label">地板价</label>
            <input
              className="symbol-search-input"
              type="text"
              value={attrs.floorPrice || ''}
              onChange={(e) => onUpdate({ ...attrs, floorPrice: e.target.value })}
              placeholder="例如: 2.5 ETH"
            />
          </div>
          <div className="web3-block-field" style={{ flex: 1 }}>
            <label className="web3-block-label">持有量</label>
            <input
              className="symbol-search-input"
              type="text"
              value={attrs.holders || ''}
              onChange={(e) => onUpdate({ ...attrs, holders: e.target.value })}
              placeholder="例如: 5,432"
            />
          </div>
        </div>
        <div className="web3-block-config-row">
          <div className="web3-block-field" style={{ flex: 1 }}>
            <label className="web3-block-label">稀有度</label>
            <input
              className="symbol-search-input"
              type="text"
              value={attrs.rarity || ''}
              onChange={(e) => onUpdate({ ...attrs, rarity: e.target.value })}
              placeholder="例如: Top 8%"
            />
          </div>
          <div className="web3-block-field" style={{ flex: 1 }}>
            <label className="web3-block-label">图片 URL</label>
            <input
              className="symbol-search-input"
              type="text"
              value={attrs.imageUrl || ''}
              onChange={(e) => onUpdate({ ...attrs, imageUrl: e.target.value })}
              placeholder="NFT 图片链接"
            />
          </div>
        </div>
      </div>
      {attrs.collection && (
        <div className="web3-block-preview">
          <div className="nft-preview">
            <div className="nft-preview-collection">{attrs.collection}</div>
            {attrs.tokenId && <div className="nft-preview-token">Token #{attrs.tokenId}</div>}
            {(attrs.showDetails || []).length > 0 && (
              <div className="nft-preview-details">
                {(attrs.showDetails || []).map((d) => {
                  const info = DETAILS.find((x) => x.value === d);
                  return (
                    <span key={d} className="nft-preview-detail">{info?.label}: --</span>
                  );
                })}
              </div>
            )}
            <span className="nft-preview-hint">发布后展示实时 NFT 数据</span>
          </div>
        </div>
      )}
    </div>
  );
};
