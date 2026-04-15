import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Check, Sparkles, X } from 'lucide-react'
import { toast } from 'sonner'
import { AppLink } from '@/components/layout/RouteTransition'
import { Navbar } from '@/components/layout/Navbar'
import { Sidebar } from '@/components/layout/Sidebar'
import { Button } from '@/components/ui/button'
import { FluoroAnimatedBorder } from '@/components/ui/FluoroAnimatedBorder'
import ReflectiveCard from '@/components/ui/ReflectiveCard'
import { useSubscriptionTier } from '@/context/SubscriptionTierContext'
import { useRequireAuth } from '@/hooks/useRequireAuth'
import { cn } from '@/lib/utils'

const PAGE_BG = 'bg-[#f5f5f7]'

/** 左右：细灰边框（与「当前方案」选中态同色，不再用橙色描边） */
const CARD_SIDE_MIN_HEIGHT =
  'min-h-[500px] lg:min-h-[540px] xl:min-h-[560px]'

const CARD_SIDE_SHELL = cn(
  'flex w-full max-w-[380px] flex-col overflow-hidden rounded-3xl border border-neutral-200 bg-white/50 shadow-[0_2px_12px_rgba(15,23,42,0.04)]',
  CARD_SIDE_MIN_HEIGHT,
)

/** 中间推荐档：仅比左右高 20px（与各断点 side min-h 对齐） */
const CARD_CENTER_MIN_HEIGHT =
  'min-h-[520px] lg:min-h-[560px] xl:min-h-[580px]'

const CARD_CENTER_SHELL = cn(
  'relative flex w-full max-w-[400px] flex-col',
  CARD_CENTER_MIN_HEIGHT,
)

const cardClass =
  '!min-h-0 h-full w-full max-w-none flex flex-col !border-0 !shadow-none !p-6 sm:!p-7'

const cardClassSide = cn(cardClass, '!rounded-3xl')

const cardClassCenter = cn(cardClass, '!rounded-[22px]')

const subscriptionBtnClass =
  'h-12 min-h-12 w-full rounded-2xl font-ui text-base font-bold'

function SubscriptionPrice({ amount, unit }: { amount: string; unit: string }) {
  return (
    <div className="mt-5 flex flex-col items-center gap-0.5">
      <p className="font-display text-4xl font-bold tabular-nums leading-none tracking-tight text-neutral-950 sm:text-[2.75rem]">
        {amount}
      </p>
      <p className="text-sm font-medium leading-snug text-neutral-500">{unit}</p>
    </div>
  )
}

