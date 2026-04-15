import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AppLink } from '@/components/layout/RouteTransition'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, LayoutDashboard, Search, X } from 'lucide-react'
import { Navbar } from '@/components/layout/Navbar'
import { Sidebar } from '@/components/layout/Sidebar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Input } from '@/components/ui/input'
import { OnchainAssetRatioHighchart } from '@/components/onchain/OnchainAssetRatioHighchart'
import { OnchainLsComboChart } from '@/components/onchain/OnchainLsComboChart'
import { SplitMetricCard, SplitMetricCardSkeleton } from '@/components/onchain/SplitMetricCard'
import { WhaleActivityTable } from '@/components/onchain/WhaleActivityTable'
import { WalletAnalysisTable } from '@/components/onchain/WalletAnalysisTable'
import { fetchOnchainDashboardSnapshot } from '@/services/onchainDashboardApi'
import type { OnchainDashboardSnapshot, WhaleActivityRow } from '@/types/onchainDashboard'
import { cn } from '@/lib/utils'

const ACTIVITY_PAGE_SIZE = 8
const WALLET_PAGE_SIZE = 10
const ASSET_PAGE_SIZE = 6

function matchesWhaleQuery(row: WhaleActivityRow, q: string): boolean {
  if (!q.trim()) return true
  const s = q.trim().toLowerCase()
  return (
    row.symbol.toLowerCase().includes(s) ||
    row.addressShort.toLowerCase().includes(s) ||
    row.addressFull.toLowerCase().includes(s)
  )
}

function TablePaginationBar({
  page,
  totalPages,
  disabled,
  onPrev,
  onNext,
}: {
  page: number
  totalPages: number
  disabled?: boolean
  onPrev: () => void
  onNext: () => void
}) {
  const { t } = useTranslation()
  return (
    <div className="flex items-center gap-1 rounded-xl border border-border bg-card px-0.5 py-0.5 shadow-sm">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-9 w-9 shrink-0 rounded-lg"
        disabled={disabled || page <= 1}
        onClick={onPrev}
        aria-label={t('onchain_dashboard.prev_page')}
      >
        <ChevronLeft className="w-4 h-4" />
      </Button>
      <span className="min-w-[3.5rem] px-1 text-center text-[11px] font-mono font-medium text-muted-foreground tabular-nums">
        {t('onchain_dashboard.pagination', { current: page, total: totalPages })}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-9 w-9 shrink-0 rounded-lg"
        disabled={disabled || page >= totalPages}
        onClick={onNext}
        aria-label={t('onchain_dashboard.next_page')}
      >
        <ChevronRight className="w-4 h-4" />
      </Button>
    </div>
  )
}

