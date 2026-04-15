import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AppLink } from '@/components/layout/RouteTransition'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowUpRight, ChevronLeft, ChevronRight, LayoutGrid, RefreshCw, Search, X } from 'lucide-react'
import { Navbar } from '@/components/layout/Navbar'
import { Sidebar } from '@/components/layout/Sidebar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import {
  fetchExchangeFlows,
  fetchExchangeSpotlight,
  fetchTrendingClusterInsights,
  fetchWhaleTransfers,
} from '@/services/whaleIntelApi'
import type { TFunction } from 'i18next'
import type {
  ClusterTrendInsight,
  ExchangeFlowRow,
  ExchangeFlowTableFilter,
  ExchangeSpotlight,
  InsightTagTone,
  TransferFlowFilter,
  WhaleChain,
  WhaleTransferRow,
} from '@/types/whaleIntel'

function chainRingClass(chain: WhaleChain): string {
  const map: Record<WhaleChain, string> = {
    ETH: 'bg-sky-500 shadow-[0_0_0_2px_rgba(14,165,233,0.25)]',
    BTC: 'bg-amber-500 shadow-[0_0_0_2px_rgba(245,158,11,0.25)]',
    SOL: 'bg-violet-500 shadow-[0_0_0_2px_rgba(139,92,246,0.25)]',
    ARB: 'bg-blue-600 shadow-[0_0_0_2px_rgba(37,99,235,0.25)]',
    BASE: 'bg-blue-500 shadow-[0_0_0_2px_rgba(59,130,246,0.25)]',
  }
  return map[chain]
}

function formatRelativeShort(iso: string, locale: string): string {
  const then = new Date(iso).getTime()
  const diffSec = Math.round((then - Date.now()) / 1000)
  const loc = locale.startsWith('zh') ? 'zh-CN' : locale === 'zh-HK' ? 'zh-Hant' : 'en'
  try {
    const rtf = new Intl.RelativeTimeFormat(loc, { numeric: 'auto' })
    if (diffSec > -90) return rtf.format(diffSec, 'second')
    const diffMin = Math.round(diffSec / 60)
    if (diffMin > -120) return rtf.format(diffMin, 'minute')
    const diffHr = Math.round(diffMin / 60)
    if (diffHr > -48) return rtf.format(diffHr, 'hour')
    const diffDay = Math.round(diffHr / 24)
    return rtf.format(diffDay, 'day')
  } catch {
    return new Date(iso).toLocaleString(locale)
  }
}

function matchesChip(row: WhaleTransferRow, chip: TransferFlowFilter): boolean {
  if (chip === 'all') return true
  return row.flowFilter.includes(chip)
}

function matchesQuery(row: WhaleTransferRow, q: string): boolean {
  if (!q.trim()) return true
  const s = q.trim().toLowerCase()
  const hay = [row.fromLabel, row.toLabel, row.asset, row.amount, row.usdValue, row.chain]
    .join(' ')
    .toLowerCase()
  return hay.includes(s)
}

function SkeletonBar({ className }: { className?: string }) {
  return <Skeleton className={cn('h-4 rounded-md', className)} />
}

const TRANSFER_FLOW_CHIPS: TransferFlowFilter[] = ['all', 'cex_dex', 'large_cap', 'whale_only']

const EXCHANGE_FLOW_FILTER_ALL = 'all' as const
type ExchangeFlowFilterState = typeof EXCHANGE_FLOW_FILTER_ALL | ExchangeFlowTableFilter

const EXCHANGE_FLOW_CHIPS: ExchangeFlowFilterState[] = [
  EXCHANGE_FLOW_FILTER_ALL,
  'cex_dex',
  'mcap_100m',
  'vol_100k',
]

function matchesExchangeFlowFilter(row: ExchangeFlowRow, f: ExchangeFlowFilterState): boolean {
  if (f === EXCHANGE_FLOW_FILTER_ALL) return true
  return row.filters.includes(f)
}

