import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavWithTransition } from '@/components/layout/RouteTransition'
import { motion } from 'framer-motion'
import {
  Flame,
  LayoutGrid,
  List,
  PartyPopper,
  Search,
  Sparkles,
} from 'lucide-react'
import { Navbar } from '@/components/layout/Navbar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { KolTrackBar } from '@/components/kol/KolTrackBar'
import { KolSubscribeModal } from '@/components/kol/KolSubscribeModal'
import { localizeKolCategoryLabel } from '@/i18n/kolCategoryLabel'
import {
  followUser,
  getKolCategories,
  getKols,
  unfollowUser,
} from '@/services/kolHubApi'
import type { KolSummary, KolTrack } from '@/types/kol'

/** 与 techubpro KOLCirclePage 一致的列模板 */
const KOL_LIST_GRID =
  '48px minmax(160px,1fr) minmax(96px,1fr) minmax(96px,1fr) minmax(104px,1fr) minmax(280px,292px)'

const btnFollow =
  'box-border inline-flex h-[34px] w-32 shrink-0 items-center justify-center rounded-lg border px-2.5 text-xs font-semibold whitespace-nowrap transition-colors'
const btnSub =
  'box-border inline-flex h-[34px] w-[152px] shrink-0 items-center justify-center rounded-lg border px-2.5 text-xs font-semibold whitespace-nowrap transition-colors'

