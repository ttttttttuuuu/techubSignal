import { useEffect, useLayoutEffect, useMemo, useRef, useCallback } from 'react';
import { useGesture } from '@use-gesture/react';
import type { CSSProperties } from 'react';
import './DomeGallery.css';

/** 与参考实现一致：支持字符串或带 src 的对象；Meme 数据可附带 symbol 等字段 */
export type DomeGalleryImageItem =
  | string
  | {
      src: string;
      alt?: string;
      symbol?: string;
      name?: string;
      price?: string;
      change24h?: string;
      smartBuy?: string;
      winRate?: string;
      chain?: string;
      pressure?: string;
      liquidity?: string;
    };

export type DomeGalleryProps = {
  images?: DomeGalleryImageItem[];
  fit?: number;
  fitBasis?: 'auto' | 'min' | 'max' | 'width' | 'height';
  minRadius?: number;
  maxRadius?: number;
  padFactor?: number;
  overlayBlurColor?: string;
  maxVerticalRotationDeg?: number;
  dragSensitivity?: number;
  enlargeTransitionMs?: number;
  segments?: number;
  dragDampening?: number;
  openedImageWidth?: string;
  openedImageHeight?: string;
  imageBorderRadius?: string;
  openedImageBorderRadius?: string;
  grayscale?: boolean;
  /** 首批瓦片图加载达到阈值后触发（用于 Meme 页启动遮罩等） */
  onInitialLoadComplete?: () => void;
  /**
   * 沿屏幕 Y 轴压扁球体（1 = 正圆，0.5 ≈ 扁椭球横幅感）。在 preserve-3d 下包裹 `.sphere` 实现。
   */
  verticalScale?: number;
  /** 用视口高度限制半径时的系数，默认 1.35；略增大可在矮屏上允许更「占宽」的半径 */
  heightGuardFactor?: number;
};

type ItemDef = {
  src: string;
  alt: string;
  x: number;
  y: number;
  sizeX: number;
  sizeY: number;
  symbol?: string;
  name?: string;
  price?: string;
  change24h?: string;
  smartBuy?: string;
  winRate?: string;
  chain?: string;
  pressure?: string;
  liquidity?: string;
};



