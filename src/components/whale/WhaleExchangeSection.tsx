import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { ArrowUpRightIcon } from 'lucide-animated'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { ExchangeFlowRow, ExchangeFlowTableFilter, ExchangeSpotlight } from '@/types/whaleIntel'
import { WhaleSkeletonBar } from '@/components/whale/whaleIntelUi'
import { tokenDotClass } from '@/components/whale/whaleIntelUtils'

export const EXCHANGE_FLOW_FILTER_ALL = 'all' as const
export type ExchangeFlowFilterState = typeof EXCHANGE_FLOW_FILTER_ALL | ExchangeFlowTableFilter

const EXCHANGE_FLOW_CHIPS: ExchangeFlowFilterState[] = [
  EXCHANGE_FLOW_FILTER_ALL,
  'cex_dex',
  'mcap_100m',
  'vol_100k',
]

export type WhaleExchangeSectionProps = {
  loading: boolean
  exchange: ExchangeSpotlight | null
  exchangeFlows: ExchangeFlowRow[]
  filteredExchangeFlows: ExchangeFlowRow[]
  exchangeFlowFilter: ExchangeFlowFilterState
  onExchangeFlowFilter: (f: ExchangeFlowFilterState) => void
  exchangeFlowSort: 'netflow' | 'volume'
  onExchangeFlowSort: (s: 'netflow' | 'volume') => void
  exchangeFlowTf: '24h' | '7d'
  onExchangeFlowTf: (tf: '24h' | '7d') => void
}