function insightTagToneClass(tone: InsightTagTone): string {
  switch (tone) {
    case 'negative':
      return 'bg-red-500/12 text-red-700 border border-red-500/25'
    case 'positive':
      return 'bg-emerald-500/12 text-emerald-800 border border-emerald-500/25'
    case 'accent':
      return 'bg-violet-500/12 text-violet-800 border border-violet-500/30'
    case 'whale':
      return 'bg-zinc-200/90 text-zinc-800 border border-zinc-300'
    case 'onchain':
      return 'bg-muted/80 text-muted-foreground border border-border'
    default:
      return 'bg-muted text-muted-foreground border border-border'
  }
}

function tokenDotClass(sym: string): string {
  const c = sym.charCodeAt(0) + (sym.charCodeAt(1) ?? 0)
  const palette = [
    'bg-sky-500',
    'bg-violet-500',
    'bg-amber-500',
    'bg-emerald-500',
    'bg-rose-500',
    'bg-primary',
  ]
  return palette[c % palette.length] ?? 'bg-primary'
}

function insightMatchesSearch(ins: ClusterTrendInsight, q: string): boolean {
  if (!q.trim()) return true
  const s = q.trim().toLowerCase()
  if (ins.storyKey.toLowerCase().includes(s)) return true
  return ins.tokenSymbols.some((t) => t.toLowerCase().includes(s))
}

function TransferPaginationBar({
  t,
  pageSafe,
  totalPages,
  loading,
  onPrev,
  onNext,
  onRefresh,
}: {
  t: TFunction
  pageSafe: number
  totalPages: number
  loading: boolean
  onPrev: () => void
  onNext: () => void
  onRefresh: () => void
}) {
  return (
    <div className="flex items-center gap-2 shrink-0">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-10 w-10 rounded-xl border border-border bg-card"
        disabled={pageSafe <= 1}
        onClick={onPrev}
        aria-label={t('whale_intel.transfers.prev')}
      >
        <ChevronLeft className="w-4 h-4" />
      </Button>
      <span className="text-xs font-mono font-medium text-muted-foreground tabular-nums px-2">
        {t('whale_intel.transfers.pagination', { current: pageSafe, total: totalPages })}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-10 w-10 rounded-xl border border-border bg-card"
        disabled={pageSafe >= totalPages}
        onClick={onNext}
        aria-label={t('whale_intel.transfers.next')}
      >
        <ChevronRight className="w-4 h-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-10 w-10 rounded-xl border border-border bg-card"
        onClick={onRefresh}
        disabled={loading}
        aria-label={t('whale_intel.refresh')}
      >
        <RefreshCw className={cn('w-4 h-4', loading && 'animate-spin')} />
      </Button>
    </div>
  )
}

function InsightTrendCard({ ins }: { ins: ClusterTrendInsight }) {
  const { t, i18n } = useTranslation()
  return (
    <article
      className={cn(
        'shrink-0 w-[min(92vw,300px)] sm:w-[300px]',
        'rounded-xl border border-border bg-card/95 backdrop-blur-sm',
        'p-4 flex flex-col gap-3 shadow-sm hover:shadow-md hover:border-border-hover transition-all',
        'font-mono text-[13px] leading-snug',
      )}
    >
      <div className="flex flex-wrap gap-1.5">
        {ins.tags.map((tag) => (
          <span
            key={`${ins.id}-${tag.labelKey}`}
            className={cn(
              'inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide',
              insightTagToneClass(tag.tone),
            )}
          >
            {t(`whale_intel.insight_tags.${tag.labelKey}`)}
          </span>
        ))}
      </div>
      <p className="text-foreground font-bold line-clamp-3 min-h-[3.6em] tracking-tight">
        {t(`whale_intel.insight_stories.${ins.storyKey}`)}
      </p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-muted-foreground">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="uppercase tracking-wider shrink-0">{t('whale_intel.insights.tokens_label')}</span>
          <div className="flex -space-x-1.5">
            {ins.tokenSymbols.map((sym) => (
              <span
                key={sym}
                title={sym}
                className={cn(
                  'inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-card text-[9px] font-bold text-white shadow-sm',
                  tokenDotClass(sym),
                )}
              >
                {sym.slice(0, 2)}
              </span>
            ))}
          </div>
        </div>
        <span className="tabular-nums shrink-0 text-primary/90">
          {formatRelativeShort(ins.occurredAt, i18n.language)}
          <span className="mx-1.5 text-border">|</span>
          {t('whale_intel.insights.update_count', { count: ins.updateCount })}
        </span>
      </div>
    </article>
  )
}