const DEFAULT_MEME_COINS:DomeGalleryImageItem[]  = [
  {
    src: 'https://assets.coingecko.com/coins/images/5/large/dogecoin.png',
    alt: 'DOGE',
    symbol: '$DOGE',
    name: 'Dogecoin',
    price: '0.093',
    change24h: '+3.2',
    smartBuy: 'Whale wallets accumulating amid Elon mentions',
    winRate: '68%',
    chain: 'Dogecoin',
    pressure: 'High Conviction',
    liquidity: '$15.9B',
  },
  {
    src: 'https://assets.coingecko.com/coins/images/11939/large/shiba.png',
    alt: 'SHIB',
    symbol: '$SHIB',
    name: 'Shiba Inu',
    price: '0.0000059',
    change24h: '+2.1',
    smartBuy: 'Smart Money adding positions on Shibarium news',
    winRate: '64%',
    chain: 'Ethereum',
    pressure: 'Steady Accumulation',
    liquidity: '$3.5B',
  },
  {
    src: 'https://assets.coingecko.com/coins/images/16746/large/Floki.png',
    alt: 'FLOKI',
    symbol: '$FLOKI',
    name: 'FLOKI',
    price: '0.000027',
    change24h: '+11.5',
    smartBuy: 'Blue-chip wallets bought $1.2M in volume',
    winRate: '72%',
    chain: 'Ethereum',
    pressure: 'FOMO Alert',
    liquidity: '$260M',
  },
  {
    src: 'https://assets.coingecko.com/coins/images/29850/large/pepe-token.jpeg',
    alt: 'PEPE',
    symbol: '$PEPE',
    name: 'Pepe',
    price: '0.0000085',
    change24h: '+8.3',
    smartBuy: 'Smart wallets added positions quietly',
    winRate: '66%',
    chain: 'Ethereum',
    pressure: 'Trending',
    liquidity: '$3.5B',
  },
  {
    src: 'https://assets.coingecko.com/coins/images/28600/large/bonk.jpg',
    alt: 'BONK',
    symbol: '$BONK',
    name: 'Bonk',
    price: '0.000021',
    change24h: '+5.6',
    smartBuy: 'Multiple smart wallets added $210K position',
    winRate: '65%',
    chain: 'Solana',
    pressure: 'Steady Accumulation',
    liquidity: '$505M',
  },
  {
    src: 'https://assets.coingecko.com/coins/images/33566/large/dogwifhat.jpg',
    alt: 'WIF',
    symbol: '$WIF',
    name: 'dogwifhat',
    price: '0.185',
    change24h: '+12.4',
    smartBuy: 'Whale cluster accumulated $850K in last 30min',
    winRate: '82%',
    chain: 'Solana',
    pressure: 'Whale Entry',
    liquidity: '$189M',
  },
  {
    src: 'https://assets.coingecko.com/coins/images/33760/large/popcat.jpg',
    alt: 'POPCAT',
    symbol: '$POPCAT',
    name: 'Popcat',
    price: '0.312',
    change24h: '+34.2',
    smartBuy: 'KOL wallet 0x3cD... bought $98K (new entry)',
    winRate: '88%',
    chain: 'Solana',
    pressure: 'FOMO Alert',
    liquidity: '$142M',
  },
  {
    src: 'https://assets.coingecko.com/coins/images/35529/large/brett.jpg',
    alt: 'BRETT',
    symbol: '$BRETT',
    name: 'Brett',
    price: '0.092',
    change24h: '+18.7',
    smartBuy: 'Blue-chip wallet 0x7aB... entered with $420K',
    winRate: '76%',
    chain: 'Base',
    pressure: 'High Conviction',
    liquidity: '$89M',
  },
  {
    src: 'https://assets.coingecko.com/coins/images/40065/large/PENGU.png',
    alt: 'PENGU',
    symbol: '$PENGU',
    name: 'Pudgy Penguins',
    price: '0.0069',
    change24h: '+7.5',
    smartBuy: 'Smart Money wallets accumulating quietly',
    winRate: '69%',
    chain: 'Solana',
    pressure: 'Trending',
    liquidity: '$584M',
  },
  {
    src: 'https://assets.coingecko.com/coins/images/40220/large/PNUT.jpg',
    alt: 'PNUT',
    symbol: '$PNUT',
    name: 'Peanut the Squirrel',
    price: '0.039',
    change24h: '+22.1',
    smartBuy: 'Whale 0x9f2... bought $680K in one tx',
    winRate: '85%',
    chain: 'Solana',
    pressure: 'High Conviction',
    liquidity: '$312M',
  },
  {
    src: 'https://assets.coingecko.com/coins/images/40100/large/fartcoin.jpg',
    alt: 'FART',
    symbol: '$FARTCOIN',
    name: 'Fartcoin',
    price: '0.0012',
    change24h: '+45.9',
    smartBuy: 'Smart wallets sniped $275K early',
    winRate: '72%',
    chain: 'Solana',
    pressure: 'Viral Momentum',
    liquidity: '$45M',
  },
  {
    src: 'https://assets.coingecko.com/coins/images/36471/large/MEW.png',
    alt: 'MEW',
    symbol: '$MEW',
    name: 'cat in a dogs world',
    price: '0.0041',
    change24h: '+9.8',
    smartBuy: 'Blue-chip group added $150K',
    winRate: '68%',
    chain: 'Solana',
    pressure: 'Steady Buy',
    liquidity: '$168M',
  },
  {
    src: 'https://assets.coingecko.com/coins/images/39913/large/moodeng.jpg',
    alt: 'MOODENG',
    symbol: '$MOODENG',
    name: 'Moo Deng',
    price: '0.085',
    change24h: '+31.4',
    smartBuy: 'Multiple smart wallets bought $390K',
    winRate: '79%',
    chain: 'Solana',
    pressure: 'FOMO Alert',
    liquidity: '$78M',
  },
  {
    src: 'https://assets.coingecko.com/coins/images/39885/large/fwog.jpg',
    alt: 'FWOG',
    symbol: '$FWOG',
    name: 'Fwog',
    price: '0.012',
    change24h: '+16.7',
    smartBuy: 'Smart Money 0xE4f... accumulated $110K',
    winRate: '74%',
    chain: 'Solana',
    pressure: 'Smart Buy',
    liquidity: '$95M',
  },
  {
    src: 'https://assets.coingecko.com/coins/images/31059/large/MOG.jpg',
    alt: 'MOG',
    symbol: '$MOG',
    name: 'Mog Coin',
    price: '0.0000018',
    change24h: '+11.2',
    smartBuy: 'Whale cluster entered with $520K',
    winRate: '81%',
    chain: 'Ethereum',
    pressure: 'High Conviction',
    liquidity: '$620M',
  },
  {
    src: 'https://assets.coingecko.com/coins/images/39692/large/trump.png',
    alt: 'TRUMP',
    symbol: '$TRUMP',
    name: 'Official Trump',
    price: '2.81',
    change24h: '+6.1',
    smartBuy: 'Political whale bought $1.2M',
    winRate: '58%',
    chain: 'Solana',
    pressure: 'Viral Momentum',
    liquidity: '$651M',
  },
  {
    src: 'https://assets.coingecko.com/coins/images/40123/large/chillguy.jpg',
    alt: 'CHILLGUY',
    symbol: '$CHILLGUY',
    name: 'Just a Chill Guy',
    price: '0.042',
    change24h: '+28.5',
    smartBuy: 'Smart Money sniped $240K',
    winRate: '83%',
    chain: 'Solana',
    pressure: 'High Conviction',
    liquidity: '$68M',
  },
  {
    src: 'https://assets.coingecko.com/coins/images/39423/large/giga.jpg',
    alt: 'GIGA',
    symbol: '$GIGA',
    name: 'Gigachad',
    price: '0.018',
    change24h: '+19.6',
    smartBuy: 'Blue-chip wallets accumulating',
    winRate: '77%',
    chain: 'Solana',
    pressure: 'Smart Buy',
    liquidity: '$112M',
  },
  {
    src: 'https://assets.coingecko.com/coins/images/39417/large/ponke.jpg',
    alt: 'PONKE',
    symbol: '$PONKE',
    name: 'Ponke',
    price: '0.215',
    change24h: '+14.8',
    smartBuy: 'Whale 0xB3c... bought $380K',
    winRate: '71%',
    chain: 'Solana',
    pressure: 'Steady Accumulation',
    liquidity: '$198M',
  },
  {
    src: 'https://assets.coingecko.com/coins/images/37229/large/myro.jpg',
    alt: 'MYRO',
    symbol: '$MYRO',
    name: 'Myro',
    price: '0.0032',
    change24h: '+7.9',
    smartBuy: 'KOL wallet entered with $95K',
    winRate: '64%',
    chain: 'Solana',
    pressure: 'Trending',
    liquidity: '$32M',
  },
  {
    src: 'https://assets.coingecko.com/coins/images/36071/large/bome.png',
    alt: 'BOME',
    symbol: '$BOME',
    name: 'Book of Meme',
    price: '0.0048',
    change24h: '+23.4',
    smartBuy: 'Smart wallets bought $165K in volume',
    winRate: '75%',
    chain: 'Solana',
    pressure: 'FOMO Alert',
    liquidity: '$285M',
  },
  {
    src: 'https://assets.coingecko.com/coins/images/40329/large/GOAT.png',
    alt: 'GOAT',
    symbol: '$GOAT',
    name: 'Goatseus Maximus',
    price: '0.1245',
    change24h: '+124.8',
    smartBuy: 'Smart Wallet 0xA1b2... bought $320K (4.2% of pool)',
    winRate: '91%',
    chain: 'Solana',
    pressure: 'High Conviction',
    liquidity: '$2.8M',
  },
  // 以下为补充的多样性条目（确保总计正好 30 个）
  {
    src: 'https://assets.coingecko.com/coins/images/40329/large/GOAT.png', // 备用 GOAT 风格
    alt: 'AI16Z',
    symbol: '$AI16Z',
    name: 'ai16z',
    price: '0.045',
    change24h: '+15.7',
    smartBuy: 'AI agent wallets accumulating heavily',
    winRate: '79%',
    chain: 'Solana',
    pressure: 'High Conviction',
    liquidity: '$95M',
  },
  {
    src: 'https://assets.coingecko.com/coins/images/5/large/dogecoin.png',
    alt: 'SAMO',
    symbol: '$SAMO',
    name: 'Samoyedcoin',
    price: '0.0021',
    change24h: '+9.4',
    smartBuy: 'Solana ecosystem whales adding positions',
    winRate: '67%',
    chain: 'Solana',
    pressure: 'Steady Buy',
    liquidity: '$48M',
  },
  {
    src: 'https://assets.coingecko.com/coins/images/29850/large/pepe-token.jpeg',
    alt: 'TOSHI',
    symbol: '$TOSHI',
    name: 'Toshi',
    price: '0.00012',
    change24h: '+21.3',
    smartBuy: 'Base smart money entered with $180K',
    winRate: '74%',
    chain: 'Base',
    pressure: 'FOMO Alert',
    liquidity: '$65M',
  },
  {
    src: 'https://assets.coingecko.com/coins/images/35529/large/brett.jpg',
    alt: 'SPX',
    symbol: '$SPX6900',
    name: 'SPX6900',
    price: '0.58',
    change24h: '+18.9',
    smartBuy: 'Viral wallets sniped early',
    winRate: '76%',
    chain: 'Base',
    pressure: 'Viral Momentum',
    liquidity: '$112M',
  },
  {
    src: 'https://assets.coingecko.com/coins/images/40100/large/fartcoin.jpg',
    alt: 'MELANIA',
    symbol: '$MELANIA',
    name: 'Melania Meme',
    price: '0.31',
    change24h: '+7.2',
    smartBuy: 'Political smart wallets accumulating',
    winRate: '62%',
    chain: 'Solana',
    pressure: 'Trending',
    liquidity: '$89M',
  },
  {
    src: 'https://assets.coingecko.com/coins/images/40065/large/PENGU.png',
    alt: 'BABYDOGE',
    symbol: '$BABYDOGE',
    name: 'Baby Doge Coin',
    price: '0.0000000012',
    change24h: '+4.8',
    smartBuy: 'Community whales adding quietly',
    winRate: '63%',
    chain: 'Ethereum',
    pressure: 'Steady Accumulation',
    liquidity: '$210M',
  },
  {
    src: 'https://assets.coingecko.com/coins/images/39417/large/ponke.jpg',
    alt: 'CHEESE',
    symbol: '$CHEESE',
    name: 'Cheese',
    price: '0.027',
    change24h: '+29.1',
    smartBuy: 'Smart Money bought $150K in one hour',
    winRate: '81%',
    chain: 'Solana',
    pressure: 'High Conviction',
    liquidity: '$52M',
  },
];
const DEFAULTS = {
  maxVerticalRotationDeg: 5,
  dragSensitivity: 20,
  enlargeTransitionMs: 300,
  segments: 35,
};

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
const normalizeAngle = (d: number) => ((d % 360) + 360) % 360;
const wrapAngleSigned = (deg: number) => {
  const a = (((deg + 180) % 360) + 360) % 360;
  return a - 180;
};

