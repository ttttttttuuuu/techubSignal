import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'sonner'
import { Navbar } from '@/components/layout/Navbar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Stepper, { Step } from '@/components/ui/Stepper'
import { useAuthUser } from '@/hooks/useAuthUser'
import { getKolCategories } from '@/services/kolHubApi'
import {
  applyCreator,
  getCreatorApplication,
  updateCreatorApplication,
} from '@/services/creatorDashboardApi'
import type { CreatorApplication, CreatorApplyRequest } from '@/types/creator'
import { AppAnimatedIcon } from '@/components/icons/AppAnimatedIcon'
import { AppLink } from '@/components/layout/RouteTransition'
import { cn } from '@/lib/utils'
import {
  clearCreatorDemo,
  createDemoPendingApplication,
  loadCreatorDemoStore,
  promoteDemoApplicationToApproved,
  saveCreatorDemoStore,
} from '@/lib/creatorDemo'

const SPECIALTY_KEYS = [
  'btc',
  'eth',
  'perp',
  'defi',
  'quant',
  'meme',
  'alpha',
  'nft',
  'research',
  'trading',
] as const

/** 与 requirement 边框/圆角一致：卡片外框 + 顶栏主题渐变条 */
const APPLY_CARD_SHELL =
  'overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(33,33,33,0.05),0_14px_36px_-12px_rgba(33,33,33,0.12)] ring-1 ring-foreground/[0.06] dark:ring-white/[0.08]'
const APPLY_CARD_ACCENT =
  'h-1 w-full shrink-0 bg-gradient-to-r from-primary via-primary/90 to-amber-500/85'

const CREATOR_TEXTAREA_CLASS =
  'mt-1.5 min-h-[100px] w-full resize-y rounded-xl border border-border bg-background px-3.5 py-2.5 text-base text-foreground shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)] outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground hover:border-border-hover focus-visible:border-primary/55 focus-visible:ring-2 focus-visible:ring-primary/20 dark:shadow-[inset_0_1px_2px_rgba(255,255,255,0.04)]'

