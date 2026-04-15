import { cn } from '@/lib/utils'

export function SplitProgressBar({
  longPct,
  className,
}: {
  /** 0–100，多头占比 */
  longPct: number
  className?: string
}) {
  const clamped = Math.min(100, Math.max(0, longPct))
  return (
    <div
      className={cn('h-2 w-full overflow-hidden rounded-full bg-muted flex', className)}
      role="img"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Long ${clamped.toFixed(1)}%`}
    >
      <div
        className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-[width] duration-500"
        style={{ width: `${clamped}%` }}
      />
      <div className="h-full flex-1 bg-gradient-to-r from-rose-500 to-rose-300" />
    </div>
  )
}
