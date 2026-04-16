import { lazy, Suspense, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { HomeIcon } from 'lucide-animated'
import { Navbar } from '@/components/layout/Navbar'
import { AppLink } from '@/components/layout/RouteTransition'
import { Button } from '@/components/ui/button'

const FallingText = lazy(async () => {
  const m = await import('@/components/effects/FallingText')
  return { default: m.FallingText }
})

function FallingTextFallback() {
  return (
    <div
      className="mx-auto flex min-h-[280px] max-w-4xl flex-1 items-center justify-center text-muted-foreground"
      role="status"
      aria-busy="true"
    >
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-primary/25 border-t-primary" />
    </div>
  )
}

/**
 * 「开发中」占位页：Matter.js 下落文字互动（React Bits FallingText 风格）。
 */
export default function ComingSoonPage() {
  const { t, i18n } = useTranslation()
  const highlightWords = useMemo(
    () =>
      t('coming_soon.falling_highlights')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    [t],
  )

  return (
    <div className="flex min-h-screen flex-col bg-background font-body text-foreground selection:bg-primary/20">
      <Navbar />
      <main className="relative flex min-h-0 flex-1 flex-col">
        <div className="border-b border-border/60 bg-muted/20 px-4 py-6 text-center md:py-8">
          <p className="font-ui text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            {t('coming_soon.kicker')}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            {t('coming_soon.title')}
          </h1>
        </div>

        <div className="relative flex min-h-0 flex-1 flex-col bg-gradient-to-b from-background to-muted/15">
          <Suspense fallback={<FallingTextFallback />}>
            <FallingText
              className="mx-auto max-w-4xl flex-1"
              text={t('coming_soon.falling_text')}
              highlightWords={highlightWords}
              highlightClass="font-bold text-primary"
              trigger="hover"
              gravity={0.56}
              fontSize="clamp(1.05rem, 2.2vw, 1.85rem)"
              mouseConstraintStiffness={0.9}
              segmentLocale={i18n.language}
            />
          </Suspense>
        </div>

        <footer className="border-t border-border/60 bg-background/95 px-4 py-6 backdrop-blur-sm supports-[backdrop-filter]:bg-background/80">
          <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
            <p className="text-sm leading-relaxed text-muted-foreground">{t('coming_soon.description')}</p>
            <Button asChild variant="outline" className="min-h-11 rounded-xl font-ui">
              <AppLink to="/" routeTitle={t('coming_soon.back_home')} className="inline-flex items-center gap-2">
                <HomeIcon size={18} className="shrink-0" aria-hidden />
                {t('coming_soon.back_home')}
              </AppLink>
            </Button>
          </div>
        </footer>
      </main>
    </div>
  )
}
