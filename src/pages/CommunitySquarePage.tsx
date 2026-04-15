import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  BarChart2,
  Bookmark,
  Calendar,
  Check,
  ChevronDown,
  Globe2,
  Image as ImageIcon,
  LineChart,
  MapPin,
  PenLine,
  Smile,
  Users,
  X,
} from 'lucide-react'
import { Navbar } from '@/components/layout/Navbar'
import { Sidebar } from '@/components/layout/Sidebar'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import { COMMUNITY_HOT_TAGS, COMMUNITY_REACTION_INSERTS } from '@/data/communityHotTags'
import * as communityApi from '@/services/communityApi'
import type { CommunityPost, CommunityPostType } from '@/types/community'
import { useAuthUser } from '@/hooks/useAuthUser'
import { CommunityPostItem } from '@/components/community/CommunityPostItem'
import { CommunityPostSkeleton } from '@/components/community/CommunityPostSkeleton'

type SideTab = 'community' | 'following' | 'my' | 'saved'

function genCandles(seed: number, count = 20) {
  const candles: { open: number; close: number; high: number; low: number }[] = []
  let price = 80000 + seed * 1000
  for (let i = 0; i < count; i++) {
    const open = price
    const change = (Math.sin(i * seed * 0.7 + seed) * 0.03 + (Math.random() - 0.49) * 0.02) * price
    const close = open + change
    const high = Math.max(open, close) + Math.abs(change) * (0.3 + Math.random() * 0.4)
    const low = Math.min(open, close) - Math.abs(change) * (0.3 + Math.random() * 0.4)
    candles.push({ open, close, high, low })
    price = close
  }
  return candles
}

const CHART_DATA: Record<string, Record<string, ReturnType<typeof genCandles>>> = {
  'BTC/USDT': { '15m': genCandles(1), '1h': genCandles(2), '4h': genCandles(3) },
  'ETH/USDT': { '15m': genCandles(4, 20), '1h': genCandles(5, 20), '4h': genCandles(6, 20) },
}

const CHART_PRICES: Record<string, { price: string; change: string; up: boolean }> = {
  'BTC/USDT': { price: '83,420', change: '+2.34%', up: true },
  'ETH/USDT': { price: '3,218', change: '-0.87%', up: false },
}

function KLineMiniChart({ pair, tf }: { pair: string; tf: string }) {
  const candles = CHART_DATA[pair]?.[tf] ?? []
  const W = 380
  const H = 120
  const pad = { l: 4, r: 4, t: 6, b: 4 }
  const allHigh = candles.map((c) => c.high)
  const allLow = candles.map((c) => c.low)
  const hi = Math.max(...allHigh, 1)
  const lo = Math.min(...allLow)
  const scaleY = (v: number) => pad.t + (1 - (v - lo) / (hi - lo)) * (H - pad.t - pad.b)
  const cw = (W - pad.l - pad.r) / Math.max(candles.length, 1)
  const bw = Math.max(2, cw * 0.55)
  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} className="block max-h-[120px]" aria-hidden>
      {candles.map((c, i) => {
        const x = pad.l + i * cw + cw / 2
        const isUp = c.close >= c.open
        const col = isUp ? '#00d97e' : '#f6637a'
        const bodyTop = scaleY(Math.max(c.open, c.close))
        const bodyBot = scaleY(Math.min(c.open, c.close))
        const bodyH = Math.max(1, bodyBot - bodyTop)
        return (
          <g key={i}>
            <line x1={x} y1={scaleY(c.high)} x2={x} y2={scaleY(c.low)} stroke={col} strokeWidth="1" />
            <rect x={x - bw / 2} y={bodyTop} width={bw} height={bodyH} fill={col} />
          </g>
        )
      })}
    </svg>
  )
}

