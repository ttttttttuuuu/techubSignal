/**
 * 巨鲸情报 API 层：当前为本地假数据 + 模拟延迟。
 * 后续接入真实服务时，将函数体替换为 fetch('/api/...') 并保持返回类型不变即可。
 */
import type {
  AddressCluster,
  ClusterTrendInsight,
  ExchangeFlowRow,
  ExchangeSpotlight,
  FlowAlert,
  RelatedAddressEdge,
  RelationStrength,
  WhaleIntelSummary,
  WhaleTransferRow,
} from '@/types/whaleIntel'

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))

const FAKE_SUMMARY: WhaleIntelSummary = {
  clusterCount: 1842,
  relatedEdgeCount24h: 326,
  flowAlertCount24h: 47,
  monitoredUsd: '$2.4B',
}

const FAKE_CLUSTERS: AddressCluster[] = [
  {
    id: 'cl-001',
    name: 'Wintermute 做市集群',
    chain: 'ETH',
    addressCount: 128,
    totalUsdExposure: '$412M',
    riskScore: 22,
    labels: ['MM', 'CEX 对手方'],
    lastActivityAt: '2026-04-14T08:12:00Z',
  },
  {
    id: 'cl-002',
    name: '某 L2 基金会托管',
    chain: 'ARB',
    addressCount: 34,
    totalUsdExposure: '$89M',
    riskScore: 41,
    labels: ['基金会', '多签'],
    lastActivityAt: '2026-04-14T06:40:00Z',
  },
  {
    id: 'cl-003',
    name: '高胜率聪明钱子图',
    chain: 'ETH',
    addressCount: 56,
    totalUsdExposure: '$31M',
    riskScore: 68,
    labels: ['Smart Money', 'DeFi'],
    lastActivityAt: '2026-04-14T05:01:00Z',
  },
  {
    id: 'cl-004',
    name: '跨链桥热钱包簇',
    chain: 'BASE',
    addressCount: 19,
    totalUsdExposure: '$18M',
    riskScore: 55,
    labels: ['Bridge', 'Hot'],
    lastActivityAt: '2026-04-13T22:18:00Z',
  },
]

const FAKE_RELATED: RelatedAddressEdge[] = [
  {
    id: 're-1',
    sourceAddress: '0x7a2d…f3e1',
    targetAddress: '0x9c41…02ab',
    strength: 'high',
    evidence: '共同向同一合约路由 42 笔、时间窗 < 6h',
    mutualTxCount: 42,
    firstSeenAt: '2026-04-10T14:22:00Z',
    chain: 'ETH',
  },
  {
    id: 're-2',
    sourceAddress: '0x3b1c…a8d4',
    targetAddress: '0x1f0e…77cd',
    strength: 'medium',
    evidence: '稳定币中转环 + 相同 gas 赞助地址',
    mutualTxCount: 17,
    firstSeenAt: '2026-04-11T09:05:00Z',
    chain: 'ETH',
  },
  {
    id: 're-3',
    sourceAddress: 'bc1qxy…kpys',
    targetAddress: 'bc1qm34…ztw',
    strength: 'low',
    evidence: 'UTXO 共聚类 + 交易所提款图谱',
    mutualTxCount: 6,
    firstSeenAt: '2026-04-12T18:30:00Z',
    chain: 'BTC',
  },
]