export function WhaleExchangeSection({
  loading,
  exchange,
  exchangeFlows,
  filteredExchangeFlows,
  exchangeFlowFilter,
  onExchangeFlowFilter,
  exchangeFlowSort,
  onExchangeFlowSort,
  exchangeFlowTf,
  onExchangeFlowTf,
}: WhaleExchangeSectionProps) {
  const { t } = useTranslation()

  return (
    <motion.aside
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 }}
      className="flex min-h-0 flex-col gap-4 lg:col-span-5 lg:h-full"
    >
      <h2 className="px-1 text-[11px] font-ui font-bold uppercase tracking-[0.22em] text-muted-foreground lg:hidden">
        {t('whale_intel.exchange.section_title')}
      </h2>

      <Card className="shrink-0 overflow-hidden rounded-2xl border-border shadow-md transition-shadow hover:shadow-lg">
        <div className="relative border-b border-border/80 bg-gradient-to-br from-primary/[0.12] via-card to-card p-5 sm:p-6">
          {loading && !exchange ? (
            <div className="min-h-[5.75rem] space-y-4" aria-busy aria-label={t('nav.route_loading_data')}>
              <WhaleSkeletonBar className="h-10 w-32" />
              <WhaleSkeletonBar className="h-12 w-48" />
            </div>
          ) : exchange ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-primary/20 bg-primary/15 font-display text-xl font-bold text-primary">
                    {exchange.tokenSymbol.slice(0, 2)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-ui text-xs uppercase tracking-wider text-muted-foreground">{exchange.venueName}</p>
                    <p className="truncate font-display text-2xl font-bold tracking-tight">{exchange.tokenSymbol}</p>
                    <p className="truncate text-xs text-muted-foreground">{exchange.tokenName}</p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-10 shrink-0 gap-1 rounded-xl border-primary/20 font-ui text-xs font-bold hover:bg-primary/10"
                  asChild
                >
                  <a href={exchange.ctaHref} target="_blank" rel="noreferrer">
                    {t('whale_intel.exchange.cta')}
                    <ArrowUpRightIcon size={14} className="shrink-0" />
                  </a>
                </Button>
              </div>
              <div className="mt-6 flex flex-wrap items-end gap-3">
                <span className="font-display text-4xl font-bold tabular-nums tracking-tight sm:text-5xl">{exchange.priceUsd}</span>
                <span
                  className={cn(
                    'pb-1 font-ui text-sm font-bold tabular-nums',
                    exchange.change24hPositive ? 'text-green-600' : 'text-red-600',
                  )}
                >
                  {exchange.change24hPct}
                </span>
              </div>
            </>
          ) : null}
        </div>
        <CardContent className="p-5 pt-5 sm:p-6">
          {exchange && (
            <dl className="grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
              {[
                { k: 'vol', label: t('whale_intel.exchange.vol_24h'), v: exchange.volume24h },
                { k: 'mc', label: t('whale_intel.exchange.market_cap'), v: exchange.marketCap },
                { k: 'ath', label: t('whale_intel.exchange.ath'), v: exchange.ath },
                { k: 'atl', label: t('whale_intel.exchange.atl'), v: exchange.atl },
              ].map((cell) => (
                <div key={cell.k} className="space-y-1">
                  <dt className="font-ui text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{cell.label}</dt>
                  <dd className="font-medium tabular-nums text-foreground">{cell.v}</dd>
                </div>
              ))}
            </dl>
          )}
        </CardContent>
      </Card>

      <div className="flex min-h-0 flex-col gap-3 lg:flex-1">
        <div className="flex flex-col gap-3 px-1 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-foreground">
            {t('whale_intel.exchange_flows.section_title')}
          </h3>
          <label className="flex shrink-0 items-center gap-2">
            <span className="sr-only">{t('whale_intel.exchange_flows.timeframe_label')}</span>
            <select
              value={exchangeFlowTf}
              onChange={(e) => onExchangeFlowTf(e.target.value as '24h' | '7d')}
              className="h-10 cursor-pointer rounded-xl border border-border bg-card px-3 font-ui text-xs font-bold text-foreground hover:border-border-hover"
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
                'h-10 rounded-full border-border px-3.5 font-ui text-[11px] font-bold sm:px-4',
                exchangeFlowFilter === c && 'bg-primary text-primary-foreground hover:bg-primary-hover',
              )}
              onClick={() => onExchangeFlowFilter(c)}
            >
              {t(`whale_intel.exchange_flow_chips.${c}`)}
            </Button>
          ))}
          <div className="flex w-full rounded-xl border border-border bg-muted/40 p-0.5 sm:ml-auto sm:w-auto">
            <button
              type="button"
              onClick={() => onExchangeFlowSort('netflow')}
              className={cn(
                'flex-1 rounded-lg px-3 py-2 font-ui text-[11px] font-bold transition-colors sm:flex-none',
                exchangeFlowSort === 'netflow' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {t('whale_intel.exchange_flows.sort_netflow')}
            </button>
            <button
              type="button"
              onClick={() => onExchangeFlowSort('volume')}
              className={cn(
                'flex-1 rounded-lg px-3 py-2 font-ui text-[11px] font-bold transition-colors sm:flex-none',
                exchangeFlowSort === 'volume' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {t('whale_intel.exchange_flows.sort_volume')}
            </button>
          </div>
        </div>

        <Card className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border-border shadow-sm lg:min-h-0">
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden" aria-hidden>
            <span className="select-none font-display text-[4.5rem] font-bold text-foreground/[0.04] sm:text-[6rem]">
              TECHUB
            </span>
          </div>
          <div className="relative z-[1] min-h-0 flex-1 overflow-x-auto overflow-y-auto lg:min-h-0">
            <table className="w-full min-w-[420px] font-mono text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/30 text-left font-ui text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  <th className="py-2.5 pl-3 sm:pl-4">{t('whale_intel.exchange_flows.col_asset')}</th>
                  <th className="px-2 py-2.5">{t('whale_intel.exchange_flows.col_price')}</th>
                  <th className="px-2 py-2.5">{t('whale_intel.exchange_flows.col_volume')}</th>
                  <th className="py-2.5 pr-3 sm:pr-4">{t('whale_intel.exchange_flows.col_netflow')}</th>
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
                          <WhaleSkeletonBar className="h-4 min-h-4 w-full" />
                        </td>
                      </tr>
                    ))
                  : filteredExchangeFlows.length === 0
                    ? (
                        <tr>
                          <td colSpan={4} className="px-4 py-10 text-center font-body text-sm text-muted-foreground">
                            {t('whale_intel.exchange_flows.empty')}
                          </td>
                        </tr>
                      )
                    : filteredExchangeFlows.map((row) => (
                        <tr key={row.id} className="border-b border-border last:border-0 transition-colors hover:bg-muted/40">
                          <td className="py-3 pl-3 sm:pl-4">
                            <div className="flex items-center gap-2">
                              <span
                                className={cn(
                                  'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border text-[10px] font-bold text-white',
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
                                'mt-0.5 text-[11px] font-bold tabular-nums',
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
                                'mt-0.5 text-[11px] font-bold tabular-nums',
                                row.volumeChangePositive ? 'text-green-600' : 'text-red-600',
                              )}
                            >
                              {row.volumeChangePct}
                            </div>
                          </td>
                          <td className="min-w-[140px] py-3 pr-3 align-top sm:pr-4">
                            <div className={cn('font-bold tabular-nums', row.netflowPositive ? 'text-green-600' : 'text-red-600')}>
                              {row.netflow}
                            </div>
                            <div className="mt-0.5 text-[11px] tabular-nums text-muted-foreground">{row.netflowChangePct}</div>
                            <div className="mt-2 h-1.5 w-full max-w-[160px] overflow-hidden rounded-full bg-muted">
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
  )
}