function ComposerEmojiPicker({ onSelect }: { onSelect: (e: string) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])
  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        className="inline-flex shrink-0 items-center justify-center rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
        onClick={() => setOpen((o) => !o)}
      >
        <Smile className="size-[18px]" />
      </button>
      {open && (
        <div className="absolute bottom-full left-0 z-[70] mb-2 max-h-48 w-[220px] overflow-y-auto rounded-xl border border-border bg-popover p-2 shadow-xl">
          <div className="grid grid-cols-8 gap-0.5">
            {COMMUNITY_REACTION_INSERTS.map((insert) => (
              <button
                key={insert}
                type="button"
                title={insert}
                className="rounded p-1 text-[9px] font-mono leading-none text-muted-foreground hover:bg-muted"
                onClick={() => {
                  onSelect(insert)
                  setOpen(false)
                }}
              >
                {insert.replace(/^:r-|:$/g, '').slice(0, 4)}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default function CommunitySquarePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { user } = useAuthUser()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const [sideTab, setSideTab] = useState<SideTab>('community')
  const [feedTab, setFeedTab] = useState<string>('recommend')
  const [posts, setPosts] = useState<CommunityPost[]>([])
  const [postsLoading, setPostsLoading] = useState(true)
  const [savedPosts, setSavedPosts] = useState<Set<string>>(new Set())
  const [suggestedUsers, setSuggestedUsers] = useState<
    { id: string; username: string; avatar: string | null; followers_count: number; is_following: boolean }[]
  >([])
  const [suggestedLoading, setSuggestedLoading] = useState(true)
  const [hoverSuggestId, setHoverSuggestId] = useState<string | null>(null)

  const [searchMode, setSearchMode] = useState(false)
  const [searchInputVal, setSearchInputVal] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [searchTypeFilter, setSearchTypeFilter] = useState('')
  const [searchResults, setSearchResults] = useState<CommunityPost[]>([])
  const [searchLoading, setSearchLoading] = useState(false)

  const [postInput, setPostInput] = useState('')
  const [postType, setPostType] = useState<CommunityPostType>('discussion')
  const [activeTag, setActiveTag] = useState<string | null>(null)
  const [showChart, setShowChart] = useState(false)
  const [chartPair, setChartPair] = useState('BTC/USDT')
  const [chartTf, setChartTf] = useState('1h')
  const [audienceOpen, setAudienceOpen] = useState(false)
  const [audience, setAudience] = useState<'everyone' | 'followers'>('everyone')
  const [visiblePostCount, setVisiblePostCount] = useState(15)
  const postSentinelRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const audienceRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      const n = e.target as Node
      if (audienceRef.current && !audienceRef.current.contains(n)) setAudienceOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  useEffect(() => {
    let alive = true
    setSuggestedLoading(true)
    communityApi
      .getRecommendedUsers()
      .then((data) => {
        if (alive) setSuggestedUsers(data)
      })
      .catch(() => {
        if (alive) setSuggestedUsers([])
      })
      .finally(() => {
        if (alive) setSuggestedLoading(false)
      })
    return () => {
      alive = false
    }
  }, [user?.id])

  useEffect(() => {
    let cancel = false
    async function load() {
      setPostsLoading(true)
      const TYPE_TABS = ['signal', 'analysis', 'alpha', 'discussion']
      const isTypeTab = TYPE_TABS.includes(feedTab)
      try {
        if (sideTab === 'my') {
          if (!user?.id) {
            if (!cancel) {
              setPosts([])
              setPostsLoading(false)
            }
            return
          }
          const params = isTypeTab
            ? { page: 1, limit: 20, type: feedTab }
            : { page: 1, limit: 20, tab: feedTab }
          const res = await communityApi.getUserPosts(user.id, params)
          if (!cancel) setPosts(res.data ?? [])
        } else {
          const params = isTypeTab
            ? { page: 1, limit: 20, type: feedTab }
            : { page: 1, limit: 20, tab: feedTab }
          const res = await communityApi.getPosts(params)
          if (!cancel) setPosts(res.data ?? [])
        }
      } catch {
        if (!cancel) setPosts([])
      } finally {
        if (!cancel) setPostsLoading(false)
      }
    }
    void load()
    return () => {
      cancel = true
    }
  }, [feedTab, sideTab, user?.id])

  const requireAuth = useCallback((fn: () => void) => {
    if (!localStorage.getItem('auth_token')) {
      window.alert(t('comm.login_required'))
      return
    }
    fn()
  }, [t])

  const handleToggleFollow = useCallback(
    async (authorId: string) => {
      const post = posts.find((p) => p.author.id === authorId)
      const isNowFollowing = post?.author.is_following ?? false
      setPosts((prev) =>
        prev.map((p) =>
          p.author.id === authorId ? { ...p, author: { ...p.author, is_following: !isNowFollowing } } : p
        )
      )
      try {
        if (isNowFollowing) await communityApi.unfollowUser(authorId)
        else await communityApi.followUser(authorId)
      } catch {
        setPosts((prev) =>
          prev.map((p) =>
            p.author.id === authorId ? { ...p, author: { ...p.author, is_following: isNowFollowing } } : p
          )
        )
      }
    },
    [posts]
  )

  const handleSearch = useCallback(
    async (q: string, type: string) => {
      if (!q.trim()) return
      setSearchMode(true)
      setSearchQuery(q)
      setSearchLoading(true)
      setSearchResults([])
      try {
        const params: { type?: string; page: number; limit: number } = { page: 1, limit: 20 }
        if (type) params.type = type
        const res = await communityApi.searchPosts(q.trim(), params)
        setSearchResults(res.data ?? [])
      } catch {
        setSearchResults([])
      } finally {
        setSearchLoading(false)
      }
    },
    []
  )

  const handleSearchTypeChange = useCallback(
    (type: string) => {
      setSearchTypeFilter(type)
      void handleSearch(searchQuery, type)
    },
    [searchQuery, handleSearch]
  )

  const exitSearch = useCallback(() => {
    setSearchMode(false)
    setSearchQuery('')
    setSearchInputVal('')
    setSearchTypeFilter('')
    setSearchResults([])
  }, [])

  const handleTextareaInput = () => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`
  }

  const insertEmoji = useCallback(
    (em: string) => {
      const el = textareaRef.current
      if (!el) {
        setPostInput((prev) => prev + em)
        return
      }
      const s = el.selectionStart
      const e2 = el.selectionEnd
      const next = postInput.slice(0, s) + em + postInput.slice(e2)
      setPostInput(next)
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = s + em.length
        el.focus()
      })
      handleTextareaInput()
    },
    [postInput]
  )

  const handlePost = async () => {
    if (!postInput.trim()) return
    try {
      const newPost = await communityApi.createPost({ content: postInput, type: postType })
      setPosts((prev) => [newPost, ...prev])
    } catch {
      const fallback: CommunityPost = {
        id: `p${Date.now()}`,
        author: {
          id: user?.id || 'local',
          username: t('common.me'),
          avatar: user?.avatar || '',
          role: (user?.role as CommunityPost['author']['role']) || 'pro',
          followers: user?.followers ?? 0,
          points: user?.points ?? 0,
          circles: user?.circles ?? 0,
        },
        content: postInput,
        type: postType,
        created_at: new Date().toISOString(),
        likes: 0,
        comments: 0,
        is_liked: false,
        is_premium: false,
        tags: [],
      }
      setPosts((prev) => [fallback, ...prev])
    }
    setPostInput('')
    setShowChart(false)
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
  }

  const handleTagClick = (tag: string) => {
    setActiveTag((prev) => (prev === tag ? null : tag))
    setFeedTab('recommend')
  }

  const filteredPosts = useMemo(() => {
    let list = posts
    if (sideTab === 'saved') list = list.filter((p) => savedPosts.has(p.id))
    else if (sideTab === 'following') list = list.filter((p) => p.author.is_following)
    if (activeTag) list = list.filter((p) => p.tags?.includes(activeTag))
    return list
  }, [posts, sideTab, savedPosts, activeTag])

  useEffect(() => {
    setVisiblePostCount(15)
  }, [sideTab, feedTab, activeTag, searchMode, searchQuery])

  useEffect(() => {
    const el = postSentinelRef.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisiblePostCount((c) => c + 15)
      },
      { rootMargin: '300px' }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [sideTab, feedTab, activeTag, searchMode])

  const handleLike = async (id: string) => {
    const post = posts.find((p) => p.id === id)
    if (!post) return
    const was = post.is_liked
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, is_liked: !was, likes: was ? p.likes - 1 : p.likes + 1 } : p))
    )
    try {
      if (was) await communityApi.unlikePost(id)
      else await communityApi.likePost(id)
    } catch {
      setPosts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, is_liked: was, likes: post.likes } : p))
      )
    }
  }

  const handleSave = async (id: string) => {
    const isSaved = savedPosts.has(id)
    setSavedPosts((prev) => {
      const next = new Set(prev)
      if (isSaved) next.delete(id)
      else next.add(id)
      return next
    })
    try {
      if (isSaved) await communityApi.unfavoritePost(id)
      else await communityApi.favoritePost(id)
    } catch {
      setSavedPosts((prev) => {
        const next = new Set(prev)
        if (isSaved) next.add(id)
        else next.delete(id)
        return next
      })
    }
  }

  const hotDisplay = (tag: string) => {
    if (tag === '链上数据') return t('comm.topic.onchain')
    if (tag === '空投') return t('comm.topic.airdrop')
    if (tag === '合约') return t('comm.topic.perp')
    return tag
  }

  const feedTabs = useMemo(
    () => [
      { id: 'recommend', label: t('comm.tab.rec') },
      { id: 'latest', label: t('comm.tab.latest') },
      { id: 'signal', label: t('comm.tab.signal') },
      { id: 'analysis', label: t('comm.tab.analysis') },
      { id: 'alpha', label: t('comm.tab.alpha') },
      { id: 'hot', label: t('comm.tab.hot') },
    ],
    [t]
  )

  const sideItems: { id: SideTab; icon: React.ReactNode; label: string }[] = [
    { id: 'community', icon: <Globe2 className="size-4 shrink-0" />, label: t('comm.side.square') },
    { id: 'following', icon: <Users className="size-4 shrink-0" />, label: t('comm.side.following') },
    { id: 'my', icon: <PenLine className="size-4 shrink-0" />, label: t('comm.side.my') },
    { id: 'saved', icon: <Bookmark className="size-4 shrink-0" />, label: t('comm.side.saved') },
  ]

  const suggestFollow = async (u: (typeof suggestedUsers)[0]) => {
    const was = u.is_following
    setSuggestedUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, is_following: !was } : x)))
    try {
      if (was) await communityApi.unfollowUser(u.id)
      else await communityApi.followUser(u.id)
    } catch {
      setSuggestedUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, is_following: was } : x)))
    }
  }

  const listToRender = searchMode ? searchResults : filteredPosts
  const slicePosts = listToRender.slice(0, visiblePostCount)

  return (
    <div className="min-h-screen bg-background flex flex-col font-body selection:bg-primary/20 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <Navbar onMenuClick={() => setIsMobileMenuOpen(true)} />

      <div className="flex flex-1 max-w-[1280px] mx-auto w-full relative min-w-0">
        <AnimatePresence>
          {isMobileMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMobileMenuOpen(false)}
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
                  <div className="flex items-center gap-2 font-display font-bold text-xl">
                    <div className="w-8 h-8 bg-primary text-white rounded-lg flex items-center justify-center text-sm">T</div>
                    <span>
                      Techub<span className="text-primary">Signal</span>
                    </span>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(false)} className="min-h-11 min-w-11">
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

        <div className="flex flex-1 w-full min-w-0 gap-3 lg:gap-5 px-3 sm:px-5 lg:px-6 py-3 sm:py-4">
          <aside className="hidden lg:flex flex-col w-[200px] shrink-0 gap-3 sticky top-16 self-start max-h-[calc(100dvh-4rem)] overflow-y-auto">
            <div className="rounded-2xl border border-border bg-card p-2 shadow-sm">
              {sideItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSideTab(item.id)
                    setActiveTag(null)
                  }}
                  className={cn(
                    'w-full flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-ui transition-all text-left min-h-12',
                    sideTab === item.id
                      ? 'bg-primary/10 text-primary font-bold'
                      : 'text-muted-foreground hover:bg-muted/80 hover:text-foreground'
                  )}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </div>
            <div className="rounded-2xl border border-border bg-card p-3 shadow-sm">
              <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest font-ui px-1 mb-2">
                {t('comm.hot_topics')}
              </p>
              {activeTag && (
                <button type="button" className="text-xs text-primary font-ui mb-2 px-1" onClick={() => setActiveTag(null)}>
                  {t('comm.clear_filter')}
                </button>
              )}
              <div className="space-y-1">
                {COMMUNITY_HOT_TAGS.map(({ tag, count }) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleTagClick(tag)}
                    className={cn(
                      'w-full flex items-center justify-between rounded-xl px-2 py-2 text-xs font-body transition-colors min-h-11',
                      activeTag === tag ? 'bg-primary/10 text-primary' : 'hover:bg-muted/60 text-foreground'
                    )}
                  >
                    <span className="font-semibold">#{hotDisplay(tag)}</span>
                    <span className="text-muted-foreground tabular-nums">{count.toLocaleString()}</span>
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <main className="flex-1 flex flex-col min-w-0 max-w-full space-y-4 sm:space-y-6">
            <div className="lg:hidden flex gap-2 overflow-x-auto pb-1 scrollbar-hide -mx-1 px-1">
              {sideItems.map((item) => (
                <Button
                  key={item.id}
                  type="button"
                  variant={sideTab === item.id ? 'default' : 'outline'}
                  size="sm"
                  className={cn(
                    'shrink-0 rounded-lg min-h-11 px-4 font-ui text-xs font-bold',
                    sideTab === item.id && 'bg-primary hover:bg-primary-hover text-white'
                  )}
                  onClick={() => {
                    setSideTab(item.id)
                    setActiveTag(null)
                  }}
                >
                  {item.label}
                </Button>
              ))}
            </div>
            <div className="lg:hidden flex gap-2 flex-wrap">
              {COMMUNITY_HOT_TAGS.slice(0, 6).map(({ tag }) => (
                <Badge
                  key={tag}
                  variant={activeTag === tag ? 'default' : 'secondary'}
                  className={cn(
                    'cursor-pointer rounded-lg px-3 py-1.5 text-xs min-h-9 font-body',
                    activeTag === tag && 'text-white'
                  )}
                  onClick={() => handleTagClick(tag)}
                >
                  #{hotDisplay(tag)}
                </Badge>
              ))}
            </div>

            {searchMode && (
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-card p-3 shadow-sm">
                <Button type="button" variant="outline" size="sm" className="min-h-10 shrink-0 rounded-xl" onClick={exitSearch}>
                  {t('common.back')}
                </Button>
                <form
                  className="flex flex-1 min-w-0 gap-2"
                  onSubmit={(e) => {
                    e.preventDefault()
                    void handleSearch(searchInputVal, searchTypeFilter)
                  }}
                >
                  <Input
                    autoFocus
                    value={searchInputVal}
                    onChange={(e) => setSearchInputVal(e.target.value)}
                    placeholder={t('comm.search_posts_ph')}
                    className="min-h-10 flex-1 text-base sm:text-sm"
                  />
                  <Button type="submit" className="min-h-10 shrink-0 rounded-xl bg-primary hover:bg-primary-hover text-white font-bold">
                    {t('comm.search_btn')}
                  </Button>
                </form>
              </div>
            )}

            {!searchMode && (
              <div className="rounded-2xl border border-border bg-card pt-3.5 px-4 pb-3 shadow-sm">
                {/* sqc-audience-row */}
                <div className="relative mb-2.5" ref={audienceRef}>
                  <button
                    type="button"
                    className="inline-flex h-7 items-center rounded-lg border border-primary bg-transparent px-3 text-xs font-semibold text-primary transition-colors hover:bg-primary/10"
                    onClick={() => setAudienceOpen((o) => !o)}
                  >
                    {audience === 'everyone' ? t('comm.audience.all') : t('comm.audience.followers')}
                    <ChevronDown className="size-3.5 ml-1 opacity-70" />
                  </button>
                  <AnimatePresence>
                    {audienceOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="absolute left-0 top-full z-20 mt-1 min-w-[140px] rounded-[10px] border border-border bg-popover py-1 shadow-lg"
                      >
                        {(['everyone', 'followers'] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            className="flex w-full items-center gap-2 px-3.5 py-2 text-left text-[13px] text-foreground hover:bg-muted/80"
                            onClick={() => {
                              setAudience(opt)
                              setAudienceOpen(false)
                            }}
                          >
                            {audience === opt && <Check className="size-3.5 text-primary" />}
                            {opt === 'everyone' ? t('comm.audience.all') : t('comm.audience.followers')}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* sqc-input-row */}
                <div className="mb-2 flex items-start gap-3">
                  <div
                    className="flex size-[38px] shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-violet-600 text-[15px] font-bold text-white"
                    aria-hidden
                  >
                    {(user?.username || t('common.me')).slice(0, 1)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <textarea
                      ref={textareaRef}
                      value={postInput}
                      onChange={(e) => setPostInput(e.target.value)}
                      onInput={handleTextareaInput}
                      rows={2}
                      placeholder={t('comm.composer_ph')}
                      className="w-full min-h-[52px] max-h-[200px] resize-none border-0 bg-transparent p-0 text-[17px] leading-[1.5] text-foreground placeholder:text-[17px] placeholder:text-muted-foreground focus-visible:outline-none sm:text-base sm:placeholder:text-base"
                    />
                    <div className="mt-1.5 text-xs text-primary">
                      {audience === 'followers' ? t('comm.reply_privacy.followers') : t('comm.reply_privacy.everyone')}
                    </div>
                  </div>
                </div>

                <AnimatePresence>
                  {showChart && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mb-2.5 overflow-hidden rounded-xl border border-border bg-muted/30"
                    >
                      <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2 pt-2.5">
                        <div className="flex gap-1">
                          {['BTC/USDT', 'ETH/USDT'].map((p) => (
                            <button
                              key={p}
                              type="button"
                              className={cn(
                                'rounded-lg border px-2.5 py-0.5 text-[11px] font-semibold transition-colors',
                                chartPair === p
                                  ? 'border-primary bg-primary/15 text-primary'
                                  : 'border-border bg-transparent text-muted-foreground'
                              )}
                              onClick={() => setChartPair(p)}
                            >
                              {p}
                            </button>
                          ))}
                        </div>
                        <div className="ml-auto flex items-center gap-2 text-sm font-display">
                          <span className="text-[15px] font-bold">{CHART_PRICES[chartPair]?.price}</span>
                          <span className={cn('text-xs font-semibold', CHART_PRICES[chartPair]?.up ? 'text-green-600' : 'text-red-500')}>
                            {CHART_PRICES[chartPair]?.change}
                          </span>
                          <button
                            type="button"
                            className="flex size-[22px] items-center justify-center rounded-full text-muted-foreground hover:bg-destructive/20 hover:text-destructive"
                            onClick={() => setShowChart(false)}
                          >
                            <X className="size-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="flex gap-1 px-3 pb-1.5">
                        {(['15m', '1h', '4h'] as const).map((tf) => (
                          <button
                            key={tf}
                            type="button"
                            className={cn(
                              'rounded-md border px-2 py-0.5 text-[11px] transition-colors',
                              chartTf === tf
                                ? 'border-primary bg-primary/15 text-primary'
                                : 'border-border text-muted-foreground'
                            )}
                            onClick={() => setChartTf(tf)}
                          >
                            {tf}
                          </button>
                        ))}
                      </div>
                      <div className="px-2 pb-2 pt-0.5">
                        <KLineMiniChart pair={chartPair} tf={chartTf} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* sqc-toolbar */}
                <div className="mt-1 flex flex-col gap-3 border-t border-border pt-2.5 md:flex-row md:flex-wrap md:items-center md:gap-2">
                  <div className="flex w-full items-center justify-between gap-0.5 overflow-x-auto pb-1 [-webkit-overflow-scrolling:touch] md:flex-1 md:min-w-[120px] md:justify-start md:pb-0">
                    <button
                      type="button"
                      className="inline-flex items-center justify-center rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                      title={t('comm.tool.image')}
                    >
                      <ImageIcon className="size-[18px]" />
                    </button>
                    <button
                      type="button"
                      className="inline-flex items-center justify-center rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                      title={t('comm.tool.gif')}
                    >
                      <span className="text-[10px] font-bold">GIF</span>
                    </button>
                    <button
                      type="button"
                      className="inline-flex items-center justify-center rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                      title={t('comm.tool.poll')}
                    >
                      <BarChart2 className="size-[18px]" />
                    </button>
                    <ComposerEmojiPicker onSelect={insertEmoji} />
                    <button
                      type="button"
                      className="inline-flex items-center justify-center rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                      title={t('comm.tool.schedule')}
                    >
                      <Calendar className="size-[18px]" />
                    </button>
                    <button
                      type="button"
                      className="inline-flex items-center justify-center rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                      title={t('comm.tool.location')}
                    >
                      <MapPin className="size-[18px]" />
                    </button>
                    <button
                      type="button"
                      className={cn(
                        'inline-flex items-center justify-center rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary',
                        showChart && 'bg-primary/15 text-primary'
                      )}
                      title={t('comm.tool.chart')}
                      onClick={() => setShowChart((s) => !s)}
                    >
                      <LineChart className="size-[18px]" />
                    </button>
                  </div>

                  <div className="grid w-full grid-cols-2 gap-2 md:flex md:w-auto md:flex-wrap md:gap-1">
                    {(['signal', 'analysis', 'alpha', 'discussion'] as const).map((tp) => (
                      <button
                        key={tp}
                        type="button"
                        className={cn(
                          'text-[11px] font-semibold transition-colors',
                          'rounded-lg border px-2.5 py-1',
                          postType === tp
                            ? 'border-primary bg-primary/15 text-primary'
                            : 'border-border bg-muted/80 text-muted-foreground hover:bg-muted'
                        )}
                        onClick={() => setPostType(tp)}
                      >
                        {t(`comm.type.${tp}`)}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="inline-flex w-full items-center justify-center rounded-lg border border-primary px-3 py-1 text-[13px] font-semibold text-primary transition-colors hover:bg-primary/5 md:w-auto"
                    title={t('comm.tool.article')}
                    onClick={() => navigate('/articles/new')}
                  >
                    {t('comm.write_article')}
                  </button>

                  <button
                    type="button"
                    disabled={!postInput.trim()}
                    className={cn(
                      'w-full rounded-lg px-[18px] py-1.5 text-[13px] font-bold text-white transition-colors md:w-auto',
                      'bg-primary hover:bg-primary-hover',
                      !postInput.trim() && 'cursor-not-allowed opacity-40 hover:bg-primary'
                    )}
                    onClick={() => requireAuth(() => void handlePost())}
                  >
                    {t('comm.post')}
                  </button>
                </div>
              </div>
            )}

            {searchMode ? (
              <div className="flex overflow-x-auto gap-1 pb-1 scrollbar-hide border-b border-border">
                {[
                  { id: '', label: t('comm.tab.all') },
                  { id: 'signal', label: t('comm.tab.signal') },
                  { id: 'analysis', label: t('comm.tab.analysis') },
                  { id: 'alpha', label: t('comm.tab.alpha') },
                  { id: 'discussion', label: t('comm.type.discussion') },
                ].map((tab) => (
                  <button
                    key={tab.id || 'all'}
                    type="button"
                    onClick={() => handleSearchTypeChange(tab.id)}
                    className={cn(
                      'shrink-0 px-4 py-3 text-xs font-bold font-ui uppercase tracking-wider rounded-t-xl min-h-11 border-b-2 -mb-px transition-colors',
                      searchTypeFilter === tab.id ? 'text-primary border-primary bg-primary/5' : 'text-muted-foreground border-transparent'
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex overflow-x-auto gap-1 pb-1 scrollbar-hide border-b border-border">
                {feedTabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFeedTab(tab.id)}
                    className={cn(
                      'shrink-0 px-4 py-3 text-xs font-bold font-ui uppercase tracking-wider rounded-t-xl min-h-11 border-b-2 -mb-px transition-colors',
                      feedTab === tab.id
                        ? 'text-primary border-primary bg-primary/5'
                        : 'text-muted-foreground border-transparent hover:text-foreground'
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            <div
              className="space-y-4"
              aria-busy={searchMode ? searchLoading : postsLoading}
              aria-label={
                (searchMode && searchLoading) || (!searchMode && postsLoading)
                  ? t('nav.route_loading_data')
                  : undefined
              }
            >
              {searchMode && searchLoading ? (
                <div className="min-h-[26rem] space-y-4">
                  <CommunityPostSkeleton />
                  <CommunityPostSkeleton />
                </div>
              ) : searchMode && searchResults.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border py-16 text-center text-sm text-muted-foreground">
                  {t('comm.no_posts')}
                </div>
              ) : !searchMode && postsLoading ? (
                <div className="min-h-[38rem] space-y-4">
                  <CommunityPostSkeleton />
                  <CommunityPostSkeleton />
                  <CommunityPostSkeleton />
                </div>
              ) : !searchMode && filteredPosts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border py-16 text-center text-sm text-muted-foreground px-4">
                  {sideTab === 'saved'
                    ? t('comm.empty.saved')
                    : sideTab === 'following'
                      ? t('comm.empty.following')
                      : sideTab === 'my'
                        ? t('comm.empty.my')
                        : t('comm.empty.default')}
                </div>
              ) : (
                <>
                  {slicePosts.map((post) => (
                    <CommunityPostItem
                      key={post.id}
                      post={post}
                      onLike={() => void handleLike(post.id)}
                      onSave={() => void handleSave(post.id)}
                      isSaved={savedPosts.has(post.id)}
                      isFollowing={post.author.is_following}
                      onToggleFollow={handleToggleFollow}
                    />
                  ))}
                  {visiblePostCount < listToRender.length && <div ref={postSentinelRef} className="h-1" />}
                </>
              )}
            </div>
          </main>

          <aside className="hidden xl:flex flex-col w-[280px] shrink-0 gap-3 sticky top-16 self-start max-h-[calc(100dvh-4rem)] overflow-y-auto">
            <form
              className="rounded-2xl border border-border bg-card p-3 shadow-sm flex gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                void handleSearch(searchInputVal, searchTypeFilter)
              }}
            >
              <Input
                value={searchInputVal}
                onChange={(e) => setSearchInputVal(e.target.value)}
                placeholder={t('comm.search_posts_ph')}
                className="min-h-11 border-border bg-muted/30 text-sm font-body"
              />
              <Button type="submit" className="min-h-11 shrink-0 rounded-xl bg-primary hover:bg-primary-hover text-white font-bold text-xs px-3">
                {t('comm.search_btn')}
              </Button>
            </form>

            <div className="rounded-2xl border border-border bg-card p-4 shadow-sm space-y-3">
              <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest font-ui">{t('comm.rec_follow')}</p>
              {suggestedLoading
                ? Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-3 animate-pulse">
                      <div className="size-9 rounded-full bg-muted" />
                      <div className="flex-1 space-y-2">
                        <div className="h-3 w-24 bg-muted rounded-md" />
                        <div className="h-2 w-16 bg-muted rounded-md" />
                      </div>
                      <div className="h-8 w-16 shrink-0 rounded-lg bg-muted" />
                    </div>
                  ))
                : suggestedUsers.map((u) => (
                    <div key={u.id} className="flex items-center gap-3 min-w-0">
                      <Avatar className="size-9 shrink-0">
                        {u.avatar ? <AvatarImage src={u.avatar} alt="" /> : null}
                        <AvatarFallback className="bg-gradient-to-br from-sky-500 to-indigo-600 text-white text-[10px] font-bold">
                          {u.username.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold truncate font-display">{u.username}</p>
                        <p className="text-[11px] text-muted-foreground font-ui">
                          {u.followers_count.toLocaleString()} {t('comm.suggest.followers')}
                        </p>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant={u.is_following ? 'outline' : 'default'}
                        className={cn(
                          'h-8 max-w-[7rem] shrink-0 justify-center rounded-lg px-2 text-xs font-bold sm:px-2.5',
                          !u.is_following && 'bg-primary hover:bg-primary-hover text-white'
                        )}
                        onMouseEnter={() => setHoverSuggestId(u.id)}
                        onMouseLeave={() => setHoverSuggestId(null)}
                        onClick={() => requireAuth(() => void suggestFollow(u))}
                      >
                        <span className="truncate max-w-full">
                          {u.is_following
                            ? hoverSuggestId === u.id
                              ? t('common.unfollow')
                              : t('common.following')
                            : t('common.follow')}
                        </span>
                      </Button>
                    </div>
                  ))}
            </div>

            <div className="rounded-2xl border border-border bg-card p-4 shadow-sm space-y-2">
              <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest font-ui mb-2">{t('comm.sentiment')}</p>
              {postsLoading ? (
                [0, 1, 2].map((i) => (
                  <div key={i} className="flex justify-between py-2 border-b border-border last:border-0 animate-pulse">
                    <div className="h-3 w-16 bg-muted rounded" />
                    <div className="h-3 w-10 bg-muted rounded" />
                  </div>
                ))
              ) : (
                [
                  { label: t('comm.sent.long'), val: '64%', up: true },
                  { label: t('comm.sent.short'), val: '36%', up: false },
                  {
                    label: t('comm.sent.fg'),
                    val: t('comm.sent.fg_val', { n: 26 }),
                    up: false,
                  },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <span className="text-xs font-body text-foreground">{row.label}</span>
                    <span className={cn('text-xs font-display font-bold', row.up ? 'text-green-600' : 'text-red-500')}>{row.val}</span>
                  </div>
                ))
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
