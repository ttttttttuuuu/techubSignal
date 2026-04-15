import React from 'react';
import { PremiumBlockGate } from './PremiumBlockGate';
import { TokenCardRender } from './web3-renders/TokenCardRender';
import { PriceChartRender } from './web3-renders/PriceChartRender';
import { OnchainPanelRender } from './web3-renders/OnchainPanelRender';
import { SignalCardRender } from './web3-renders/SignalCardRender';
import { PortfolioRender } from './web3-renders/PortfolioRender';
import { ContractInfoRender } from './web3-renders/ContractInfoRender';
import { NftCardRender } from './web3-renders/NftCardRender';
import { YieldCalcRender } from './web3-renders/YieldCalcRender';
import { FearGreedRender } from './web3-renders/FearGreedRender';
import { FundingRateRender } from './web3-renders/FundingRateRender';
import { LiquidationMapRender } from './web3-renders/LiquidationMapRender';
import { WhaleTrackerRender } from './web3-renders/WhaleTrackerRender';
import type {
  ArticleBlock, TokenCardAttrs, PriceChartAttrs, OnchainPanelAttrs, SignalCardAttrs,
  PortfolioAttrs, ContractInfoAttrs, NftCardAttrs, YieldCalcAttrs,
  FearGreedAttrs, FundingRateAttrs, LiquidationMapAttrs, WhaleTrackerAttrs,
} from '@/types/article';

interface ArticleRendererProps {
  blocks: ArticleBlock[];
  onUnlock?: () => void;
  /** When true, all blocks are shown (author viewing own article, or user has paid/subscribed) */
  isUnlocked?: boolean;
}

export const ArticleRenderer: React.FC<ArticleRendererProps> = ({ blocks, onUnlock, isUnlocked }) => {
  // Pre-process: expand blocks that contain an inline paywall marker in their HTML
  const expandedBlocks: ArticleBlock[] = [];
  for (const block of blocks) {
    const html = typeof block.content === 'string' ? block.content : ''
    const paywallRe = /<div[^>]*data-paywall="true"[^>]*>[\s\S]*?<\/div>\s*(<\/div>)?/;
    const match = html.match(paywallRe);
    if (match && match.index !== undefined && ['paragraph', 'heading', 'bulletList', 'orderedList', 'blockquote', 'codeBlock'].includes(block.type)) {
      const freeHtml = html.slice(0, match.index);
      const paidHtml = html.slice(match.index + match[0].length);
      if (freeHtml.trim()) {
        expandedBlocks.push({ ...block, id: block.id + '_free', content: freeHtml, access: 'free' });
      }
      expandedBlocks.push({ id: block.id + '_paywall', type: 'paywall', access: 'free', attrs: {} });
      if (paidHtml.trim()) {
        expandedBlocks.push({ ...block, id: block.id + '_paid', content: paidHtml, access: 'paid' });
      }
    } else {
      expandedBlocks.push(block);
    }
  }

  // Track paywall position for rendering
  let afterPaywall = false;

  const renderBlock = (block: ArticleBlock) => {
    if (block.type === 'paywall') {
      afterPaywall = true;
      return (
        <div key={block.id} className="article-render-block article-render-block--paywall-divider">
          <div className="article-render-paywall-line" />
        </div>
      );
    }

    // Locked if: backend says locked, OR after paywall — unless user is unlocked (author/paid/subscribed)
    const isLocked = !isUnlocked && (block.locked === true || (afterPaywall && block.locked !== false));
    if (isLocked) {
      return (
        <div key={block.id} className="article-render-block article-render-block--locked">
          <PremiumBlockGate blockType={block.type} onUnlock={onUnlock || (() => {})} />
        </div>
      );
    }

    let content: React.ReactNode;

    switch (block.type) {
      case 'paragraph':
      case 'heading':
      case 'bulletList':
      case 'orderedList':
      case 'blockquote':
      case 'codeBlock':
        content = (
          <div
            className="article-render-richtext"
            dangerouslySetInnerHTML={{ __html: block.content || '' }}
          />
        );
        break;

      case 'tokenCard':
        content = <TokenCardRender attrs={block.attrs as TokenCardAttrs} />;
        break;
      case 'priceChart':
        content = <PriceChartRender attrs={block.attrs as PriceChartAttrs} />;
        break;
      case 'onchainPanel':
        content = <OnchainPanelRender attrs={block.attrs as OnchainPanelAttrs} />;
        break;
      case 'signalCard':
        content = <SignalCardRender attrs={block.attrs as SignalCardAttrs} />;
        break;
      case 'portfolio':
        content = <PortfolioRender attrs={block.attrs as PortfolioAttrs} />;
        break;
      case 'contractInfo':
        content = <ContractInfoRender attrs={block.attrs as ContractInfoAttrs} />;
        break;
      case 'nftCard':
        content = <NftCardRender attrs={block.attrs as NftCardAttrs} />;
        break;
      case 'yieldCalc':
        content = <YieldCalcRender attrs={block.attrs as YieldCalcAttrs} />;
        break;
      case 'fearGreed':
        content = <FearGreedRender attrs={block.attrs as FearGreedAttrs} />;
        break;
      case 'fundingRate':
        content = <FundingRateRender attrs={block.attrs as FundingRateAttrs} />;
        break;
      case 'liquidationMap':
        content = <LiquidationMapRender attrs={block.attrs as LiquidationMapAttrs} />;
        break;
      case 'whaleTracker':
        content = <WhaleTrackerRender attrs={block.attrs as WhaleTrackerAttrs} />;
        break;

      default:
        content = null;
    }

    if (!content) return null;

    return (
      <div
        key={block.id}
        className={`article-render-block ${block.access === 'paid' ? 'article-render-block--premium' : ''}`}
      >
        {content}
      </div>
    );
  };

  return (
    <div className="article-renderer">
      {expandedBlocks.map(renderBlock)}
    </div>
  );
};
