import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AppLink } from '@/components/layout/RouteTransition'
import { Navbar } from '@/components/layout/Navbar'
import { Button } from '@/components/ui/button'
import { useRequireAuth } from '@/hooks/useRequireAuth'

const VALID_PLANS = new Set(['pro_month', 'pro_year'])

/**
 * 付费方案跳转：若配置 VITE_SUBSCRIPTION_CHECKOUT_URL 则浏览器跳转到该付款页（并附带 plan）；
 * 否则展示占位说明（接入支付后替换）。
 */
export default function SubscriptionCheckoutPage() {
  const { t } = useTranslation()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { ensureLoggedIn } = useRequireAuth()
  const [showStub, setShowStub] = useState(false)

  const plan = params.get('plan') ?? ''

  useEffect(() => {
    if (!VALID_PLANS.has(plan)) {
      navigate('/subscribe', { replace: true })
      return
    }
    if (!ensureLoggedIn()) return

    const raw = (import.meta.env.VITE_SUBSCRIPTION_CHECKOUT_URL as string | undefined)?.trim()
    if (raw && raw.length > 0) {
      try {
        const url =
          raw.startsWith('http://') || raw.startsWith('https://')
            ? new URL(raw)
            : new URL(raw, window.location.origin)
        url.searchParams.set('plan', plan)
        window.location.assign(url.href)
        return
      } catch {
        // 占位页
      }
    }
    setShowStub(true)
  }, [plan, navigate, ensureLoggedIn])

  if (!VALID_PLANS.has(plan)) {
    return null
  }

  if (!showStub) {
    return (
      <div className="flex min-h-screen flex-col bg-background font-body">
        <Navbar />
        <main className="flex flex-1 flex-col items-center justify-center px-6 pb-16 pt-8 text-center">
          <p className="text-sm text-muted-foreground">{t('subscription_page.checkout_redirecting')}</p>
        </main>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-background font-body selection:bg-primary/15">
      <Navbar />
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center gap-6 px-6 pb-16 pt-8 text-center">
        <h1 className="font-display text-2xl font-bold text-foreground">{t('subscription_page.checkout_title')}</h1>
        <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{t('subscription_page.checkout_stub')}</p>
        <p className="font-mono text-xs text-muted-foreground">
          plan=<span className="text-foreground">{plan}</span>
        </p>
        <Button asChild variant="default" className="rounded-xl">
          <AppLink to="/subscribe" routeTitle={t('subscription_page.title')}>
            {t('subscription_page.checkout_back')}
          </AppLink>
        </Button>
      </main>
    </div>
  )
}
