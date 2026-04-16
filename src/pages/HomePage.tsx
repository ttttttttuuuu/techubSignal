import { useMemo, useState, type ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { MainShell } from '@/components/layout/MainShell'
import { Footer } from '@/components/layout/Footer'
import { KPICards } from '@/components/dashboard/KPICards'
import { SignalCard } from '@/components/dashboard/SignalCard'
import { RightPanel } from '@/components/community/RightPanel'
import { TradingOpportunitiesCard } from '@/components/home/TradingOpportunitiesCard'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ChevronRightIcon, SlidersHorizontalIcon } from 'lucide-animated'
import { AppLink } from '@/components/layout/RouteTransition'
import { AnimatedTabPanel } from '@/components/ui/AnimatedTabPanel'
import { useTabSlideDirection } from '@/hooks/useTabSlideDirection'
import { useSubscriptionTier, useSubscriptionNavBadge } from '@/context/SubscriptionTierContext'
import { cn } from '@/lib/utils'

type FeedRow = { id: string; important: boolean } & ComponentProps<typeof SignalCard>

type TypeFilter = 'all' | NonNullable<ComponentProps<typeof SignalCard>['type']>

const HOME_CATEGORY_ORDER = ['all', 'news', 'meme', 'onchain', 'report'] as const

const FEED_SECTION_I18N: Record<(typeof HOME_CATEGORY_ORDER)[number], string> = {
  all: 'signal_feed.section_all',
  news: 'signal_feed.section_news',
  meme: 'signal_feed.section_meme',
  onchain: 'signal_feed.section_onchain',
  report: 'signal_feed.section_report',
}