function TierFeatures({ items, heading }: { items: string[]; heading: string }) {
  return (
    <div className="mx-auto w-full max-w-[280px]">
      <p className="mb-2 text-left font-ui text-sm font-semibold text-neutral-950">{heading}</p>
      <ul className="flex flex-col gap-2 text-left">
        {items.map((line) => (
          <li key={line} className="flex items-start gap-2.5 text-[14px] leading-snug text-neutral-600">
            <Check className="mt-0.5 h-[17px] w-[17px] shrink-0 text-neutral-400" strokeWidth={2} aria-hidden />
            <span>{line}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function SubscriptionPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { ensureLoggedIn } = useRequireAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { tier, setTier } = useSubscriptionTier()

  const basicFeatures = t('subscription_page.basic_features').split('|')
  const proMonthFeatures = t('subscription_page.pro_month_features').split('|')
  const proYearFeatures = t('subscription_page.pro_year_features').split('|')

  const selectPlan = (next: 'basic' | 'pro_month' | 'pro_year') => {
    if (tier === next) {
      toast.message(t('subscription_tier.already_this_plan'))
      return
    }
    if (!ensureLoggedIn()) {
      toast.message(t('common.login_required'))
      return
    }
    if (next === 'basic') {
      setTier(next)
      toast.success(
        t('subscription_tier.plan_selected_toast', { plan: t('subscription_page.tier_basic') }),
      )
      return
    }
    toast.message(t('subscription_page.checkout_navigating'))
    navigate(`/checkout?plan=${next}`)
  }

  return (
    <div className={cn('flex min-h-screen flex-col font-body text-foreground selection:bg-primary/15', PAGE_BG)}>
      <Navbar onMenuClick={() => setMobileMenuOpen(true)} />

      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm md:hidden"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 z-[60] flex w-72 flex-col bg-card shadow-2xl md:hidden"
            >
              <div className="flex items-center justify-between border-b border-border p-4">
                <AppLink
                  to="/"
                  routeTitle={t('nav.all_signals')}
                  className="flex items-center gap-2 font-display text-xl font-bold"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-sm text-white">T</div>
                  <span>
                    Techub<span className="text-primary">Signal</span>
                  </span>
                </AppLink>
                <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)} className="min-h-11 min-w-11 rounded-xl">
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <Sidebar />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="mx-auto min-w-0 w-full max-w-[1200px] flex-1 px-5 pb-20 pt-2 sm:px-8 lg:px-12">
        <motion.header
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto max-w-2xl space-y-3 pb-8 pt-6 text-center sm:space-y-4 sm:pb-10 sm:pt-8"
        >
          <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-ui font-bold uppercase tracking-[0.22em] text-neutral-400">
            <Sparkles className="h-4 w-4 shrink-0" aria-hidden />
            {t('subscription_page.badge')}
          </div>
          <h1 className="text-balance font-display text-4xl font-bold tracking-tight text-neutral-950 md:text-5xl md:leading-[1.1]">
            {t('subscription_page.title')}
          </h1>
          <p className="text-pretty text-base leading-relaxed text-neutral-500 md:text-lg">{t('subscription_page.subtitle')}</p>
        </motion.header>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06 }}
          className="grid grid-cols-1 justify-items-center gap-7 md:grid-cols-2 md:items-center md:gap-6 lg:gap-8 xl:grid-cols-3 xl:items-center xl:gap-10"
        >
          {/* 左：基础版 */}
          <div className={CARD_SIDE_SHELL}>
            <ReflectiveCard variant="light" enableWebcam={false} className={cardClassSide}>
              <div className="flex min-h-0 flex-1 flex-col gap-5 text-center sm:gap-6">
                <div>
                  <h2 className="m-0 font-display text-2xl font-bold tracking-tight text-neutral-950 sm:text-[1.75rem]">
                    {t('subscription_page.tier_basic')}
                  </h2>
                  <p className="mx-auto mt-2 max-w-[280px] text-sm leading-relaxed text-neutral-500">{t('subscription_page.tier_basic_tagline')}</p>
                  <SubscriptionPrice amount={t('subscription_page.price_free')} unit={t('subscription_page.price_unit_free')} />
                </div>
                <TierFeatures heading={t('subscription_page.features_heading')} items={basicFeatures} />
                <div className="mt-auto">
                  <Button
                    type="button"
                    variant="subscription"
                    disabled={tier === 'basic'}
                    className={subscriptionBtnClass}
                    onClick={() => selectPlan('basic')}
                  >
                    {tier === 'basic' ? t('subscription_page.cta_current_plan') : t('subscription_page.cta_select_basic')}
                  </Button>
                </div>
              </div>
            </ReflectiveCard>
          </div>

          {/* 中：PRO 年度 — 闪烁荧光边 + 更高 */}
          <div className={CARD_CENTER_SHELL}>
            <span
              className="absolute -top-3 left-1/2 z-40 -translate-x-1/2 rounded-full border border-neutral-200/80 bg-white px-4 py-1.5 font-ui text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-800 shadow-sm"
              aria-hidden
            >
              {t('subscription_page.recommended')}
            </span>
            <FluoroAnimatedBorder className="min-h-0 flex-1">
              <ReflectiveCard
                variant="light"
                enableWebcam={false}
                ambientGradient="linear-gradient(180deg, #ffffff 0%, #fafafa 100%)"
                className={cn(cardClassCenter, 'min-h-0 flex-1')}
              >
                <div className="flex min-h-0 flex-1 flex-col gap-5 text-center sm:gap-6">
                  <div>
                    <h2 className="m-0 font-display text-2xl font-bold tracking-tight text-neutral-950 sm:text-[1.75rem]">
                      {t('subscription_page.tier_pro_year')}
                    </h2>
                    <p className="mx-auto mt-2 max-w-[280px] text-sm leading-relaxed text-neutral-500">{t('subscription_page.tier_pro_year_tagline')}</p>
                    <SubscriptionPrice
                      amount={t('subscription_page.price_amount_year')}
                      unit={t('subscription_page.price_unit_year')}
                    />
                  </div>
                  <TierFeatures heading={t('subscription_page.features_heading')} items={proYearFeatures} />
                  <div className="mt-auto">
                    <Button
                      type="button"
                      variant="subscription"
                      disabled={tier === 'pro_year'}
                      className={subscriptionBtnClass}
                      onClick={() => selectPlan('pro_year')}
                    >
                      {tier === 'pro_year' ? t('subscription_page.cta_current_plan') : t('subscription_page.cta_contact')}
                    </Button>
                  </div>
                </div>
              </ReflectiveCard>
            </FluoroAnimatedBorder>
          </div>

          {/* 右：PRO 月度 — 与左侧同款外壳，避免边框/对齐不一致 */}
          <div
            className={cn(
              CARD_SIDE_SHELL,
              'md:col-span-2 md:justify-self-center md:w-full md:max-w-[380px]',
              'xl:col-span-1 xl:justify-self-center',
            )}
          >
            <ReflectiveCard variant="light" enableWebcam={false} className={cardClassSide}>
              <div className="flex min-h-0 flex-1 flex-col gap-5 text-center sm:gap-6">
                <div>
                  <h2 className="m-0 font-display text-2xl font-bold tracking-tight text-neutral-950 sm:text-[1.75rem]">
                    {t('subscription_page.tier_pro_month')}
                  </h2>
                  <p className="mx-auto mt-2 max-w-[280px] text-sm leading-relaxed text-neutral-500">{t('subscription_page.tier_pro_month_tagline')}</p>
                  <SubscriptionPrice
                    amount={t('subscription_page.price_amount_month')}
                    unit={t('subscription_page.price_unit_month')}
                  />
                </div>
                <TierFeatures heading={t('subscription_page.features_heading')} items={proMonthFeatures} />
                <div className="mt-auto">
                  <Button
                    type="button"
                    variant="subscription"
                    disabled={tier === 'pro_month'}
                    className={subscriptionBtnClass}
                    onClick={() => selectPlan('pro_month')}
                  >
                    {tier === 'pro_month' ? t('subscription_page.cta_current_plan') : t('subscription_page.cta_subscribe')}
                  </Button>
                </div>
              </div>
            </ReflectiveCard>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
