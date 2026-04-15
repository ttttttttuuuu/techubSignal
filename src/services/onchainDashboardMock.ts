import type {
  AssetLongShortRow,
  LsTimePoint,
  OnchainDashboardSnapshot,
  SummarySplitMetric,
  WhaleActivityRow,
  WhaleActivitySide,
  WalletPositionRow,
} from '@/types/onchainDashboard'

/** 确定性伪随机 0–1 */
function rnd(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

function addrFromIndex(i: number): { full: string; short: string } {
  const hex = (BigInt(i + 1) * 0x9e3779b97f4a7c15n + 0xdeadbeef123456n)
    .toString(16)
    .padStart(40, '0')
    .slice(0, 40)
  const full = `0x${hex}`
  return { full, short: `${full.slice(0, 6)}..${full.slice(-2)}` }
}

function fmtUsdShort(n: number, signed = false): string {
  const v = Math.abs(n)
  let core = ''
  if (v >= 1e9) core = `$${(v / 1e9).toFixed(2)}B`
  else if (v >= 1e6) core = `$${(v / 1e6).toFixed(2)}M`
  else if (v >= 1e3) core = `$${(v / 1e3).toFixed(2)}K`
  else core = `$${v.toFixed(2)}`
  if (n < 0) return `-${core}`
  if (signed && n > 0) return `+${core}`
  return core
}

function fmtPct(p: number): string {
  const sign = p > 0 ? '+' : p < 0 ? '-' : ''
  return `${sign}${Math.abs(p).toFixed(2)}%`
}

const SYMBOLS = [
  'ETH',
  'BTC',
  'HYPE',
  'SOL',
  'ZEC',
  'XRP',
  'TAO',
  'NEAR',
  'ARB',
  'LTC',
  'DOGE',
  'AVAX',
  'LINK',
  'OP',
  'WIF',
  'PEPE',
] as const

const ACTIVITY_KEYS = [
  'onchain_dashboard.activity.close_short',
  'onchain_dashboard.activity.open_long',
  'onchain_dashboard.activity.close_long',
  'onchain_dashboard.activity.open_short',
  'onchain_dashboard.activity.add_long',
  'onchain_dashboard.activity.reduce_long',
  'onchain_dashboard.activity.flip_short',
] as const

function buildLsTimeSeries(): LsTimePoint[] {
  const start = Date.UTC(2025, 5, 14)
  const out: LsTimePoint[] = []
  for (let i = 0; i < 26; i++) {
    const t = start + i * 5 * 86400000
    const traders = Math.round(24000 + rnd(i) * 38000 + i * 800)
    const longShortRatio = 1.35 + rnd(i + 17) * 1.85 + Math.sin(i / 4) * 0.25
    out.push({
      at: new Date(t).toISOString(),
      traders,
      longShortRatio: Math.round(longShortRatio * 1000) / 1000,
    })
  }
  return out
}

function buildAssetLongShort(): AssetLongShortRow[] {
  const syms = [...SYMBOLS, 'MON', 'LIT', 'INJ', 'SUI', 'SEI']
  return syms.map((symbol, i) => {
    const longPct = 28 + rnd(i * 7) * 52
    const shortPct = 100 - longPct
    return {
      symbol,
      longPct: Math.round(longPct * 100) / 100,
      shortPct: Math.round(shortPct * 100) / 100,
    }
  })
}

function sideFromSeed(i: number): WhaleActivitySide {
  const r = rnd(i + 99)
  if (r < 0.48) return 'long'
  if (r < 0.92) return 'short'
  return 'neutral'
}

function buildWhaleActivity(): WhaleActivityRow[] {
  const n = 22
  const rows: WhaleActivityRow[] = []
  for (let i = 0; i < n; i++) {
    const { full, short } = addrFromIndex(i + 400)
    const symbol = SYMBOLS[i % SYMBOLS.length]!
    const side = sideFromSeed(i)
    const m = 0.5 + rnd(i + 1) * 18
    rows.push({
      id: `wa-${i}`,
      addressShort: short,
      addressFull: full,
      symbol,
      activityKey: ACTIVITY_KEYS[i % ACTIVITY_KEYS.length]!,
      positionDisplay: fmtUsdShort(m * 1e6).replace('$', '$'),
      priceDisplay: (rnd(i + 2) * 99999 + 1).toLocaleString('en-US', { maximumFractionDigits: 0 }),
      timeDisplay: `${String(6 + (i % 12)).padStart(2, '0')}:${String((i * 7) % 60).padStart(2, '0')}`,
      side,
      highlight: i === 2,
    })
  }
  return rows
}

function buildWalletRows(count = 42): WalletPositionRow[] {
  const rows: WalletPositionRow[] = []
  const basePx: Record<string, number> = {
    ETH: 2384,
    BTC: 98420,
    HYPE: 24.2,
    SOL: 182,
    ZEC: 52,
    XRP: 2.18,
    TAO: 412,
    NEAR: 5.4,
    ARB: 1.12,
    LTC: 98,
    DOGE: 0.162,
    AVAX: 38,
    LINK: 18.4,
    OP: 1.85,
    WIF: 2.1,
    PEPE: 0.000012,
  }

  for (let i = 0; i < count; i++) {
    const symbol = SYMBOLS[i % SYMBOLS.length]!
    const side = rnd(i + 11) > 0.44 ? 'long' : 'short'
    const px = basePx[symbol] ?? 10
    const notionalM = 0.8 + rnd(i + 3) * 160
    const coinAmt = notionalM * 1e6 / px
    const coinStr =
      coinAmt >= 1000
        ? `${(coinAmt / 1000).toFixed(2)}K ${symbol}`
        : coinAmt >= 1
          ? `${coinAmt.toFixed(2)} ${symbol}`
          : `${coinAmt.toFixed(4)} ${symbol}`

    const pnlM = (rnd(i + 5) - 0.38) * notionalM * 0.22
    const pnlPct = (rnd(i + 6) - 0.4) * 28
    const pnlPositive = pnlM >= 0

    const lev = [3, 5, 10, 15, 20, 25][Math.floor(rnd(i + 8) * 6)]!
    const cross = rnd(i + 9) > 0.22
    const marginLine = cross ? `${lev}X · Cross` : `${lev}X · Isolated`

    const entryPx = px * (0.88 + rnd(i + 10) * 0.24)
    const liqPx = side === 'long' ? entryPx * (0.72 + rnd(i) * 0.12) : entryPx * (1.08 + rnd(i) * 0.18)

    const fundM = (rnd(i + 12) - 0.5) * 1.2
    const fundPositive = fundM >= 0

    const day = 1 + (i % 28)
    const mo = 1 + (i % 12)
    const { full, short } = addrFromIndex(i + 900)

    rows.push({
      id: `wp-${i}`,
      rank: i + 1,
      favorite: rnd(i + 20) > 0.82,
      userShort: short,
      userFull: full,
      symbol,
      side,
      positionUsd: fmtUsdShort(notionalM * 1e6),
      positionCoin: coinStr,
      pnlUsd: fmtUsdShort(pnlM * 1e6, true),
      pnlPct: fmtPct(pnlPct),
      pnlPositive,
      entryPrice: `$${entryPx.toLocaleString('en-US', { maximumFractionDigits: 1 })}`,
      leverageMargin: marginLine,
      liqPrice: `$${liqPx.toLocaleString('en-US', { maximumFractionDigits: 0 })}`,
      margin: fmtUsdShort((notionalM / lev) * 1e6),
      fundingFee: fmtUsdShort(fundM * 1e6, true),
      fundingPositive: fundPositive,
      markPrice: `$${px.toLocaleString('en-US', { maximumFractionDigits: 1 })}`,
      entryTime: `${String(7 + (i % 11)).padStart(2, '0')}:${String((i * 13) % 60).padStart(2, '0')}`,
      entryDate: `${String(day).padStart(2, '0')}-${String(mo).padStart(2, '0')}`,
    })
  }
  return rows
}

const SUMMARY: SummarySplitMetric[] = [
  {
    id: 'position',
    titleKey: 'onchain_dashboard.metrics.position',
    totalDisplay: '$4.11B',
    long: { labelKey: 'onchain_dashboard.metrics.long_position', valueDisplay: '$2.09B', pct: 50.81 },
    short: { labelKey: 'onchain_dashboard.metrics.short_position', valueDisplay: '$2.02B', pct: 49.19 },
    longSharePct: 50.81,
  },
  {
    id: 'margin',
    titleKey: 'onchain_dashboard.metrics.margin',
    totalDisplay: '$471.89M',
    long: { labelKey: 'onchain_dashboard.metrics.long_margin', valueDisplay: '$231.91M', pct: 49.14 },
    short: { labelKey: 'onchain_dashboard.metrics.short_margin', valueDisplay: '$239.98M', pct: 50.86 },
    longSharePct: 49.14,
  },
  {
    id: 'pnl',
    titleKey: 'onchain_dashboard.metrics.pnl',
    totalDisplay: '$8.06M',
    long: { labelKey: 'onchain_dashboard.metrics.long_pnl', valueDisplay: '$87.43M' },
    short: { labelKey: 'onchain_dashboard.metrics.short_pnl', valueDisplay: '-$79.37M' },
  },
  {
    id: 'funding',
    titleKey: 'onchain_dashboard.metrics.funding',
    totalDisplay: '$43.89M',
    long: { labelKey: 'onchain_dashboard.metrics.long_funding', valueDisplay: '-$16.46M' },
    short: { labelKey: 'onchain_dashboard.metrics.short_funding', valueDisplay: '$60.34M' },
  },
]

export function buildOnchainDashboardMock(): OnchainDashboardSnapshot {
  return {
    updatedAt: new Date().toISOString(),
    summaryMetrics: SUMMARY,
    whaleActivity: buildWhaleActivity(),
    ratioSummary: {
      longTraders: 35626,
      shortTraders: 23763,
      ratio: 1.4992,
    },
    lsTimeSeries: buildLsTimeSeries(),
    assetLongShort: buildAssetLongShort(),
    walletPositions: buildWalletRows(42),
  }
}
