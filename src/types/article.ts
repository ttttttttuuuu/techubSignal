/**
 * 文章编辑器 / 渲染器类型（与 techubpro `types/index` Article 相关定义对齐）
 */
export interface ArticleAuthor {
  id: string
  username: string
  avatar: string
  role?: 'free' | 'pro' | 'vip'
  followers?: number
  points?: number
  circles?: number
}

export type ArticleBlockType =
  | 'paragraph'
  | 'heading'
  | 'bulletList'
  | 'orderedList'
  | 'blockquote'
  | 'codeBlock'
  | 'image'
  | 'tokenCard'
  | 'priceChart'
  | 'onchainPanel'
  | 'signalCard'
  | 'portfolio'
  | 'contractInfo'
  | 'nftCard'
  | 'yieldCalc'
  | 'fearGreed'
  | 'fundingRate'
  | 'liquidationMap'
  | 'whaleTracker'
  | 'paywall'

export interface ArticleBlock {
  id: string
  type: ArticleBlockType
  access: 'free' | 'paid'
  /** 与 techubpro 一致：各 Web3 块 attrs 结构由块类型决定 */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 依 `type` 在渲染/编辑器分支中收窄为各 *Attrs
  attrs: Record<string, any>
  content?: unknown
  locked?: boolean
}

export interface TokenCardAttrs {
  symbol: string
  title?: string
  description?: string
  showFields?: ('price' | 'change' | 'marketCap' | 'volume' | 'highLow' | 'rank')[]
  compareSymbol?: string
}

export interface PriceChartAttrs {
  symbol: string
  interval: '1h' | '4h' | '1d' | '1w'
  chartType: 'line' | 'candlestick' | 'area'
  title?: string
  description?: string
  height?: 'small' | 'medium' | 'large'
  showVolume?: boolean
  showMA?: boolean
  timeRange?: '7d' | '30d' | '90d' | '1y'
}

export interface OnchainPanelAttrs {
  symbol: string
  metrics: ('whaleChange' | 'exchangeFlow' | 'activeAddresses' | 'addressConcentration')[]
  title?: string
  description?: string
  layout?: 'grid' | 'list'
  timeframe?: '24h' | '7d' | '30d'
}

export interface SignalCardAttrs {
  signalId: string
  title?: string
  description?: string
  showDimensions?: (
    | 'onchain'
    | 'derivatives'
    | 'sentiment'
    | 'prediction'
    | 'funding'
    | 'liquidation'
  )[]
  layout?: 'card' | 'detailed'
}

export interface PortfolioPosition {
  symbol: string
  weight: number
  direction: 'long' | 'short'
}

export interface PortfolioAttrs {
  title?: string
  description?: string
  positions: PortfolioPosition[]
}

export interface ContractInfoAttrs {
  title?: string
  description?: string
  chain: 'ethereum' | 'bsc' | 'polygon' | 'arbitrum' | 'solana'
  address: string
  showMetrics?: ('tvl' | 'holders' | 'txCount' | 'auditStatus')[]
}

export interface NftCardAttrs {
  title?: string
  description?: string
  collection: string
  tokenId: string
  showDetails?: ('floorPrice' | 'holders' | 'rarity' | 'history')[]
  floorPrice?: string
  holders?: string
  rarity?: string
  imageUrl?: string
}

export interface YieldCalcAttrs {
  title?: string
  description?: string
  symbol: string
  investment: number
  period: '7d' | '30d' | '90d' | '1y'
  strategy?: 'hold' | 'dca' | 'stake'
}

export interface FearGreedAttrs {
  title?: string
  description?: string
  showHistory: boolean
  timeRange?: '7d' | '30d' | '90d'
}

export interface FundingRateAttrs {
  title?: string
  description?: string
  symbols: string[]
  exchanges: ('binance' | 'okx' | 'bybit' | 'bitget')[]
}

export interface LiquidationMapAttrs {
  title?: string
  description?: string
  symbol: string
  range: '5%' | '10%' | '20%'
  showVolume?: boolean
}

export interface WhaleTrackerAttrs {
  title?: string
  description?: string
  chain: 'ethereum' | 'bsc' | 'polygon' | 'arbitrum' | 'solana'
  minAmount: number
  timeframe?: '1h' | '24h' | '7d'
  showType?: 'all' | 'transfer' | 'swap' | 'bridge'
}

export interface Article {
  id: string
  author: ArticleAuthor
  title: string
  cover_image?: string
  summary?: string
  blocks: ArticleBlock[]
  tags: string[]
  status: 'draft' | 'published'
  is_premium: boolean
  published_at?: string
  created_at: string
  updated_at: string
  likes: number
  comments: number
  comments_count?: number
  comments_enabled?: boolean
  views: number
}

export interface Signal {
  id: string
  pair: string
  score: number
  sentiment: 'bullish' | 'neutral' | 'bearish'
  dimensions: {
    onchain: number
    derivatives: number
    sentiment: number
    prediction: number
    funding: number
    liquidation: number
  }
  updated_at: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
}

export interface PaginationParams {
  page?: number
  limit?: number
}
