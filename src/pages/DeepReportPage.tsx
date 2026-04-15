import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'framer-motion'
import { BookOpen, ChevronDown, X } from 'lucide-react'
import { toast } from 'sonner'
import { AppLink } from '@/components/layout/RouteTransition'
import { Navbar } from '@/components/layout/Navbar'
import { Sidebar } from '@/components/layout/Sidebar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { AppAnimatedIcon } from '@/components/icons/AppAnimatedIcon'
import { cn } from '@/lib/utils'
import { DEEP_REPORTS, DEEP_REPORT_SOURCE_URL } from '@/data/deepReportStatic/reports'
import type { ContentBlock, DeepReport, ReportSection } from '@/data/deepReportStatic/types'

const STORAGE_PREFIX = 'techub:deep-report:unlock:'

function readUnlock(id: string): boolean {
  try {
    return localStorage.getItem(STORAGE_PREFIX + id) === '1'
  } catch {
    return false
  }
}

function writeUnlock(id: string, v: boolean) {
  try {
    localStorage.setItem(STORAGE_PREFIX + id, v ? '1' : '0')
  } catch {
    /* ignore */
  }
}

function BlockView({ block }: { block: ContentBlock }) {
  if (block.type === 'p') {
    return (
      <p className="text-base leading-relaxed text-secondary-foreground text-pretty font-body">
        {block.text}
      </p>
    )
  }
  if (block.type === 'h') {
    const Tag = block.level === 2 ? 'h2' : 'h3'
    return (
      <Tag
        className={cn(
          'font-display font-semibold text-foreground tracking-tight',
          block.level === 2 ? 'text-xl mt-8 mb-3' : 'text-lg mt-6 mb-2',
        )}
      >
        {block.text}
      </Tag>
    )
  }
  if (block.type === 'callout') {
    return (
      <div className="rounded-xl border border-border bg-muted/50 px-4 py-3 text-sm text-secondary-foreground font-body">
        {block.text}
      </div>
    )
  }
  if (block.type === 'table') {
    return (
      <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-sm">
        {block.caption && (
          <div className="px-3 py-2 text-xs font-ui font-semibold text-muted-foreground border-b border-border bg-muted/30">
            {block.caption}
          </div>
        )}
        <table className="w-full min-w-[520px] text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              {block.columns.map((c) => (
                <th key={c} className="px-3 py-2.5 font-ui font-semibold text-foreground whitespace-nowrap">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, ri) => (
              <tr key={ri} className="border-b border-border/80 last:border-0 hover:bg-muted/20">
                {row.map((cell, ci) => (
                  <td
                    key={ci}
                    className="px-3 py-2.5 text-secondary-foreground align-top whitespace-nowrap md:whitespace-normal"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }
  return null
}

function SectionView({ section, unlocked }: { section: ReportSection; unlocked: boolean }) {
  const show = !section.premium || unlocked
  if (!show) return null
  return (
    <motion.section
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-foreground border-b border-border pb-3">
        {section.title}
      </h2>
      <div className="space-y-4">
        {section.blocks.map((b, i) => (
          <BlockView key={i} block={b} />
        ))}
      </div>
    </motion.section>
  )
}

function PaywallPanel({
  report,
  unlocked,
  onUnlock,
  lockedPercentHint,
}: {
  report: DeepReport
  unlocked: boolean
  onUnlock: () => void
  lockedPercentHint?: number
}) {
  const { t } = useTranslation()
  if (unlocked) return null

  const premiumSections = report.sections.filter((s) => s.premium)
  if (premiumSections.length === 0) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative mt-10 rounded-2xl border border-primary/20 bg-card overflow-hidden shadow-lg"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/40 to-background pointer-events-none" />
      <div className="relative p-6 sm:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <AppAnimatedIcon kind="lock" size={28} withMotion={false} />
              <span className="font-display font-bold text-lg text-foreground">{t('deep_report_page.paywall_title')}</span>
            </div>
            <p className="text-sm text-muted-foreground max-w-xl text-pretty">
              {t('deep_report_page.paywall_desc', {
                percent: lockedPercentHint ?? 50,
              })}
            </p>
            <p className="text-xs text-muted-foreground font-ui">{t('deep_report_page.premium_channel_hint')}</p>
          </div>
          <Button
            type="button"
            onClick={onUnlock}
            className="h-12 min-h-12 px-8 rounded-xl bg-primary hover:bg-primary-hover text-white font-ui font-bold shrink-0 w-full sm:w-auto"
          >
            {t('deep_report_page.unlock_cta')}
          </Button>
        </div>
        <div className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-3 space-y-2">
          <p className="text-xs font-ui font-bold text-muted-foreground uppercase tracking-wider">
            {t('deep_report_page.locked_sections')}
          </p>
          <ul className="space-y-1.5">
            {premiumSections.map((s) => (
              <li key={s.id} className="flex items-center gap-2 text-sm text-secondary-foreground">
                <span className="w-1.5 h-1.5 rounded-sm bg-primary shrink-0" />
                {s.title}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative h-28 rounded-xl overflow-hidden border border-border bg-muted/20">
          <div className="absolute inset-0 flex items-center justify-center p-4 blur-[2px] opacity-60 select-none pointer-events-none">
            <p className="text-xs text-muted-foreground leading-relaxed line-clamp-4">
              {premiumSections[0]?.blocks[0]?.type === 'p' ? premiumSections[0].blocks[0].text : '…'}
            </p>
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
        </div>
      </div>
    </motion.div>
  )
}

export default function DeepReportPage() {
  const { t, i18n } = useTranslation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [reportId, setReportId] = useState(DEEP_REPORTS[0]?.id ?? '')
  const [unlocked, setUnlocked] = useState(false)

  const report = useMemo(() => DEEP_REPORTS.find((r) => r.id === reportId), [reportId])

  useEffect(() => {
    const tmr = window.setTimeout(() => setLoading(false), 380)
    return () => window.clearTimeout(tmr)
  }, [])

  useEffect(() => {
    if (!report) return
    setUnlocked(readUnlock(report.id))
  }, [report])

  const onUnlock = useCallback(() => {
    if (!report) return
    writeUnlock(report.id, true)
    setUnlocked(true)
    toast.success(t('deep_report_page.demo_unlocked_toast'))
  }, [report, t])

  const pickerLabel = useMemo(() => {
    if (!report) return ''
    const d = new Date(report.dateISO + 'T12:00:00')
    const loc = i18n.language.startsWith('zh') ? (i18n.language === 'zh-HK' ? 'zh-Hant' : 'zh-CN') : 'en'
    try {
      return new Intl.DateTimeFormat(loc, { dateStyle: 'medium' }).format(d)
    } catch {
      return report.dateISO
    }
  }, [report, i18n.language])

  const freeSections = report?.sections.filter((s) => !s.premium) ?? []
  const showReader = report && report.access === 'preview_then_paywall'
  const showPremiumOnly = report && report.access === 'premium_only'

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
                <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)} className="min-h-11 min-w-11 rounded-xl">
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

      <div className="flex-1 w-full max-w-[1280px] mx-auto px-3 sm:px-5 lg:px-8 pb-16 min-w-0">
        <motion.header
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="pt-4 sm:pt-8 pb-5 space-y-3"
        >
          <div className="flex flex-wrap items-center gap-2 text-xs font-ui font-bold uppercase tracking-[0.2em] text-muted-foreground">
            <BookOpen className="w-4 h-4 text-primary shrink-0" />
            {t('deep_report_page.badge')}
          </div>
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div className="space-y-2 min-w-0">
              <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-balance text-foreground">
                {t('nav.deep_report')}
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground text-pretty max-w-2xl">{t('deep_report_page.subtitle')}</p>
            </div>
            <div className="flex flex-col gap-2 shrink-0 w-full sm:w-72">
              <label htmlFor="deep-report-date" className="text-xs font-ui font-semibold text-muted-foreground">
                {t('deep_report_page.pick_date')}
              </label>
              <div className="relative">
                <select
                  id="deep-report-date"
                  value={reportId}
                  onChange={(e) => setReportId(e.target.value)}
                  className={cn(
                    'w-full h-12 min-h-12 pl-4 pr-10 rounded-xl border border-border bg-card text-foreground font-ui text-sm font-medium',
                    'appearance-none cursor-pointer shadow-sm hover:border-border-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                  )}
                >
                  {DEEP_REPORTS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.dateISO}
                      {r.access === 'premium_only' ? ` · ${t('deep_report_page.option_vip')}` : ''}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              </div>
              <p className="text-[11px] text-muted-foreground font-ui">{pickerLabel}</p>
            </div>
          </div>
        </motion.header>

        {loading && (
          <div className="space-y-6" aria-busy aria-label={t('deep_report_page.loading')}>
            <Skeleton className="h-40 w-full rounded-2xl" />
            <Skeleton className="h-8 w-2/3 rounded-lg" />
            <Skeleton className="h-4 w-full rounded-md" />
            <Skeleton className="h-4 w-full rounded-md" />
          </div>
        )}

        {!loading && report && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10">
            <Card className="rounded-2xl border-border shadow-md overflow-hidden">
              <CardContent className="p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-start gap-3">
                  <Badge variant="secondary" className="rounded-lg px-3 py-1 text-[10px] font-ui font-bold uppercase tracking-wider">
                    {t('deep_report_page.daily_issue')}
                  </Badge>
                  {report.access === 'premium_only' && (
                    <Badge className="rounded-lg bg-primary/15 text-primary border border-primary/20 px-3 py-1 text-[10px] font-ui font-bold">
                      {t('deep_report_page.badge_vip_only')}
                    </Badge>
                  )}
                  {report.access === 'preview_then_paywall' && !unlocked && (
                    <Badge variant="outline" className="rounded-lg px-3 py-1 text-[10px] font-ui font-bold border-primary/30 text-primary">
                      {t('deep_report_page.badge_preview')}
                    </Badge>
                  )}
                </div>
                <div className="space-y-3">
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-foreground text-balance leading-tight">{report.title}</h2>
                  <p className="text-xs sm:text-sm text-muted-foreground font-ui">{report.metaLine}</p>
                  {report.preamble && (
                    <p className="text-base leading-relaxed text-secondary-foreground text-pretty pt-2 border-t border-border mt-4">
                      {report.preamble}
                    </p>
                  )}
                </div>
                {report.kpis.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {report.kpis.map((k) => (
                      <div
                        key={k.label}
                        className="rounded-xl border border-border bg-muted/20 px-3 py-3 sm:px-4 sm:py-4 hover:border-border-hover transition-colors"
                      >
                        <p className="text-[11px] font-ui font-semibold text-muted-foreground uppercase tracking-wide">{k.label}</p>
                        <p className="font-display text-lg font-bold text-foreground mt-1 tabular-nums">{k.value}</p>
                        {k.sub && (
                          <p className={cn('text-xs mt-0.5 font-medium', k.warn ? 'text-primary' : 'text-muted-foreground')}>{k.sub}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                <p className="text-[11px] text-muted-foreground font-ui">
                  {t('deep_report_page.source_label')}{' '}
                  <a
                    href={report.sourceUrl ?? DEEP_REPORT_SOURCE_URL}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-primary hover:underline break-all"
                  >
                    {t('deep_report_page.source_link_text')}
                  </a>
                </p>
              </CardContent>
            </Card>

            {showPremiumOnly && !unlocked && (
              <Card className="rounded-2xl border-primary/25 bg-primary/5 shadow-lg">
                <CardContent className="p-8 sm:p-10 flex flex-col items-center text-center gap-6">
                  <div className="rounded-2xl bg-card border border-border p-5 shadow-sm">
                    <AppAnimatedIcon kind="lock" size={40} withMotion />
                  </div>
                  <div className="space-y-2 max-w-lg">
                    <h3 className="font-display text-xl font-bold text-foreground">{t('deep_report_page.vip_gate_title')}</h3>
                    <p className="text-sm text-secondary-foreground text-pretty">{report.premiumTeaser}</p>
                  </div>
                  <Button
                    type="button"
                    className="h-12 min-h-12 px-10 rounded-xl bg-primary hover:bg-primary-hover text-white font-ui font-bold w-full sm:w-auto"
                    onClick={onUnlock}
                  >
                    {t('deep_report_page.subscribe_unlock')}
                  </Button>
                  <p className="text-xs text-muted-foreground font-ui">{t('deep_report_page.vip_gate_note')}</p>
                </CardContent>
              </Card>
            )}

            {showPremiumOnly && unlocked && (
              <div className="space-y-4">
                <Card className="rounded-2xl border-border bg-card">
                  <CardContent className="p-8 sm:p-10">
                    <p className="text-sm text-secondary-foreground text-pretty leading-relaxed">{t('deep_report_page.vip_unlocked_placeholder')}</p>
                  </CardContent>
                </Card>
                <p className="text-xs text-muted-foreground text-center font-ui">{report.disclaimer}</p>
              </div>
            )}

            {showReader && (
              <>
                <div className="space-y-12">
                  {freeSections.map((sec) => (
                    <SectionView key={sec.id} section={sec} unlocked />
                  ))}
                </div>

                <PaywallPanel
                  report={report}
                  unlocked={unlocked}
                  onUnlock={onUnlock}
                  lockedPercentHint={report.lockedPercentHint}
                />

                {unlocked && (
                  <div className="space-y-12 pt-4">
                    {report.sections
                      .filter((s) => s.premium)
                      .map((sec) => (
                        <SectionView key={sec.id} section={sec} unlocked />
                      ))}
                  </div>
                )}

                <p className="text-xs text-muted-foreground text-center font-ui pt-4 border-t border-border">{report.disclaimer}</p>
              </>
            )}
          </motion.div>
        )}
      </div>
    </div>
  )
}