const FAKE_EXCHANGE_FLOWS: ExchangeFlowRow[] = [
  {
    id: 'ef-1',
    symbol: 'AWE',
    price: '$0.052',
    priceChangePct: '+3.1%',
    priceChangePositive: true,
    volume: '$117.02K',
    volumeChangePct: '-49.28%',
    volumeChangePositive: false,
    netflow: '+$112.67K',
    netflowChangePct: '+8.2%',
    netflowPositive: true,
    netflowBarPct: 78,
    netflowSortKey: 112670,
    volumeSortKey: 117020,
    filters: ['cex_dex', 'vol_100k'],
  },
  {
    id: 'ef-2',
    symbol: 'LIT',
    price: '$1.24',
    priceChangePct: '-1.8%',
    priceChangePositive: false,
    volume: '$2.41M',
    volumeChangePct: '+12.4%',
    volumeChangePositive: true,
    netflow: '-$88.20K',
    netflowChangePct: '-4.1%',
    netflowPositive: false,
    netflowBarPct: 45,
    netflowSortKey: -88200,
    volumeSortKey: 2410000,
    filters: ['cex_dex', 'mcap_100m', 'vol_100k'],
  },
  {
    id: 'ef-3',
    symbol: 'KAITO',
    price: '$0.88',
    priceChangePct: '+6.0%',
    priceChangePositive: true,
    volume: '$505.42M',
    volumeChangePct: '+2.1%',
    volumeChangePositive: true,
    netflow: '+$3.21M',
    netflowChangePct: '+15.0%',
    netflowPositive: true,
    netflowBarPct: 100,
    netflowSortKey: 3210000,
    volumeSortKey: 505420000,
    filters: ['cex_dex', 'mcap_100m', 'vol_100k'],
  },
  {
    id: 'ef-4',
    symbol: 'IMX',
    price: '$0.321',
    priceChangePct: '-0.24%',
    priceChangePositive: false,
    volume: '$89.12M',
    volumeChangePct: '-7.8%',
    volumeChangePositive: false,
    netflow: '-$210.00K',
    netflowChangePct: '-1.2%',
    netflowPositive: false,
    netflowBarPct: 52,
    netflowSortKey: -210000,
    volumeSortKey: 89120000,
    filters: ['mcap_100m', 'vol_100k'],
  },
  {
    id: 'ef-5',
    symbol: 'TRX',
    price: '$0.321',
    priceChangePct: '-0.24%',
    priceChangePositive: false,
    volume: '$505.42M',
    volumeChangePct: '+0.8%',
    volumeChangePositive: true,
    netflow: '+$1.02M',
    netflowChangePct: '+3.4%',
    netflowPositive: true,
    netflowBarPct: 92,
    netflowSortKey: 1020000,
    volumeSortKey: 505420000,
    filters: ['cex_dex', 'mcap_100m', 'vol_100k'],
  },
  {
    id: 'ef-6',
    symbol: 'MEME',
    price: '$0.0012',
    priceChangePct: '+22.0%',
    priceChangePositive: true,
    volume: '$42.00K',
    volumeChangePct: '+180.0%',
    volumeChangePositive: true,
    netflow: '+$9.80K',
    netflowChangePct: '+40.0%',
    netflowPositive: true,
    netflowBarPct: 28,
    netflowSortKey: 9800,
    volumeSortKey: 42000,
    filters: ['cex_dex', 'vol_100k'],
  },
]

const FAKE_EXCHANGE_SPOTLIGHT: ExchangeSpotlight = {
  id: 'ex-fet-demo',
  venueName: 'Techub Spot',
  tokenSymbol: 'FET',
  tokenName: 'Artificial Superintelligence Alliance',
  priceUsd: '$0.236',
  change24hPct: '+3.43%',
  change24hPositive: true,
  volume24h: '$42.8M',
  marketCap: '$612M',
  ath: '$3.28',
  atl: '$0.052',
  ctaHref: '#',
}

