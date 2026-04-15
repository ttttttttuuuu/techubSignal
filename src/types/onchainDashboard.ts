/** 链上数据看板 DTO（可与后端对齐；当前由 mock 填充） */

export type WhaleActivitySide = 'long' | 'short' | 'neutral'

export interface SplitMetricSlice {
  labelKey: string
  valueDisplay: string
  pct?: number
}

export interface SummarySplitMetric {
  id: string
  titleKey: string
  totalDisplay: string
  long: SplitMetricSlice
  short: SplitMetricSlice
  /** 0–100，用于双色进度条；无则仅展示数值 */
  longSharePct?: number
}

export interface WhaleActivityRow {
  id: string
  addressShort: string
  addressFull: string
  symbol: string
  activityKey: string
  positionDisplay: string
  priceDisplay: string
  timeDisplay: string
  side: WhaleActivitySide
  highlight?: boolean
}

export interface RatioSummary {
  longTraders: number
  shortTraders: number
  ratio: number
}

export interface LsTimePoint {
  at: string
  traders: number
  longShortRatio: number
}

export interface AssetLongShortRow {
  symbol: string
  longPct: number
  shortPct: number
}

/** 大额仓位 / 钱包分析表（与后端 DTO 对齐用） */
export interface WalletPositionRow {
  id: string
  rank: number
  favorite?: boolean
  userShort: string
  userFull: string
  symbol: string
  side: 'long' | 'short'
  positionUsd: string
  positionCoin: string
  pnlUsd: string
  pnlPct: string
  pnlPositive: boolean
  entryPrice: string
  leverageMargin: string
  liqPrice: string
  margin: string
  fundingFee: string
  fundingPositive: boolean
  markPrice: string
  entryTime: string
  entryDate: string
}

export interface OnchainDashboardSnapshot {
  updatedAt: string
  summaryMetrics: SummarySplitMetric[]
  whaleActivity: WhaleActivityRow[]
  ratioSummary: RatioSummary
  lsTimeSeries: LsTimePoint[]
  assetLongShort: AssetLongShortRow[]
  walletPositions: WalletPositionRow[]
}
