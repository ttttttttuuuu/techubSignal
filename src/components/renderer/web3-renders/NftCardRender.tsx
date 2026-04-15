import React from 'react';
import type { NftCardAttrs } from '@/types/article';

interface NftCardRenderProps {
  attrs: NftCardAttrs;
}

const GRADIENT_COLORS = [
  'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
  'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
  'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
];

export const NftCardRender: React.FC<NftCardRenderProps> = ({ attrs }) => {
  const visibleDetails = attrs.showDetails || ['floorPrice', 'holders', 'rarity', 'history'];

  const gradientIndex = attrs.collection
    ? attrs.collection.charCodeAt(0) % GRADIENT_COLORS.length
    : 0;
  const gradient = GRADIENT_COLORS[gradientIndex];
  const initial = attrs.collection ? attrs.collection.charAt(0).toUpperCase() : '?';

  if (!attrs.collection) {
    return (
      <div className="nft-card-render nft-card-render--empty">
        <span>请输入 NFT 集合</span>
      </div>
    );
  }

  return (
    <div className="nft-card-render">
      {attrs.title && (
        <div className="nft-card-render-title">{attrs.title}</div>
      )}
      {attrs.description && (
        <div className="nft-card-render-desc">{attrs.description}</div>
      )}

      {attrs.imageUrl ? (
        <div className="nft-card-render-image">
          <img
            src={attrs.imageUrl}
            alt={`${attrs.collection} #${attrs.tokenId}`}
            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }}
            onError={(e) => {
              // On image load error, fall back to gradient
              const target = e.currentTarget;
              target.style.display = 'none';
              const parent = target.parentElement;
              if (parent) {
                parent.style.background = gradient;
                parent.innerHTML = `<span class="nft-card-render-initial">${initial}</span>`;
              }
            }}
          />
        </div>
      ) : (
        <div className="nft-card-render-image" style={{ background: gradient }}>
          <span className="nft-card-render-initial">{initial}</span>
        </div>
      )}

      <div className="nft-card-render-info">
        <span className="nft-card-render-collection">{attrs.collection}</span>
        <span className="nft-card-render-token-id">#{attrs.tokenId}</span>
      </div>

      <div className="nft-card-render-details">
        {visibleDetails.includes('floorPrice') && (
          <div className="nft-card-render-detail">
            <span className="detail-label">地板价</span>
            <span className="detail-value">{attrs.floorPrice || '--'}</span>
          </div>
        )}
        {visibleDetails.includes('holders') && (
          <div className="nft-card-render-detail">
            <span className="detail-label">持有量</span>
            <span className="detail-value">{attrs.holders || '--'}</span>
          </div>
        )}
        {visibleDetails.includes('rarity') && (
          <div className="nft-card-render-detail">
            <span className="detail-label">稀有度</span>
            <span className="detail-value">{attrs.rarity || '--'}</span>
          </div>
        )}
        {visibleDetails.includes('history') && (
          <div className="nft-card-render-detail">
            <span className="detail-label">历史最高</span>
            <span className="detail-value">--</span>
          </div>
        )}
      </div>
    </div>
  );
};