const getDataNumber = (el: HTMLElement, name: string, fallback: number) => {
  const attr = el.dataset[name] ?? el.getAttribute(`data-${name}`);
  const n = attr == null ? NaN : parseFloat(attr);
  return Number.isFinite(n) ? n : fallback;
};

function buildItems(pool: DomeGalleryImageItem[], seg: number): ItemDef[] {
  const xCols = Array.from({ length: seg }, (_, i) => -37 + i * 2);
  const evenYs = [-4, -2, 0, 2, 4];
  const oddYs = [-3, -1, 1, 3, 5];

  const coords = xCols.flatMap((x, c) => {
    const ys = c % 2 === 0 ? evenYs : oddYs;
    return ys.map(y => ({ x, y, sizeX: 2, sizeY: 2 }));
  });

  const totalSlots = coords.length;
  if (pool.length === 0) {
    return coords.map(c => ({ ...c, src: '', alt: '' }));
  }
  if (pool.length > totalSlots) {
    console.warn(
      `[DomeGallery] Provided image count (${pool.length}) exceeds available tiles (${totalSlots}). Some images will not be shown.`
    );
  }

  const normalizedImages = pool.map(image => {
    if (typeof image === 'string') {
      return { src: image, alt: '' } as Omit<ItemDef, 'x' | 'y' | 'sizeX' | 'sizeY'>;
    }
    const base = image as Exclude<DomeGalleryImageItem, string>;
    return {
      ...base,
      src: base.src || '',
      alt: base.alt || base.symbol || '',
    } as Omit<ItemDef, 'x' | 'y' | 'sizeX' | 'sizeY'>;
  });

  const usedImages = Array.from({ length: totalSlots }, (_, i) => normalizedImages[i % normalizedImages.length]);

  for (let i = 1; i < usedImages.length; i++) {
    if (usedImages[i].src === usedImages[i - 1].src) {
      for (let j = i + 1; j < usedImages.length; j++) {
        if (usedImages[j].src !== usedImages[i].src) {
          const tmp = usedImages[i];
          usedImages[i] = usedImages[j];
          usedImages[j] = tmp;
          break;
        }
      }
    }
  }

  return coords.map((c, i) => ({
    ...c,
    ...usedImages[i],
  }));
}

function computeItemBaseRotation(offsetX: number, offsetY: number, sizeX: number, sizeY: number, segments: number) {
  const unit = 360 / segments / 2;
  const rotateY = unit * (offsetX + (sizeX - 1) / 2);
  const rotateX = unit * (offsetY - (sizeY - 1) / 2);
  return { rotateX, rotateY };
}