const FAKE_TRANSFERS: WhaleTransferRow[] = [
  {
    id: 'tx-1',
    chain: 'ETH',
    occurredAt: new Date(Date.now() - 60 * 1000).toISOString(),
    fromLabel: 'PancakeSwap: V3 Pool',
    toLabel: '0xf429…7eFC',
    asset: 'ETH',
    amount: '1,240',
    usdValue: '$3.98M',
    flowFilter: ['all', 'cex_dex'],
  },
  {
    id: 'tx-2',
    chain: 'ETH',
    occurredAt: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
    fromLabel: 'Binance 14',
    toLabel: 'Wintermute: OTC',
    asset: 'USDT',
    amount: '18,200,000',
    usdValue: '$18.2M',
    flowFilter: ['all', 'cex_dex', 'whale_only'],
  },
  {
    id: 'tx-3',
    chain: 'SOL',
    occurredAt: new Date(Date.now() - 22 * 60 * 1000).toISOString(),
    fromLabel: 'DYw8jC…9xKp',
    toLabel: 'Coinbase Hot',
    asset: 'SOL',
    amount: '92,400',
    usdValue: '$13.6M',
    flowFilter: ['all', 'cex_dex', 'whale_only'],
  },
  {
    id: 'tx-4',
    chain: 'ARB',
    occurredAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    fromLabel: 'Aave V3 Pool',
    toLabel: '0xdead…beef',
    asset: 'USDC',
    amount: '4,500,000',
    usdValue: '$4.5M',
    flowFilter: ['all', 'large_cap'],
  },
  {
    id: 'tx-5',
    chain: 'BASE',
    occurredAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    fromLabel: '0x7a2d…f3e1',
    toLabel: 'Uniswap V3',
    asset: 'cbETH',
    amount: '3,200',
    usdValue: '$10.2M',
    flowFilter: ['all', 'cex_dex'],
  },
  {
    id: 'tx-6',
    chain: 'ETH',
    occurredAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    fromLabel: 'OKX Hot',
    toLabel: 'Lido: stETH Vault',
    asset: 'stETH',
    amount: '5,100',
    usdValue: '$16.4M',
    flowFilter: ['all', 'cex_dex', 'large_cap'],
  },
  {
    id: 'tx-7',
    chain: 'BTC',
    occurredAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    fromLabel: 'bc1q…kpys',
    toLabel: 'Kraken Cold',
    asset: 'BTC',
    amount: '420',
    usdValue: '$28.1M',
    flowFilter: ['all', 'cex_dex', 'whale_only'],
  },
  {
    id: 'tx-8',
    chain: 'ETH',
    occurredAt: new Date(Date.now() - 3 * 60 * 1000).toISOString(),
    fromLabel: 'Curve 3pool',
    toLabel: 'Maker: PSM',
    asset: 'USDC',
    amount: '9,800,000',
    usdValue: '$9.8M',
    flowFilter: ['all', 'cex_dex', 'large_cap'],
  },
  {
    id: 'tx-9',
    chain: 'ETH',
    occurredAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
    fromLabel: 'Bybit Hot Wallet',
    toLabel: '0x9f2a…c01b',
    asset: 'ETH',
    amount: '2,850',
    usdValue: '$9.1M',
    flowFilter: ['all', 'cex_dex', 'whale_only'],
  },
  {
    id: 'tx-10',
    chain: 'ARB',
    occurredAt: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
    fromLabel: 'GMX Vault: V2',
    toLabel: 'Binance 20',
    asset: 'ARB',
    amount: '12,400,000',
    usdValue: '$7.2M',
    flowFilter: ['all', 'cex_dex', 'large_cap'],
  },
  {
    id: 'tx-11',
    chain: 'BASE',
    occurredAt: new Date(Date.now() - 55 * 60 * 1000).toISOString(),
    fromLabel: 'Friend.tech Keys',
    toLabel: '0x4a88…91ee',
    asset: 'ETH',
    amount: '890',
    usdValue: '$2.84M',
    flowFilter: ['all', 'cex_dex'],
  },
  {
    id: 'tx-12',
    chain: 'SOL',
    occurredAt: new Date(Date.now() - 70 * 60 * 1000).toISOString(),
    fromLabel: 'Jupiter: Route',
    toLabel: 'Phantom: Treasury',
    asset: 'SOL',
    amount: '58,200',
    usdValue: '$8.55M',
    flowFilter: ['all', 'cex_dex', 'whale_only'],
  },
  {
    id: 'tx-13',
    chain: 'ETH',
    occurredAt: new Date(Date.now() - 95 * 60 * 1000).toISOString(),
    fromLabel: '0x1db9…77ac',
    toLabel: 'Bitfinex Cold',
    asset: 'WBTC',
    amount: '142',
    usdValue: '$9.4M',
    flowFilter: ['all', 'cex_dex', 'whale_only'],
  },
  {
    id: 'tx-14',
    chain: 'ETH',
    occurredAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    fromLabel: 'EigenLayer Pod',
    toLabel: 'Coinbase Prime',
    asset: 'ETH',
    amount: '6,600',
    usdValue: '$21.1M',
    flowFilter: ['all', 'cex_dex', 'large_cap', 'whale_only'],
  },
  {
    id: 'tx-15',
    chain: 'ARB',
    occurredAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    fromLabel: 'Camelot: V3 Pool',
    toLabel: '0x88c6…aa02',
    asset: 'ARB',
    amount: '8,900,000',
    usdValue: '$5.1M',
    flowFilter: ['all', 'cex_dex'],
  },
  {
    id: 'tx-16',
    chain: 'BTC',
    occurredAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    fromLabel: 'OKX Cold',
    toLabel: 'bc1p…m9qx',
    asset: 'BTC',
    amount: '315',
    usdValue: '$21.0M',
    flowFilter: ['all', 'cex_dex', 'whale_only'],
  },
  {
    id: 'tx-17',
    chain: 'ETH',
    occurredAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    fromLabel: 'Morpho Blue: Market',
    toLabel: 'Spark: DAI',
    asset: 'USDC',
    amount: '22,000,000',
    usdValue: '$22.0M',
    flowFilter: ['all', 'large_cap', 'whale_only'],
  },
  {
    id: 'tx-18',
    chain: 'SOL',
    occurredAt: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
    fromLabel: 'Raydium CLMM',
    toLabel: 'Kraken Hot',
    asset: 'USDT',
    amount: '31,500,000',
    usdValue: '$31.5M',
    flowFilter: ['all', 'cex_dex', 'large_cap', 'whale_only'],
  },
  {
    id: 'tx-19',
    chain: 'BASE',
    occurredAt: new Date(Date.now() - 14 * 60 * 60 * 1000).toISOString(),
    fromLabel: 'Aerodrome SlipStream',
    toLabel: '0x2f31…bb11',
    asset: 'USDbC',
    amount: '5,200,000',
    usdValue: '$5.2M',
    flowFilter: ['all', 'cex_dex', 'large_cap'],
  },
  {
    id: 'tx-20',
    chain: 'ETH',
    occurredAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
    fromLabel: 'FTX Bankruptcy',
    toLabel: '0x59a2…ee44',
    asset: 'ETH',
    amount: '14,200',
    usdValue: '$45.4M',
    flowFilter: ['all', 'cex_dex', 'whale_only'],
  },
  {
    id: 'tx-21',
    chain: 'ARB',
    occurredAt: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
    fromLabel: 'Balancer: Composable',
    toLabel: 'Arbitrum Bridge',
    asset: 'ETH',
    amount: '1,980',
    usdValue: '$6.33M',
    flowFilter: ['all', 'cex_dex'],
  },
  {
    id: 'tx-22',
    chain: 'ETH',
    occurredAt: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
    fromLabel: '0xbea0…331f',
    toLabel: 'Huobi 18',
    asset: 'USDT',
    amount: '48,000,000',
    usdValue: '$48.0M',
    flowFilter: ['all', 'cex_dex', 'large_cap', 'whale_only'],
  },
]

