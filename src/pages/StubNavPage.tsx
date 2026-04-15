import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router-dom'
import { Navbar } from '@/components/layout/Navbar'

const STUB_KEYS: Record<string, string> = {
  '/account': 'nav.stub_account',
  '/creator': 'nav.stub_creator',
  '/login': 'nav.stub_login',
}

export default function StubNavPage() {
  const { t } = useTranslation()
  const { pathname, state } = useLocation()
  const key = STUB_KEYS[pathname] ?? 'nav.stub_generic'
  const returnTo = (state as { from?: string } | null)?.from

  return (
    <div className="flex min-h-screen flex-col bg-background font-body selection:bg-primary/15">
      <Navbar />
      <main className="flex flex-1 flex-col items-center justify-center gap-2 px-6 pb-16 pt-8 text-center">
        <p className="text-sm text-muted-foreground">{t(key)}</p>
        {pathname === '/login' && returnTo ? (
          <p className="max-w-md text-xs text-muted-foreground/90">
            {t('nav.stub_login_return_hint', { path: returnTo })}
          </p>
        ) : null}
      </main>
    </div>
  )
}
