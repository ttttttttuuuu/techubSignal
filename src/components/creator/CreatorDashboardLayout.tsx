import { Outlet, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Navbar } from '@/components/layout/Navbar'
import { AppLink } from '@/components/layout/RouteTransition'
import { AppAnimatedIcon, type AppIconKind } from '@/components/icons/AppAnimatedIcon'
import { useAuthUser } from '@/hooks/useAuthUser'
import { isCreatorDashboardMock } from '@/lib/creatorDemo'
import { cn } from '@/lib/utils'

const NAV: { to: string; labelKey: string; kind: AppIconKind }[] = [
  { to: '/creator/dashboard', labelKey: 'creator.dash.nav.overview', kind: 'chart' },
  { to: '/creator/dashboard/content', labelKey: 'creator.dash.nav.content', kind: 'pen' },
  { to: '/creator/dashboard/analytics', labelKey: 'creator.dash.nav.analytics', kind: 'chartLine' },
  { to: '/creator/dashboard/subscribers', labelKey: 'creator.dash.nav.subscribers', kind: 'users' },
  { to: '/creator/dashboard/settings', labelKey: 'creator.dash.nav.settings', kind: 'settings' },
]

export function CreatorDashboardLayout() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const { user } = useAuthUser()
  const mock = isCreatorDashboardMock(user?.is_creator)

  const active = (to: string) =>
    to === '/creator/dashboard' ? pathname === to : pathname.startsWith(to)

  return (
    <div className="min-h-screen bg-background font-body selection:bg-primary/15">
      <Navbar />
      <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-4 px-3 pb-24 pt-4 sm:px-5 sm:pt-6 md:px-6 lg:px-8">
        {mock ? (
          <p
            role="status"
            className="w-full rounded-xl border border-primary/25 bg-primary/5 px-4 py-3 text-center text-xs text-foreground"
          >
            {t('creator.demo.mock_banner')}
          </p>
        ) : null}
        <div className="flex flex-col gap-4 md:flex-row md:gap-6">
        <aside className="shrink-0 md:w-52 lg:w-56">
          <nav
            className="flex flex-row gap-1 overflow-x-auto pb-1 md:flex-col md:overflow-visible md:pb-0"
            aria-label={t('creator.dash.nav.aria')}
          >
            {NAV.map((item) => (
              <AppLink
                key={item.to}
                to={item.to}
                routeTitle={t(item.labelKey)}
                className={cn(
                  'flex min-h-[48px] shrink-0 items-center gap-2.5 rounded-xl border border-transparent px-3.5 py-3 text-sm font-ui font-medium transition-colors',
                  active(item.to)
                    ? 'border-border bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-muted/80 hover:text-foreground',
                )}
              >
                <AppAnimatedIcon
                  kind={item.kind}
                  size={18}
                  withMotion={false}
                  className="shrink-0 text-primary"
                />
                <span className="whitespace-nowrap">{t(item.labelKey)}</span>
              </AppLink>
            ))}
          </nav>
        </aside>
        <motion.main
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="min-w-0 flex-1 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6"
        >
          <Outlet />
        </motion.main>
        </div>
      </div>
    </div>
  )
}