const FAKE_ALERTS: FlowAlert[] = [
  {
    id: 'al-1',
    severity: 'critical',
    kind: 'withdraw',
    entityLabel: 'Binance',
    address: '0x28c6…01fa',
    chain: 'ETH',
    asset: 'ETH',
    amount: '18,200',
    usdValue: '$58.2M',
    venue: 'Binance Hot → 未知合约',
    occurredAt: '2026-04-14T07:55:00Z',
  },
  {
    id: 'al-2',
    severity: 'warning',
    kind: 'deposit',
    entityLabel: null,
    address: '0xdead…beef',
    chain: 'ARB',
    asset: 'USDC',
    amount: '12,400,000',
    usdValue: '$12.4M',
    venue: '链上 → Coinbase Prime',
    occurredAt: '2026-04-14T07:12:00Z',
  },
  {
    id: 'al-3',
    severity: 'info',
    kind: 'withdraw',
    entityLabel: 'OKX',
    address: '0x8894…3321',
    chain: 'ETH',
    asset: 'stETH',
    amount: '9,050',
    usdValue: '$29.1M',
    venue: 'OKX → Lido Router',
    occurredAt: '2026-04-14T04:40:00Z',
  },
  {
    id: 'al-4',
    severity: 'warning',
    kind: 'deposit',
    entityLabel: 'Jump Trading',
    address: 'DYw8jC…9xKp',
    chain: 'SOL',
    asset: 'SOL',
    amount: '420,000',
    usdValue: '$62.0M',
    venue: '多签金库 → Kraken',
    occurredAt: '2026-04-13T21:08:00Z',
  },
]

