import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeftIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MessageCircleIcon,
  UpvoteIcon,
} from 'lucide-animated'
import { Navbar } from '@/components/layout/Navbar'
import { AppLink } from '@/components/layout/RouteTransition'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AnimatedTabPanel } from '@/components/ui/AnimatedTabPanel'
import { useTabSlideDirection } from '@/hooks/useTabSlideDirection'
import { getKol, getKolArticles, getKolPosts } from '@/services/kolHubApi'
import type { KolSummary } from '@/types/kol'
import type { KolArticleItem, KolPostItem } from '@/types/kolContent'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 10

const KOL_PROFILE_TAB_ORDER = ['articles', 'posts'] as const

function stripHtml(s: string): string {
  if (!s) return ''
  return s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
}

function previewText(s: string, max = 220): string {
  const t = stripHtml(s)
  if (t.length <= max) return t
  return `${t.slice(0, max)}…`
}

function formatTimeAgo(iso: string, locale: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const diff = Date.now() - d.getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return locale.startsWith('zh') ? '刚刚' : 'just now'
  if (mins < 60) return locale.startsWith('zh') ? `${mins} 分钟前` : `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return locale.startsWith('zh') ? `${hours} 小时前` : `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return locale.startsWith('zh') ? `${days} 天前` : `${days}d ago`
  return d.toLocaleDateString(locale.replace('_', '-'), { month: 'short', day: 'numeric' })
}

