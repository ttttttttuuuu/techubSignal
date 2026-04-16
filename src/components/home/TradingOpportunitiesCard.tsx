import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronRightIcon } from 'lucide-animated'
import { Card } from '@/components/ui/card'
import { AppAnimatedIcon } from '@/components/icons/AppAnimatedIcon'
import { cn } from '@/lib/utils'

type OiWindow = '24h' | '1h'

type OiOpportunityRow = {
  symbol: string
  price: string
  priceChangePct: number
  positionsUsd: string
  oiChangePct: number
}

const DEMO_24H: OiOpportunityRow[] = [
  { symbol: 'GENIUS', price: '$0.56878', priceChangePct: -1.67, positionsUsd: '$8.27M', oiChangePct: 661.44 },
  { symbol: 'ORDI', price: '$4.96', priceChangePct: 93.11, positionsUsd: '$64.49M', oiChangePct: 318.07 },
  { symbol: 'BIO', price: '$0.04016', priceChangePct: 91.45, positionsUsd: '$52.04M', oiChangePct: 297.36 },
  { symbol: 'PLAY', price: '$0.17935', priceChangePct: 81.09, positionsUsd: '$16.77M', oiChangePct: 170.72 },
  { symbol: 'AXL', price: '$0.05732', priceChangePct: 24.23, positionsUsd: '$10.38M', oiChangePct: 107.11 },
]

const DEMO_1H: OiOpportunityRow[] = [
  { symbol: 'GENIUS', price: '$0.56878', priceChangePct: -0.82, positionsUsd: '$8.27M', oiChangePct: 42.18 },
  { symbol: 'ORDI', price: '$4.96', priceChangePct: 12.4, positionsUsd: '$64.49M', oiChangePct: 28.95 },
  { symbol: 'BIO', price: '$0.04016', priceChangePct: 8.2, positionsUsd: '$52.04M', oiChangePct: 19.33 },
  { symbol: 'PLAY', price: '$0.17935', priceChangePct: 5.1, positionsUsd: '$16.77M', oiChangePct: 14.02 },
  { symbol: 'AXL', price: '$0.05732', priceChangePct: 3.05, positionsUsd: '$10.38M', oiChangePct: 9.88 },
]

function avatarGradient(symbol: string) {
  let h = 0
  for (let i = 0; i < symbol.length; i += 1) h = (h + symbol.charCodeAt(i) * 17) % 360
  const h2 = (h + 48) % 360
  return `linear-gradient(135deg, hsl(${h} 55% 42%), hsl(${h2} 50% 32%))`
}

function formatOiPct(n: number) {
  const sign = n > 0 ? '+' : ''
  return `${sign}${n.toFixed(n % 1 === 0 ? 0 : 2)}%`
}

function formatPriceChangePct(n: number) {
  const sign = n > 0 ? '+' : ''
  return `${sign}${Math.abs(n).toFixed(2)}%`
}

/** 侧栏固定展示条数，不启用列表滚动 */
const SIDEBAR_TOP_N = 5

export type TradingOpportunitiesCardProps = {
  className?: string
}

export function TradingOpportunitiesCard({ className }: TradingOpportunitiesCardProps) {
  const { t } = useTranslation()
  const [windowKey, setWindowKey] = useState<OiWindow>('24h')

  const rows = useMemo(() => {
    const source = windowKey === '24h' ? DEMO_24H : DEMO_1H
    return source.slice(0, SIDEBAR_TOP_N)
  }, [windowKey])
  const periodLabel = windowKey === '24h' ? t('trading_opportunities.period_24h') : t('trading_opportunities.period_1h')

  return (
    <section className={cn('min-w-0 w-full', className)} aria-label={t('trading_opportunities.panel_aria')}>
      <Card className="w-full overflow-hidden border-border/80 bg-card shadow-md ring-1 ring-black/[0.04] dark:ring-white/[0.06]">
        <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
          <button
            type="button"
            className="group flex min-h-11 min-w-0 flex-1 items-center gap-1 rounded-lg text-left font-display text-base font-bold tracking-tight text-foreground outline-none transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="truncate">{t('trading_opportunities.title')}</span>
            <span className="inline-flex shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5">
              <ChevronRightIcon size={16} />
            </span>
          </button>
        </div>

        <div className="px-4 pb-2 pt-3">
          <div
            className="flex gap-1 rounded-xl border border-border/70 bg-muted/30 p-1"
            role="tablist"
            aria-label={t('trading_opportunities.tabs_aria')}
          >
            {(['24h', '1h'] as const).map((key) => {
              const active = windowKey === key
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setWindowKey(key)}
                  className={cn(
                    'min-h-11 flex-1 rounded-lg px-2 text-center font-ui text-[11px] font-bold uppercase tracking-wide transition-colors',
                    active
                      ? 'bg-muted text-foreground shadow-sm'
                      : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground',
                  )}
                >
                  {key === '24h' ? t('trading_opportunities.tab_24h') : t('trading_opportunities.tab_1h')}
                </button>
              )
            })}
          </div>
        </div>

        <ul className="space-y-0 px-4 pb-3">
          {rows.map((row) => {
            const up = row.priceChangePct >= 0
            const oiUp = row.oiChangePct >= 0
            return (
              <li key={`${windowKey}-${row.symbol}`}>
                <button
                  type="button"
                  className="flex w-full items-stretch gap-2 rounded-xl border border-transparent px-0 py-2 text-left transition-colors hover:border-border hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white shadow-inner"
                    style={{ background: avatarGradient(row.symbol) }}
                    aria-hidden
                  >
                    {row.symbol.slice(0, 2)}
                  </div>

                  <div className="min-w-0 flex-1 py-0.5">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0">
                      <span className="font-display text-sm font-bold tracking-tight">{row.symbol}</span>
                      <span className="font-ui text-xs font-semibold tabular-nums text-foreground">{row.price}</span>
                    </div>
                    <div
                      className={cn(
                        'mt-0.5 inline-flex items-center gap-0.5 font-ui text-xs font-bold tabular-nums',
                        up ? 'text-emerald-600' : 'text-rose-600',
                      )}
                    >
                      <AppAnimatedIcon kind={up ? 'trendUp' : 'trendDown'} size={14} withMotion={false} />
                      {formatPriceChangePct(row.priceChangePct)}
                    </div>
                    <p className="mt-0.5 font-body text-[11px] leading-snug text-muted-foreground">
                      {t('trading_opportunities.contract_positions')}
                      <span className="font-semibold tabular-nums text-foreground/80">{row.positionsUsd}</span>
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-0.5">
                    <div className="flex flex-col items-end justify-center pr-0.5">
                      <span className="font-ui text-[9px] font-bold uppercase tracking-wider text-muted-foreground">
                        {periodLabel}
                      </span>
                      <span
                        className={cn(
                          'font-display text-sm font-bold tabular-nums tracking-tight',
                          oiUp ? 'text-emerald-600' : 'text-rose-600',
                        )}
                      >
                        {formatOiPct(row.oiChangePct)}
                      </span>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground">
                      <ChevronRightIcon size={16} className="shrink-0" />
                    </span>
                  </div>
                </button>
              </li>
            )
          })}
        </ul>

        <p className="border-t border-border/50 px-4 py-2 font-ui text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
          {t('trading_opportunities.demo_notice')}
        </p>
      </Card>
    </section>
  )
}
