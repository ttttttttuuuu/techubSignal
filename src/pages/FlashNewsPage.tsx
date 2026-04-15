import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AppLink } from '@/components/layout/RouteTransition'
import { motion, AnimatePresence } from 'framer-motion'
import { Clock, X } from 'lucide-react'
import { Navbar } from '@/components/layout/Navbar'
import { Sidebar } from '@/components/layout/Sidebar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import {
  CALENDAR_EVENT_SEEDS,
  FLASH_NEWS_SEEDS,
  expandCalendarEventSeeds,
  expandFlashNewsSeeds,
  formatDayKey,
} from '@/data/flashNewsDemo'

function timeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

function calendarCells(viewYear: number, viewMonth: number): Date[] {
  const first = new Date(viewYear, viewMonth, 1)
  const dow = first.getDay()
  const startPad = (dow + 6) % 7
  const start = new Date(viewYear, viewMonth, 1 - startPad)
  start.setHours(12, 0, 0, 0)
  const cells: Date[] = []
  for (let i = 0; i < 42; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    cells.push(d)
  }
  return cells
}

function ImportantSwitch({
  pressed,
  onPressedChange,
  id,
  label,
}: {
  pressed: boolean
  onPressedChange: (v: boolean) => void
  id: string
  label: string
}) {
  return (
    <div className="flex items-center gap-3 shrink-0">
      <span className="text-sm font-ui font-medium text-muted-foreground" id={`${id}-label`}>
        {label}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={pressed}
        aria-labelledby={`${id}-label`}
        onClick={() => onPressedChange(!pressed)}
        className={cn(
          'relative h-8 w-[3.25rem] shrink-0 rounded-full border border-transparent transition-colors',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          'min-h-11 min-w-[3.25rem] md:min-h-8',
          pressed ? 'bg-primary' : 'bg-muted',
        )}
      >
        <span
          className={cn(
            'pointer-events-none absolute left-0.5 top-0.5 h-7 w-7 rounded-full bg-card shadow-md ring-1 ring-black/5 transition-transform',
            pressed ? 'translate-x-[1.35rem]' : 'translate-x-0',
          )}
        />
      </button>
    </div>
  )
}