export default function WhaleMonitoringPage() {
  const { t, i18n } = useTranslation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [transferChip, setTransferChip] = useState<TransferFlowFilter>('all')
  const [exchange, setExchange] = useState<ExchangeSpotlight | null>(null)
  const [exchangeFlows, setExchangeFlows] = useState<ExchangeFlowRow[]>([])
  const [exchangeFlowFilter, setExchangeFlowFilter] = useState<ExchangeFlowFilterState>(EXCHANGE_FLOW_FILTER_ALL)
  const [exchangeFlowSort, setExchangeFlowSort] = useState<'netflow' | 'volume'>('netflow')
  const [exchangeFlowTf, setExchangeFlowTf] = useState<'24h' | '7d'>('24h')
  const [transfers, setTransfers] = useState<WhaleTransferRow[]>([])
  const [insights, setInsights] = useState<ClusterTrendInsight[]>([])
  const [page, setPage] = useState(1)
  /** 每页多展示几条，与左侧交易所表视觉更平衡 */
  const pageSize = 10

  const loadAll = useCallback(async () => {
    setLoading(true)
    try {
      const [ex, flows, tx, ins] = await Promise.all([
        fetchExchangeSpotlight(),
        fetchExchangeFlows(),
        fetchWhaleTransfers(),
        fetchTrendingClusterInsights(),
      ])
      setExchange(ex)
      setExchangeFlows(flows)
      setTransfers(tx)
      setInsights(ins)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadAll()
  }, [loadAll])

  const filteredInsights = useMemo(
    () => insights.filter((ins) => insightMatchesSearch(ins, search)),
    [insights, search],
  )

  const insightMarqueeItems = useMemo(
    () => [...filteredInsights, ...filteredInsights],
    [filteredInsights],
  )

  const filteredExchangeFlows = useMemo(() => {
    const rows = exchangeFlows.filter((row) => matchesExchangeFlowFilter(row, exchangeFlowFilter))
    return [...rows].sort((a, b) =>
      exchangeFlowSort === 'netflow'
        ? b.netflowSortKey - a.netflowSortKey
        : b.volumeSortKey - a.volumeSortKey,
    )
  }, [exchangeFlows, exchangeFlowFilter, exchangeFlowSort])

  const filtered = useMemo(
    () => transfers.filter((row) => matchesChip(row, transferChip) && matchesQuery(row, search)),
    [transfers, transferChip, search],
  )

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const pageSafe = Math.min(page, totalPages)

  const paged = useMemo(() => {
    const start = (pageSafe - 1) * pageSize
    return filtered.slice(start, start + pageSize)
  }, [filtered, pageSafe, pageSize])

  useEffect(() => {
    setPage(1)
  }, [search, transferChip])

  useEffect(() => {
    const tp = Math.max(1, Math.ceil(filtered.length / pageSize))
    setPage((p) => (p > tp ? tp : p))
  }, [filtered.length, pageSize])

  return (
    <div className="min-h-screen bg-background flex flex-col font-body selection:bg-primary/20">
      <Navbar onMenuClick={() => setMobileMenuOpen(true)} />

      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 md:hidden"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-72 bg-card z-[60] shadow-2xl md:hidden flex flex-col"
            >
              <div className="p-4 flex justify-between items-center border-b border-border">
                <AppLink
                  to="/"
                  routeTitle={t('nav.all_signals')}
                  className="flex items-center gap-2 font-display font-bold text-xl"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <div className="w-8 h-8 bg-primary text-white rounded-lg flex items-center justify-center text-sm">
                    T
                  </div>
                  <span>
                    Techub<span className="text-primary">Signal</span>
                  </span>
                </AppLink>
                <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)} className="min-h-11 min-w-11">
                  <X className="w-5 h-5" />
                </Button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <Sidebar />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 w-full max-w-[1280px] mx-auto px-3 sm:px-5 lg:px-8 pb-10">
        <div
          className="pointer-events-none fixed inset-0 -z-10 opacity-[0.35]"
          style={{
            backgroundImage: `
              linear-gradient(to right, var(--border-neutral) 1px, transparent 1px),
              linear-gradient(to bottom, var(--border-neutral) 1px, transparent 1px)
            `,
            backgroundSize: '48px 48px',
            maskImage: 'radial-gradient(ellipse 80% 55% at 50% 0%, black, transparent)',
          }}
        />

        <motion.header initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="pt-4 sm:pt-8 pb-6 space-y-4">
          <div className="space-y-2 text-center max-w-2xl mx-auto">
            <div className="flex items-center justify-center gap-2 text-xs font-ui font-bold uppercase tracking-[0.2em] text-muted-foreground">
              <LayoutGrid className="w-4 h-4 text-primary" />
              {t('whale_intel.badge')}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance">
              {t('whale_intel.title')}
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground text-pretty">{t('whale_intel.subtitle_compact')}</p>
          </div>

          <div className="max-w-3xl mx-auto flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('whale_intel.search_placeholder')}
                className="pl-12 h-14 rounded-full border-border bg-card/90 backdrop-blur-sm text-base shadow-sm"
                aria-label={t('whale_intel.search_aria')}
              />
            </div>
            <Button
              variant="outline"
              className="h-14 rounded-full border-border bg-card min-h-14 px-6 font-ui shrink-0"
              onClick={() => void loadAll()}
              disabled={loading}
            >
              <RefreshCw className={cn('w-4 h-4 mr-2', loading && 'animate-spin')} />
              {t('whale_intel.refresh')}
            </Button>
          </div>
        </motion.header>

        {/* 集群 · 趋势洞察（Arkham TRENDING INSIGHTS 式横向卡片） */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.04 }}
          className="mb-10 -mx-1"
          aria-labelledby="whale-cluster-insights-heading"
        >
          <div className="flex items-center gap-3 mb-4 px-1">
            <span className="inline-flex items-center rounded-lg border border-primary/25 bg-primary/10 px-2.5 py-1 text-[10px] font-display font-bold uppercase tracking-widest text-primary shrink-0">
              {t('whale_intel.insights.cluster_badge')}
            </span>
            <h2
              id="whale-cluster-insights-heading"
              className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-[0.28em] text-muted-foreground"
            >
              {t('whale_intel.insights.section_title')}
            </h2>
          </div>
          <div className="insight-marquee-wrap overflow-hidden w-full pb-2 rounded-xl">
            {loading && insights.length === 0 ? (
              <div className="flex min-h-[152px] gap-3" aria-busy aria-label={t('nav.route_loading_data')}>
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="shrink-0 w-[min(100%,300px)] min-h-[140px] rounded-xl border border-border bg-card p-4 space-y-3"
                  >
                    <SkeletonBar className="h-5 w-24" />
                    <SkeletonBar className="h-12 w-full" />
                    <SkeletonBar className="h-4 w-40" />
                  </div>
                ))}
              </div>
            ) : filteredInsights.length > 0 ? (
              <div className="insight-marquee-track insight-marquee-animate">
                {insightMarqueeItems.map((ins, idx) => (
                  <InsightTrendCard key={`${ins.id}-marquee-${idx}`} ins={ins} />
                ))}
              </div>
            ) : null}
          </div>
          {!loading && filteredInsights.length === 0 && (
            <p className="text-sm text-muted-foreground px-1 mt-2">{t('whale_intel.insights.empty')}</p>
          )}
        </motion.section>

        {/* lg：两栏主标题 + 分页同一行对齐（与下方 12 栅格同宽） */}
        <div className="mb-3 hidden w-full items-center lg:grid lg:grid-cols-12 lg:gap-x-8">
          <div className="flex min-h-10 items-center lg:col-span-5">
            <h2 className="text-[11px] font-ui font-bold uppercase tracking-[0.22em] text-muted-foreground">
              {t('whale_intel.exchange.section_title')}
            </h2>
          </div>
          <div className="flex min-h-10 items-center justify-between gap-3 lg:col-span-7">
            <h2 className="text-[11px] font-ui font-bold uppercase tracking-[0.22em] text-muted-foreground">
              {t('whale_intel.transfers.section_title')}
            </h2>
            <TransferPaginationBar
              t={t}
              pageSafe={pageSafe}
              totalPages={totalPages}
              loading={loading}
              onPrev={() => setPage((p) => Math.max(1, p - 1))}
              onNext={() => setPage((p) => Math.min(totalPages, p + 1))}
              onRefresh={() => void loadAll()}
            />
          </div>
        </div>

        <div className="grid min-h-0 grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-x-8 lg:gap-y-0">
          {/* 左侧：交易所 / 代币情报 */}
          <motion.aside
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="flex min-h-0 flex-col gap-4 lg:col-span-5 lg:h-full"
          >
            <h2 className="px-1 text-[11px] font-ui font-bold uppercase tracking-[0.22em] text-muted-foreground lg:hidden">
              {t('whale_intel.exchange.section_title')}
            </h2>

            <Card className="rounded-2xl border-border shadow-md transition-shadow hover:shadow-lg overflow-hidden shrink-0">
              <div className="relative bg-gradient-to-br from-primary/[0.12] via-card to-card p-5 sm:p-6 border-b border-border/80">
                {loading && !exchange ? (
                  <div className="min-h-[5.75rem] space-y-4" aria-busy aria-label={t('nav.route_loading_data')}>
                    <SkeletonBar className="h-10 w-32" />
                    <SkeletonBar className="h-12 w-48" />
                  </div>
                ) : exchange ? (
                  <>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-14 h-14 rounded-2xl bg-primary/15 border border-primary/20 flex items-center justify-center font-display font-bold text-xl text-primary shrink-0">
                          {exchange.tokenSymbol.slice(0, 2)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs text-muted-foreground font-ui uppercase tracking-wider truncate">
                            {exchange.venueName}
                          </p>
                          <p className="font-display text-2xl font-bold tracking-tight truncate">{exchange.tokenSymbol}</p>
                          <p className="text-xs text-muted-foreground truncate">{exchange.tokenName}</p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" className="rounded-xl shrink-0 h-10 gap-1 text-xs font-ui font-bold border-primary/20 hover:bg-primary/10" asChild>
                        <a href={exchange.ctaHref} target="_blank" rel="noreferrer">
                          {t('whale_intel.exchange.cta')}
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      </Button>
                    </div>
                    <div className="mt-6 flex flex-wrap items-end gap-3">
                      <span className="font-display text-4xl sm:text-5xl font-bold tabular-nums tracking-tight">{exchange.priceUsd}</span>
                      <span
                        className={cn(
                          'text-sm font-ui font-bold tabular-nums pb-1',
                          exchange.change24hPositive ? 'text-green-600' : 'text-red-600',
                        )}
                      >
                        {exchange.change24hPct}
                      </span>
                    </div>
                  </>
                ) : null}
              </div>
              <CardContent className="p-5 sm:p-6 pt-5">
                {exchange && (
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
                    {[
                      { k: 'vol', label: t('whale_intel.exchange.vol_24h'), v: exchange.volume24h },
                      { k: 'mc', label: t('whale_intel.exchange.market_cap'), v: exchange.marketCap },
                      { k: 'ath', label: t('whale_intel.exchange.ath'), v: exchange.ath },
                      { k: 'atl', label: t('whale_intel.exchange.atl'), v: exchange.atl },
                    ].map((cell) => (
                      <div key={cell.k} className="space-y-1">
                        <dt className="text-[10px] font-ui font-bold uppercase tracking-widest text-muted-foreground">{cell.label}</dt>
                        <dd className="font-medium tabular-nums text-foreground">{cell.v}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </CardContent>
            </Card>

            {/* Arkham 式：Exchange Flows 表格 — lg 下与右侧表格区同高伸展 */}
            <div className="flex min-h-0 flex-col gap-3 lg:flex-1">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-1">
                <h3 className="text-[11px] font-mono font-bold uppercase tracking-[0.22em] text-foreground">
                  {t('whale_intel.exchange_flows.section_title')}
                </h3>
                <label className="flex items-center gap-2 shrink-0">
                  <span className="sr-only">{t('whale_intel.exchange_flows.timeframe_label')}</span>
                  <select
                    value={exchangeFlowTf}
                    onChange={(e) => setExchangeFlowTf(e.target.value as '24h' | '7d')}
                    className="h-10 rounded-xl border border-border bg-card px-3 text-xs font-ui font-bold text-foreground cursor-pointer hover:border-border-hover"
                  >
                    <option value="24h">{t('whale_intel.exchange_flows.tf_24h')}</option>
                    <option value="7d">{t('whale_intel.exchange_flows.tf_7d')}</option>
                  </select>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {EXCHANGE_FLOW_CHIPS.map((c) => (
                  <Button
                    key={c}
                    type="button"
                    variant={exchangeFlowFilter === c ? 'default' : 'outline'}
                    size="sm"
                    className={cn(
                      'rounded-full h-10 px-3.5 sm:px-4 text-[11px] font-ui font-bold border-border',
                      exchangeFlowFilter === c && 'bg-primary text-primary-foreground hover:bg-primary-hover',
                    )}
                    onClick={() => setExchangeFlowFilter(c)}
                  >
                    {t(`whale_intel.exchange_flow_chips.${c}`)}
                  </Button>
                ))}
                <div className="w-full sm:w-auto sm:ml-auto flex rounded-xl border border-border bg-muted/40 p-0.5">
                  <button
                    type="button"
                    onClick={() => setExchangeFlowSort('netflow')}
                    className={cn(
                      'flex-1 sm:flex-none rounded-lg px-3 py-2 text-[11px] font-ui font-bold transition-colors',
                      exchangeFlowSort === 'netflow' ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {t('whale_intel.exchange_flows.sort_netflow')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setExchangeFlowSort('volume')}
                    className={cn(
                      'flex-1 sm:flex-none rounded-lg px-3 py-2 text-[11px] font-ui font-bold transition-colors',
                      exchangeFlowSort === 'volume' ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {t('whale_intel.exchange_flows.sort_volume')}
                  </button>
                </div>
              </div>

              <Card className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border-border shadow-sm lg:min-h-0">
                <div
                  className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
                  aria-hidden
                >
                  <span className="font-display text-[4.5rem] sm:text-[6rem] font-bold text-foreground/[0.04] select-none">
                    TECHUB
                  </span>
                </div>
                <div className="relative z-[1] min-h-0 flex-1 overflow-x-auto overflow-y-auto lg:min-h-0">
                  <table className="w-full text-xs sm:text-sm min-w-[420px] font-mono">
                    <thead>
                      <tr className="text-left text-[10px] font-ui font-bold uppercase tracking-widest text-muted-foreground border-b border-border bg-muted/30">
                        <th className="pl-3 sm:pl-4 py-2.5">{t('whale_intel.exchange_flows.col_asset')}</th>
                        <th className="px-2 py-2.5">{t('whale_intel.exchange_flows.col_price')}</th>
                        <th className="px-2 py-2.5">{t('whale_intel.exchange_flows.col_volume')}</th>
                        <th className="pr-3 sm:pr-4 py-2.5">{t('whale_intel.exchange_flows.col_netflow')}</th>
                      </tr>
                    </thead>
                    <tbody
                      className={loading && exchangeFlows.length === 0 ? 'min-h-[17.5rem]' : undefined}
                      aria-busy={loading && exchangeFlows.length === 0 ? true : undefined}
                      aria-label={loading && exchangeFlows.length === 0 ? t('nav.route_loading_data') : undefined}
                    >
                      {loading && exchangeFlows.length === 0
                        ? Array.from({ length: 5 }).map((_, i) => (
                            <tr key={i} className="border-b border-border">
                              <td colSpan={4} className="px-4 py-3.5">
                                <SkeletonBar className="h-4 w-full min-h-4" />
                              </td>
                            </tr>
                          ))
                        : filteredExchangeFlows.length === 0
                          ? (
                              <tr>
                                <td colSpan={4} className="px-4 py-10 text-center text-muted-foreground text-sm font-body">
                                  {t('whale_intel.exchange_flows.empty')}
                                </td>
                              </tr>
                            )
                          : filteredExchangeFlows.map((row) => (
                            <tr
                              key={row.id}
                              className="border-b border-border last:border-0 hover:bg-muted/40 transition-colors"
                            >
                              <td className="pl-3 sm:pl-4 py-3">
                                <div className="flex items-center gap-2">
                                  <span
                                    className={cn(
                                      'inline-flex h-7 w-7 items-center justify-center rounded-full border border-border text-[10px] font-bold text-white shrink-0',
                                      tokenDotClass(row.symbol),
                                    )}
                                  >
                                    {row.symbol.slice(0, 2)}
                                  </span>
                                  <span className="font-bold text-foreground">{row.symbol}</span>
                                </div>
                              </td>
                              <td className="px-2 py-3 align-top">
                                <div className="tabular-nums text-foreground">{row.price}</div>
                                <div
                                  className={cn(
                                    'text-[11px] font-bold tabular-nums mt-0.5',
                                    row.priceChangePositive ? 'text-green-600' : 'text-red-600',
                                  )}
                                >
                                  {row.priceChangePct}
                                </div>
                              </td>
                              <td className="px-2 py-3 align-top">
                                <div className="tabular-nums text-foreground">{row.volume}</div>
                                <div
                                  className={cn(
                                    'text-[11px] font-bold tabular-nums mt-0.5',
                                    row.volumeChangePositive ? 'text-green-600' : 'text-red-600',
                                  )}
                                >
                                  {row.volumeChangePct}
                                </div>
                              </td>
                              <td className="pr-3 sm:pr-4 py-3 align-top min-w-[140px]">
                                <div
                                  className={cn(
                                    'font-bold tabular-nums',
                                    row.netflowPositive ? 'text-green-600' : 'text-red-600',
                                  )}
                                >
                                  {row.netflow}
                                </div>
                                <div className="text-[11px] text-muted-foreground tabular-nums mt-0.5">{row.netflowChangePct}</div>
                                <div className="mt-2 h-1.5 w-full max-w-[160px] rounded-full bg-muted overflow-hidden">
                                  <div
                                    className={cn(
                                      'h-full rounded-full transition-[width]',
                                      row.netflowPositive ? 'bg-green-500' : 'bg-red-500',
                                    )}
                                    style={{ width: `${Math.min(100, Math.max(6, row.netflowBarPct))}%` }}
                                  />
                                </div>
                              </td>
                            </tr>
                          ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          </motion.aside>

          {/* 右侧：多地址转账 */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="flex min-h-0 flex-col gap-3 lg:col-span-7 lg:h-full"
          >
            <div className="flex flex-col gap-3 px-1 lg:hidden">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[11px] font-ui font-bold uppercase tracking-[0.22em] text-muted-foreground">
                  {t('whale_intel.transfers.section_title')}
                </h2>
                <TransferPaginationBar
                  t={t}
                  pageSafe={pageSafe}
                  totalPages={totalPages}
                  loading={loading}
                  onPrev={() => setPage((p) => Math.max(1, p - 1))}
                  onNext={() => setPage((p) => Math.min(totalPages, p + 1))}
                  onRefresh={() => void loadAll()}
                />
              </div>
            </div>
            <div className="flex shrink-0 flex-col gap-2 px-1">
              <p className="text-[10px] text-muted-foreground font-ui">{t('whale_intel.transfers.filter_hint')}</p>
              <div className="flex flex-wrap gap-2">
                {TRANSFER_FLOW_CHIPS.map((c) => (
                  <Button
                    key={c}
                    type="button"
                    variant={transferChip === c ? 'default' : 'outline'}
                    size="sm"
                    className={cn(
                      'rounded-full h-9 px-3 text-[11px] font-ui font-bold border-border',
                      transferChip === c && 'bg-primary text-primary-foreground hover:bg-primary-hover',
                    )}
                    onClick={() => setTransferChip(c)}
                  >
                    {t(`whale_intel.flow_chips.${c}`)}
                  </Button>
                ))}
              </div>
            </div>

            <Card className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border-border shadow-sm">
              <div className="min-h-0 flex-1 overflow-x-auto overflow-y-auto">
                <table className="w-full text-sm min-w-[520px]">
                  <thead className="sticky top-0 z-[1]">
                    <tr className="text-left text-[10px] font-ui font-bold uppercase tracking-widest text-muted-foreground border-b border-border bg-muted/90 backdrop-blur-sm shadow-sm">
                      <th className="pl-4 pr-2 py-3 w-10" />
                      <th className="px-2 py-3 whitespace-nowrap">{t('whale_intel.transfers.col_time')}</th>
                      <th className="px-3 py-3">{t('whale_intel.transfers.col_from')}</th>
                      <th className="px-3 py-3">{t('whale_intel.transfers.col_to')}</th>
                      <th className="px-4 py-3 text-right whitespace-nowrap">{t('whale_intel.transfers.col_value')}</th>
                    </tr>
                  </thead>
                  <tbody
                    className={loading && transfers.length === 0 ? 'min-h-[15rem]' : undefined}
                    aria-busy={loading && transfers.length === 0 ? true : undefined}
                    aria-label={loading && transfers.length === 0 ? t('nav.route_loading_data') : undefined}
                  >
                    {loading && transfers.length === 0
                      ? Array.from({ length: 4 }).map((_, i) => (
                          <tr key={i} className="border-b border-border">
                            <td colSpan={5} className="px-4 py-4">
                              <SkeletonBar className="h-5 w-full min-h-5" />
                            </td>
                          </tr>
                        ))
                      : paged.length === 0
                        ? (
                            <tr>
                              <td colSpan={5} className="px-4 py-12 text-center text-muted-foreground text-sm">
                                {t('whale_intel.transfers.empty')}
                              </td>
                            </tr>
                          )
                        : paged.map((row) => (
                            <motion.tr
                              key={row.id}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="border-b border-border last:border-0 hover:bg-muted/35 transition-colors"
                            >
                              <td className="pl-4 pr-2 py-3.5 align-middle">
                                <span className={cn('inline-block w-2.5 h-2.5 rounded-full shrink-0', chainRingClass(row.chain))} title={row.chain} />
                              </td>
                              <td className="px-2 py-3.5 whitespace-nowrap text-xs font-medium text-primary">
                                {formatRelativeShort(row.occurredAt, i18n.language)}
                              </td>
                              <td className="px-3 py-3.5 font-mono text-xs text-foreground max-w-[200px] truncate" title={row.fromLabel}>
                                {row.fromLabel}
                              </td>
                              <td className="px-3 py-3.5 font-mono text-xs text-foreground max-w-[200px] truncate" title={row.toLabel}>
                                {row.toLabel}
                              </td>
                              <td className="px-4 py-3.5 text-right align-top">
                                <div className="font-display font-bold tabular-nums text-foreground">{row.usdValue}</div>
                                <div className="text-[11px] text-muted-foreground tabular-nums mt-0.5">
                                  {row.amount} {row.asset}
                                </div>
                              </td>
                            </motion.tr>
                          ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </motion.section>
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.12 }}
          className="mt-10 text-center text-xs text-muted-foreground font-ui"
        >
          {t('whale_intel.data_notice')}
        </motion.p>
      </div>
    </div>
  )
}
