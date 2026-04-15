import React from 'react';
import { AppAnimatedIcon } from '@/components/icons/AppAnimatedIcon';

interface PremiumBlockGateProps {
  blockType: string;
  onUnlock: () => void;
}

const BLOCK_TYPE_LABELS: Record<string, string> = {
  tokenCard: '代币行情数据',
  priceChart: 'K线图表',
  onchainPanel: '链上数据分析',
  signalCard: '交易信号',
  paragraph: '文字内容',
  heading: '文字内容',
  image: '图片',
};

export const PremiumBlockGate: React.FC<PremiumBlockGateProps> = ({ blockType, onUnlock }) => {
  return (
    <div className="premium-block-gate">
      <div className="premium-block-gate-blur" />
      <div className="premium-block-gate-content">
        <div className="premium-block-gate-icon" style={{ display: 'flex', justifyContent: 'center' }}>
          <AppAnimatedIcon kind="lock" size={32} withMotion={false} />
        </div>
        <p className="premium-block-gate-text">
          此{BLOCK_TYPE_LABELS[blockType] || '内容'}为付费内容
        </p>
        <button className="premium-block-gate-btn" onClick={onUnlock} type="button">
          解锁查看
        </button>
      </div>
    </div>
  );
};
