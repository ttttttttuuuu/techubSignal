import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuthUser } from '@/hooks/useAuthUser'
import { getMockDashboardContent, getMockDashboardStats, isCreatorDashboardMock } from '@/lib/creatorDemo'
import { getKOLDashboardStats, unwrapDashboardContent, getKOLDashboardContent } from '@/services/creatorDashboardApi'
import type { DashboardContentItem, KOLDashboardStats } from '@/types/creator'
import { cn } from '@/lib/utils'
import { CreatorPageHeader } from '@/components/creator/CreatorPageHeader'

function formatNumber(n: number | undefined): string {
  if (n == null) return '0'
  if (n >= 100000) return `${(n / 1000).toFixed(1)}K`
  if (n >= 10000) return `${(n / 10000).toFixed(1)}W`
  return n.toLocaleString()
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeStats(raw: any): KOLDashboardStats {
  return {
    subscribers: raw.subscribers ?? raw.subscriber ?? 0,
    total_views: raw.total_views ?? raw.totalViews ?? 0,
    total_likes: raw.total_likes ?? raw.totalLikes ?? 0,
    earnings: raw.earnings ?? 0,
    articles_count: raw.articles_count ?? raw.articlesCount ?? 0,
    posts_count: raw.posts_count ?? raw.postsCount ?? 0,
    subscriber_growth: raw.subscriber_growth ?? raw.subscriberGrowth ?? [],
    views_trend: raw.views_trend ?? raw.viewsTrend ?? [],
  }
}

function Sparkline({ data, color = '#ff5a12' }: { data: number[]; color?: string }) {
  if (!data || data.length < 2) return null
  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1
  const w = 72
  const h = 28
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w
      const y = h - ((v - min) / range) * h
      return `${x},${y}`
    })
    .join(' ')
  return (
    <svg width={w} height={h} className="mt-1 shrink-0" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}

function getContentTitle(item: DashboardContentItem): string {
  if ('title' in item && item.title) return item.title
  if ('content' in item && item.content) return item.content.slice(0, 60)
  return ''
}

function getContentType(item: DashboardContentItem): 'article' | 'post' {
  return 'title' in item && item.title ? 'article' : 'post'
}

function getContentViews(item: DashboardContentItem): number {
  return 'views' in item ? (item.views ?? 0) : 0
}

export default function CreatorDashboardOverview() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { user } = useAuthUser()
  const mock = isCreatorDashboardMock(user?.is_creator)
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<KOLDashboardStats | null>(null)
  const [recent, setRecent] = useState<DashboardContentItem[]>([])

  useEffect(() => {
    let c = false
    ;(async () => {
      setLoading(true)
      if (mock) {
        if (!c) {
          setStats(normalizeStats(getMockDashboardStats()))
          setRecent(getMockDashboardContent().data.slice(0, 5))
          setLoading(false)
        }
        return
      }
      try {
        const [statsData, contentData] = await Promise.all([
          getKOLDashboardStats(),
          getKOLDashboardContent({ page: 1, limit: 5 }),
        ])
        if (c) return
        setStats(normalizeStats(statsData))
        setRecent(unwrapDashboardContent(contentData.data as unknown[]))
      } catch {
        if (!c) {
          setStats(null)
          setRecent([])
        }
      } finally {
        if (!c) setLoading(false)
      }
    })()
    return () => {
      c = true
    }
  }, [mock])

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48 rounded-xl" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      </div>
    )
  }

  const sparkSub = (stats?.subscriber_growth ?? []).map((d) => {
    if (typeof d === 'number') return d
    if (d && typeof d === 'object' && 'count' in d) return Number((d as { count: number }).count)
    return 0
  })
  const sparkViews = (stats?.views_trend ?? []).map((d) => {
    if (typeof d === 'number') return d
    if (d && typeof d === 'object' && 'count' in d) return Number((d as { count: number }).count)
    return 0
  })

  const cards = stats
    ? [
        {
          label: t('creator.dash.overview.stat_subscribers'),
          value: formatNumber(stats.subscribers),
          spark: sparkSub,
        },
        {
          label: t('creator.dash.overview.stat_views'),
          value: formatNumber(stats.total_views),
          spark: sparkViews,
        },
        {
          label: t('creator.dash.overview.stat_earnings'),
          value: `$${formatNumber(stats.earnings)}`,
          spark: [] as number[],
        },
        {
          label: t('creator.dash.overview.stat_articles'),
          value: formatNumber(stats.articles_count),
          spark: [] as number[],
        },
        {
          label: t('creator.dash.overview.stat_posts'),
          value: formatNumber(stats.posts_count),
          spark: [] as number[],
        },
      ]
    : []

  return (
    <div className="space-y-8">
      <CreatorPageHeader title={t('creator.dash.overview.title')} subtitle={t('creator.dash.overview.subtitle')} />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <div
            key={c.label}
            className="relative overflow-hidden rounded-2xl border border-border bg-muted/20 p-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-ui font-medium text-muted-foreground">{c.label}</span>
              {c.spark.length >= 2 ? <Sparkline data={c.spark} /> : null}
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-foreground">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          className="rounded-xl text-primary-foreground"
          onClick={() => navigate('/articles/new')}
        >
          {t('creator.dash.overview.action_article')}
        </Button>
        <Button variant="outline" className="rounded-xl" onClick={() => navigate('/creator/dashboard/content')}>
          {t('creator.dash.overview.action_content')}
        </Button>
        <Button variant="outline" className="rounded-xl" onClick={() => navigate('/creator/dashboard/analytics')}>
          {t('creator.dash.overview.action_analytics')}
        </Button>
      </div>

      <section className="rounded-2xl border border-border bg-muted/15 p-4 sm:p-5">
        <h2 className="font-display text-base font-semibold text-foreground">
          {t('creator.dash.overview.recent')}
        </h2>
        {recent.length === 0 ? (
          <p className="mt-6 text-center text-sm text-muted-foreground">{t('creator.dash.common.empty')}</p>
        ) : (
          <ul className="mt-4 divide-y divide-border">
            {recent.map((item) => (
              <li key={item.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">{getContentTitle(item) || t('creator.dash.common.untitled')}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span
                      className={cn(
                        'rounded-lg px-2 py-0.5 font-ui font-semibold',
                        getContentType(item) === 'article'
                          ? 'bg-primary/10 text-primary'
                          : 'bg-muted text-foreground',
                      )}
                    >
                      {getContentType(item) === 'article'
                        ? t('creator.dash.content.type_article')
                        : t('creator.dash.content.type_post')}
                    </span>
                    <span>{(item.created_at || '').slice(0, 10)}</span>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground sm:text-sm">
                  {getContentViews(item).toLocaleString()} {t('creator.dash.common.views')}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
