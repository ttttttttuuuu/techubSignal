import { useTranslation } from 'react-i18next'
import { AppLink } from '@/components/layout/RouteTransition'

export function Footer() {
  const { t } = useTranslation()
  const year = new Date().getFullYear()

  return (
    <footer
      className="mt-auto border-t border-neutral-100 bg-muted/20 py-8 text-center text-sm text-muted-foreground"
      aria-label={t('layout.footer.nav_aria')}
    >
      <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-center gap-3 px-4 sm:px-6">
        <nav className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-ui text-xs font-semibold uppercase tracking-wider">
          <AppLink to="/flash" routeTitle={t('nav.flash_news')} className="hover:text-primary">
            {t('layout.footer.link_flash')}
          </AppLink>
          <AppLink to="/community" routeTitle={t('nav.community_square')} className="hover:text-primary">
            {t('layout.footer.link_community')}
          </AppLink>
          <AppLink to="/subscribe" routeTitle={t('nav.subscription_plans')} className="hover:text-primary">
            {t('layout.footer.link_subscribe')}
          </AppLink>
        </nav>
        <p className="text-xs text-muted-foreground/90">
          {t('layout.footer.copyright', { year })}{' '}
          {t('layout.footer.rights')}
        </p>
      </div>
    </footer>
  )
}