export async function fetchWhaleIntelSummary(): Promise<WhaleIntelSummary> {
  await delay(280)
  return { ...FAKE_SUMMARY }
}

export async function fetchAddressClusters(options?: {
  chain?: string
}): Promise<AddressCluster[]> {
  void options
  await delay(320)
  return [...FAKE_CLUSTERS]
}

export async function fetchRelatedAddressEdges(options?: {
  minStrength?: RelationStrength
}): Promise<RelatedAddressEdge[]> {
  void options
  await delay(300)
  return [...FAKE_RELATED]
}

export async function fetchFlowAlerts(options?: {
  sinceHours?: number
}): Promise<FlowAlert[]> {
  void options
  await delay(260)
  return [...FAKE_ALERTS]
}

export async function fetchExchangeSpotlight(_?: {
  /** 预留：按搜索词切换展示的交易所/代币 */
  query?: string
}): Promise<ExchangeSpotlight> {
  await delay(200)
  void _?.query
  return { ...FAKE_EXCHANGE_SPOTLIGHT }
}

export async function fetchExchangeFlows(): Promise<ExchangeFlowRow[]> {
  await delay(210)
  return [...FAKE_EXCHANGE_FLOWS]
}

export async function fetchWhaleTransfers(): Promise<WhaleTransferRow[]> {
  await delay(240)
  return [...FAKE_TRANSFERS]
}

const FAKE_CLUSTER_INSIGHTS: ClusterTrendInsight[] = [
  {
    id: 'ins-1',
    tags: [
      { tone: 'neutral', labelKey: 'pump' },
      { tone: 'whale', labelKey: 'whale' },
    ],
    storyKey: 'rave_surge',
    tokenSymbols: ['RAVE', 'ETH'],
    occurredAt: new Date(Date.now() - 16 * 60 * 60 * 1000).toISOString(),
    updateCount: 1,
  },
  {
    id: 'ins-2',
    tags: [
      { tone: 'negative', labelKey: 'bearish' },
      { tone: 'whale', labelKey: 'whale' },
    ],
    storyKey: 'sol_whale_coinbase',
    tokenSymbols: ['SOL'],
    occurredAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    updateCount: 27,
  },
  {
    id: 'ins-3',
    tags: [
      { tone: 'neutral', labelKey: 'pump' },
      { tone: 'accent', labelKey: 'important' },
    ],
    storyKey: 'bless_oi',
    tokenSymbols: ['BLESS', 'USDT'],
    occurredAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    updateCount: 14,
  },
  {
    id: 'ins-4',
    tags: [
      { tone: 'onchain', labelKey: 'onchain' },
      { tone: 'neutral', labelKey: 'cluster' },
    ],
    storyKey: 'eth_mm_cluster',
    tokenSymbols: ['ETH', 'USDC'],
    occurredAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    updateCount: 6,
  },
  {
    id: 'ins-5',
    tags: [
      { tone: 'positive', labelKey: 'pump' },
      { tone: 'whale', labelKey: 'whale' },
    ],
    storyKey: 'pepe_smart_buy',
    tokenSymbols: ['PEPE'],
    occurredAt: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
    updateCount: 9,
  },
]

export async function fetchTrendingClusterInsights(): Promise<ClusterTrendInsight[]> {
  await delay(220)
  return [...FAKE_CLUSTER_INSIGHTS]
}
