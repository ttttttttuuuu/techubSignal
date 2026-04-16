import { lazy, Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'motion/react'
import { HomeIcon } from 'lucide-animated'
import { AppLink } from '@/components/layout/RouteTransition'
import { Button } from '@/components/ui/button'
import { Navbar } from '@/components/layout/Navbar'

const FuzzyText = lazy(() => import('@/components/effects/FuzzyText'))

/** 与 requirement 主文字色一致（画布 fillStyle 需具体色值） */
const FUZZY_COLOR = '#212121'

function Fuzzy404Fallback() {
  return (
    <p
      className="font-display text-[clamp(3.25rem,16vw,6.5rem)] font-black leading-none tracking-tight text-foreground"
      aria-hidden
    >
      404
    </p>
  )
}

export default function NotFoundPage() {
  const { t } = useTranslation()

  return (
    <div className="flex min-h-screen flex-col bg-background font-body text-foreground selection:bg-primary/20">
      <Navbar />
      <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col items-center justify-center gap-8 px-4 py-12 sm:gap-10 sm:py-16 md:py-20">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="flex w-full max-w-3xl flex-col items-center gap-6 text-center"
        >
          <div className="flex w-full justify-center overflow-x-auto px-1">
            <Suspense fallback={<Fuzzy404Fallback />}>
              <FuzzyText
                baseIntensity={0.2}
                hoverIntensity={0.5}
                enableHover
                fontSize="clamp(3.25rem, 16vw, 6.5rem)"
                fontWeight={900}
                fontFamily='"Anton", ui-sans-serif, system-ui, sans-serif'
                color={FUZZY_COLOR}
                fuzzRange={26}
                fps={48}
                className="mx-auto block max-h-[min(42vh,320px)] w-full max-w-[min(100%,28rem)] cursor-default"
                aria-label="404"
              >
                404
              </FuzzyText>
            </Suspense>
          </div>
          <p className="max-w-md text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t('not_found.description')}
          </p>
          <Button
            asChild
            variant="default"
            className="min-h-12 rounded-xl px-8 font-ui text-base font-semibold"
          >
            <AppLink to="/" routeTitle={t('not_found.back_home')} className="inline-flex items-center gap-2">
              <HomeIcon size={20} className="shrink-0" aria-hidden />
              {t('not_found.back_home')}
            </AppLink>
          </Button>
        </motion.div>
      </main>
    </div>
  )
}
