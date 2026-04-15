import React, { useState, useRef, useEffect } from 'react';
import { AppAnimatedIcon, type AppIconKind } from '@/components/icons/AppAnimatedIcon';
import { useTranslation } from 'react-i18next';

export interface BlockMenuOption {
  type: string;
  labelKey: string;
  iconKind?: AppIconKind;
  iconText?: string;
  descriptionKey: string;
}

const WEB3_BLOCKS: BlockMenuOption[] = [
  { type: 'tokenCard', labelKey: 'block.tokenCard.label', iconKind: 'coin', descriptionKey: 'block.tokenCard.desc' },
  { type: 'priceChart', labelKey: 'block.priceChart.label', iconKind: 'trendUp', descriptionKey: 'block.priceChart.desc' },
  { type: 'onchainPanel', labelKey: 'block.onchainPanel.label', iconKind: 'link', descriptionKey: 'block.onchainPanel.desc' },
  { type: 'signalCard', labelKey: 'block.signalCard.label', iconKind: 'chart', descriptionKey: 'block.signalCard.desc' },
  { type: 'portfolio', labelKey: 'block.portfolio.label', iconKind: 'target', descriptionKey: 'block.portfolio.desc' },
  { type: 'contractInfo', labelKey: 'block.contractInfo.label', iconKind: 'file', descriptionKey: 'block.contractInfo.desc' },
  { type: 'nftCard', labelKey: 'block.nftCard.label', iconKind: 'upload', descriptionKey: 'block.nftCard.desc' },
  { type: 'yieldCalc', labelKey: 'block.yieldCalc.label', iconKind: 'cpu', descriptionKey: 'block.yieldCalc.desc' },
  { type: 'fearGreed', labelKey: 'block.fearGreed.label', iconKind: 'cloud', descriptionKey: 'block.fearGreed.desc' },
  { type: 'fundingRate', labelKey: 'block.fundingRate.label', iconKind: 'chartLine', descriptionKey: 'block.fundingRate.desc' },
  { type: 'liquidationMap', labelKey: 'block.liquidationMap.label', iconKind: 'earth', descriptionKey: 'block.liquidationMap.desc' },
  { type: 'whaleTracker', labelKey: 'block.whaleTracker.label', iconKind: 'fish', descriptionKey: 'block.whaleTracker.desc' },
];

const CONTENT_BLOCKS: BlockMenuOption[] = [
  { type: 'image', labelKey: 'block.image.label', iconKind: 'upload', descriptionKey: 'block.image.desc' },
  { type: 'codeBlock', labelKey: 'block.codeBlock.label', iconText: '{ }', descriptionKey: 'block.codeBlock.desc' },
  { type: 'blockquote', labelKey: 'block.blockquote.label', iconText: '"', descriptionKey: 'block.blockquote.desc' },
  { type: 'horizontalRule', labelKey: 'block.horizontalRule.label', iconText: '—', descriptionKey: 'block.horizontalRule.desc' },
];

function BlockMenuIcon({ option }: { option: BlockMenuOption }) {
  if (option.iconText != null) return <span>{option.iconText}</span>;
  if (option.iconKind) return <AppAnimatedIcon kind={option.iconKind} size={18} withMotion={false} />;
  return null;
}

interface BlockMenuProps {
  onInsert: (type: string) => void;
  /** When true, renders all items inline (no trigger button) — used for slash command menu */
  compact?: boolean;
}

const ALL_BLOCKS: BlockMenuOption[] = [
  ...CONTENT_BLOCKS,
  { type: 'paywall', labelKey: 'block.paywall.label', iconKind: 'lock', descriptionKey: 'block.paywall.desc' },
  ...WEB3_BLOCKS,
];

export const BlockMenu: React.FC<BlockMenuProps> = ({ onInsert, compact }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const handleInsert = (type: string) => {
    onInsert(type);
    setOpen(false);
  };

  // Compact mode: inline list for slash command
  if (compact) {
    return (
      <div style={{ maxHeight: 280, overflowY: 'auto' }}>
        {ALL_BLOCKS.map((b) => (
          <button
            key={b.type}
            className="block-menu-item"
            onClick={() => onInsert(b.type)}
            type="button"
            style={{ width: '100%' }}
          >
            <span className="block-menu-item-icon"><BlockMenuIcon option={b} /></span>
            <div className="block-menu-item-info">
                  <span className="block-menu-item-label">{t(b.labelKey)}</span>
            </div>
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="block-menu" ref={menuRef}>
      <button
        className="block-menu-trigger"
        onClick={() => setOpen(!open)}
        title={t('block.trigger_title')}
        type="button"
      >
        +
      </button>
      {open && (
        <div className="block-menu-dropdown">
          <div className="block-menu-section">
            <div className="block-menu-section-title">{t('block.section.web3')}</div>
            {WEB3_BLOCKS.map((b) => (
              <button
                key={b.type}
                className="block-menu-item"
                onClick={() => handleInsert(b.type)}
                type="button"
              >
                <span className="block-menu-item-icon"><BlockMenuIcon option={b} /></span>
                <div className="block-menu-item-info">
                  <span className="block-menu-item-label">{t(b.labelKey)}</span>
                  <span className="block-menu-item-desc">{t(b.descriptionKey)}</span>
                </div>
              </button>
            ))}
          </div>
          <div className="block-menu-section">
            <div className="block-menu-section-title">{t('block.section.paywall')}</div>
            <button
              className="block-menu-item block-menu-item--paywall"
              onClick={() => handleInsert('paywall')}
              type="button"
            >
              <span className="block-menu-item-icon">
                <AppAnimatedIcon kind="lock" size={18} withMotion={false} />
              </span>
              <div className="block-menu-item-info">
                <span className="block-menu-item-label">{t('block.paywall.label')}</span>
                <span className="block-menu-item-desc">{t('block.paywall.desc')}</span>
              </div>
            </button>
          </div>
          <div className="block-menu-section">
            <div className="block-menu-section-title">{t('block.section.content')}</div>
            {CONTENT_BLOCKS.map((b) => (
              <button
                key={b.type}
                className="block-menu-item"
                onClick={() => handleInsert(b.type)}
                type="button"
              >
                <span className="block-menu-item-icon"><BlockMenuIcon option={b} /></span>
                <div className="block-menu-item-info">
                  <span className="block-menu-item-label">{t(b.labelKey)}</span>
                  <span className="block-menu-item-desc">{t(b.descriptionKey)}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
