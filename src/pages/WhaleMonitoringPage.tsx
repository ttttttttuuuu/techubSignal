import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { BlocksIcon, RefreshCwIcon, SearchIcon } from 'lucide-animated'
import { MainShell } from '@/components/layout/MainShell'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import {
  EXCHANGE_FLOW_FILTER_ALL,
  WhaleExchangeSection,
  type ExchangeFlowFilterState,
} from '@/components/whale/WhaleExchangeSection'
import { WhaleTransfersSection } from '@/components/whale/WhaleTransfersSection'
import { WhaleTransferPaginationBar } from '@/components/whale/WhaleTransferPaginationBar'
import { WhaleSkeletonBar } from '@/components/whale/whaleIntelUi'
import { formatRelativeShort, tokenDotClass } from '@/components/whale/whaleIntelUtils'
import {
  fetchExchangeFlows,
  fetchExchangeSpotlight,
  fetchTrendingClusterInsights,
  fetchWhaleTransfers,
} from '@/services/whaleIntelApi'
import type {
  ClusterTrendInsight,
  ExchangeFlowRow,
  ExchangeSpotlight,
  InsightTagTone,
  TransferFlowFilter,
  WhaleTransferRow,
} from '@/types/whaleIntel'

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

function insightMatchesSearch(ins: ClusterTrendInsight, q: string): boolean {
  if (!q.trim()) return true
  const s = q.trim().toLowerCase()
  if (ins.storyKey.toLowerCase().includes(s)) return true
  return ins.tokenSymbols.some((tk) => tk.toLowerCase().includes(s))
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
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="shrink-0 uppercase tracking-wider">{t('whale_intel.insights.tokens_label')}</span>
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
        <span className="shrink-0 tabular-nums text-primary/90">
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
    <MainShell>
      <div className="mx-auto w-full max-w-[1280px] flex-1 px-3 pb-10 sm:px-5 lg:px-8">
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

        <motion.header initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4 pb-6 pt-4 sm:pt-8">
          <div className="mx-auto max-w-2xl space-y-2 text-center">
            <div className="flex items-center justify-center gap-2 font-ui text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
              <BlocksIcon size={16} className="text-primary" />
              {t('whale_intel.badge')}
            </div>
            <h1 className="text-balance font-display text-3xl font-bold tracking-tight sm:text-4xl">{t('whale_intel.title')}</h1>
            <p className="text-pretty text-sm text-muted-foreground sm:text-base">{t('whale_intel.subtitle_compact')}</p>
          </div>

          <div className="mx-auto flex max-w-3xl flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <span className="pointer-events-none absolute left-4 top-1/2 inline-flex -translate-y-1/2 text-muted-foreground">
                <SearchIcon size={20} />
              </span>
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('whale_intel.search_placeholder')}
                className="h-14 rounded-full border-border bg-card/90 pl-12 text-base shadow-sm backdrop-blur-sm"
                aria-label={t('whale_intel.search_aria')}
              />
            </div>
            <Button
              variant="outline"
              className="h-14 min-h-14 shrink-0 rounded-full border-border bg-card px-6 font-ui"
              onClick={() => void loadAll()}
              disabled={loading}
            >
              <RefreshCwIcon size={16} className={cn('mr-2', loading && 'animate-spin')} />
              {t('whale_intel.refresh')}
            </Button>
          </div>
        </motion.header>

        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.04 }}
          className="-mx-1 mb-10"
          aria-labelledby="whale-cluster-insights-heading"
        >
          <div className="mb-4 flex items-center gap-3 px-1">
            <span className="inline-flex shrink-0 items-center rounded-lg border border-primary/25 bg-primary/10 px-2.5 py-1 font-display text-[10px] font-bold uppercase tracking-widest text-primary">
              {t('whale_intel.insights.cluster_badge')}
            </span>
            <h2
              id="whale-cluster-insights-heading"
              className="font-mono text-[11px] font-bold uppercase tracking-[0.28em] text-muted-foreground sm:text-xs"
            >
              {t('whale_intel.insights.section_title')}
            </h2>
          </div>
          <div className="insight-marquee-wrap w-full overflow-hidden rounded-xl pb-2">
            {loading && insights.length === 0 ? (
              <div className="flex min-h-[152px] gap-3" aria-busy aria-label={t('nav.route_loading_data')}>
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="w-[min(100%,300px)] shrink-0 space-y-3 rounded-xl border border-border bg-card p-4 min-h-[140px]"
                  >
                    <WhaleSkeletonBar className="h-5 w-24" />
                    <WhaleSkeletonBar className="h-12 w-full" />
                    <WhaleSkeletonBar className="h-4 w-40" />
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
            <p className="mt-2 px-1 text-sm text-muted-foreground">{t('whale_intel.insights.empty')}</p>
          )}
        </motion.section>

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
            <WhaleTransferPaginationBar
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
          <WhaleExchangeSection
            loading={loading}
            exchange={exchange}
            exchangeFlows={exchangeFlows}
            filteredExchangeFlows={filteredExchangeFlows}
            exchangeFlowFilter={exchangeFlowFilter}
            onExchangeFlowFilter={setExchangeFlowFilter}
            exchangeFlowSort={exchangeFlowSort}
            onExchangeFlowSort={setExchangeFlowSort}
            exchangeFlowTf={exchangeFlowTf}
            onExchangeFlowTf={setExchangeFlowTf}
          />
          <WhaleTransfersSection
            loading={loading}
            transfers={transfers}
            paged={paged}
            transferChip={transferChip}
            onTransferChip={setTransferChip}
            pageSafe={pageSafe}
            totalPages={totalPages}
            onPrevPage={() => setPage((p) => Math.max(1, p - 1))}
            onNextPage={() => setPage((p) => Math.min(totalPages, p + 1))}
            onRefresh={() => void loadAll()}
            locale={i18n.language}
          />
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.12 }}
          className="mt-10 text-center font-ui text-xs text-muted-foreground"
        >
          {t('whale_intel.data_notice')}
        </motion.p>
      </div>
    </MainShell>
  )
}