/** 展开卡片下半部分：主题色由 CSS 变量控制，不启用内部滚动 */
function appendMemeDetailBody(inner: HTMLElement, parent: HTMLElement) {
  const symbol = parent.dataset.symbol;
  if (!symbol) return;

  const wrap = document.createElement('div');
  wrap.className = 'meme-enlarge-content';

  const ch24 = parent.dataset.change24h || '';
  const up = parseFloat(ch24.replace(/[^\d.-]/g, '')) > 0;

  wrap.innerHTML = `
    <div class="meme-enlarge-header">
      <div class="meme-enlarge-symbol">${escapeHtml(symbol)}
        <span class="meme-enlarge-chip">${escapeHtml(parent.dataset.chain || '')}</span>
      </div>
      <div class="meme-enlarge-priceblk">
        <div class="meme-enlarge-price">$${escapeHtml(parent.dataset.price || '')}</div>
        <div class="meme-enlarge-change ${up ? 'is-up' : 'is-down'}">${escapeHtml(ch24)}%</div>
      </div>
    </div>
    <div class="meme-enlarge-smart">
      <div class="meme-enlarge-smart-label">Smart Money</div>
      <div class="meme-enlarge-smart-text">${escapeHtml(parent.dataset.smartbuy || '')}</div>
      <div class="meme-enlarge-win">Win rate: <strong>${escapeHtml(parent.dataset.winrate || '')}</strong></div>
    </div>
    <div class="meme-enlarge-metrics">
      <div class="meme-enlarge-metric">
        <div class="meme-enlarge-metric-label">Liquidity</div>
        <div class="meme-enlarge-metric-value">${escapeHtml(parent.dataset.liquidity || '')}</div>
      </div>
      <div class="meme-enlarge-metric">
        <div class="meme-enlarge-metric-label">Pressure</div>
        <div class="meme-enlarge-metric-value meme-enlarge-pressure">${escapeHtml(parent.dataset.pressure || '')}</div>
      </div>
    </div>
    <div class="meme-enlarge-actions">
      <button type="button" class="meme-enlarge-btn meme-enlarge-btn--primary">Copy Trade</button>
      <button type="button" class="meme-enlarge-btn meme-enlarge-btn--secondary">DexScreener</button>
    </div>
  `;

  inner.appendChild(wrap);
}

