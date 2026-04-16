import { useTranslation } from 'react-i18next'
import { ChevronLeftIcon, ChevronRightIcon, RefreshCwIcon } from 'lucide-animated'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export type WhaleTransferPaginationBarProps = {
  pageSafe: number
  totalPages: number
  loading: boolean
  onPrev: () => void
  onNext: () => void
  onRefresh: () => void
}

export function WhaleTransferPaginationBar({
  pageSafe,
  totalPages,
  loading,
  onPrev,
  onNext,
  onRefresh,
}: WhaleTransferPaginationBarProps) {
  const { t } = useTranslation()
  return (
    <div className="flex shrink-0 items-center gap-2">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-10 w-10 rounded-xl border border-border bg-card"
        disabled={pageSafe <= 1}
        onClick={onPrev}
        aria-label={t('whale_intel.transfers.prev')}
      >
        <ChevronLeftIcon size={16} className="shrink-0" />
      </Button>
      <span className="px-2 font-mono text-xs font-medium tabular-nums text-muted-foreground">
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
        <ChevronRightIcon size={16} className="shrink-0" />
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
        <RefreshCwIcon size={16} className={cn(loading && 'animate-spin')} />
      </Button>
    </div>
  )
}