export default function HomePage() {
  const { t } = useTranslation()
  const [feedCategory, setFeedCategory] = useState<(typeof HOME_CATEGORY_ORDER)[number]>('all')
  const [importance, setImportance] = useState<'all' | 'important'>('all')
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
  const { tier } = useSubscriptionTier()
  const { label: tierBadgeLabel, variant: tierBadgeVariant, className: tierBadgeClass } =
    useSubscriptionNavBadge(t)
  const homeFeedSlideDir = useTabSlideDirection(feedCategory, HOME_CATEGORY_ORDER)

  const bannerPlanLine =
    tier === 'basic'
      ? t('subscription_tier.banner_plan_basic')
      : tier === 'pro_month'
        ? t('subscription_tier.banner_plan_pro_month')
        : t('subscription_tier.banner_plan_pro_year')

  const signalFeed = useMemo<FeedRow[]>(
    () => [
      {
        id: 'demo-whale',
        important: true,
        type: 'whale',
        time: '2 分钟前',
        source: t('nav.onchain_tracking'),
        title: '已知巨鲸 "0x7a2d...f3e1" 从 Binance 提取 2,500 ETH（约 $4.8M）',
        content:
          '该地址历史胜率 78.3%，过去 30 天净流入 $12.4M。关联地址集群分析显示与某做市商基金相关。',
        stats: { views: '2,341', comments: '87' },
        onchainData: [
          { addr: '0x7a2d...f3e1', op: '提币', amount: '2,500 ETH', exch: 'Binance', isUp: true },
          { addr: '0x3b1c...a8d4', op: '转入', amount: '850 ETH', exch: '→ Aave V3', isUp: false },
        ],
      },
      {
        id: 'demo-meme',
        important: false,
        type: 'meme',
        time: '5 分钟前',
        title: '$PEPE 聪明钱大量买入',
        content: '过去 24 小时内，8 个已标记蓝筹钱包累计买入 $PEPE 总计 $2.1M。',
        stats: { views: '5,682', comments: '124' },
        tokens: [
          { name: 'PEPE', price: '+18.4%', isUp: true },
          { name: 'WIF', price: '+5.2%', isUp: true },
          { name: 'BONK', price: '-2.1%', isUp: false },
        ],
      },
    ],
    [t],
  )

  const filteredFeed = useMemo(() => {
    return signalFeed.filter((row) => {
      if (importance === 'important' && !row.important) return false
      if (typeFilter !== 'all' && row.type !== typeFilter) return false
      if (feedCategory === 'meme' && row.type !== 'meme') return false
      if (feedCategory === 'onchain' && row.type !== 'onchain' && row.type !== 'whale') return false
      if (feedCategory === 'news' && row.type !== 'news' && row.type !== 'alert') return false
      if (feedCategory === 'report' && row.type !== 'news') return false
      return true
    })
  }, [signalFeed, importance, typeFilter, feedCategory])

  const feedSectionTitle = useMemo(() => t(FEED_SECTION_I18N[feedCategory]), [feedCategory, t])

  return (
    <MainShell>
      {/*
        首页布局（xl+）：
        - 双栏 grid，items-stretch：左主列与右栏**同高**（取较高一列撑开行高）。
        - **整页一条滚动条**（document）：左右随主列内容一起滚动，右栏本身不设独立页面级 overflow。
        - 左：订阅横幅、分类 Tab、KPI、信号筛选与列表（保持现有结构）。
        - 右：上为社群固定 **67dvh**（Tab + **帖子列表** flex-1 + overflow-y 内滚动 + 发帖区），下为交易机会（无列表滚动条）。
      */}
      <div className="relative mx-auto grid w-full max-w-[1280px] grid-cols-1 gap-0 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-stretch">
        <main className="flex min-h-0 min-w-0 flex-col self-stretch bg-transparent p-3 sm:p-5 lg:p-8">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="group relative mb-6 flex flex-wrap items-center justify-between gap-3 overflow-hidden rounded-[24px] border border-primary/10 bg-card p-4 shadow-sm ring-1 ring-black/[0.03] backdrop-blur-md transition-all hover:border-border-hover sm:p-5"
          >
            <div className="absolute -right-16 -top-16 h-32 w-32 rounded-full bg-primary/5 blur-3xl transition-all group-hover:bg-primary/10" />
            <div className="relative z-10 flex min-w-0 items-center gap-4">
              <Badge
                variant={tierBadgeVariant}
                className={cn(
                  'shrink-0 rounded-lg px-4 py-1.5 text-[10px] uppercase tracking-widest',
                  tierBadgeClass,
                )}
              >
                {tierBadgeLabel}
              </Badge>
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="font-display text-lg font-bold tracking-tight text-foreground">
                  {t('common.manage_subscription')}
                </span>
                <span className="font-body text-sm font-medium leading-snug text-secondary-foreground">
                  {bannerPlanLine}
                </span>
                <span className="font-ui flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-text-muted">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  {t('common.api_connected')}
                </span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="relative z-10 h-11 min-h-11 rounded-xl border border-primary/10 px-6 text-xs font-bold text-primary transition-all hover:bg-primary/5 hover:text-primary-hover active:scale-95"
              asChild
            >
              <AppLink to="/subscribe" routeTitle={t('nav.subscription_plans')} className="inline-flex items-center">
                {t('common.manage_subscription')}{' '}
                <span className="ml-1 inline-flex transition-transform group-hover:translate-x-0.5">
                  <ChevronRightIcon size={16} />
                </span>
              </AppLink>
            </Button>
          </motion.div>

          <div className="mb-6 flex w-full items-center justify-start overflow-hidden">
            <Tabs
              value={feedCategory}
              onValueChange={(v) => setFeedCategory(v as (typeof HOME_CATEGORY_ORDER)[number])}
              className="w-fit max-w-full"
            >
              <TabsList className="h-14 w-fit justify-start overflow-x-auto rounded-2xl border bg-card p-1.5 shadow-sm ring-1 ring-black/[0.03] scrollbar-hide transition-all hover:border-border-hover">
                <TabsTrigger
                  value="all"
                  className="h-full min-w-max rounded-xl px-8 text-[11px] font-bold uppercase tracking-widest font-ui data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:hover:text-white"
                >
                  {t('common.all')}
                </TabsTrigger>
                <TabsTrigger
                  value="news"
                  className="h-full min-w-max rounded-xl px-8 text-[11px] font-bold uppercase tracking-widest font-ui data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:hover:text-white"
                >
                  {t('common.news')}
                </TabsTrigger>
                <TabsTrigger
                  value="meme"
                  className="h-full min-w-max rounded-xl px-8 text-[11px] font-bold uppercase tracking-widest font-ui data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:hover:text-white"
                >
                  {t('common.meme')}
                </TabsTrigger>
                <TabsTrigger
                  value="onchain"
                  className="h-full min-w-max rounded-xl px-8 text-[11px] font-bold uppercase tracking-widest font-ui data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:hover:text-white"
                >
                  {t('common.onchain')}
                </TabsTrigger>
                <TabsTrigger
                  value="report"
                  className="h-full min-w-max rounded-xl px-8 text-[11px] font-bold uppercase tracking-widest font-ui data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:hover:text-white"
                >
                  {t('common.report')}
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <KPICards />

          <AnimatedTabPanel tabKey={feedCategory} direction={homeFeedSlideDir} className="min-w-0">
            <div className="mb-6 mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <h2 className="min-w-0 max-w-full text-balance break-words font-display text-3xl font-bold tracking-tighter [overflow-wrap:anywhere]">
                  {feedSectionTitle}
                </h2>
                <div className="mt-2 h-2.5 w-2.5 animate-pulse rounded-full bg-green-500" />
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setImportance('all')}
                  className={cn(
                    'h-10 rounded-xl border-neutral-200 px-5 text-[10px] font-bold uppercase tracking-widest transition-all',
                    importance === 'all'
                      ? 'border-primary bg-primary text-primary-foreground hover:bg-primary-hover hover:text-primary-foreground'
                      : 'bg-card hover:border-border-hover hover:bg-muted',
                  )}
                >
                  {t('common.all')}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setImportance('important')}
                  className={cn(
                    'h-10 rounded-xl border-neutral-200 px-5 text-[10px] font-bold uppercase tracking-widest transition-all',
                    importance === 'important'
                      ? 'border-primary bg-primary text-primary-foreground hover:bg-primary-hover hover:text-primary-foreground'
                      : 'bg-card hover:border-border-hover hover:bg-muted',
                  )}
                >
                  {t('common.only_important')}
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className={cn(
                        'h-10 w-10 shrink-0 rounded-xl border-neutral-200 p-0 transition-all',
                        typeFilter !== 'all'
                          ? 'border-primary text-primary'
                          : 'bg-card hover:border-border-hover hover:bg-muted',
                      )}
                      aria-label={t('signal_feed.filter_aria')}
                    >
                      <SlidersHorizontalIcon size={16} className="shrink-0" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="min-w-[10rem]">
                    <DropdownMenuItem onClick={() => setTypeFilter('all')}>{t('signal_feed.type_all')}</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setTypeFilter('whale')}>{t('signal_feed.type_whale')}</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setTypeFilter('meme')}>{t('signal_feed.type_meme')}</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setTypeFilter('news')}>{t('signal_feed.type_news')}</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setTypeFilter('onchain')}>{t('signal_feed.type_onchain')}</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setTypeFilter('alert')}>{t('signal_feed.type_alert')}</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <div className="max-w-full space-y-4">
              {filteredFeed.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-border bg-muted/20 px-4 py-10 text-center text-sm font-ui text-muted-foreground">
                  {t('signal_feed.empty_filtered')}
                </p>
              ) : (
                filteredFeed.map((row) => {
                  const { id, important, ...cardProps } = row
                  void important
                  return <SignalCard key={id} {...cardProps} />
                })
              )}
            </div>
          </AnimatedTabPanel>

          <div className="mt-10 min-w-0 xl:hidden">
            <TradingOpportunitiesCard />
          </div>
        </main>

        <aside
          className="hidden min-h-0 w-full min-w-0 flex-col self-stretch border-l border-neutral-100 bg-card backdrop-blur-md xl:flex"
          aria-label={t('home_layout.sidebar_aria')}
        >
          <div className="flex h-[67dvh] min-h-0 w-full shrink-0 flex-col overflow-hidden">
            <RightPanel />
          </div>
          <div className="shrink-0 border-t border-neutral-100 px-4 pb-6 pt-4">
            <TradingOpportunitiesCard className="w-full" />
          </div>
        </aside>
      </div>

      <Footer />
    </MainShell>
  )
}
