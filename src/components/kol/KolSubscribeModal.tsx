import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { XIcon } from 'lucide-animated'
import { Button } from '@/components/ui/button'
import { subscribeKol } from '@/services/kolHubApi'
import type { KolSummary } from '@/types/kol'
import { cn } from '@/lib/utils'

type Plan = 'monthly' | 'quarterly' | 'yearly'

interface KolSubscribeModalProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  kol: KolSummary
}

export function KolSubscribeModal({ open, onClose, onSuccess, kol }: KolSubscribeModalProps) {
  const { t } = useTranslation()
  const [selectedPlan, setSelectedPlan] = useState<Plan>('monthly')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const monthlyPrice = Number(kol.price) || 0
  const isFree = monthlyPrice === 0
  const quarterlyPrice = kol.price_quarterly ?? monthlyPrice * 3
  const yearlyPrice = kol.price_yearly ?? monthlyPrice * 12

  const quarterlySaving =
    monthlyPrice > 0 ? Math.round((1 - quarterlyPrice / (monthlyPrice * 3)) * 100) : 0
  const yearlySaving =
    monthlyPrice > 0 ? Math.round((1 - yearlyPrice / (monthlyPrice * 12)) * 100) : 0

  const priceForPlan = (plan: Plan): number => {
    switch (plan) {
      case 'monthly':
        return monthlyPrice
      case 'quarterly':
        return quarterlyPrice
      case 'yearly':
        return yearlyPrice
    }
  }

  const currentPrice = priceForPlan(selectedPlan)
  const points = Math.round(currentPrice * 100)

  const handleConfirm = async () => {
    setLoading(true)
    try {
      await subscribeKol(kol.id, isFree ? 'monthly' : selectedPlan)
      setSuccess(true)
      setTimeout(() => {
        setSuccess(false)
        onSuccess()
        onClose()
      }, 1500)
    } catch (e) {
      console.error(e)
      const msg = e instanceof Error ? e.message : 'Error'
      window.alert(msg)
    } finally {
      setLoading(false)
    }
  }

  const plans: { key: Plan; labelKey: string; price: number; saving: number }[] = [
    { key: 'monthly', labelKey: 'kol.subscribe_modal.plan_month', price: monthlyPrice, saving: 0 },
    { key: 'quarterly', labelKey: 'kol.subscribe_modal.plan_quarter', price: quarterlyPrice, saving: quarterlySaving },
    { key: 'yearly', labelKey: 'kol.subscribe_modal.plan_year', price: yearlyPrice, saving: yearlySaving },
  ]

  return (
    <AnimatePresence mode="wait">
      {open ? (
        <motion.div
          key="kol-subscribe-overlay"
          role="dialog"
          aria-modal
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            key="kol-subscribe-panel"
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
            className="relative w-full max-w-md rounded-[20px] border border-border bg-card p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="absolute right-3 top-3 rounded-lg p-2 text-muted-foreground hover:bg-muted"
              onClick={onClose}
              aria-label="Close"
            >
              <XIcon size={16} className="text-muted-foreground" />
            </button>

            {success ? (
              <div className="py-8 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15">
                  <svg viewBox="0 0 24 24" className="h-7 w-7 text-emerald-500" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <p className="font-display text-lg font-bold text-foreground">{t('kol.subscribe_modal.success')}</p>
              </div>
            ) : (
              <>
                <div className="mb-5 flex items-center gap-3 pr-8">
                  <div
                    className={cn(
                      'flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full text-lg font-bold text-white',
                      !kol.avatar && 'bg-gradient-to-br from-primary to-violet-600',
                    )}
                  >
                    {kol.avatar ? (
                      <img src={kol.avatar} alt="" className="h-full w-full object-cover" />
                    ) : (
                      kol.name.charAt(0)
                    )}
                  </div>
                  <div>
                    <p className="font-display text-base font-bold text-foreground">{kol.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {isFree ? t('kol.subscribe_modal.free_subscribe') : t('kol.subscribe_modal.choose_plan')}
                    </p>
                  </div>
                </div>

                {!isFree && (
                  <div className="mb-5 flex gap-2.5">
                    {plans.map((p) => {
                      const sel = selectedPlan === p.key
                      return (
                        <button
                          key={p.key}
                          type="button"
                          onClick={() => setSelectedPlan(p.key)}
                          className={cn(
                            'relative flex-1 rounded-xl border px-2 py-3 text-center transition-colors',
                            sel ? 'border-2 border-primary bg-primary/5' : 'border border-border bg-muted/40 hover:border-primary/40',
                          )}
                        >
                          {p.saving > 0 && (
                            <span className="absolute -right-1 -top-2 rounded-md bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                              {t('kol.subscribe_modal.save_pct', { n: p.saving })}
                            </span>
                          )}
                          <div className="text-[13px] font-semibold text-foreground">{t(p.labelKey)}</div>
                          <div className={cn('mt-1 text-xl font-extrabold', sel ? 'text-primary' : 'text-foreground')}>
                            ${p.price}
                          </div>
                          <div className="text-[11px] text-muted-foreground">
                            {p.key === 'monthly'
                              ? t('common.per_month')
                              : p.key === 'quarterly'
                                ? t('kol.subscribe_modal.unit_quarter')
                                : t('kol.subscribe_modal.unit_year')}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                )}

                <Button
                  className="h-12 w-full rounded-xl font-bold"
                  disabled={loading}
                  onClick={handleConfirm}
                >
                  {loading
                    ? t('kol.subscribe_modal.processing')
                    : isFree
                      ? t('kol.subscribe_modal.confirm_free')
                      : t('kol.subscribe_modal.confirm_points', { points })}
                </Button>

                {!isFree && (
                  <p className="mt-3 text-center text-[11px] text-muted-foreground">{t('kol.subscribe_modal.hint')}</p>
                )}
              </>
            )}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
