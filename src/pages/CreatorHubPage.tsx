import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Navbar } from '@/components/layout/Navbar'
import { AppLink } from '@/components/layout/RouteTransition'
import { Button } from '@/components/ui/button'
import { useAuthUser } from '@/hooks/useAuthUser'
import { getCreatorApplication } from '@/services/creatorDashboardApi'
import type { CreatorApplication } from '@/types/creator'
import { AppAnimatedIcon } from '@/components/icons/AppAnimatedIcon'
import { clearCreatorDemo, loadCreatorDemoStore } from '@/lib/creatorDemo'

export default function CreatorHubPage() {
  const { t } = useTranslation()
  const { user, loading } = useAuthUser()
  const [application, setApplication] = useState<CreatorApplication | null | undefined>(undefined)
  const [demoVersion, setDemoVersion] = useState(0)

  const refreshDemo = () => setDemoVersion((v) => v + 1)

  useEffect(() => {
    const demo = loadCreatorDemoStore().application
    if (!user) {
      setApplication(demo ?? null)
      return
    }
    let c = false
    getCreatorApplication()
      .then((a) => {
        if (!c) setApplication(a ?? demo)
      })
      .catch(() => {
        if (!c) setApplication(demo ?? null)
      })
    return () => {
      c = true
    }
  }, [user, demoVersion])

  const token = typeof localStorage !== 'undefined' ? !!localStorage.getItem('auth_token') : false
  const authed = !!user || token

  const demoApp = loadCreatorDemoStore().application
  const appForUi = application === undefined ? demoApp : application ?? demoApp
  const canEnterDash = Boolean(
    user?.is_creator || demoApp?.status === 'approved' || appForUi?.status === 'approved',
  )
  const pending = appForUi?.status === 'pending'
  const rejected = appForUi?.status === 'rejected'
  const hasDemo = !!demoApp

  return (
    <div className="min-h-screen bg-background font-body selection:bg-primary/15">
      <Navbar />
      <main className="mx-auto max-w-[1280px] px-3 pb-24 pt-6 sm:px-5 md:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="font-ui text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            {t('creator.hub.kicker')}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {t('creator.hub.title')}
          </h1>
          <p className="mt-3 text-base text-muted-foreground sm:text-lg">{t('creator.hub.subtitle')}</p>
        </motion.div>

        <p className="mx-auto mt-4 max-w-xl text-center text-xs text-muted-foreground">{t('creator.demo.hub_note')}</p>

        <div className="mx-auto mt-10 grid max-w-3xl gap-4 sm:grid-cols-3">
          {(['apply', 'review', 'grow'] as const).map((step, i) => (
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * i }}
              className="rounded-2xl border border-border bg-card p-5 text-left shadow-sm"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <span className="font-display text-lg font-bold">{i + 1}</span>
              </div>
              <h2 className="font-display text-lg font-semibold text-foreground">
                {t(`creator.hub.step_${step}_title`)}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {t(`creator.hub.step_${step}_body`)}
              </p>
            </motion.div>
          ))}
        </div>

        <div className="mx-auto mt-12 flex max-w-xl flex-col items-stretch gap-3 sm:flex-row sm:justify-center">
          {!loading && !authed ? (
            <Button asChild variant="outline" className="min-h-[48px] rounded-xl font-ui">
              <AppLink to="/login" routeTitle={t('common.login')}>
                {t('creator.hub.cta_login')}
              </AppLink>
            </Button>
          ) : null}

          <Button asChild variant="outline" className="min-h-[48px] rounded-xl font-ui">
            <AppLink to="/creator/apply" routeTitle={t('creator.apply.page_title')}>
              {t('creator.hub.cta_apply')}
            </AppLink>
          </Button>

          {canEnterDash ? (
            <Button asChild className="min-h-[48px] rounded-xl font-ui text-primary-foreground">
              <AppLink to="/creator/dashboard" routeTitle={t('creator.dash.nav.overview')}>
                {t('creator.hub.cta_dashboard')}
              </AppLink>
            </Button>
          ) : null}
        </div>

        {hasDemo ? (
          <div className="mx-auto mt-6 flex max-w-xl justify-center">
            <Button
              type="button"
              variant="ghost"
              className="rounded-xl text-xs text-muted-foreground"
              onClick={() => {
                clearCreatorDemo()
                refreshDemo()
              }}
            >
              {t('creator.demo.clear_btn')}
            </Button>
          </div>
        ) : null}

        {!loading && (appForUi !== undefined && appForUi !== null) ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mx-auto mt-10 max-w-xl rounded-2xl border border-dashed border-border bg-muted/20 p-5 text-center"
          >
            {pending ? (
              <>
                <AppAnimatedIcon kind="clock" size={28} withMotion={false} className="mx-auto text-primary" />
                <p className="mt-3 text-sm font-medium text-foreground">{t('creator.hub.status_pending')}</p>
              </>
            ) : null}
            {rejected ? (
              <p className="text-sm text-muted-foreground">{t('creator.hub.status_rejected')}</p>
            ) : null}
            {!appForUi && !user?.is_creator ? (
              <p className="text-sm text-muted-foreground">{t('creator.hub.status_none')}</p>
            ) : null}
          </motion.div>
        ) : null}
      </main>
    </div>
  )
}