function ListSkeleton({ loadingLabel }: { loadingLabel: string }) {
  return (
    <div
      className="flex min-h-[38rem] flex-col gap-2"
      aria-busy
      aria-label={loadingLabel}
    >
      <Skeleton className="h-11 w-full rounded-[10px]" />
      {Array.from({ length: 7 }).map((_, i) => (
        <div
          key={i}
          className="grid min-h-[4.25rem] items-center gap-2 rounded-xl border border-border bg-card px-4 py-3.5"
          style={{ gridTemplateColumns: KOL_LIST_GRID }}
        >
          <Skeleton className="h-3 w-5 rounded" />
          <div className="flex min-w-0 items-center gap-3">
            <Skeleton className="h-11 w-11 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-3 w-[58%] rounded" />
              <Skeleton className="h-2.5 w-3/4 rounded" />
            </div>
          </div>
          <Skeleton className="mx-auto h-3 w-10 rounded" />
          <Skeleton className="mx-auto h-3 w-10 rounded" />
          <Skeleton className="mx-auto h-3 w-14 rounded" />
          <div className="flex justify-center gap-1.5">
            <Skeleton className="h-[34px] w-28 rounded-lg" />
            <Skeleton className="h-[34px] w-[132px] rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  )
}

function GridSkeleton({ loadingLabel }: { loadingLabel: string }) {
  return (
    <div
      className="grid min-h-[36rem] grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4"
      aria-busy
      aria-label={loadingLabel}
    >
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="min-h-[220px] rounded-2xl border border-border bg-card p-3.5">
          <Skeleton className="mb-3 h-14 w-full rounded-xl" />
          <Skeleton className="mx-auto mb-2 h-3 w-[58%] rounded" />
          <Skeleton className="mx-auto mb-3 h-2.5 w-3/4 rounded" />
          <Skeleton className="mb-3 h-10 w-full rounded-[10px]" />
          <div className="flex gap-2">
            <Skeleton className="h-9 flex-1 rounded-[10px]" />
            <Skeleton className="h-9 flex-1 rounded-[10px]" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function KolViewsPage() {
  const { t, i18n } = useTranslation()
  const navWithTransition = useNavWithTransition()
  const [track, setTrack] = useState('all')
  const [categoryTracks, setCategoryTracks] = useState<KolTrack[]>([])
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const [sort, setSort] = useState<'subscribers' | 'newest'>('subscribers')
  const [viewMode, setViewMode] = useState<'list' | 'grid'>(() => {
    const v = localStorage.getItem('kol_view_mode')
    return v === 'grid' ? 'grid' : 'list'
  })
  const [search, setSearch] = useState('')
  const [kols, setKols] = useState<KolSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [subscribeTarget, setSubscribeTarget] = useState<KolSummary | null>(null)
  const [loginHint, setLoginHint] = useState(false)

  const tracks = useMemo<KolTrack[]>(
    () => [
      { id: 'all', label: t('common.all'), emoji: '' },
      ...categoryTracks.map((tr) => ({
        ...tr,
        label: localizeKolCategoryLabel(tr.label),
      })),
    ],
    [t, categoryTracks, i18n.language],
  )

  useEffect(() => {
    setCategoriesLoading(true)
    getKolCategories()
      .then(setCategoryTracks)
      .catch(() => setCategoryTracks([]))
      .finally(() => setCategoriesLoading(false))
  }, [])

  const fetchKols = useCallback(async (selectedTrack: string) => {
    setLoading(true)
    setError(null)
    try {
      const params: { page: number; limit: number; categories?: string } = { page: 1, limit: 100 }
      if (selectedTrack !== 'all') params.categories = selectedTrack
      const res = await getKols(params)
      setKols(res.data || [])
    } catch (e) {
      console.error(e)
      setError(t('kol.load_error'))
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => {
    void fetchKols(track)
  }, [fetchKols, track])

  const requireAuth = useCallback(
    (action: () => void) => {
      if (!localStorage.getItem('auth_token')) {
        setLoginHint(true)
        return
      }
      action()
    },
    [],
  )

  const filtered = useMemo(() => {
    const list = kols.filter((k) => {
      if (!search.trim()) return true
      const q = search.toLowerCase()
      return (
        k.name.toLowerCase().includes(q) ||
        (k.description || '').toLowerCase().includes(q)
      )
    })
    if (sort === 'subscribers') {
      return [...list].sort((a, b) => (b.subscribers || 0) - (a.subscribers || 0))
    }
    return list
  }, [kols, search, sort])

  const handleFollow = useCallback(
    (kolId: string) => {
      requireAuth(async () => {
        const kol = kols.find((k) => k.id === kolId)
        const isNowFollowing = kol?.is_following ?? false
        const targetUserId = kol?.user_id || kolId
        setKols((prev) =>
          prev.map((k) => (k.id === kolId ? { ...k, is_following: !isNowFollowing } : k)),
        )
        try {
          if (isNowFollowing) {
            await unfollowUser(targetUserId)
          } else {
            await followUser(targetUserId)
          }
        } catch (err) {
          console.error(err)
          setKols((prev) =>
            prev.map((k) => (k.id === kolId ? { ...k, is_following: isNowFollowing } : k)),
          )
        }
      })
    },
    [kols, requireAuth],
  )

  const toggleViewMode = (mode: 'list' | 'grid') => {
    setViewMode(mode)
    localStorage.setItem('kol_view_mode', mode)
  }

  const rankIcon = (idx: number) => {
    if (idx === 0) return <PartyPopper className="h-5 w-5 text-amber-500" aria-hidden />
    if (idx === 1) return <Sparkles className="h-5 w-5 text-slate-400" aria-hidden />
    if (idx === 2) return <Flame className="h-5 w-5 text-amber-800" aria-hidden />
    return <span className="text-base font-bold text-muted-foreground">{idx + 1}</span>
  }

  const badgeStyle = (badge?: string) => {
    switch (badge) {
      case 'gold':
        return { bg: '#F59E0B', label: t('kol.badge_gold') }
      case 'blue':
        return { bg: '#3B82F6', label: t('kol.badge_blue') }
      default:
        return { bg: '#22C55E', label: t('kol.badge_green') }
    }
  }

  return (
    <div className="min-h-screen bg-background font-body">
      <Navbar />

      <div className="mx-auto flex max-w-[1280px] flex-1">
        <main className="min-w-0 flex-1 px-3 py-4 sm:px-5 lg:px-6">
          {loginHint && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-foreground"
            >
              <span>{t('kol.auth_login_required')}</span>
              <Button variant="ghost" size="sm" onClick={() => setLoginHint(false)}>
                OK
              </Button>
            </motion.div>
          )}

          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
                {t('kol.page_title')}
              </h1>
              <p className="mt-1 text-[13px] text-muted-foreground">{t('kol.page_sub')}</p>
            </div>
            <p className="text-[13px] text-muted-foreground">
              {t('kol.count_prefix')}
              {filtered.length}
              {t('kol.count_suffix')}
            </p>
          </div>

          <div className="mb-4">
            {categoriesLoading ? (
              <div className="flex gap-2 pt-1">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-8 w-[72px] animate-pulse rounded-full bg-muted" />
                ))}
              </div>
            ) : (
              <KolTrackBar tracks={tracks} activeTrack={track} onTrackChange={setTrack} />
            )}
          </div>

          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex max-w-md flex-1 items-center gap-2 rounded-[10px] border border-border bg-card px-3 py-2">
              <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('kol.search_ph')}
                className="h-8 border-0 bg-transparent p-0 text-[13px] shadow-none focus-visible:ring-0"
              />
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { key: 'subscribers' as const, label: t('kol.sort_ranking') },
                  { key: 'newest' as const, label: t('kol.sort_newest') },
                ]
              ).map((s) => (
                <Button
                  key={s.key}
                  type="button"
                  variant={sort === s.key ? 'default' : 'outline'}
                  size="sm"
                  className={cn(
                    'h-8 rounded-lg px-3.5 text-[13px]',
                    sort === s.key && 'shadow-sm',
                  )}
                  onClick={() => setSort(s.key)}
                >
                  {s.label}
                </Button>
              ))}
              <div className="mx-1 hidden h-5 w-px bg-border sm:block" />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className={cn('h-9 w-9 rounded-md', viewMode === 'list' && 'bg-primary/15 text-primary')}
                title={t('kol.view_list')}
                onClick={() => toggleViewMode('list')}
              >
                <List className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className={cn('h-9 w-9 rounded-md', viewMode === 'grid' && 'bg-primary/15 text-primary')}
                title={t('kol.view_grid')}
                onClick={() => toggleViewMode('grid')}
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div>
            {loading ? (
              viewMode === 'grid' ? (
                <GridSkeleton loadingLabel={t('nav.route_loading_data')} />
              ) : (
                <div className="overflow-x-auto">
                  <div className="min-w-[900px]">
                    <ListSkeleton loadingLabel={t('nav.route_loading_data')} />
                  </div>
                </div>
              )
            ) : error ? (
              <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-card/50 p-8 text-center">
                <p className="text-sm text-muted-foreground">{error}</p>
                <Button onClick={() => void fetchKols(track)}>{t('kol.retry')}</Button>
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-card/50 p-8 text-center">
                <p className="text-sm text-muted-foreground">
                  {search.trim() ? t('kol.search_no_result', { q: search.trim() }) : t('kol.empty')}
                </p>
                {search.trim() ? (
                  <Button variant="outline" size="sm" onClick={() => setSearch('')}>
                    {t('kol.clear_search')}
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    className="font-semibold"
                    onClick={() => navWithTransition('/community', t('nav.community_square'))}
                  >
                    {t('kol.become_creator')}
                  </Button>
                )}
              </div>
            ) : viewMode === 'list' ? (
              <div className="overflow-x-auto">
                <div className="flex min-w-[900px] flex-col gap-2">
                  <div
                    className="grid items-center gap-2 rounded-[10px] border border-border bg-muted/40 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground sm:text-xs"
                    style={{ gridTemplateColumns: KOL_LIST_GRID }}
                  >
                    <span>#</span>
                    <span className="min-w-0">{t('kol.th_creator')}</span>
                    <span className="whitespace-nowrap text-center">{t('kol.th_subscribers')}</span>
                    <span className="whitespace-nowrap text-center">{t('kol.th_followers')}</span>
                    <span className="whitespace-nowrap text-center">{t('kol.th_price')}</span>
                    <span className="whitespace-nowrap text-center">{t('kol.th_action')}</span>
                  </div>

                  {filtered.map((kol, idx) => {
                    const badge = badgeStyle(kol.badge)
                    const priceNum = Number(kol.price) || 0
                    return (
                      <motion.div
                        key={kol.id}
                        layout
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: Math.min(idx * 0.02, 0.25) }}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') navWithTransition(`/kol/profile/${kol.id}`, kol.name)
                        }}
                        onClick={() => navWithTransition(`/kol/profile/${kol.id}`, kol.name)}
                        className="grid cursor-pointer items-center gap-2 rounded-xl border border-border bg-card px-4 py-3.5 transition-all hover:-translate-y-px hover:border-primary"
                        style={{ gridTemplateColumns: KOL_LIST_GRID }}
                      >
                        <span
                          className={cn(
                            'flex items-center justify-center font-bold',
                            idx < 3 ? 'text-lg text-amber-500' : 'text-muted-foreground',
                          )}
                        >
                          {rankIcon(idx)}
                        </span>

                        <div className="flex min-w-0 items-center gap-3">
                          <div
                            className={cn(
                              'flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full text-lg font-bold text-white',
                              !kol.avatar && 'bg-gradient-to-br',
                            )}
                            style={
                              kol.avatar
                                ? undefined
                                : { backgroundImage: `linear-gradient(135deg, ${badge.bg}66, ${badge.bg})` }
                            }
                          >
                            {kol.avatar ? (
                              <img src={kol.avatar} alt="" loading="lazy" className="h-full w-full object-cover" />
                            ) : (
                              kol.name.charAt(0)
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="truncate text-[15px] font-semibold text-foreground">{kol.name}</span>
                              <span
                                className="shrink-0 rounded px-1.5 py-px text-[10px] font-semibold"
                                style={{ backgroundColor: `${badge.bg}33`, color: badge.bg }}
                              >
                                {badge.label}
                              </span>
                              {(kol.categories || []).map((cat) => (
                                <span
                                  key={cat.id}
                                  className="shrink-0 rounded bg-muted px-1.5 py-px text-[10px] font-medium text-muted-foreground"
                                >
                                  {localizeKolCategoryLabel(cat.name)}
                                </span>
                              ))}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5">
                              {kol.win_rate != null && (
                                <span
                                  className={cn(
                                    'shrink-0 rounded px-1.5 py-px text-[11px] font-semibold',
                                    kol.win_rate >= 60 ? 'bg-emerald-500/15 text-emerald-600' : 'bg-muted text-muted-foreground',
                                  )}
                                >
                                  {t('kol.win_rate_short', { n: kol.win_rate })}
                                </span>
                              )}
                              {kol.return_30d != null && (
                                <span
                                  className={cn(
                                    'shrink-0 rounded px-1.5 py-px text-[11px] font-semibold',
                                    kol.return_30d >= 0 ? 'bg-emerald-500/15 text-emerald-600' : 'bg-red-500/12 text-red-600',
                                  )}
                                >
                                  {t('kol.return_30d', {
                                    v: `${kol.return_30d >= 0 ? '+' : ''}${kol.return_30d}`,
                                  })}
                                </span>
                              )}
                              <p className="m-0 max-w-[220px] truncate text-xs text-muted-foreground">
                                {kol.description || t('kol.no_bio')}
                              </p>
                            </div>
                          </div>
                        </div>

                        <span className="whitespace-nowrap text-center text-sm font-semibold text-foreground">
                          {(kol.subscribers || 0).toLocaleString()}
                        </span>
                        <span className="whitespace-nowrap text-center text-sm font-semibold text-foreground">
                          {(kol.followers || 0).toLocaleString()}
                        </span>
                        <span
                          className={cn(
                            'whitespace-nowrap text-center text-[13px]',
                            priceNum ? 'text-primary' : 'text-muted-foreground',
                          )}
                        >
                          {priceNum ? `$${priceNum}${t('common.per_month')}` : t('common.free')}
                        </span>

                        <div className="flex flex-wrap justify-center gap-1.5 sm:flex-nowrap">
                          <button
                            type="button"
                            className={cn(
                              btnFollow,
                              kol.is_following
                                ? 'border-border bg-transparent text-muted-foreground'
                                : 'border-primary bg-primary text-white',
                            )}
                            onClick={(e) => {
                              e.stopPropagation()
                              handleFollow(kol.id)
                            }}
                          >
                            {kol.is_following ? t('community_square.following') : `+ ${t('community_square.follow')}`}
                          </button>
                          {kol.is_subscribed ? (
                            <span
                              className={cn(
                                btnSub,
                                'border-emerald-500/30 bg-emerald-500/10 text-emerald-600',
                              )}
                            >
                              {t('kol.subscribed')}
                            </span>
                          ) : (
                            <button
                              type="button"
                              className={cn(
                                btnSub,
                                priceNum > 0
                                  ? 'border-amber-500 bg-amber-500/10 text-amber-600'
                                  : 'border-emerald-500/50 bg-emerald-500/10 text-emerald-600',
                              )}
                              onClick={(e) => {
                                e.stopPropagation()
                                requireAuth(() => setSubscribeTarget(kol))
                              }}
                            >
                              {priceNum > 0
                                ? `$${priceNum}${t('common.per_month')}`
                                : t('kol.subscribe_free')}
                            </button>
                          )}
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
                {filtered.map((kol) => {
                  const badge = badgeStyle(kol.badge)
                  const priceNum = Number(kol.price) || 0
                  return (
                    <motion.div
                      key={kol.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileHover={{ y: -4 }}
                      onClick={() => navWithTransition(`/kol/profile/${kol.id}`, kol.name)}
                      className="flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-border bg-card transition-shadow hover:border-primary hover:shadow-lg"
                    >
                      <div
                        className="relative h-14"
                        style={{
                          background: `linear-gradient(135deg, ${badge.bg}4d, ${badge.bg}1a, var(--bg-muted))`,
                        }}
                      >
                        <div
                          className={cn(
                            'absolute bottom-0 left-1/2 flex h-16 w-16 -translate-x-1/2 translate-y-1/2 items-center justify-center overflow-hidden rounded-full border-[3px] border-card text-2xl font-bold text-white',
                            !kol.avatar && 'bg-gradient-to-br',
                          )}
                          style={
                            kol.avatar
                              ? undefined
                              : { backgroundImage: `linear-gradient(135deg, ${badge.bg}99, ${badge.bg})` }
                          }
                        >
                          {kol.avatar ? (
                            <img src={kol.avatar} alt="" loading="lazy" className="h-full w-full object-cover" />
                          ) : (
                            kol.name.charAt(0)
                          )}
                        </div>
                      </div>
                      <div className="flex flex-1 flex-col px-4 pb-4 pt-6 text-center">
                        <div className="flex flex-wrap items-center justify-center gap-1.5">
                          <span className="font-display text-base font-bold text-foreground">{kol.name}</span>
                          <span
                            className="rounded px-1.5 py-px text-[10px] font-semibold"
                            style={{ backgroundColor: `${badge.bg}33`, color: badge.bg }}
                          >
                            {badge.label}
                          </span>
                        </div>
                        {(kol.categories || []).length > 0 && (
                          <div className="mt-1.5 flex flex-wrap justify-center gap-1">
                            {(kol.categories || []).map((cat) => (
                              <span
                                key={cat.id}
                                className="rounded bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                              >
                                {localizeKolCategoryLabel(cat.name)}
                              </span>
                            ))}
                          </div>
                        )}
                        <p className="mb-3 mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-muted-foreground">
                          {kol.description || t('kol.no_bio')}
                        </p>
                        <div className="mb-3 flex justify-around border-y border-border py-2.5 text-center">
                          <div>
                            <div className="text-[15px] font-bold text-foreground">
                              {(kol.subscribers || 0).toLocaleString()}
                            </div>
                            <div className="text-[10px] text-muted-foreground">{t('kol.th_subscribers')}</div>
                          </div>
                          <div>
                            <div className="text-[15px] font-bold text-foreground">
                              {(kol.followers || 0).toLocaleString()}
                            </div>
                            <div className="text-[10px] text-muted-foreground">{t('kol.th_followers')}</div>
                          </div>
                          <div>
                            <div
                              className={cn(
                                'text-[15px] font-bold',
                                priceNum ? 'text-primary' : 'text-muted-foreground',
                              )}
                            >
                              {priceNum ? `$${priceNum}` : t('common.free')}
                            </div>
                            <div className="text-[10px] text-muted-foreground">{t('kol.th_price')}</div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant={kol.is_following ? 'outline' : 'default'}
                            className="h-10 flex-1 rounded-[10px] text-[13px] font-semibold"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleFollow(kol.id)
                            }}
                          >
                            {kol.is_following ? t('community_square.following') : `+ ${t('community_square.follow')}`}
                          </Button>
                          {kol.is_subscribed ? (
                            <span className="flex h-10 flex-1 items-center justify-center rounded-[10px] border border-emerald-500/30 bg-emerald-500/10 text-[13px] font-semibold text-emerald-600">
                              {t('kol.subscribed')}
                            </span>
                          ) : (
                            <Button
                              type="button"
                              variant="outline"
                              className={cn(
                                'h-10 flex-1 rounded-[10px] text-[13px] font-semibold',
                                priceNum > 0
                                  ? 'border-amber-500/50 text-amber-600 hover:bg-amber-500/10'
                                  : 'border-emerald-500/50 text-emerald-600 hover:bg-emerald-500/10',
                              )}
                              onClick={(e) => {
                                e.stopPropagation()
                                requireAuth(() => setSubscribeTarget(kol))
                              }}
                            >
                              {priceNum > 0
                                ? `$${priceNum}${t('common.per_month')}`
                                : t('kol.subscribe_free')}
                            </Button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            )}
          </div>
        </main>
      </div>

      {subscribeTarget && (
        <KolSubscribeModal
          open
          kol={subscribeTarget}
          onClose={() => setSubscribeTarget(null)}
          onSuccess={() => {
            setKols((prev) =>
              prev.map((k) => (k.id === subscribeTarget.id ? { ...k, is_subscribed: true } : k)),
            )
            setSubscribeTarget(null)
          }}
        />
      )}
    </div>
  )
}
