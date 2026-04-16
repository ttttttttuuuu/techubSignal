import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuthUser } from '@/hooks/useAuthUser'
import { getMockDashboardContent, getMockDashboardStats, getMockKolAnalytics, isCreatorDashboardMock } from '@/lib/creatorDemo'
import { getKOLDashboardStats, getKOLAnalytics, getKOLDashboardContent, unwrapDashboardContent } from '@/services/creatorDashboardApi'
import type { DashboardContentItem, KOLDashboardStats } from '@/types/creator'
import { CreatorAnalyticsChart } from '@/components/creator/CreatorAnalyticsChart'
import { cn } from '@/lib/utils'
import { CreatorPageHeader } from '@/components/creator/CreatorPageHeader'

type Range = '7d' | '30d' | '90d'
type Metric = 'views' | 'engagement' | 'subscribers'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeStats(raw: any): KOLDashboardStats {
  return {
    subscribers: raw.subscribers ?? 0,
    total_views: raw.total_views ?? raw.totalViews ?? 0,
    total_likes: raw.total_likes ?? raw.totalLikes ?? 0,
    earnings: raw.earnings ?? 0,
    articles_count: raw.articles_count ?? raw.articlesCount ?? 0,
    posts_count: raw.posts_count ?? raw.postsCount ?? 0,
    subscriber_growth: raw.subscriber_growth ?? raw.subscriberGrowth ?? [],
    views_trend: raw.views_trend ?? raw.viewsTrend ?? [],
  }
}

function titleOf(item: DashboardContentItem): string {
  if ('title' in item && item.title) return item.title
  if ('content' in item && item.content) return item.content.slice(0, 60)
  return ''
}

function viewsOf(item: DashboardContentItem): number {
  return 'views' in item ? (item.views ?? 0) : 0
}

function likesOf(item: DashboardContentItem): number {
  return item.likes ?? 0
}

function formatNumber(n: number | undefined): string {
  if (n == null) return '0'
  if (n >= 100000) return `${(n / 1000).toFixed(1)}K`
  return n.toLocaleString()
}

export default function CreatorAnalyticsPage() {
  const { t } = useTranslation()
  const { user } = useAuthUser()
  const mock = isCreatorDashboardMock(user?.is_creator)
  const [range, setRange] = useState<Range>('30d')
  const [metric, setMetric] = useState<Metric>('views')
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<KOLDashboardStats | null>(null)
  const [analytics, setAnalytics] = useState<{
    views: { date: string; count: number }[]
    engagement: { date: string; rate: number }[]
    subscribers: { date: string; count: number }[]
  } | null>(null)
  const [top, setTop] = useState<DashboardContentItem[]>([])

  useEffect(() => {
    let c = false
    ;(async () => {
      setLoading(true)
      if (mock) {
        if (!c) {
          setStats(normalizeStats(getMockDashboardStats()))
          setAnalytics(getMockKolAnalytics(range))
          const list = getMockDashboardContent().data
          const sorted = [...list].sort((a, b) => viewsOf(b) - viewsOf(a)).slice(0, 5)
          setTop(sorted)
          setLoading(false)
        }
        return
      }
      try {
        const [statsData, an, content] = await Promise.all([
          getKOLDashboardStats(),
          getKOLAnalytics(range),
          getKOLDashboardContent({ page: 1, limit: 8 }),
        ])
        if (c) return
        setStats(normalizeStats(statsData))
        setAnalytics(an)
        const list = unwrapDashboardContent(content.data as unknown[])
        const sorted = [...list].sort((a, b) => viewsOf(b) - viewsOf(a)).slice(0, 5)
        setTop(sorted)
      } catch {
        if (!c) {
          setStats(null)
          setAnalytics(null)
          setTop([])
        }
      } finally {
        if (!c) setLoading(false)
      }
    })()
    return () => {
      c = true
    }
  }, [range, mock])

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-40 rounded-xl" />
        <Skeleton className="h-10 max-w-xs rounded-xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    )
  }

  const engagementRate =
    analytics && analytics.engagement.length > 0
      ? `${(analytics.engagement[analytics.engagement.length - 1].rate * 100).toFixed(1)}%`
      : '—'

  const summary = stats
    ? [
        { label: t('creator.dash.analytics.sum_views'), value: formatNumber(stats.total_views) },
        { label: t('creator.dash.analytics.sum_subs'), value: formatNumber(stats.subscribers) },
        { label: t('creator.dash.analytics.sum_engagement'), value: engagementRate },
        { label: t('creator.dash.analytics.sum_earnings'), value: `$${formatNumber(stats.earnings)}` },
      ]
    : []

  return (
    <div className="space-y-8">
      <CreatorPageHeader title={t('creator.dash.analytics.title')} />

      <div className="flex flex-wrap gap-2">
        {(['7d', '30d', '90d'] as const).map((r) => (
          <Button
            key={r}
            type="button"
            variant={range === r ? 'default' : 'outline'}
            className={cn('rounded-xl', range === r && 'text-primary-foreground')}
            onClick={() => setRange(r)}
          >
            {t(`creator.dash.analytics.range_${r}`)}
          </Button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {summary.map((s) => (
          <div key={s.label} className="rounded-2xl border border-border bg-muted/20 p-4">
            <p className="text-xs font-medium text-muted-foreground">{s.label}</p>
            <p className="mt-1 font-display text-xl font-bold text-foreground">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-sm ring-1 ring-black/[0.03]">
        <div className="mb-4 flex flex-wrap gap-2">
          {(['views', 'engagement', 'subscribers'] as const).map((m) => (
            <Button
              key={m}
              type="button"
              size="sm"
              variant={metric === m ? 'default' : 'outline'}
              className={cn('rounded-xl', metric === m && 'text-primary-foreground')}
              onClick={() => setMetric(m)}
            >
              {t(`creator.dash.analytics.metric_${m}`)}
            </Button>
          ))}
        </div>
        {analytics ? (
          <CreatorAnalyticsChart
            metric={metric}
            views={analytics.views}
            engagement={analytics.engagement}
            subscribers={analytics.subscribers}
          />
        ) : null}
        {analytics &&
        analytics.views.length === 0 &&
        analytics.engagement.length === 0 &&
        analytics.subscribers.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">{t('creator.dash.common.empty')}</p>
        ) : null}
      </div>

      <section className="rounded-2xl border border-border bg-muted/15 p-4 sm:p-5">
        <h2 className="font-display text-base font-semibold">{t('creator.dash.analytics.top')}</h2>
        {top.length === 0 ? (
          <p className="mt-6 text-center text-sm text-muted-foreground">{t('creator.dash.common.empty')}</p>
        ) : (
          <ul className="mt-4 divide-y divide-border">
            {top.map((item, i) => (
              <li key={item.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="font-display text-sm font-bold text-muted-foreground">{i + 1}</span>
                  <span className="text-sm font-medium text-foreground">{titleOf(item) || t('creator.dash.common.untitled')}</span>
                </div>
                <div className="flex gap-4 text-xs text-muted-foreground sm:text-sm">
                  <span>
                    {viewsOf(item).toLocaleString()} {t('creator.dash.common.views')}
                  </span>
                  <span>
                    {likesOf(item)} {t('creator.dash.common.likes')}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