function FeedSkeleton({ loadingLabel }: { loadingLabel: string }) {
  return (
    <div
      className="min-h-[52rem] space-y-10 pl-1 sm:space-y-12"
      aria-busy
      aria-label={loadingLabel}
    >
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="relative flex min-h-[7.5rem] gap-4 pl-2">
          <div className="absolute left-[3px] top-2 bottom-0 w-px bg-border" aria-hidden />
          <Skeleton className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-3 pt-0.5">
            <Skeleton className="h-3 w-12 rounded-md" />
            <Skeleton className="h-6 w-[85%] max-w-md rounded-md" />
            <Skeleton className="h-4 w-full max-w-xl rounded-md" />
            <div className="flex gap-2 pt-1">
              <Skeleton className="h-6 w-14 rounded-full" />
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default function FlashNewsPage() {
  const { t, i18n } = useTranslation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [importantOnly, setImportantOnly] = useState(false)
  const [selectedDayKey, setSelectedDayKey] = useState(() => formatDayKey(new Date()))
  const [viewYM, setViewYM] = useState(() => {
    const d = new Date()
    return { y: d.getFullYear(), m: d.getMonth() }
  })

  const flashItems = useMemo(() => expandFlashNewsSeeds(FLASH_NEWS_SEEDS), [])
  const calendarEvents = useMemo(() => expandCalendarEventSeeds(CALENDAR_EVENT_SEEDS), [])

  useEffect(() => {
    const tmr = window.setTimeout(() => setLoading(false), 420)
    return () => window.clearTimeout(tmr)
  }, [])

  const filteredFeed = useMemo(() => {
    let rows = flashItems.filter((it) => it.dayKey === selectedDayKey)
    if (importantOnly) rows = rows.filter((it) => it.important)
    return [...rows].sort((a, b) => timeToMinutes(b.time) - timeToMinutes(a.time))
  }, [flashItems, importantOnly, selectedDayKey])

  const sidebarEvents = useMemo(() => {
    return calendarEvents
      .filter((e) => e.dayKey === selectedDayKey)
      .sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time))
  }, [calendarEvents, selectedDayKey])

  const selectedDate = useMemo(() => {
    const [y, mo, d] = selectedDayKey.split('-').map(Number)
    return new Date(y, mo - 1, d, 12, 0, 0, 0)
  }, [selectedDayKey])

  const headerMd = String(selectedDate.getMonth() + 1).padStart(2, '0')
  const headerDd = String(selectedDate.getDate()).padStart(2, '0')
  const headerYear = selectedDate.getFullYear()

  const weekdayLabel = useMemo(() => {
    const loc = i18n.language.startsWith('zh') ? (i18n.language === 'zh-HK' ? 'zh-Hant' : 'zh-CN') : 'en'
    try {
      return new Intl.DateTimeFormat(loc, { weekday: 'long' }).format(selectedDate)
    } catch {
      return selectedDate.toDateString()
    }
  }, [i18n.language, selectedDate])

  const monthYearCompact = `${viewYM.y}-${viewYM.m + 1}`

  const weekdayHeaders = useMemo(() => {
    const loc = i18n.language.startsWith('zh') ? (i18n.language === 'zh-HK' ? 'zh-Hant' : 'zh-CN') : 'en'
    const fmt = new Intl.DateTimeFormat(loc, { weekday: 'short' })
    const labels: string[] = []
    const anchor = new Date(2024, 0, 1)
    for (let i = 0; i < 7; i++) {
      const d = new Date(anchor)
      d.setDate(1 + i)
      labels.push(fmt.format(d))
    }
    return labels
  }, [i18n.language])

  const cells = useMemo(() => calendarCells(viewYM.y, viewYM.m), [viewYM])

  const onPickDay = useCallback((d: Date) => {
    setSelectedDayKey(formatDayKey(d))
    setViewYM({ y: d.getFullYear(), m: d.getMonth() })
  }, [])

  const goMonth = (delta: number) => {
    const d = new Date(viewYM.y, viewYM.m + delta, 1)
    setViewYM({ y: d.getFullYear(), m: d.getMonth() })
  }

  return (
    <div className="min-h-screen bg-background flex flex-col font-body selection:bg-primary/20">
      <Navbar onMenuClick={() => setMobileMenuOpen(true)} />

      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 md:hidden"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-72 bg-card z-[60] shadow-2xl md:hidden flex flex-col"
            >
              <div className="p-4 flex justify-between items-center border-b border-border">
                <AppLink
                  to="/"
                  routeTitle={t('nav.all_signals')}
                  className="flex items-center gap-2 font-display font-bold text-xl"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <div className="w-8 h-8 bg-primary text-white rounded-lg flex items-center justify-center text-sm">T</div>
                  <span>
                    Techub<span className="text-primary">Signal</span>
                  </span>
                </AppLink>
                <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)} className="min-h-11 min-w-11">
                  <X className="w-5 h-5" />
                </Button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <Sidebar />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 w-full max-w-[1280px] mx-auto px-3 sm:px-5 lg:px-8 pb-12 w-full min-w-0">
        <motion.header
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="pt-4 sm:pt-8 pb-6 space-y-2"
        >
          <div className="flex items-center gap-2 text-xs font-ui font-bold uppercase tracking-[0.2em] text-muted-foreground">
            <Clock className="w-4 h-4 text-primary shrink-0" />
            {t('flash_news_page.badge')}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance text-foreground">
            {t('nav.flash_news')}
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground text-pretty max-w-2xl">{t('flash_news_page.subtitle')}</p>
        </motion.header>

        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-10">
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="min-w-0 flex-1 lg:flex-[1.15]"
            aria-labelledby="flash-feed-heading"
          >
            <h2 id="flash-feed-heading" className="sr-only">
              {t('flash_news_page.feed_sr')}
            </h2>

            <div className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="font-display text-5xl sm:text-6xl font-bold tabular-nums leading-none tracking-tight text-foreground">
                  {headerMd}/{headerDd}
                </div>
                <div className="flex flex-col justify-center pt-1 text-sm text-muted-foreground font-ui">
                  <span className="tabular-nums">{headerYear}</span>
                  <span>{weekdayLabel}</span>
                </div>
              </div>
              <ImportantSwitch
                id="flash-important"
                label={t('common.only_important')}
                pressed={importantOnly}
                onPressedChange={setImportantOnly}
              />
            </div>

            {loading ? (
              <FeedSkeleton loadingLabel={t('nav.route_loading_data')} />
            ) : filteredFeed.length === 0 ? (
              <Card className="rounded-2xl border-border bg-card shadow-sm">
                <CardContent className="py-16 text-center text-muted-foreground font-ui text-sm">
                  {t('flash_news_page.feed_empty')}
                </CardContent>
              </Card>
            ) : (
              <div className="relative">
                <div className="absolute left-[7px] top-3 bottom-3 w-px bg-border" aria-hidden />
                <ul className="space-y-10 sm:space-y-12">
                  {filteredFeed.map((item, index) => (
                    <motion.li
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(0.04 * index, 0.35) }}
                      className="relative flex gap-4 pl-1 sm:gap-5"
                    >
                      <div className="flex shrink-0 flex-col items-center pt-1.5">
                        <span className="relative z-[1] h-2.5 w-2.5 rounded-full bg-primary ring-4 ring-background" />
                      </div>
                      <div className="min-w-0 flex-1 pb-1">
                        <time
                          dateTime={`${item.dayKey}T${item.time}:00`}
                          className="text-xs font-mono font-medium text-muted-foreground tabular-nums"
                        >
                          {item.time}
                        </time>
                        <h3 className="mt-2 font-display text-lg sm:text-xl font-bold leading-snug text-balance text-foreground">
                          {item.title.map((part, i) => (
                            <span key={i} className={part.emphasize ? 'text-primary' : undefined}>
                              {part.text}
                            </span>
                          ))}
                        </h3>
                        <p className="mt-2 text-base leading-relaxed text-secondary-foreground text-pretty max-w-3xl">
                          {item.summary}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {item.tags.map((tag) => (
                            <Badge
                              key={tag}
                              variant="secondary"
                              className="rounded-full border border-border bg-muted/60 px-3 py-1 text-xs font-normal text-foreground shadow-none"
                            >
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </motion.li>
                  ))}
                </ul>
              </div>
            )}
          </motion.section>

          <motion.aside
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="w-full shrink-0 lg:sticky lg:top-24 lg:w-[min(100%,320px)] lg:flex-[0.85]"
          >
            <Card className="overflow-hidden rounded-2xl border-border bg-card shadow-sm">
              <CardContent className="p-4 sm:p-5">
                <h2 className="text-center font-display text-base font-bold text-foreground">
                  {t('flash_news_page.event_calendar')}
                </h2>

                <div className="mt-4 flex items-center justify-between gap-2 text-xs font-ui">
                  <button
                    type="button"
                    onClick={() => goMonth(-1)}
                    className="rounded-lg px-2 py-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground min-h-11 sm:min-h-9"
                  >
                    {t('flash_news_page.prev_month')}
                  </button>
                  <span className="font-mono text-sm font-semibold tabular-nums text-foreground">{monthYearCompact}</span>
                  <button
                    type="button"
                    onClick={() => goMonth(1)}
                    className="rounded-lg px-2 py-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground min-h-11 sm:min-h-9"
                  >
                    {t('flash_news_page.next_month')}
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[11px] font-ui font-medium text-muted-foreground">
                  {weekdayHeaders.map((w) => (
                    <div key={w} className="py-1">
                      {w}
                    </div>
                  ))}
                </div>

                <div className="mt-1 grid grid-cols-7 gap-1">
                  {cells.map((d) => {
                    const key = formatDayKey(d)
                    const inMonth = d.getMonth() === viewYM.m
                    const selected = key === selectedDayKey
                    return (
                      <button
                        key={`${key}-${d.getTime()}`}
                        type="button"
                        onClick={() => onPickDay(d)}
                        className={cn(
                          'flex h-10 items-center justify-center rounded-full text-sm font-medium transition-colors min-h-11 min-w-11 sm:min-h-10 sm:min-w-10',
                          !inMonth && 'text-muted-foreground/35',
                          inMonth && !selected && 'text-foreground hover:bg-muted',
                          selected && 'bg-primary text-primary-foreground shadow-sm',
                        )}
                      >
                        {d.getDate()}
                      </button>
                    )
                  })}
                </div>

                <div
                  className="mt-5 max-h-[min(40vh,320px)] space-y-4 overflow-y-auto pr-1 [scrollbar-width:thin]"
                  style={{ scrollbarColor: 'var(--border-neutral) transparent' }}
                >
                  {sidebarEvents.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground font-ui">{t('flash_news_page.events_empty')}</p>
                  ) : (
                    sidebarEvents.map((ev) => (
                      <div key={ev.id} className="border-b border-border pb-4 last:border-0 last:pb-0">
                        <div className="text-xs font-mono text-muted-foreground tabular-nums">
                          {ev.dayKey.slice(5).replace('-', '/')} · {ev.time}
                        </div>
                        <p className="mt-1 text-sm font-bold leading-snug text-foreground text-pretty">{ev.headline}</p>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.aside>
        </div>

        <p className="mt-10 text-center text-xs text-muted-foreground font-ui">{t('flash_news_page.data_notice')}</p>
      </div>
    </div>
  )
}
