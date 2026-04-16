import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { TransferFlowFilter, WhaleTransferRow } from '@/types/whaleIntel'
import { WhaleTransferPaginationBar } from '@/components/whale/WhaleTransferPaginationBar'
import { WhaleSkeletonBar } from '@/components/whale/whaleIntelUi'
import { chainRingClass, formatRelativeShort } from '@/components/whale/whaleIntelUtils'

const TRANSFER_FLOW_CHIPS: TransferFlowFilter[] = ['all', 'cex_dex', 'large_cap', 'whale_only']

export type WhaleTransfersSectionProps = {
  loading: boolean
  transfers: WhaleTransferRow[]
  paged: WhaleTransferRow[]
  transferChip: TransferFlowFilter
  onTransferChip: (c: TransferFlowFilter) => void
  pageSafe: number
  totalPages: number
  onPrevPage: () => void
  onNextPage: () => void
  onRefresh: () => void
  locale: string
}

export function WhaleTransfersSection({
  loading,
  transfers,
  paged,
  transferChip,
  onTransferChip,
  pageSafe,
  totalPages,
  onPrevPage,
  onNextPage,
  onRefresh,
  locale,
}: WhaleTransfersSectionProps) {
  const { t } = useTranslation()

  return (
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
          <WhaleTransferPaginationBar
            pageSafe={pageSafe}
            totalPages={totalPages}
            loading={loading}
            onPrev={onPrevPage}
            onNext={onNextPage}
            onRefresh={onRefresh}
          />
        </div>
      </div>
      <div className="flex shrink-0 flex-col gap-2 px-1">
        <p className="font-ui text-[10px] text-muted-foreground">{t('whale_intel.transfers.filter_hint')}</p>
        <div className="flex flex-wrap gap-2">
          {TRANSFER_FLOW_CHIPS.map((c) => (
            <Button
              key={c}
              type="button"
              variant={transferChip === c ? 'default' : 'outline'}
              size="sm"
              className={cn(
                'h-9 rounded-full border-border px-3 font-ui text-[11px] font-bold',
                transferChip === c && 'bg-primary text-primary-foreground hover:bg-primary-hover',
              )}
              onClick={() => onTransferChip(c)}
            >
              {t(`whale_intel.flow_chips.${c}`)}
            </Button>
          ))}
        </div>
      </div>

      <Card className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border-border shadow-sm">
        <div className="min-h-0 flex-1 overflow-x-auto overflow-y-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead className="sticky top-0 z-[1]">
              <tr className="border-b border-border bg-muted/90 text-left font-ui text-[10px] font-bold uppercase tracking-widest text-muted-foreground shadow-sm backdrop-blur-sm">
                <th className="w-10 py-3 pl-4 pr-2" />
                <th className="whitespace-nowrap px-2 py-3">{t('whale_intel.transfers.col_time')}</th>
                <th className="px-3 py-3">{t('whale_intel.transfers.col_from')}</th>
                <th className="px-3 py-3">{t('whale_intel.transfers.col_to')}</th>
                <th className="whitespace-nowrap px-4 py-3 text-right">{t('whale_intel.transfers.col_value')}</th>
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
                        <WhaleSkeletonBar className="h-5 min-h-5 w-full" />
                      </td>
                    </tr>
                  ))
                : paged.length === 0
                  ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-12 text-center text-sm text-muted-foreground">
                          {t('whale_intel.transfers.empty')}
                        </td>
                      </tr>
                    )
                  : paged.map((row) => (
                      <motion.tr
                        key={row.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="border-b border-border transition-colors last:border-0 hover:bg-muted/35"
                      >
                        <td className="py-3.5 pl-4 pr-2 align-middle">
                          <span
                            className={cn('inline-block h-2.5 w-2.5 shrink-0 rounded-full', chainRingClass(row.chain))}
                            title={row.chain}
                          />
                        </td>
                        <td className="whitespace-nowrap px-2 py-3.5 text-xs font-medium text-primary">
                          {formatRelativeShort(row.occurredAt, locale)}
                        </td>
                        <td className="max-w-[200px] truncate px-3 py-3.5 font-mono text-xs text-foreground" title={row.fromLabel}>
                          {row.fromLabel}
                        </td>
                        <td className="max-w-[200px] truncate px-3 py-3.5 font-mono text-xs text-foreground" title={row.toLabel}>
                          {row.toLabel}
                        </td>
                        <td className="px-4 py-3.5 text-right align-top">
                          <div className="font-display font-bold tabular-nums text-foreground">{row.usdValue}</div>
                          <div className="mt-0.5 text-[11px] tabular-nums text-muted-foreground">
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
  )
}