function escapeHtml(s: string) {
  return s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export default function DomeGallery({
  images = DEFAULT_MEME_COINS,
  fit = 0.5,
  fitBasis = 'auto',
  minRadius = 600,
  maxRadius = Infinity,
  padFactor = 0.25,
  overlayBlurColor = '#060010',
  maxVerticalRotationDeg = DEFAULTS.maxVerticalRotationDeg,
  dragSensitivity = DEFAULTS.dragSensitivity,
  enlargeTransitionMs = DEFAULTS.enlargeTransitionMs,
  segments = DEFAULTS.segments,
  dragDampening = 2,
  openedImageWidth = '400px',
  openedImageHeight = '400px',
  imageBorderRadius = '30px',
  openedImageBorderRadius = '30px',
  grayscale = false,
  onInitialLoadComplete,
  verticalScale = 1,
  heightGuardFactor = 1.35,
}: DomeGalleryProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const sphereRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const focusedElRef = useRef<HTMLElement | null>(null);
  const originalTilePositionRef = useRef<{ left: number; top: number; width: number; height: number } | null>(null);

  const rotationRef = useRef({ x: 0, y: 0 });
  const startRotRef = useRef({ x: 0, y: 0 });
  const startPosRef = useRef<{ x: number; y: number } | null>(null);
  const draggingRef = useRef(false);
  const cancelTapRef = useRef(false);
  const movedRef = useRef(false);
  const inertiaRAF = useRef<number | null>(null);
  const pointerTypeRef = useRef<'mouse' | 'pen' | 'touch'>('mouse');
  const tapTargetRef = useRef<HTMLElement | null>(null);
  const openingRef = useRef(false);
  const openStartedAtRef = useRef(0);
  const lastDragEndAt = useRef(0);

  const scrollLockedRef = useRef(false);
  const lockScroll = useCallback(() => {
    if (scrollLockedRef.current) return;
    scrollLockedRef.current = true;
    document.body.classList.add('dg-scroll-lock');
  }, []);
  const unlockScroll = useCallback(() => {
    if (!scrollLockedRef.current) return;
    if (rootRef.current?.getAttribute('data-enlarging') === 'true') return;
    if (openingRef.current) return;
    scrollLockedRef.current = false;
    document.body.classList.remove('dg-scroll-lock');
  }, []);

  const items = useMemo(() => buildItems(images, segments), [images, segments]);

  const applyTransform = (xDeg: number, yDeg: number) => {
    const el = sphereRef.current;
    if (el) {
      el.style.transform = `translateZ(calc(var(--radius) * -1)) rotateX(${xDeg}deg) rotateY(${yDeg}deg)`;
    }
  };

  const lockedRadiusRef = useRef<number | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const ro = new ResizeObserver(entries => {
      const cr = entries[0].contentRect;
      const w = Math.max(1, cr.width);
      const h = Math.max(1, cr.height);
      const minDim = Math.min(w, h);
      const maxDim = Math.max(w, h);
      const aspect = w / h;
      let basis: number;
      switch (fitBasis) {
        case 'min':
          basis = minDim;
          break;
        case 'max':
          basis = maxDim;
          break;
        case 'width':
          basis = w;
          break;
        case 'height':
          basis = h;
          break;
        default:
          basis = aspect >= 1.3 ? w : minDim;
      }
      let radius = basis * fit;
      const heightGuard = h * Math.max(0.5, heightGuardFactor);
      radius = Math.min(radius, heightGuard);
      radius = clamp(radius, minRadius, maxRadius);
      lockedRadiusRef.current = Math.round(radius);

      const viewerPad = Math.max(8, Math.round(minDim * padFactor));
      root.style.setProperty('--radius', `${lockedRadiusRef.current}px`);
      root.style.setProperty('--viewer-pad', `${viewerPad}px`);
      root.style.setProperty('--overlay-blur-color', overlayBlurColor);
      root.style.setProperty('--tile-radius', imageBorderRadius);
      root.style.setProperty('--enlarge-radius', openedImageBorderRadius);
      root.style.setProperty('--image-filter', grayscale ? 'grayscale(1)' : 'none');
      applyTransform(rotationRef.current.x, rotationRef.current.y);

      const enlargedOverlay = viewerRef.current?.querySelector('.enlarge') as HTMLElement | undefined;
      if (enlargedOverlay && frameRef.current && mainRef.current) {
        const frameR = frameRef.current.getBoundingClientRect();
        const mainR = mainRef.current.getBoundingClientRect();
        const hasCustomSize = openedImageWidth && openedImageHeight;
        if (hasCustomSize) {
          const tempDiv = document.createElement('div');
          tempDiv.style.cssText = `position: absolute; width: ${openedImageWidth}; height: ${openedImageHeight}; visibility: hidden;`;
          document.body.appendChild(tempDiv);
          const tempRect = tempDiv.getBoundingClientRect();
          document.body.removeChild(tempDiv);

          const centeredLeft = frameR.left - mainR.left + (frameR.width - tempRect.width) / 2;
          const centeredTop = frameR.top - mainR.top + (frameR.height - tempRect.height) / 2;

          enlargedOverlay.style.left = `${centeredLeft}px`;
          enlargedOverlay.style.top = `${centeredTop}px`;
        } else {
          enlargedOverlay.style.left = `${frameR.left - mainR.left}px`;
          enlargedOverlay.style.top = `${frameR.top - mainR.top}px`;
          enlargedOverlay.style.width = `${frameR.width}px`;
          enlargedOverlay.style.height = `${frameR.height}px`;
        }
      }
    });
    ro.observe(root);
    return () => ro.disconnect();
  }, [
    fit,
    fitBasis,
    minRadius,
    maxRadius,
    padFactor,
    overlayBlurColor,
    grayscale,
    imageBorderRadius,
    openedImageBorderRadius,
    openedImageWidth,
    openedImageHeight,
    heightGuardFactor,
  ]);

  useEffect(() => {
    applyTransform(rotationRef.current.x, rotationRef.current.y);
  }, []);

  const stopInertia = useCallback(() => {
    if (inertiaRAF.current) {
      cancelAnimationFrame(inertiaRAF.current);
      inertiaRAF.current = null;
    }
  }, []);

  const startInertia = useCallback(
    (vx: number, vy: number) => {
      const MAX_V = 1.4;
      let vX = clamp(vx, -MAX_V, MAX_V) * 80;
      let vY = clamp(vy, -MAX_V, MAX_V) * 80;
      let frames = 0;
      const d = clamp(dragDampening ?? 0.6, 0, 1);
      const frictionMul = 0.94 + 0.055 * d;
      const stopThreshold = 0.015 - 0.01 * d;
      const maxFrames = Math.round(90 + 270 * d);
      const step = () => {
        vX *= frictionMul;
        vY *= frictionMul;
        if (Math.abs(vX) < stopThreshold && Math.abs(vY) < stopThreshold) {
          inertiaRAF.current = null;
          return;
        }
        if (++frames > maxFrames) {
          inertiaRAF.current = null;
          return;
        }
        const nextX = clamp(rotationRef.current.x - vY / 200, -maxVerticalRotationDeg, maxVerticalRotationDeg);
        const nextY = wrapAngleSigned(rotationRef.current.y + vX / 200);
        rotationRef.current = { x: nextX, y: nextY };
        applyTransform(nextX, nextY);
        inertiaRAF.current = requestAnimationFrame(step);
      };
      stopInertia();
      inertiaRAF.current = requestAnimationFrame(step);
    },
    [dragDampening, maxVerticalRotationDeg, stopInertia]
  );

  const closeEnlarged = useCallback(() => {
    if (performance.now() - openStartedAtRef.current < 100) return;
    const el = focusedElRef.current;
    if (!el) return;
    const parent = el.parentElement as HTMLElement;
    const overlay = viewerRef.current?.querySelector('.enlarge') as HTMLElement | null;
    if (!overlay) return;

    const refDiv = parent.querySelector('.item__image--reference') as HTMLElement | null;
    const originalPos = originalTilePositionRef.current;

    if (!originalPos) {
      overlay.remove();
      if (refDiv) refDiv.remove();
      parent.style.setProperty('--rot-y-delta', '0deg');
      parent.style.setProperty('--rot-x-delta', '0deg');
      el.style.visibility = '';
      el.style.zIndex = '0';
      focusedElRef.current = null;
      rootRef.current?.removeAttribute('data-enlarging');
      openingRef.current = false;
      unlockScroll();
      return;
    }

    const currentRect = overlay.getBoundingClientRect();
    const rootRect = rootRef.current!.getBoundingClientRect();

    const originalPosRelativeToRoot = {
      left: originalPos.left - rootRect.left,
      top: originalPos.top - rootRect.top,
      width: originalPos.width,
      height: originalPos.height,
    };

    const overlayRelativeToRoot = {
      left: currentRect.left - rootRect.left,
      top: currentRect.top - rootRect.top,
      width: currentRect.width,
      height: currentRect.height,
    };

    const animatingOverlay = document.createElement('div');
    animatingOverlay.className = 'enlarge-closing';
    animatingOverlay.style.cssText = `
        position:absolute;
        left:${overlayRelativeToRoot.left}px;
        top:${overlayRelativeToRoot.top}px;
        width:${overlayRelativeToRoot.width}px;
        height:${overlayRelativeToRoot.height}px;
        z-index:9999;
        border-radius:${openedImageBorderRadius};
        overflow:hidden;
        box-shadow:0 10px 30px rgba(0,0,0,.35);
        transition:all ${enlargeTransitionMs}ms ease-out;
        pointer-events:none;
        margin:0;
        transform:none;
        filter:${grayscale ? 'grayscale(1)' : 'none'};
      `;

    const originalImg = overlay.querySelector('img');
    if (originalImg) {
      const clone = originalImg.cloneNode() as HTMLImageElement;
      clone.style.cssText = 'width:100%;height:100%;object-fit:contain;object-position:center;';
      animatingOverlay.appendChild(clone);
    }

    overlay.remove();
    rootRef.current!.appendChild(animatingOverlay);

    void animatingOverlay.getBoundingClientRect();

    requestAnimationFrame(() => {
      animatingOverlay.style.left = `${originalPosRelativeToRoot.left}px`;
      animatingOverlay.style.top = `${originalPosRelativeToRoot.top}px`;
      animatingOverlay.style.width = `${originalPosRelativeToRoot.width}px`;
      animatingOverlay.style.height = `${originalPosRelativeToRoot.height}px`;
      animatingOverlay.style.opacity = '0';
    });

    let finished = false;
    const finalize = () => {
      if (finished) return;
      finished = true;
      window.clearTimeout(fallbackTimer);
      animatingOverlay.removeEventListener('transitionend', onTransitionEnd);
      animatingOverlay.remove();
      originalTilePositionRef.current = null;

      if (refDiv) refDiv.remove();
      parent.style.transition = 'none';
      el.style.transition = 'none';

      parent.style.setProperty('--rot-y-delta', '0deg');
      parent.style.setProperty('--rot-x-delta', '0deg');

      requestAnimationFrame(() => {
        el.style.visibility = '';
        el.style.opacity = '0';
        el.style.zIndex = '0';
        focusedElRef.current = null;
        rootRef.current?.removeAttribute('data-enlarging');

        requestAnimationFrame(() => {
          parent.style.transition = '';
          el.style.transition = 'opacity 300ms ease-out';

          requestAnimationFrame(() => {
            el.style.opacity = '1';
            setTimeout(() => {
              el.style.transition = '';
              el.style.opacity = '';
              openingRef.current = false;
              if (!draggingRef.current && rootRef.current?.getAttribute('data-enlarging') !== 'true') {
                document.body.classList.remove('dg-scroll-lock');
                scrollLockedRef.current = false;
              }
            }, 300);
          });
        });
      });
    };

    const onTransitionEnd = (e: TransitionEvent) => {
      if (e.target !== animatingOverlay) return;
      finalize();
    };
    animatingOverlay.addEventListener('transitionend', onTransitionEnd);
    const fallbackTimer = window.setTimeout(finalize, enlargeTransitionMs + 280);
  }, [enlargeTransitionMs, grayscale, openedImageBorderRadius, unlockScroll]);

  const openItemFromElement = useCallback(
    (el: HTMLElement) => {
      if (openingRef.current) return;
      openingRef.current = true;
      cancelTapRef.current = true;
      setTimeout(() => {
        cancelTapRef.current = false;
      }, 200);
      openStartedAtRef.current = performance.now();
      lockScroll();

      const parent = el.parentElement as HTMLElement;
      focusedElRef.current = el;
      el.setAttribute('data-focused', 'true');

      const offsetX = getDataNumber(parent, 'offsetX', 0);
      const offsetY = getDataNumber(parent, 'offsetY', 0);
      const sizeX = getDataNumber(parent, 'sizeX', 2);
      const sizeY = getDataNumber(parent, 'sizeY', 2);

      const parentRot = computeItemBaseRotation(offsetX, offsetY, sizeX, sizeY, segments);
      const parentY = normalizeAngle(parentRot.rotateY);
      const globalY = normalizeAngle(rotationRef.current.y);
      let rotY = -(parentY + globalY) % 360;
      if (rotY < -180) rotY += 360;
      const rotX = -parentRot.rotateX - rotationRef.current.x;
      parent.style.setProperty('--rot-y-delta', `${rotY}deg`);
      parent.style.setProperty('--rot-x-delta', `${rotX}deg`);

      const refDiv = document.createElement('div');
      refDiv.className = 'item__image item__image--reference';
      refDiv.style.opacity = '0';
      refDiv.style.transform = `rotateX(${-parentRot.rotateX}deg) rotateY(${-parentRot.rotateY}deg)`;
      parent.appendChild(refDiv);

      void refDiv.offsetHeight;

      const tileR = refDiv.getBoundingClientRect();
      const mainR = mainRef.current?.getBoundingClientRect();
      const frameR = frameRef.current?.getBoundingClientRect();

      if (!mainR || !frameR || tileR.width <= 0 || tileR.height <= 0) {
        openingRef.current = false;
        focusedElRef.current = null;
        parent.removeChild(refDiv);
        unlockScroll();
        return;
      }

      originalTilePositionRef.current = {
        left: tileR.left,
        top: tileR.top,
        width: tileR.width,
        height: tileR.height,
      };

      el.style.visibility = 'hidden';
      el.style.zIndex = '0';

      const overlay = document.createElement('div');
      overlay.className = 'enlarge';
      overlay.style.cssText = `position:absolute;left:${frameR.left - mainR.left}px;top:${frameR.top - mainR.top}px;width:${frameR.width}px;height:${frameR.height}px;opacity:0;z-index:30;will-change:transform,opacity;transform-origin:top left;transition:transform ${enlargeTransitionMs}ms ease, opacity ${enlargeTransitionMs}ms ease;border-radius:${openedImageBorderRadius};overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.35);display:flex;flex-direction:column;`;

      const rawSrc = parent.dataset.src || (el.querySelector('img') as HTMLImageElement | null)?.src || '';
      const rawAlt = parent.dataset.alt || (el.querySelector('img') as HTMLImageElement | null)?.alt || '';

      const inner = document.createElement('div');
      inner.className = 'enlarge-inner';

      const hero = document.createElement('div');
      hero.className = 'enlarge-hero';

      const img = document.createElement('img');
      img.src = rawSrc;
      img.alt = rawAlt;
      img.style.cssText = `max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;object-position:center center;filter:${grayscale ? 'grayscale(1)' : 'none'};`;
      img.draggable = false;
      img.onerror = () => {
        const seed = parent.dataset.symbol || rawAlt || 'meme';
        img.src = `https://api.dicebear.com/9.x/glass/svg?seed=${encodeURIComponent(seed)}`;
      };
      hero.appendChild(img);
      inner.appendChild(hero);
      appendMemeDetailBody(inner, parent);

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.setAttribute('aria-label', 'Close');
      closeBtn.textContent = '\u00d7';
      closeBtn.className = 'enlarge-close';
      closeBtn.addEventListener('click', e => {
        e.stopPropagation();
        e.preventDefault();
        closeEnlarged();
      });

      overlay.appendChild(inner);
      overlay.appendChild(closeBtn);

      viewerRef.current!.appendChild(overlay);

      const tx0 = tileR.left - frameR.left;
      const ty0 = tileR.top - frameR.top;
      const sx0 = tileR.width / frameR.width;
      const sy0 = tileR.height / frameR.height;
      const validSx0 = isFinite(sx0) && sx0 > 0 ? sx0 : 1;
      const validSy0 = isFinite(sy0) && sy0 > 0 ? sy0 : 1;

      overlay.style.transform = `translate(${tx0}px, ${ty0}px) scale(${validSx0}, ${validSy0})`;

      setTimeout(() => {
        if (!overlay.parentElement) return;
        overlay.style.opacity = '1';
        overlay.style.transform = 'translate(0px, 0px) scale(1, 1)';
        rootRef.current?.setAttribute('data-enlarging', 'true');
      }, 16);

      const wantsResize = openedImageWidth || openedImageHeight;
      if (wantsResize) {
        const onFirstEnd = (ev: TransitionEvent) => {
          if (ev.propertyName !== 'transform') return;
          overlay.removeEventListener('transitionend', onFirstEnd);
          const prevTransition = overlay.style.transition;
          overlay.style.transition = 'none';
          const tempWidth = openedImageWidth || `${frameR.width}px`;
          const tempHeight = openedImageHeight || `${frameR.height}px`;
          overlay.style.width = tempWidth;
          overlay.style.height = tempHeight;
          const newRect = overlay.getBoundingClientRect();
          overlay.style.width = `${frameR.width}px`;
          overlay.style.height = `${frameR.height}px`;
          void overlay.offsetWidth;
          overlay.style.transition = `left ${enlargeTransitionMs}ms ease, top ${enlargeTransitionMs}ms ease, width ${enlargeTransitionMs}ms ease, height ${enlargeTransitionMs}ms ease`;
          const centeredLeft = frameR.left - mainR.left + (frameR.width - newRect.width) / 2;
          const centeredTop = frameR.top - mainR.top + (frameR.height - newRect.height) / 2;
          requestAnimationFrame(() => {
            overlay.style.left = `${centeredLeft}px`;
            overlay.style.top = `${centeredTop}px`;
            overlay.style.width = tempWidth;
            overlay.style.height = tempHeight;
          });
          const cleanupSecond = () => {
            overlay.removeEventListener('transitionend', cleanupSecond);
            overlay.style.transition = prevTransition;
          };
          overlay.addEventListener('transitionend', cleanupSecond, { once: true });
        };
        overlay.addEventListener('transitionend', onFirstEnd);
      }
    },
    [
      closeEnlarged,
      enlargeTransitionMs,
      grayscale,
      lockScroll,
      openedImageBorderRadius,
      openedImageHeight,
      openedImageWidth,
      segments,
      unlockScroll,
    ]
  );

  useGesture(
    {
      onDragStart: ({ event }) => {
        if (focusedElRef.current) return;
        stopInertia();

        const evt = event as PointerEvent;
        pointerTypeRef.current = (evt.pointerType as 'mouse' | 'pen' | 'touch') || 'mouse';
        if (pointerTypeRef.current === 'touch') evt.preventDefault();
        if (pointerTypeRef.current === 'touch') lockScroll();
        draggingRef.current = true;
        cancelTapRef.current = false;
        movedRef.current = false;
        startRotRef.current = { ...rotationRef.current };
        startPosRef.current = { x: evt.clientX, y: evt.clientY };
        const potential = (evt.target as Element | null)?.closest?.('.item__image') as HTMLElement | null;
        tapTargetRef.current = potential || null;
      },
      onDrag: ({ event, last, velocity: velArr = [0, 0], direction: dirArr = [0, 0], movement }) => {
        if (focusedElRef.current || !draggingRef.current || !startPosRef.current) return;

        const evt = event as PointerEvent;
        if (pointerTypeRef.current === 'touch') evt.preventDefault();

        const dxTotal = evt.clientX - startPosRef.current.x;
        const dyTotal = evt.clientY - startPosRef.current.y;

        if (!movedRef.current) {
          const dist2 = dxTotal * dxTotal + dyTotal * dyTotal;
          if (dist2 > 16) movedRef.current = true;
        }

        const nextX = clamp(
          startRotRef.current.x - dyTotal / dragSensitivity,
          -maxVerticalRotationDeg,
          maxVerticalRotationDeg
        );
        const nextY = startRotRef.current.y + dxTotal / dragSensitivity;

        const cur = rotationRef.current;
        if (cur.x !== nextX || cur.y !== nextY) {
          rotationRef.current = { x: nextX, y: nextY };
          applyTransform(nextX, nextY);
        }

        if (last) {
          draggingRef.current = false;
          let isTap = false;

          if (startPosRef.current) {
            const dx = evt.clientX - startPosRef.current.x;
            const dy = evt.clientY - startPosRef.current.y;
            const dist2 = dx * dx + dy * dy;
            const TAP_THRESH_PX = pointerTypeRef.current === 'touch' ? 10 : 6;
            if (dist2 <= TAP_THRESH_PX * TAP_THRESH_PX) {
              isTap = true;
            }
          }

          const [vMagX, vMagY] = velArr;
          const [dirX, dirY] = dirArr;
          let vx = vMagX * dirX;
          let vy = vMagY * dirY;

          if (!isTap && Math.abs(vx) < 0.001 && Math.abs(vy) < 0.001 && Array.isArray(movement)) {
            const [mx, my] = movement;
            vx = (mx / dragSensitivity) * 0.02;
            vy = (my / dragSensitivity) * 0.02;
          }

          if (!isTap && (Math.abs(vx) > 0.005 || Math.abs(vy) > 0.005)) {
            startInertia(vx, vy);
          }
          startPosRef.current = null;
          cancelTapRef.current = !isTap;

          if (isTap && tapTargetRef.current && !focusedElRef.current) {
            openItemFromElement(tapTargetRef.current);
          }
          tapTargetRef.current = null;

          if (cancelTapRef.current) setTimeout(() => (cancelTapRef.current = false), 120);
          if (pointerTypeRef.current === 'touch') unlockScroll();
          if (movedRef.current) lastDragEndAt.current = performance.now();
          movedRef.current = false;
        }
      },
    },
    { target: mainRef, eventOptions: { passive: false } }
  );

  useEffect(() => {
    const scrim = scrimRef.current;
    if (!scrim) return;
    scrim.addEventListener('click', closeEnlarged);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeEnlarged();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      scrim.removeEventListener('click', closeEnlarged);
      window.removeEventListener('keydown', onKey);
    };
  }, [closeEnlarged]);

  const onTileClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (draggingRef.current) return;
      if (movedRef.current) return;
      if (cancelTapRef.current) return;
      if (performance.now() - lastDragEndAt.current < 80) return;
      if (openingRef.current) return;
      openItemFromElement(e.currentTarget);
    },
    [openItemFromElement]
  );

  const onTilePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== 'touch') return;
      if (draggingRef.current) return;
      if (movedRef.current) return;
      if (cancelTapRef.current) return;
      if (performance.now() - lastDragEndAt.current < 80) return;
      if (openingRef.current) return;
      openItemFromElement(e.currentTarget);
    },
    [openItemFromElement]
  );

  const handleImageError = (ev: React.SyntheticEvent<HTMLImageElement>, it: ItemDef) => {
    const seed = it.symbol || it.alt || 'meme';
    const fallback = `https://api.dicebear.com/9.x/glass/svg?seed=${encodeURIComponent(seed)}`;
    if (ev.currentTarget.src !== fallback) ev.currentTarget.src = fallback;
  };

  useEffect(() => {
    return () => {
      document.body.classList.remove('dg-scroll-lock');
    };
  }, []);

  useLayoutEffect(() => {
    if (!onInitialLoadComplete) return;
    const sphere = sphereRef.current;
    if (!sphere) return;

    let cancelled = false;
    let finished = false;
    let scheduledMin = false;
    let maxTimer: ReturnType<typeof setTimeout> | undefined;
    let minTimer: ReturnType<typeof setTimeout> | undefined;
    let raf1 = 0;
    let raf2 = 0;

    const uniquePool = [...new Set(items.map(it => it.src).filter(Boolean))];
    const needDistinct =
      uniquePool.length === 0
        ? 0
        : Math.min(uniquePool.length, Math.max(5, Math.ceil(uniquePool.length * 0.38)));

    const MIN_MS = 520;
    const MAX_MS = 8000;
    const t0 = performance.now();

    const finish = () => {
      if (cancelled || finished) return;
      finished = true;
      if (maxTimer !== undefined) window.clearTimeout(maxTimer);
      if (minTimer !== undefined) window.clearTimeout(minTimer);
      onInitialLoadComplete();
    };

    maxTimer = window.setTimeout(() => finish(), MAX_MS);

    const scheduleFinishAfterMin = () => {
      if (scheduledMin || cancelled || finished) return;
      scheduledMin = true;
      if (maxTimer !== undefined) {
        window.clearTimeout(maxTimer);
        maxTimer = undefined;
      }
      const wait = Math.max(0, MIN_MS - (performance.now() - t0));
      minTimer = window.setTimeout(() => finish(), wait);
    };

    const arm = () => {
      if (cancelled) return;
      const imgs = Array.from(sphere.querySelectorAll<HTMLImageElement>('.item img'));
      const doneKeys = new Set<string>();

      const bump = (key: string) => {
        if (!key || cancelled || finished) return;
        doneKeys.add(key);
        if (needDistinct === 0 || doneKeys.size >= needDistinct) scheduleFinishAfterMin();
      };

      if (needDistinct === 0) {
        scheduleFinishAfterMin();
        return;
      }

      for (const img of imgs) {
        const row = img.closest('.item') as HTMLElement | undefined;
        const key = row?.dataset.src || img.getAttribute('src') || '';
        const onDone = () => bump(key);
        if (img.complete) onDone();
        else {
          img.addEventListener('load', onDone, { once: true });
          img.addEventListener('error', onDone, { once: true });
        }
      }

      if (!cancelled && !finished && doneKeys.size >= needDistinct) scheduleFinishAfterMin();
    };

    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(arm);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      if (maxTimer !== undefined) window.clearTimeout(maxTimer);
      if (minTimer !== undefined) window.clearTimeout(minTimer);
    };
  }, [items, onInitialLoadComplete]);

  const rootStyle = {
    ['--segments-x' as string]: segments,
    ['--segments-y' as string]: segments,
    ['--overlay-blur-color' as string]: overlayBlurColor,
    ['--tile-radius' as string]: imageBorderRadius,
    ['--enlarge-radius' as string]: openedImageBorderRadius,
    ['--image-filter' as string]: grayscale ? 'grayscale(1)' : 'none',
  } as CSSProperties;

  return (
    <div ref={rootRef} className="sphere-root" style={rootStyle}>
      <main ref={mainRef} className="sphere-main">
        <div className="stage">
          <div
            className="sphere-flatten"
            style={{
              transform: `scaleY(${clamp(verticalScale, 0.22, 1)})`,
              transformStyle: 'preserve-3d',
            }}
          >
            <div ref={sphereRef} className="sphere">
              {items.map((it, i) => (
              <div
                key={`${it.x},${it.y},${i}`}
                className="item"
                data-src={it.src}
                data-alt={it.alt}
                data-offset-x={it.x}
                data-offset-y={it.y}
                data-size-x={it.sizeX}
                data-size-y={it.sizeY}
                data-symbol={it.symbol ?? ''}
                data-name={it.name ?? ''}
                data-price={it.price ?? ''}
                data-change24h={it.change24h ?? ''}
                data-smartbuy={it.smartBuy ?? ''}
                data-winrate={it.winRate ?? ''}
                data-chain={it.chain ?? ''}
                data-pressure={it.pressure ?? ''}
                data-liquidity={it.liquidity ?? ''}
                style={
                  {
                    ['--offset-x' as string]: it.x,
                    ['--offset-y' as string]: it.y,
                    ['--item-size-x' as string]: it.sizeX,
                    ['--item-size-y' as string]: it.sizeY,
                  } as CSSProperties
                }
              >
                <div
                  className="item__image"
                  role="button"
                  tabIndex={0}
                  aria-label={it.alt || 'Open image'}
                  onClick={onTileClick}
                  onPointerUp={onTilePointerUp}
                >
                  <img src={it.src} draggable={false} alt={it.alt} onError={e => handleImageError(e, it)} />
                  {it.symbol ? (
                    <div className="tile-label">
                      <span>{it.symbol}</span>
                      <span className={parseFloat(String(it.change24h || '0').replace(/[^\d.-]/g, '')) > 0 ? 'up' : 'down'}>
                        {it.change24h}%
                      </span>
                    </div>
                  ) : null}
                </div>
              </div>
              ))}
            </div>
          </div>
        </div>

        <div className="overlay" />
        <div className="overlay--blur" />
        <div className="edge-fade edge-fade--top" />
        <div className="edge-fade edge-fade--bottom" />

        <div className="viewer" ref={viewerRef}>
          <div ref={scrimRef} className="scrim" />
          <div ref={frameRef} className="frame" />
        </div>
      </main>
    </div>
  );
}
