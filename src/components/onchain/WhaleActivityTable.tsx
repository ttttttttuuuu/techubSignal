import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { WhaleActivityRow } from '@/types/onchainDashboard'

function rowTone(side: WhaleActivityRow['side'], highlight?: boolean) {
  if (highlight) {
    return 'bg-rose-950/15 border-l-4 border-l-primary'
  }
  switch (side) {
    case 'long':
      return 'bg-emerald-500/[0.07]'
    case 'short':
      return 'bg-rose-500/[0.07]'
    default:
      return 'bg-transparent'
  }
}

export function WhaleActivityTable({ rows, className }: { rows: WhaleActivityRow[]; className?: string }) {
  const { t } = useTranslation()

  return (
    <Card className={cn('flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border-border shadow-sm', className)}>
      <div className="min-h-0 flex-1 overflow-x-auto">
        <table className="w-full text-sm min-w-[640px]">
          <thead>
            <tr className="text-left text-[10px] font-ui font-bold uppercase tracking-widest text-muted-foreground border-b border-border bg-muted/30">
              <th className="px-4 py-3">{t('onchain_dashboard.table.address')}</th>
              <th className="px-3 py-3">{t('onchain_dashboard.table.symbol')}</th>
              <th className="px-3 py-3">{t('onchain_dashboard.table.activity')}</th>
              <th className="px-3 py-3 text-right whitespace-nowrap">{t('onchain_dashboard.table.position')}</th>
              <th className="px-3 py-3 text-right whitespace-nowrap">{t('onchain_dashboard.table.price')}</th>
              <th className="px-4 py-3 text-right whitespace-nowrap">{t('onchain_dashboard.table.time')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-sm text-muted-foreground">
                  {t('onchain_dashboard.activity_empty')}
                </td>
              </tr>
            ) : null}
            {rows.map((row) => (
              <tr key={row.id} className={cn('border-b border-border last:border-0 transition-colors', rowTone(row.side, row.highlight))}>
                <td className="px-4 py-3.5">
                  <button
                    type="button"
                    className="font-mono text-xs text-primary hover:underline underline-offset-2 text-left"
                    title={row.addressFull}
                  >
                    {row.addressShort}
                  </button>
                </td>
                <td className="px-3 py-3.5 font-display font-bold tabular-nums">{row.symbol}</td>
                <td className="px-3 py-3.5 text-xs font-medium">{t(row.activityKey)}</td>
                <td className="px-3 py-3.5 text-right font-semibold tabular-nums">{row.positionDisplay}</td>
                <td className="px-3 py-3.5 text-right font-mono text-xs tabular-nums text-muted-foreground">{row.priceDisplay}</td>
                <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums text-muted-foreground">{row.timeDisplay}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