export default function CreatorApplyPage() {
  const { t } = useTranslation()
  const { user, loading: authLoading, reload } = useAuthUser()

  /** 0 = 审核状态视图；1 = 分步申请表单（Stepper） */
  const [phase, setPhase] = useState(0)
  const [formSessionKey, setFormSessionKey] = useState(0)
  const [application, setApplication] = useState<CreatorApplication | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [kolCategories, setKolCategories] = useState<{ id: string; name: string }[]>([])
  const [categoryIds, setCategoryIds] = useState<string[]>([])

  const [displayName, setDisplayName] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [bio, setBio] = useState('')
  const [specialties, setSpecialties] = useState<string[]>([])
  const [socialTwitter, setSocialTwitter] = useState('')
  const [socialOther, setSocialOther] = useState('')
  const [portfolioUrl, setPortfolioUrl] = useState('')
  const [portfolioDesc, setPortfolioDesc] = useState('')

  useEffect(() => {
    getKolCategories()
      .then((cats) =>
        setKolCategories(cats.map((c) => ({ id: c.id, name: c.label || c.id }))),
      )
      .catch(() => {})
  }, [])

  const prefillFrom = useCallback((app: CreatorApplication) => {
    setDisplayName(app.display_name || '')
    setAvatarUrl(app.avatar_url || '')
    setBio(app.bio || '')
    setSpecialties(app.specialties || [])
    setSocialTwitter(app.social_twitter || '')
    setSocialOther(app.social_other || '')
    setPortfolioUrl(app.portfolio_url || '')
    setPortfolioDesc(app.portfolio_desc || '')
    if (app.categories?.length) {
      setCategoryIds(app.categories.map((c) => c.id))
    }
  }, [])

  useEffect(() => {
    if (authLoading) return

    const demo = loadCreatorDemoStore().application

    if (!user) {
      setApplication(demo)
      if (demo) {
        if (demo.status === 'rejected') prefillFrom(demo)
        setPhase(0)
      } else {
        setPhase(1)
      }
      setLoading(false)
      return
    }

    ;(async () => {
      try {
        const app = await getCreatorApplication()
        const effective = app ?? demo ?? null
        setApplication(effective)
        if (effective) {
          if (effective.status === 'rejected') prefillFrom(effective)
          setPhase(0)
        } else {
          setPhase(1)
        }
      } catch {
        const effective = demo ?? null
        setApplication(effective)
        if (effective) {
          if (effective.status === 'rejected') prefillFrom(effective)
          setPhase(0)
        } else {
          setPhase(1)
        }
      } finally {
        setLoading(false)
      }
    })()
  }, [authLoading, user, prefillFrom])

  const toggleSpecialty = (key: string) => {
    const label = t(`creator.apply.specialty.${key}`)
    setSpecialties((prev) =>
      prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label],
    )
    setFieldErrors((e) => ({ ...e, specialties: '' }))
  }

  const toggleCategory = (id: string) => {
    setCategoryIds((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]))
  }

  const validateStepperStep = useCallback(
    (step: number): boolean => {
      const step1Ok = step !== 1 || !!displayName.trim()
      const step2Ok = step !== 2 || specialties.length > 0
      const valid = step1Ok && step2Ok

      setFieldErrors((prev) => {
        const next: Record<string, string> = { ...prev }
        if (step === 1) {
          if (!displayName.trim()) next.displayName = t('creator.apply.err_display_name')
          else delete next.displayName
        }
        if (step === 2) {
          if (specialties.length === 0) next.specialties = t('creator.apply.err_specialties')
          else delete next.specialties
        }
        return next
      })

      return valid
    },
    [displayName, specialties, t],
  )

  const handleSubmit = async () => {
    if (!validateStepperStep(1) || !validateStepperStep(2)) return
    setSubmitting(true)

    const data: CreatorApplyRequest = {
      display_name: displayName.trim(),
      avatar_url: avatarUrl.trim() || undefined,
      bio: bio.trim() || undefined,
      specialties,
      category_ids: categoryIds.length > 0 ? categoryIds : undefined,
      social_twitter: socialTwitter.trim() || undefined,
      social_other: socialOther.trim() || undefined,
      portfolio_url: portfolioUrl.trim() || undefined,
      portfolio_desc: portfolioDesc.trim() || undefined,
    }

    if (!user) {
      const pending = createDemoPendingApplication(data)
      const prev = loadCreatorDemoStore()
      saveCreatorDemoStore({ application: pending, settings: prev.settings })
      setApplication(pending)
      setPhase(0)
      toast.success(t('creator.demo.submitted'))
      setSubmitting(false)
      return
    }

    try {
      const result =
        application?.status === 'rejected'
          ? await updateCreatorApplication(data)
          : await applyCreator(data)
      setApplication(result)
      setPhase(0)
      toast.success(t('creator.apply.toast_submitted'))
      void reload()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t('creator.apply.err_submit')
      setFieldErrors({ submit: msg })
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDemoApprove = () => {
    promoteDemoApplicationToApproved()
    setApplication((prev) => (prev ? { ...prev, status: 'approved' as const } : null))
    toast.success(t('creator.demo.approved_toast'))
  }

  const handleReapply = () => {
    if (application?.status === 'rejected' && application.id.startsWith('demo-')) {
      clearCreatorDemo()
      setApplication(null)
      setPhase(1)
      setFormSessionKey((k) => k + 1)
      return
    }
    if (application) prefillFrom(application)
    setFormSessionKey((k) => k + 1)
    setPhase(1)
  }

  const renderStatus = () => {
    if (!application) return null
    const { status } = application
    if (status === 'pending') {
      return (
        <div className={APPLY_CARD_SHELL}>
          <div className={APPLY_CARD_ACCENT} aria-hidden />
          <div className="p-8 text-center">
          <AppAnimatedIcon kind="clock" size={36} withMotion={false} className="mx-auto text-primary" />
          <h2 className="mt-4 font-display text-xl font-bold text-foreground">{t('creator.apply.status_pending_title')}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {t('creator.apply.status_pending_desc')}
          </p>
          {(!user || application.id.startsWith('demo-')) ? (
            <>
              <p className="mt-4 text-xs text-muted-foreground">{t('creator.demo.pending_hint')}</p>
              <Button type="button" variant="outline" className="mt-4 rounded-xl" onClick={handleDemoApprove}>
                {t('creator.demo.approve_btn')}
              </Button>
            </>
          ) : null}
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button variant="outline" className="rounded-xl" asChild>
              <AppLink to="/" routeTitle={t('creator.apply.back_home')}>
                {t('creator.apply.back_home')}
              </AppLink>
            </Button>
            <Button variant="outline" className="rounded-xl" asChild>
              <AppLink to="/creator" routeTitle={t('creator.hub.title')}>
                {t('creator.demo.back_hub')}
              </AppLink>
            </Button>
          </div>
          </div>
        </div>
      )
    }
    if (status === 'approved') {
      return (
        <div className={APPLY_CARD_SHELL}>
          <div className={APPLY_CARD_ACCENT} aria-hidden />
          <div className="p-8 text-center">
          <AppAnimatedIcon kind="party" size={36} withMotion={false} className="mx-auto text-primary" />
          <h2 className="mt-4 font-display text-xl font-bold text-foreground">{t('creator.apply.status_approved_title')}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{t('creator.apply.status_approved_desc')}</p>
          <Button className="mt-6 rounded-xl text-primary-foreground" asChild>
            <AppLink to="/creator/dashboard" routeTitle={t('creator.hub.cta_dashboard')}>
              {t('creator.apply.enter_dashboard')}
            </AppLink>
          </Button>
          </div>
        </div>
      )
    }
    if (status === 'rejected') {
      return (
        <div className={APPLY_CARD_SHELL}>
          <div className={APPLY_CARD_ACCENT} aria-hidden />
          <div className="p-8 text-center">
          <AppAnimatedIcon kind="frown" size={36} withMotion={false} className="mx-auto text-destructive" />
          <h2 className="mt-4 font-display text-xl font-bold text-foreground">{t('creator.apply.status_rejected_title')}</h2>
          {application.reject_reason ? (
            <div className="mx-auto mt-4 max-w-md rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-left text-sm text-foreground">
              <p className="text-xs font-semibold text-destructive">{t('creator.apply.reject_reason')}</p>
              <p className="mt-1">{application.reject_reason}</p>
            </div>
          ) : null}
          <p className="mt-4 text-sm text-muted-foreground">{t('creator.apply.status_rejected_desc')}</p>
          <Button className="mt-6 rounded-xl text-primary-foreground" onClick={handleReapply}>
            {t('creator.apply.reapply')}
          </Button>
          </div>
        </div>
      )
    }
    return null
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
          {t('creator.apply.loading')}
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-background font-body">
      <Navbar />
      <div className="flex min-h-0 flex-1 flex-col">
        <AnimatePresence mode="wait">
          {phase === 0 ? (
            <motion.div
              key="status"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mx-auto mt-8 w-full max-w-xl flex-1 px-4 pb-24 sm:max-w-2xl sm:px-6 lg:px-8"
            >
              {renderStatus()}
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex min-h-0 flex-1 flex-col"
            >
              <header className="border-b border-border/60 bg-background px-5 py-6 sm:px-8 lg:px-12 xl:px-16">
                <div className="mx-auto max-w-4xl xl:max-w-5xl">
                  <p className="text-xs text-muted-foreground">{t('creator.demo.apply_banner')}</p>
                  <h1 className="mt-2 font-display text-2xl font-bold text-foreground sm:text-3xl">
                    {t('creator.apply.page_title')}
                  </h1>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                    {t('creator.apply.page_subtitle')}
                  </p>
                </div>
              </header>
              <Stepper
                key={formSessionKey}
                surface="page"
                initialStep={1}
                validateStep={validateStepperStep}
                advanceOnComplete={false}
                onFinalStepCompleted={() => void handleSubmit()}
                backButtonText={t('creator.apply.prev')}
                nextButtonText={t('creator.apply.next')}
                finalButtonText={submitting ? t('creator.apply.submitting') : t('creator.apply.submit')}
                disableStepIndicators={false}
                nextButtonProps={{ disabled: submitting }}
                className="flex min-h-0 flex-1 flex-col"
              >
                <Step>
                  <p className="mb-4 font-display text-base font-semibold text-foreground">{t('creator.apply.step1_title')}</p>
                  <div className="space-y-4">
                    <div>
                      <Label>{t('creator.apply.field_display_name')}</Label>
                      <Input
                        className="mt-1.5"
                        value={displayName}
                        maxLength={30}
                        onChange={(e) => {
                          setDisplayName(e.target.value)
                          setFieldErrors((fe) => ({ ...fe, displayName: '' }))
                        }}
                      />
                      {fieldErrors.displayName ? (
                        <p className="mt-1 text-xs text-destructive">{fieldErrors.displayName}</p>
                      ) : null}
                    </div>
                    <div>
                      <Label>{t('creator.apply.field_avatar')}</Label>
                      <Input
                        className="mt-1.5"
                        value={avatarUrl}
                        placeholder="https://"
                        onChange={(e) => setAvatarUrl(e.target.value)}
                      />
                      <p className="mt-1 text-xs text-muted-foreground">{t('creator.apply.hint_avatar')}</p>
                    </div>
                    <div>
                      <Label>{t('creator.apply.field_bio')}</Label>
                      <textarea
                        className={CREATOR_TEXTAREA_CLASS}
                        value={bio}
                        maxLength={200}
                        onChange={(e) => setBio(e.target.value.slice(0, 200))}
                      />
                      <p className="mt-1 text-right text-xs text-muted-foreground">{bio.length}/200</p>
                    </div>
                  </div>
                </Step>

                <Step>
                  <p className="mb-4 font-display text-base font-semibold text-foreground">{t('creator.apply.step2_title')}</p>
                  <div className="flex flex-wrap gap-2">
                    {SPECIALTY_KEYS.map((key) => {
                      const label = t(`creator.apply.specialty.${key}`)
                      const on = specialties.includes(label)
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => toggleSpecialty(key)}
                          className={cn(
                            'min-h-[44px] rounded-xl border-2 px-4 py-2 text-sm font-medium transition-[border-color,background-color,color,box-shadow]',
                            on
                              ? 'border-primary bg-primary/10 text-primary shadow-[inset_0_0_0_1px_rgba(255,90,18,0.12)]'
                              : 'border-border/90 bg-background text-muted-foreground shadow-[inset_0_1px_1px_rgba(0,0,0,0.04)] hover:border-border-hover hover:bg-muted/50 dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.04)]',
                          )}
                        >
                          {label}
                        </button>
                      )
                    })}
                  </div>
                  {fieldErrors.specialties ? (
                    <p className="mt-2 text-xs text-destructive">{fieldErrors.specialties}</p>
                  ) : null}
                  {kolCategories.length > 0 ? (
                    <div className="mt-6">
                      <Label>{t('creator.apply.field_categories')}</Label>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {kolCategories.map((cat) => {
                          const on = categoryIds.includes(cat.id)
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => toggleCategory(cat.id)}
                              className={cn(
                                'min-h-[44px] rounded-xl border-2 px-4 py-2 text-sm font-medium transition-[border-color,background-color,color,box-shadow]',
                                on
                                  ? 'border-primary bg-primary/10 text-primary shadow-[inset_0_0_0_1px_rgba(255,90,18,0.12)]'
                                  : 'border-border/90 bg-background text-muted-foreground shadow-[inset_0_1px_1px_rgba(0,0,0,0.04)] hover:border-border-hover hover:bg-muted/50 dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.04)]',
                              )}
                            >
                              {cat.name}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  ) : null}
                </Step>

                <Step>
                  <p className="mb-4 font-display text-base font-semibold text-foreground">{t('creator.apply.step3_title')}</p>
                  <div className="space-y-4">
                    <div>
                      <Label>{t('creator.apply.field_twitter')}</Label>
                      <Input
                        className="mt-1.5"
                        value={socialTwitter}
                        onChange={(e) => setSocialTwitter(e.target.value)}
                        placeholder="https://x.com/…"
                      />
                    </div>
                    <div>
                      <Label>{t('creator.apply.field_other_social')}</Label>
                      <Input
                        className="mt-1.5"
                        value={socialOther}
                        onChange={(e) => setSocialOther(e.target.value)}
                      />
                    </div>
                  </div>
                </Step>

                <Step>
                  <p className="mb-4 font-display text-base font-semibold text-foreground">{t('creator.apply.step4_title')}</p>
                  <div className="space-y-4">
                    <div>
                      <Label>{t('creator.apply.field_portfolio_url')}</Label>
                      <Input
                        className="mt-1.5"
                        value={portfolioUrl}
                        onChange={(e) => setPortfolioUrl(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>{t('creator.apply.field_portfolio_desc')}</Label>
                      <textarea
                        className={CREATOR_TEXTAREA_CLASS}
                        value={portfolioDesc}
                        onChange={(e) => setPortfolioDesc(e.target.value)}
                      />
                    </div>
                    {fieldErrors.submit ? (
                      <p className="text-xs text-destructive">{fieldErrors.submit}</p>
                    ) : null}
                  </div>
                </Step>
              </Stepper>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
