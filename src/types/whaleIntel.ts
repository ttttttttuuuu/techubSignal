/** 链上地址集群（后续可与后端 DTO 对齐） */
export type WhaleChain = 'ETH' | 'BTC' | 'SOL' | 'ARB' | 'BASE'

export interface AddressCluster {
  id: string
  name: string
  chain: WhaleChain
  addressCount: number
  totalUsdExposure: string
  riskScore: number
  labels: string[]
  lastActivityAt: string
}

export type RelationStrength = 'high' | 'medium' | 'low'

/** 关联地址边（图挖掘结果） */
export interface RelatedAddressEdge {
  id: string
  sourceAddress: string
  targetAddress: string
  strength: RelationStrength
  evidence: string
  mutualTxCount: number
  firstSeenAt: string
  chain: WhaleChain
}

export type FlowAlertSeverity = 'critical' | 'warning' | 'info'
export type FlowAlertKind = 'deposit' | 'withdraw'

/** 大额充提预警 */
export interface FlowAlert {
  id: string
  severity: FlowAlertSeverity
  kind: FlowAlertKind
  entityLabel: string | null
  address: string
  chain: WhaleChain
  asset: string
  amount: string
  usdValue: string
  venue: string
  occurredAt: string
}

export interface WhaleIntelSummary {
  clusterCount: number
  relatedEdgeCount24h: number
  flowAlertCount24h: number
  monitoredUsd: string
}

/** 左侧「交易所 / 标的」情报卡片（演示数据） */
export interface ExchangeSpotlight {
  id: string
  venueName: string
  tokenSymbol: string
  tokenName: string
  priceUsd: string
  change24hPct: string
  change24hPositive: boolean
  volume24h: string
  marketCap: string
  ath: string
  atl: string
  ctaHref: string
}

export type TransferFlowFilter = 'all' | 'cex_dex' | 'large_cap' | 'whale_only'

/** 左侧「交易所资金流」表格筛选（与右侧转账筛选分离） */
export type ExchangeFlowTableFilter = 'cex_dex' | 'mcap_100m' | 'vol_100k'

/** 交易所各资产净流 / 成交量（演示数据，对齐 Arkham Exchange Flows） */
export interface ExchangeFlowRow {
  id: string
  symbol: string
  price: string
  priceChangePct: string
  priceChangePositive: boolean
  volume: string
  volumeChangePct: string
  volumeChangePositive: boolean
  netflow: string
  netflowChangePct: string
  netflowPositive: boolean
  /** 条形图相对宽度 0–100 */
  netflowBarPct: number
  /** 供排序用 */
  netflowSortKey: number
  volumeSortKey: number
  filters: ExchangeFlowTableFilter[]
}

/** 右侧多地址转账流（演示数据） */
export interface WhaleTransferRow {
  id: string
  chain: WhaleChain
  occurredAt: string
  fromLabel: string
  toLabel: string
  asset: string
  amount: string
  usdValue: string
  /** 用于筛选 chips */
  flowFilter: TransferFlowFilter[]
}

/** 标签气质（用于样式，与 Arkham 式色块对应） */
export type InsightTagTone = 'neutral' | 'negative' | 'positive' | 'accent' | 'whale' | 'onchain'

/** 搜索与下方双栏之间的「集群 · 趋势洞察」卡片 */
export interface ClusterTrendInsight {
  id: string
  tags: { tone: InsightTagTone; labelKey: string }[]
  /** i18n：`whale_intel.insight_stories.<storyKey>` */
  storyKey: string
  /** 底部展示用代币符号（无图时用首字母圆点） */
  tokenSymbols: string[]
  occurredAt: string
  updateCount: number
}