export default function OnchainDataPage() {
  const { t } = useTranslation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [snapshot, setSnapshot] = useState<OnchainDashboardSnapshot | null>(null)
  const [search, setSearch] = useState('')
  const [liqMap, setLiqMap] = useState(false)
  const [assetFilter, setAssetFilter] = useState('all')
  const [timeframe, setTimeframe] = useState('1d')
  const [activityPage, setActivityPage] = useState(1)
  const [walletPage, setWalletPage] = useState(1)
  const [assetChartPage, setAssetChartPage] = useState(1)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const next = await fetchOnchainDashboardSnapshot()
      setSnapshot(next)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const filteredActivity = useMemo(() => {
    const rows = snapshot?.whaleActivity ?? []
    return rows.filter((r) => matchesWhaleQuery(r, search))
  }, [snapshot, search])

  const activityTotalPages = Math.max(1, Math.ceil(filteredActivity.length / ACTIVITY_PAGE_SIZE))
  const activityPageSafe = Math.min(activityPage, activityTotalPages)
  const pagedActivity = useMemo(() => {
    const start = (activityPageSafe - 1) * ACTIVITY_PAGE_SIZE
    return filteredActivity.slice(start, start + ACTIVITY_PAGE_SIZE)
  }, [filteredActivity, activityPageSafe])

  const walletAll = snapshot?.walletPositions ?? []
  const walletTotalPages = Math.max(1, Math.ceil(walletAll.length / WALLET_PAGE_SIZE))
  const walletPageSafe = Math.min(walletPage, walletTotalPages)
  const pagedWallet = useMemo(() => {
    const start = (walletPageSafe - 1) * WALLET_PAGE_SIZE
    return walletAll.slice(start, start + WALLET_PAGE_SIZE)
  }, [walletAll, walletPageSafe])

  const assetAll = snapshot?.assetLongShort ?? []
  const assetTotalPages = Math.max(1, Math.ceil(assetAll.length / ASSET_PAGE_SIZE))
  const assetPageSafe = Math.min(assetChartPage, assetTotalPages)
  const pagedAssets = useMemo(() => {
    const start = (assetPageSafe - 1) * ASSET_PAGE_SIZE
    return assetAll.slice(start, start + ASSET_PAGE_SIZE)
  }, [assetAll, assetPageSafe])

  useEffect(() => {
    setActivityPage(1)
  }, [search])

  useEffect(() => {
    setActivityPage((p) => Math.min(p, activityTotalPages))
  }, [activityTotalPages])

  useEffect(() => {
    setWalletPage(1)
    setAssetChartPage(1)
  }, [snapshot?.updatedAt])

  useEffect(() => {
    setWalletPage((p) => Math.min(p, walletTotalPages))
  }, [walletTotalPages])

  useEffect(() => {
    setAssetChartPage((p) => Math.min(p, assetTotalPages))
  }, [assetTotalPages])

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
                  <div className="w-8 h-8 bg-primary text-white rounded-lg flex items-center justify-center text-sm">T</div>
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
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between lg:gap-6">
            <div className="space-y-2 min-w-0 flex-1">
              <div className="flex items-center gap-2 text-xs font-ui font-bold uppercase tracking-[0.2em] text-muted-foreground">
                <LayoutDashboard className="w-4 h-4 text-primary shrink-0" />
                {t('onchain_dashboard.badge')}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-balance text-foreground">
                {t('onchain_dashboard.title')}
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground text-pretty max-w-2xl">{t('onchain_dashboard.subtitle')}</p>
            </div>
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2 sm:gap-3 shrink-0">
              <Button variant="outline" className="h-12 rounded-xl border-border bg-card font-ui font-bold text-xs sm:text-sm min-h-12">
                {t('onchain_dashboard.hlp')}
              </Button>
              <div className="relative flex-1 min-w-[200px] sm:min-w-[220px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t('onchain_dashboard.search_placeholder')}
                  className="pl-10 h-12 rounded-xl border-border bg-card text-base shadow-sm"
                  aria-label={t('onchain_dashboard.search_aria')}
                />
              </div>
            </div>
          </div>
        </motion.header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8 lg:items-stretch">
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.04 }}
            className="flex min-h-0 flex-col gap-4 lg:col-span-5 lg:h-full"
            aria-labelledby="onchain-summary-heading"
          >
            <h2 id="onchain-summary-heading" className="shrink-0 px-1 text-[11px] font-ui font-bold uppercase tracking-[0.22em] text-muted-foreground">
              {t('onchain_dashboard.summary_section')}
            </h2>
            <div
              className={cn(
                'flex flex-1 flex-col justify-start space-y-3',
                loading && !snapshot ? 'min-h-[28rem]' : 'min-h-0',
              )}
              aria-busy={loading && !snapshot}
              aria-label={loading && !snapshot ? t('nav.route_loading_data') : undefined}
            >
              {loading && !snapshot
                ? Array.from({ length: 4 }).map((_, i) => <SplitMetricCardSkeleton key={i} />)
                : (snapshot?.summaryMetrics ?? []).map((m) => <SplitMetricCard key={m.id} metric={m} />)}
            </div>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06 }}
            className="flex min-h-0 min-w-0 flex-col gap-3 lg:col-span-7 lg:h-full"
            aria-labelledby="onchain-activity-heading"
          >
            <div className="flex shrink-0 flex-col gap-3 px-1 sm:flex-row sm:items-center sm:justify-between">
              <h2 id="onchain-activity-heading" className="text-[11px] font-ui font-bold uppercase tracking-[0.22em] text-muted-foreground">
                {t('onchain_dashboard.activity_title')}
              </h2>
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 text-xs font-ui font-semibold text-muted-foreground cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={liqMap}
                    onChange={(e) => setLiqMap(e.target.checked)}
                    className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                  />
                  {t('onchain_dashboard.liquidation_map')}
                </label>
                {!loading && snapshot ? (
                  <TablePaginationBar
                    page={activityPageSafe}
                    totalPages={activityTotalPages}
                    disabled={loading}
                    onPrev={() => setActivityPage((p) => Math.max(1, p - 1))}
                    onNext={() => setActivityPage((p) => Math.min(activityTotalPages, p + 1))}
                  />
                ) : null}
              </div>
            </div>
            <div className="flex min-h-0 flex-1 flex-col">
              {loading && !snapshot ? (
                <Card className="min-h-[22rem] flex-1 rounded-2xl border-border p-4 shadow-sm">
                  <div className="space-y-2" aria-busy aria-label={t('nav.route_loading_data')}>
                    <Skeleton className="h-9 w-full rounded-lg" />
                    {Array.from({ length: 7 }).map((_, i) => (
                      <Skeleton key={i} className="h-10 w-full rounded-md" />
                    ))}
                  </div>
                </Card>
              ) : (
                <WhaleActivityTable rows={pagedActivity} className="min-h-0 flex-1" />
              )}
            </div>
          </motion.section>
        </div>

        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="mt-10 space-y-6"
          aria-labelledby="onchain-ls-heading"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between px-1">
            <h2 id="onchain-ls-heading" className="font-display text-lg sm:text-xl font-bold tracking-tight">
              {t('onchain_dashboard.ls_section_title')}
            </h2>
            <div className="flex flex-wrap gap-2">
              <select
                value={assetFilter}
                onChange={(e) => setAssetFilter(e.target.value)}
                className="h-11 min-h-11 rounded-xl border border-border bg-card px-3 text-sm font-ui font-semibold text-foreground shadow-sm"
                aria-label={t('onchain_dashboard.filter_asset')}
              >
                <option value="all">{t('common.all')}</option>
                <option value="btc">BTC</option>
                <option value="eth">ETH</option>
                <option value="sol">SOL</option>
              </select>
              <select
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
                className="h-11 min-h-11 rounded-xl border border-border bg-card px-3 text-sm font-ui font-semibold text-foreground shadow-sm"
                aria-label={t('onchain_dashboard.filter_timeframe')}
              >
                <option value="1d">{t('onchain_dashboard.tf_1d')}</option>
                <option value="7d">{t('onchain_dashboard.tf_7d')}</option>
                <option value="30d">{t('onchain_dashboard.tf_30d')}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { k: 'long', v: snapshot?.ratioSummary?.longTraders, fmt: (n: number) => n.toLocaleString() },
              { k: 'short', v: snapshot?.ratioSummary?.shortTraders, fmt: (n: number) => n.toLocaleString() },
              { k: 'ratio', v: snapshot?.ratioSummary?.ratio, fmt: (n: number) => n.toFixed(4) },
            ].map((cell) => (
              <Card key={cell.k} className="rounded-2xl border-border shadow-sm">
                <CardContent className="p-4 sm:p-5 space-y-1">
                  <p className="text-[11px] font-ui font-bold uppercase tracking-wider text-muted-foreground">
                    {t(`onchain_dashboard.ratio_cards.${cell.k}`)}
                  </p>
                  <div className="font-display text-2xl sm:text-3xl font-bold tabular-nums tracking-tight min-h-[2.25rem]">
                    {loading && !snapshot ? (
                      <Skeleton className="h-8 w-32 max-w-full rounded-md" />
                    ) : (
                      <span>{cell.v !== undefined ? cell.fmt(cell.v as number) : '—'}</span>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-stretch xl:gap-6">
            <div className="flex min-h-0 min-w-0 flex-col xl:col-span-7 xl:h-full">
              <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
                {snapshot ? (
                  <OnchainLsComboChart data={snapshot.lsTimeSeries} fillContainer className="h-full w-full min-h-0" />
                ) : (
                  <Skeleton className="h-[280px] w-full rounded-2xl" aria-label={t('nav.route_loading_data')} />
                )}
              </div>
            </div>

            <div className="flex min-h-0 min-w-0 flex-col gap-3 xl:col-span-5 xl:h-full">
              <div className="flex shrink-0 flex-col gap-2 px-1 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-display font-bold tracking-tight">{t('onchain_dashboard.asset_compare_title')}</h3>
                  <span className="text-[10px] font-ui font-bold uppercase tracking-wider rounded-full border border-primary/30 bg-primary/10 text-primary px-2.5 py-1">
                    {t('onchain_dashboard.legend_new')}
                  </span>
                </div>
                {!loading && snapshot ? (
                  <TablePaginationBar
                    page={assetPageSafe}
                    totalPages={assetTotalPages}
                    disabled={loading}
                    onPrev={() => setAssetChartPage((p) => Math.max(1, p - 1))}
                    onNext={() => setAssetChartPage((p) => Math.min(assetTotalPages, p + 1))}
                  />
                ) : null}
              </div>
              <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
                {loading && !snapshot ? (
                  <Skeleton
                    className="min-h-[280px] w-full flex-1 rounded-2xl"
                    aria-label={t('nav.route_loading_data')}
                  />
                ) : snapshot ? (
                  <OnchainAssetRatioHighchart rows={pagedAssets} className="h-full w-full min-h-0 flex-1" />
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between rounded-2xl border border-border bg-card/60 px-3 py-3 sm:px-4">
            <div className="flex flex-wrap gap-2">
              {(['symbol', 'side', 'pnl', 'funding'] as const).map((fk) => (
                <div key={fk} className="flex items-center gap-1.5">
                  <span className="text-[10px] font-ui font-bold uppercase tracking-wider text-muted-foreground whitespace-nowrap">
                    {t(`onchain_dashboard.filters.${fk}`)}
                  </span>
                  <select
                    className="h-9 rounded-lg border border-border bg-background px-2 text-xs font-ui font-semibold"
                    aria-label={t(`onchain_dashboard.filters.${fk}`)}
                    defaultValue="all"
                  >
                    <option value="all">{t('common.all')}</option>
                  </select>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3 justify-end">
              <label className="inline-flex items-center gap-2 text-xs font-ui font-semibold text-muted-foreground cursor-pointer shrink-0">
                <input type="checkbox" className="h-4 w-4 rounded border-border text-primary" />
                {t('onchain_dashboard.show_favorites')}
              </label>
              <Button className="h-10 rounded-xl bg-primary hover:bg-primary-hover text-primary-foreground font-ui font-bold text-xs sm:text-sm px-4 shadow-md shadow-primary/15 shrink-0">
                {t('onchain_dashboard.wallet_analysis_cta')}
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-col gap-3 px-1 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-[11px] font-ui font-bold uppercase tracking-[0.22em] text-muted-foreground">
                {t('onchain_dashboard.wallet_section_title')}
              </h3>
              {!loading && snapshot ? (
                <TablePaginationBar
                  page={walletPageSafe}
                  totalPages={walletTotalPages}
                  disabled={loading}
                  onPrev={() => setWalletPage((p) => Math.max(1, p - 1))}
                  onNext={() => setWalletPage((p) => Math.min(walletTotalPages, p + 1))}
                />
              ) : null}
            </div>
            {loading && !snapshot ? (
              <Card className="min-h-[320px] rounded-2xl border-border p-4 shadow-sm">
                <div className="space-y-3" aria-busy aria-label={t('nav.route_loading_data')}>
                  <Skeleton className="h-8 w-48 rounded-md" />
                  {Array.from({ length: 6 }).map((_, i) => (
                    <Skeleton key={i} className="h-11 w-full rounded-lg" />
                  ))}
                </div>
              </Card>
            ) : snapshot ? (
              <WalletAnalysisTable key={snapshot.updatedAt} rows={pagedWallet} />
            ) : null}
          </div>
        </motion.section>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.12 }}
          className="mt-10 text-center text-xs text-muted-foreground font-ui"
        >
          {t('onchain_dashboard.data_notice')}
        </motion.p>
      </div>
    </div>
  )
}