export default function KolProfilePage() {
  const { id } = useParams<{ id: string }>()
  const { t, i18n } = useTranslation()
  const [kol, setKol] = useState<KolSummary | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const [tab, setTab] = useState<'articles' | 'posts'>('articles')
  const profileTabSlideDir = useTabSlideDirection(tab, KOL_PROFILE_TAB_ORDER)
  const [articles, setArticles] = useState<KolArticleItem[]>([])
  const [posts, setPosts] = useState<KolPostItem[]>([])
  const [articlesTotal, setArticlesTotal] = useState(0)
  const [postsTotal, setPostsTotal] = useState(0)
  const [articlesPage, setArticlesPage] = useState(1)
  const [postsPage, setPostsPage] = useState(1)
  const [listLoading, setListLoading] = useState(false)
  const [listError, setListError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) {
      setLoading(false)
      setError(t('kol.profile.load_error'))
      return
    }
    setLoading(true)
    setError(null)
    getKol(id)
      .then(setKol)
      .catch(() => setError(t('kol.profile.load_error')))
      .finally(() => setLoading(false))
  }, [id, t])

  const loadArticles = useCallback(async () => {
    if (!id) return
    setListLoading(true)
    setListError(null)
    try {
      const res = await getKolArticles(id, { page: articlesPage, limit: PAGE_SIZE })
      setArticles(res.data || [])
      setArticlesTotal(Number(res.total) || 0)
    } catch {
      setListError(t('kol.profile.load_list_error'))
      setArticles([])
      setArticlesTotal(0)
    } finally {
      setListLoading(false)
    }
  }, [id, articlesPage, t])

  const loadPosts = useCallback(async () => {
    if (!id) return
    setListLoading(true)
    setListError(null)
    try {
      const res = await getKolPosts(id, { page: postsPage, limit: PAGE_SIZE })
      setPosts(res.data || [])
      setPostsTotal(Number(res.total) || 0)
    } catch {
      setListError(t('kol.profile.load_list_error'))
      setPosts([])
      setPostsTotal(0)
    } finally {
      setListLoading(false)
    }
  }, [id, postsPage, t])

  useEffect(() => {
    if (!id || !kol) return
    if (tab === 'articles') void loadArticles()
    else void loadPosts()
  }, [id, kol, tab, loadArticles, loadPosts])

  const articlesTotalPages = Math.max(1, Math.ceil(articlesTotal / PAGE_SIZE))
  const postsTotalPages = Math.max(1, Math.ceil(postsTotal / PAGE_SIZE))

  const onTabChange = (v: string) => {
    setTab(v as 'articles' | 'posts')
    setArticlesPage(1)
    setPostsPage(1)
  }

  return (
    <div className="min-h-screen bg-background font-body">
      <Navbar />

      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <Button variant="ghost" size="sm" className="mb-6 gap-2 font-ui" asChild>
          <AppLink to="/kol" routeTitle={t('nav.kol_views')} className="inline-flex items-center gap-2">
            <ArrowLeftIcon size={16} className="shrink-0" />
            {t('kol.profile.back')}
          </AppLink>
        </Button>

        {loading ? (
          <div
            className="mx-auto min-h-[14rem] max-w-lg space-y-4"
            aria-busy
            aria-label={t('nav.route_loading_data')}
          >
            <Skeleton className="h-24 w-full rounded-2xl" />
            <Skeleton className="h-8 max-w-sm w-2/3 rounded-lg" />
            <Skeleton className="h-20 w-full rounded-xl" />
          </div>
        ) : error || !kol ? (
          <p className="text-center text-sm text-muted-foreground">{error}</p>
        ) : (
          <>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8"
            >
              <div className="flex flex-col items-center text-center sm:flex-row sm:items-start sm:text-left sm:gap-6">
                <div
                  className={cn(
                    'mb-4 flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full text-2xl font-bold text-white sm:mb-0',
                    !kol.avatar && 'bg-gradient-to-br from-primary to-violet-600',
                  )}
                >
                  {kol.avatar ? (
                    <img src={kol.avatar} alt="" className="h-full w-full object-cover" />
                  ) : (
                    kol.name.charAt(0)
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h1 className="font-display text-2xl font-bold text-foreground">{kol.name}</h1>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {(kol.subscribers || 0).toLocaleString()} {t('kol.profile.subscribers')} ·{' '}
                    {(kol.followers || 0).toLocaleString()} {t('kol.profile.followers')}
                  </p>
                  {kol.description ? (
                    <p className="mt-3 text-left text-sm leading-relaxed text-secondary-foreground">
                      {kol.description}
                    </p>
                  ) : null}
                  <p className="mt-3 text-xs text-muted-foreground">{t('kol.profile.open_signal')}</p>
                </div>
              </div>
            </motion.div>

            <Tabs value={tab} onValueChange={onTabChange} className="w-full">
              <TabsList className="grid h-12 w-full grid-cols-2 rounded-xl bg-muted/80 p-1 sm:max-w-md">
                <TabsTrigger value="articles" className="rounded-lg text-sm font-semibold">
                  {t('kol.profile.tab_articles')}
                </TabsTrigger>
                <TabsTrigger value="posts" className="rounded-lg text-sm font-semibold">
                  {t('kol.profile.tab_posts')}
                </TabsTrigger>
              </TabsList>

              <AnimatedTabPanel tabKey={tab} direction={profileTabSlideDir} className="mt-6">
                <div className="space-y-3">
                  {listError && <p className="text-center text-sm text-destructive">{listError}</p>}
                  {tab === 'articles' ? (
                    <>
                      {listLoading ? (
                        <div className="space-y-3" aria-busy>
                          {Array.from({ length: 4 }).map((_, i) => (
                            <Skeleton key={i} className="h-28 w-full rounded-xl" />
                          ))}
                        </div>
                      ) : articles.length === 0 ? (
                        <p className="py-12 text-center text-sm text-muted-foreground">{t('kol.profile.empty_articles')}</p>
                      ) : (
                        articles.map((a) => (
                          <Card key={a.id} className="overflow-hidden border-border/80 transition-shadow hover:shadow-md">
                            <CardContent className="p-4 sm:p-5">
                              <div className="flex gap-4">
                                {a.cover_image ? (
                                  <div className="hidden shrink-0 overflow-hidden rounded-lg sm:block sm:h-24 sm:w-32">
                                    <img
                                      src={a.cover_image}
                                      alt=""
                                      className="h-full w-full object-cover"
                                      loading="lazy"
                                    />
                                  </div>
                                ) : null}
                                <div className="min-w-0 flex-1">
                                  <h3 className="font-display text-base font-bold leading-snug text-foreground">
                                    {a.title}
                                  </h3>
                                  {a.summary ? (
                                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{a.summary}</p>
                                  ) : null}
                                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
                                    {(a.published_at || a.created_at) && (
                                      <span>{formatTimeAgo(a.published_at || a.created_at || '', i18n.language)}</span>
                                    )}
                                    {a.views != null && (
                                      <span>
                                        {a.views.toLocaleString()} {t('kol.profile.views')}
                                      </span>
                                    )}
                                    {a.likes != null && (
                                      <span className="inline-flex items-center gap-1">
                                        <UpvoteIcon size={12} aria-hidden />
                                        {a.likes}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))
                      )}
                      {!listLoading && articlesTotalPages > 1 && (
                        <div className="flex items-center justify-between gap-4 pt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={articlesPage <= 1}
                            onClick={() => setArticlesPage((p) => Math.max(1, p - 1))}
                          >
                            <ChevronLeftIcon size={16} className="shrink-0" />
                            {t('kol.profile.prev')}
                          </Button>
                          <span className="text-xs text-muted-foreground">
                            {t('kol.profile.page_of', { page: articlesPage, total: articlesTotalPages })}
                          </span>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={articlesPage >= articlesTotalPages}
                            onClick={() => setArticlesPage((p) => p + 1)}
                          >
                            {t('kol.profile.next')}
                            <ChevronRightIcon size={16} className="shrink-0" />
                          </Button>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      {listLoading ? (
                        <div className="space-y-3" aria-busy>
                          {Array.from({ length: 4 }).map((_, i) => (
                            <Skeleton key={i} className="h-24 w-full rounded-xl" />
                          ))}
                        </div>
                      ) : posts.length === 0 ? (
                        <p className="py-12 text-center text-sm text-muted-foreground">{t('kol.profile.empty_posts')}</p>
                      ) : (
                        posts.map((p) => (
                          <Card key={p.id} className="border-border/80 transition-shadow hover:shadow-md">
                            <CardContent className="p-4 sm:p-5">
                              <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                                {previewText(p.content)}
                              </p>
                              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                                {p.created_at && <span>{formatTimeAgo(p.created_at, i18n.language)}</span>}
                                {p.likes != null && (
                                  <span className="inline-flex items-center gap-1">
                                    <UpvoteIcon size={12} aria-hidden />
                                    {p.likes}
                                  </span>
                                )}
                                {p.comments != null && (
                                  <span className="inline-flex items-center gap-1">
                                    <MessageCircleIcon size={12} aria-hidden />
                                    {p.comments}
                                  </span>
                                )}
                                {p.type ? (
                                  <span className="rounded-md bg-muted px-2 py-0.5 font-medium">{p.type}</span>
                                ) : null}
                              </div>
                            </CardContent>
                          </Card>
                        ))
                      )}
                      {!listLoading && postsTotalPages > 1 && (
                        <div className="flex items-center justify-between gap-4 pt-2">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={postsPage <= 1}
                            onClick={() => setPostsPage((p) => Math.max(1, p - 1))}
                          >
                            <ChevronLeftIcon size={16} className="shrink-0" />
                            {t('kol.profile.prev')}
                          </Button>
                          <span className="text-xs text-muted-foreground">
                            {t('kol.profile.page_of', { page: postsPage, total: postsTotalPages })}
                          </span>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={postsPage >= postsTotalPages}
                            onClick={() => setPostsPage((p) => p + 1)}
                          >
                            {t('kol.profile.next')}
                            <ChevronRightIcon size={16} className="shrink-0" />
                          </Button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </AnimatedTabPanel>
            </Tabs>
          </>
        )}
      </div>
    </div>
  )
}
