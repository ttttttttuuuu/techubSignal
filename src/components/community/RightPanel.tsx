import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AnimatedTabPanel } from '@/components/ui/AnimatedTabPanel'
import { useTabSlideDirection } from '@/hooks/useTabSlideDirection'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  ArrowRightIcon,
  GalleryThumbnailsIcon,
  LinkIcon,
  GripHorizontalIcon,
  UpvoteIcon,
  MessageCircleIcon,
} from 'lucide-animated'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { formatRelativeTime } from '@/lib/relativeTime'
import * as communityApi from '@/services/communityApi'
import type { CommunityPost } from '@/types/community'

const AV_COLORS = [
  'linear-gradient(135deg,#3b82f6,#8b5cf6)',
  'linear-gradient(135deg,#06b6d4,#3b82f6)',
  'linear-gradient(135deg,#f59e0b,#ef4444)',
  'linear-gradient(135deg,#10b981,#3b82f6)',
  'linear-gradient(135deg,#8b5cf6,#ec4899)',
]

type PanelTab = 'community' | 'qa' | 'trending'

const PANEL_TAB_ORDER: readonly PanelTab[] = ['community', 'qa', 'trending']

/** 侧栏信息流容器内：列表加载完成后自顶向下滚到底部（与外层整页滚动互不冲突） */
function animateScrollToBottom(el: HTMLElement, durationMs = 1100): () => void {
  const maxTop = Math.max(0, el.scrollHeight - el.clientHeight)
  if (maxTop < 4) return () => {}

  const startTop = el.scrollTop
  const delta = maxTop - startTop
  if (delta < 4) return () => {}

  const t0 = performance.now()
  const easeOutCubic = (t: number) => 1 - (1 - t) ** 3
  let raf = 0
  let stopped = false

  const tick = (now: number) => {
    if (stopped) return
    const p = Math.min(1, (now - t0) / durationMs)
    el.scrollTop = startTop + delta * easeOutCubic(p)
    if (p < 1) raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)

  return () => {
    stopped = true
    cancelAnimationFrame(raf)
  }
}

function truncateBody(s: string, max = 140) {
  const t = s.trim()
  if (t.length <= max) return t
  return `${t.slice(0, max)}…`
}

function RightPanelPostCard({ post, onOpen }: { post: CommunityPost; onOpen: () => void }) {
  const { t, i18n } = useTranslation()
  const lng = i18n.language
  const avIdx = Math.abs(post.author.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0)) % AV_COLORS.length
  const avColor = AV_COLORS[avIdx]
  const initials = post.author.username?.charAt(0)?.toUpperCase() || '?'
  const role = post.author.role
  const isVipAvatar = role === 'vip'

  const roleLabel =
    role === 'pro' ? t('common.pro') : role === 'vip' ? 'VIP' : role === 'free' ? t('common.user', 'USER') : String(role)

  return (
    <button
      type="button"
      onClick={onOpen}
      className="w-full text-left bg-muted/40 border border-neutral-100 rounded-2xl p-4 space-y-3 hover:bg-muted/60 transition-all cursor-pointer group backdrop-blur-sm hover:border-border-hover"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <Avatar className="w-8 h-8 shrink-0 ring-2 ring-primary/10">
            {post.author.avatar ? <AvatarImage src={post.author.avatar} alt="" /> : null}
            <AvatarFallback
              className={cn('text-[10px] font-bold text-white', !post.author.avatar && !isVipAvatar && 'text-neutral-600')}
              style={
                post.author.avatar
                  ? undefined
                  : isVipAvatar
                    ? { background: 'hsl(var(--primary))' }
                    : { background: avColor }
              }
            >
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1 flex-wrap">
              <span className="text-sm font-bold text-foreground truncate">{post.author.username}</span>
              {role !== 'free' && (
                <Badge
                  variant="secondary"
                  className={cn(
                    'text-[9px] py-0 h-4 uppercase tracking-widest shrink-0',
                    role === 'pro' && 'bg-amber-500/15 text-amber-800 dark:text-amber-200',
                    role === 'vip' && 'bg-violet-600/20 text-violet-800 dark:text-violet-200'
                  )}
                >
                  {roleLabel}
                </Badge>
              )}
            </div>
            <span className="text-[10px] text-muted-foreground">{formatRelativeTime(post.created_at, lng)}</span>
          </div>
        </div>
        <span className="shrink-0 inline-flex">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity hover:text-primary pointer-events-none">
            <GripHorizontalIcon size={16} />
          </span>
        </span>
      </div>
      <div className="text-sm text-muted-foreground leading-relaxed font-body">{truncateBody(post.content)}</div>
      <div className="flex items-center gap-4 pt-1">
        <div className="flex items-center gap-1 text-[11px] font-bold text-muted-foreground">
          <UpvoteIcon size={14} /> {post.likes}
        </div>
        <div className="flex items-center gap-1 text-[11px] font-bold text-muted-foreground">
          <MessageCircleIcon size={14} /> {post.comments}
        </div>
      </div>
    </button>
  )
}

function FeedSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      {[0, 1].map((i) => (
        <div key={i} className="rounded-2xl border border-neutral-100 bg-muted/30 p-4 space-y-3">
          <div className="flex gap-2">
            <div className="h-8 w-8 rounded-full bg-muted" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-24 rounded bg-muted" />
              <div className="h-2 w-16 rounded bg-muted" />
            </div>
          </div>
          <div className="h-3 w-full rounded bg-muted" />
          <div className="h-3 w-4/5 rounded bg-muted" />
        </div>
      ))}
    </div>
  )
}

export function RightPanel() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const feedScrollRef = useRef<HTMLDivElement>(null)
  const [tab, setTab] = useState<PanelTab>('community')
  const panelSlideDir = useTabSlideDirection(tab, PANEL_TAB_ORDER)
  const [posts, setPosts] = useState<CommunityPost[]>([])
  const [loading, setLoading] = useState(true)
  const [draft, setDraft] = useState('')
  const [posting, setPosting] = useState(false)

  const fetchParams = useMemo(() => {
    if (tab === 'community') return { page: 1, limit: 8, tab: 'recommend' as const }
    if (tab === 'qa') return { page: 1, limit: 8, type: 'discussion' as const }
    return { page: 1, limit: 8, tab: 'hot' as const }
  }, [tab])

  useEffect(() => {
    let cancel = false
    setLoading(true)
    communityApi
      .getPosts(fetchParams)
      .then((res) => {
        if (!cancel) setPosts(res.data ?? [])
      })
      .catch(() => {
        if (!cancel) setPosts([])
      })
      .finally(() => {
        if (!cancel) setLoading(false)
      })
    return () => {
      cancel = true
    }
  }, [fetchParams])

  /** 与广场「最新在上」相反：侧栏会话区按时间旧→新排，最新在底部，配合滚到底动效 */
  const sidebarThreadPosts = useMemo(() => {
    if (posts.length === 0) return posts
    return [...posts].reverse()
  }, [posts])

  useEffect(() => {
    if (loading) return
    const el = feedScrollRef.current
    if (!el) return
    el.scrollTop = 0
    let cancelAnim: (() => void) | undefined
    const id = window.setTimeout(() => {
      cancelAnim = animateScrollToBottom(el, 1200)
    }, 80)
    return () => {
      window.clearTimeout(id)
      cancelAnim?.()
    }
  }, [loading, tab])

  const goLogin = useCallback(() => {
    navigate('/login', { state: { from: location.pathname } })
  }, [navigate, location.pathname])

  const requireAuth = useCallback(
    (fn: () => void) => {
      if (!localStorage.getItem('auth_token')) {
        goLogin()
        return
      }
      fn()
    },
    [goLogin]
  )

  const refetchCommunity = useCallback(() => {
    communityApi
      .getPosts({ page: 1, limit: 8, tab: 'recommend' })
      .then((res) => setPosts(res.data ?? []))
      .catch(() => {})
  }, [])

  const handlePublish = async () => {
    if (!draft.trim()) return
    requireAuth(async () => {
      setPosting(true)
      try {
        await communityApi.createPost({ content: draft.trim(), type: 'discussion' })
        setDraft('')
        if (tab === 'community') refetchCommunity()
        else setTab('community')
      } catch {
        window.alert(t('auth_page.error_generic'))
      } finally {
        setPosting(false)
      }
    })
  }

  const goCommunity = () => navigate('/community')

  const trendingRows = useMemo(() => {
    return posts.map((p, idx) => ({
      key: p.id,
      rank: String(idx + 1).padStart(2, '0'),
      title: truncateBody(p.content, 48),
      delta: `+${p.likes}`,
    }))
  }, [posts])

  return (
    <div
      className="flex h-full min-h-0 min-w-0 w-full flex-col border-0 bg-transparent"
      role="region"
      aria-label={t('home_layout.community_region_aria')}
    >
      <Tabs value={tab} onValueChange={(v) => setTab(v as PanelTab)} className="flex h-full min-h-0 flex-col">
        <div className="px-4 py-3 border-b bg-muted/10 border-neutral-100">
          <TabsList className="grid w-full grid-cols-3 bg-muted/50 p-1.5 rounded-xl">
            <TabsTrigger
              value="community"
              className="rounded-lg text-xs font-bold uppercase tracking-wider transition-all data-[state=active]:bg-primary data-[state=active]:text-white hover:text-primary data-[state=active]:hover:text-white"
            >
              {t('community.community')}
            </TabsTrigger>
            <TabsTrigger
              value="qa"
              className="rounded-lg text-xs font-bold uppercase tracking-wider transition-all data-[state=active]:bg-primary data-[state=active]:text-white hover:text-primary data-[state=active]:hover:text-white"
            >
              {t('community.qa')}
            </TabsTrigger>
            <TabsTrigger
              value="trending"
              className="rounded-lg text-xs font-bold uppercase tracking-wider transition-all data-[state=active]:bg-primary data-[state=active]:text-white hover:text-primary data-[state=active]:hover:text-white"
            >
              {t('community.trending')}
            </TabsTrigger>
          </TabsList>
        </div>

        <div ref={feedScrollRef} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-4">
          <AnimatedTabPanel tabKey={tab} direction={panelSlideDir} className="min-h-0" innerClassName="min-h-0">
            {loading ? (
              <FeedSkeleton />
            ) : tab === 'trending' ? (
              trendingRows.length === 0 ? (
                <div className="py-12 text-center text-xs font-medium font-ui text-muted-foreground">
                  {t('common.empty', 'No data available')}
                </div>
              ) : (
                <div className="space-y-3">
                  {trendingRows.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={goCommunity}
                      className="group flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-neutral-100 bg-muted/20 p-3.5 text-left transition-all hover:border-border-hover"
                    >
                      <span className="w-6 font-display text-sm font-bold text-muted-foreground group-hover:text-primary">{item.rank}</span>
                      <span className="line-clamp-2 flex-1 font-body text-sm font-bold text-foreground">{item.title}</span>
                      <Badge variant="success" className="shrink-0 text-[10px] font-bold">
                        {item.delta}
                      </Badge>
                    </button>
                  ))}
                </div>
              )
            ) : posts.length === 0 ? (
              <div className="py-12 text-center text-xs font-medium font-ui text-muted-foreground">
                {t('common.empty', 'No data available')}
              </div>
            ) : (
              <div className="space-y-4">
                {sidebarThreadPosts.map((p) => (
                  <RightPanelPostCard key={p.id} post={p} onOpen={goCommunity} />
                ))}
              </div>
            )}
          </AnimatedTabPanel>
        </div>

        <div className="space-y-3 border-t border-neutral-100 bg-card p-4">
          <div className="relative">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              disabled={posting}
              className="w-full bg-muted/50 border border-neutral-200 rounded-2xl p-3.5 text-sm min-h-[120px] resize-none focus:outline-none focus:ring-4 focus:ring-primary/5 focus:bg-background transition-all placeholder:text-muted-foreground/60 font-body disabled:opacity-60"
              placeholder={t('community.post_placeholder')}
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-10 w-10 rounded-lg text-text-muted transition-all hover:text-primary"
                onClick={() => navigate('/community')}
                title={t('nav.community_square')}
              >
                <GalleryThumbnailsIcon size={18} />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-10 w-10 rounded-lg text-text-muted transition-all hover:text-primary"
                onClick={() => navigate('/community')}
                title={t('nav.community_square')}
              >
                <LinkIcon size={18} />
              </Button>
            </div>
            <Button
              type="button"
              size="sm"
              disabled={posting || !draft.trim()}
              onClick={() => void handlePublish()}
              className="bg-primary hover:bg-primary-hover text-white rounded-xl px-6 h-10 font-bold flex items-center gap-2 shadow-lg shadow-primary/20 transition-all active:scale-95 disabled:opacity-50"
            >
              {posting ? t('auth_page.submitting') : t('community.post_button')}{' '}
              {!posting && <ArrowRightIcon size={16} className="shrink-0" />}
            </Button>
          </div>
        </div>
      </Tabs>
    </div>
  )
}
