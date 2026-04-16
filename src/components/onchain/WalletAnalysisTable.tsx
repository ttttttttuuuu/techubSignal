import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CopyIcon, ArrowUpRightIcon, SparklesIcon } from 'lucide-animated'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { WalletPositionRow } from '@/types/onchainDashboard'

export function WalletAnalysisTable({ rows }: { rows: WalletPositionRow[] }) {
  const { t } = useTranslation()
  const [favorites, setFavorites] = useState<Set<string>>(() => new Set(rows.filter((r) => r.favorite).map((r) => r.id)))
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const toggleFav = useCallback((id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const copyAddr = useCallback(async (id: string, full: string) => {
    try {
      await navigator.clipboard.writeText(full)
      setCopiedId(id)
      window.setTimeout(() => setCopiedId((x) => (x === id ? null : x)), 1600)
    } catch {
      setCopiedId(null)
    }
  }, [])

  const explorerUrl = useCallback((addr: string) => `https://etherscan.io/address/${addr}`, [])

  const empty = rows.length === 0

  return (
    <Card className="rounded-2xl border-border shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-xs sm:text-sm min-w-[1100px]">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left text-[10px] font-ui font-bold uppercase tracking-widest text-muted-foreground">
              <th className="pl-3 pr-2 py-3 w-14 whitespace-nowrap">#</th>
              <th className="px-2 py-3 min-w-[140px]">{t('onchain_dashboard.wallet.col_user')}</th>
              <th className="px-2 py-3">{t('onchain_dashboard.wallet.col_symbol')}</th>
              <th className="px-2 py-3">{t('onchain_dashboard.wallet.col_side')}</th>
              <th className="px-2 py-3 text-right">{t('onchain_dashboard.wallet.col_position')}</th>
              <th className="px-2 py-3 text-right whitespace-nowrap">{t('onchain_dashboard.wallet.col_pnl')}</th>
              <th className="px-2 py-3 text-right">{t('onchain_dashboard.wallet.col_entry')}</th>
              <th className="px-2 py-3 text-right">{t('onchain_dashboard.wallet.col_liq')}</th>
              <th className="px-2 py-3 text-right">{t('onchain_dashboard.wallet.col_margin')}</th>
              <th className="px-2 py-3 text-right">{t('onchain_dashboard.wallet.col_funding')}</th>
              <th className="px-2 py-3 text-right">{t('onchain_dashboard.wallet.col_price')}</th>
              <th className="px-3 py-3 text-right whitespace-nowrap">{t('onchain_dashboard.wallet.col_entry_time')}</th>
            </tr>
          </thead>
          <tbody>
            {empty ? (
              <tr>
                <td colSpan={12} className="px-4 py-12 text-center text-muted-foreground">
                  {t('onchain_dashboard.wallet.empty')}
                </td>
              </tr>
            ) : null}
            {rows.map((row, idx) => {
              const isFav = favorites.has(row.id)
              return (
                <tr
                  key={row.id}
                  className={cn(
                    'border-b border-border transition-colors hover:bg-muted/25',
                    idx % 2 === 1 ? 'bg-muted/15' : 'bg-card',
                  )}
                >
                  <td className="pl-3 pr-2 py-3 align-middle">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => toggleFav(row.id)}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 min-h-9 min-w-9 flex items-center justify-center"
                        aria-label={t('onchain_dashboard.wallet.fav_aria')}
                      >
                        <SparklesIcon size={16} className={cn(isFav && 'text-primary')} />
                      </button>
                      <span className="font-mono tabular-nums text-muted-foreground">{row.rank}</span>
                    </div>
                  </td>
                  <td className="px-2 py-3 align-middle">
                    <div className="flex items-center gap-1 min-w-0">
                      <span className="font-mono font-medium text-primary truncate" title={row.userFull}>
                        {row.userShort}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 shrink-0 rounded-lg"
                        onClick={() => void copyAddr(row.id, row.userFull)}
                        aria-label={t('onchain_dashboard.wallet.copy_aria')}
                      >
                        <CopyIcon size={14} className="shrink-0" />
                      </Button>
                      <a
                        href={explorerUrl(row.userFull)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10"
                        aria-label={t('onchain_dashboard.wallet.external_aria')}
                      >
                        <ArrowUpRightIcon size={14} className="shrink-0" />
                      </a>
                      {copiedId === row.id ? (
                        <span className="text-[10px] text-primary font-ui font-bold whitespace-nowrap">{t('onchain_dashboard.wallet.copied')}</span>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-2 py-3 font-display font-bold tabular-nums">{row.symbol}</td>
                  <td className="px-2 py-3">
                    <span
                      className={cn(
                        'font-ui font-bold',
                        row.side === 'long' ? 'text-emerald-600' : 'text-rose-600',
                      )}
                    >
                      {row.side === 'long' ? t('onchain_dashboard.wallet.side_long') : t('onchain_dashboard.wallet.side_short')}
                    </span>
                  </td>
                  <td className="px-2 py-3 text-right">
                    <div className="font-semibold tabular-nums">{row.positionUsd}</div>
                    <div className="text-[11px] text-muted-foreground tabular-nums mt-0.5">{row.positionCoin}</div>
                  </td>
                  <td className="px-2 py-3 text-right whitespace-nowrap">
                    <div className={cn('font-semibold tabular-nums', row.pnlPositive ? 'text-emerald-600' : 'text-rose-600')}>
                      {row.pnlUsd}
                    </div>
                    <div className={cn('text-[11px] tabular-nums mt-0.5', row.pnlPositive ? 'text-emerald-600/90' : 'text-rose-600/90')}>{row.pnlPct}</div>
                  </td>
                  <td className="px-2 py-3 text-right">
                    <div className="tabular-nums">{row.entryPrice}</div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">{row.leverageMargin}</div>
                  </td>
                  <td className="px-2 py-3 text-right font-mono tabular-nums text-muted-foreground">{row.liqPrice}</td>
                  <td className="px-2 py-3 text-right font-semibold tabular-nums">{row.margin}</td>
                  <td className="px-2 py-3 text-right">
                    <span className={cn('font-semibold tabular-nums', row.fundingPositive ? 'text-emerald-600' : 'text-rose-600')}>
                      {row.fundingFee}
                    </span>
                  </td>
                  <td className="px-2 py-3 text-right font-mono tabular-nums">{row.markPrice}</td>
                  <td className="px-3 py-3 text-right">
                    <div className="font-mono tabular-nums">{row.entryTime}</div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">{row.entryDate}</div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
