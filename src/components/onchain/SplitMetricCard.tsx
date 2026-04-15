import { useTranslation } from 'react-i18next'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { SplitProgressBar } from '@/components/onchain/SplitProgressBar'
import type { SummarySplitMetric } from '@/types/onchainDashboard'
export function SplitMetricCard({ metric }: { metric: SummarySplitMetric }) {
  const { t } = useTranslation()
  const showBar = typeof metric.longSharePct === 'number'

  return (
    <Card className="rounded-2xl border-border shadow-sm hover:shadow-md transition-shadow overflow-hidden">
      <CardContent className="p-4 sm:p-5">
        <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-4 items-center">
          <div className="space-y-1 min-w-0">
            <p className="text-[11px] font-ui font-bold uppercase tracking-[0.18em] text-muted-foreground">{t(metric.titleKey)}</p>
            <p className="font-display text-2xl sm:text-3xl font-bold tabular-nums tracking-tight text-foreground truncate">{metric.totalDisplay}</p>
          </div>
          <div className="space-y-3 min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-xs sm:text-sm">
              <div className="min-w-0">
                <p className="text-[10px] font-ui font-bold uppercase tracking-wider text-emerald-700 truncate">{t(metric.long.labelKey)}</p>
                <p className="font-semibold tabular-nums text-foreground truncate">{metric.long.valueDisplay}</p>
                {metric.long.pct !== undefined && (
                  <p className="text-[11px] text-muted-foreground tabular-nums">{metric.long.pct.toFixed(2)}%</p>
                )}
              </div>
              <div className="min-w-0 text-right sm:text-left">
                <p className="text-[10px] font-ui font-bold uppercase tracking-wider text-rose-700 truncate">{t(metric.short.labelKey)}</p>
                <p className="font-semibold tabular-nums text-foreground truncate">{metric.short.valueDisplay}</p>
                {metric.short.pct !== undefined && (
                  <p className="text-[11px] text-muted-foreground tabular-nums">{metric.short.pct.toFixed(2)}%</p>
                )}
              </div>
            </div>
            {showBar && <SplitProgressBar longPct={metric.longSharePct!} />}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function SplitMetricCardSkeleton() {
  return (
    <Card className="min-h-[8.5rem] rounded-2xl border-border overflow-hidden">
      <CardContent className="p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] sm:items-center">
          <div className="space-y-2">
            <Skeleton className="h-3 w-24 rounded-md" />
            <Skeleton className="h-9 w-36 max-w-full rounded-md" />
          </div>
          <div className="space-y-3">
            <div className="flex flex-wrap justify-between gap-3">
              <div className="space-y-2">
                <Skeleton className="h-2.5 w-16 rounded-md" />
                <Skeleton className="h-4 w-24 rounded-md" />
                <Skeleton className="h-3 w-14 rounded-md" />
              </div>
              <div className="space-y-2 text-right sm:text-left">
                <Skeleton className="ml-auto h-2.5 w-16 rounded-md sm:ml-0" />
                <Skeleton className="ml-auto h-4 w-24 rounded-md sm:ml-0" />
                <Skeleton className="ml-auto h-3 w-14 rounded-md sm:ml-0" />
              </div>
            </div>
            <Skeleton className="h-2 w-full max-w-[220px] rounded-full" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
