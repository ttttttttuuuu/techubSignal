import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useTabSlideDirection } from '@/hooks/useTabSlideDirection'
import { MainShell } from '@/components/layout/MainShell'
import { CommunitySquareComposer } from '@/components/community/square/CommunitySquareComposer'
import { CommunitySquareFeed } from '@/components/community/square/CommunitySquareFeed'
import { CommunitySquareLeftNav } from '@/components/community/square/CommunitySquareLeftNav'
import { CommunitySquareRightColumn } from '@/components/community/square/CommunitySquareRightColumn'
import {
  COMMUNITY_FEED_TAB_IDS,
  COMMUNITY_SIDE_TAB_IDS,
  type CommunitySquareSideTab,
} from '@/components/community/square/communitySquareTypes'
import * as communityApi from '@/services/communityApi'
import type { CommunityPost } from '@/types/community'
import { useAuthUser } from '@/hooks/useAuthUser'

export default function CommunitySquarePage() {
  const { t } = useTranslation()
  const { user } = useAuthUser()
  const [sideTab, setSideTab] = useState<CommunitySquareSideTab>('community')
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

  const [activeTag, setActiveTag] = useState<string | null>(null)
  const [visiblePostCount, setVisiblePostCount] = useState(15)
  const postSentinelRef = useRef<HTMLDivElement>(null)

  const listPanelKeyOrder = useMemo(
    () => [
      ...COMMUNITY_SIDE_TAB_IDS.flatMap((s) => COMMUNITY_FEED_TAB_IDS.map((f) => `${s}:${f}`)),
      ...(['__all__', 'signal', 'analysis', 'alpha', 'discussion'] as const).map((x) => `search:${x}`),
    ],
    [],
  )
  const listPanelKey = useMemo(() => {
    if (searchMode) return `search:${searchTypeFilter || '__all__'}`
    const fk = COMMUNITY_FEED_TAB_IDS.includes(feedTab as (typeof COMMUNITY_FEED_TAB_IDS)[number])
      ? feedTab
      : 'recommend'
    return `${sideTab}:${fk}`
  }, [searchMode, searchTypeFilter, sideTab, feedTab])
  const listSlideDir = useTabSlideDirection(listPanelKey, listPanelKeyOrder)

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
          p.author.id === authorId ? { ...p, author: { ...p.author, is_following: !isNowFollowing } } : p,
        ),
      )
      try {
        if (isNowFollowing) await communityApi.unfollowUser(authorId)
        else await communityApi.followUser(authorId)
      } catch {
        setPosts((prev) =>
          prev.map((p) =>
            p.author.id === authorId ? { ...p, author: { ...p.author, is_following: isNowFollowing } } : p,
          ),
        )
      }
    },
    [posts],
  )

  const handleSearch = useCallback(async (q: string, type: string) => {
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
  }, [])

  const handleSearchTypeChange = useCallback(
    (type: string) => {
      setSearchTypeFilter(type)
      void handleSearch(searchQuery, type)
    },
    [searchQuery, handleSearch],
  )

  const exitSearch = useCallback(() => {
    setSearchMode(false)
    setSearchQuery('')
    setSearchInputVal('')
    setSearchTypeFilter('')
    setSearchResults([])
  }, [])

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
      { rootMargin: '300px' },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [sideTab, feedTab, activeTag, searchMode])

  const handleLike = async (id: string) => {
    const post = posts.find((p) => p.id === id)
    if (!post) return
    const was = post.is_liked
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, is_liked: !was, likes: was ? p.likes - 1 : p.likes + 1 } : p)),
    )
    try {
      if (was) await communityApi.unlikePost(id)
      else await communityApi.likePost(id)
    } catch {
      setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, is_liked: was, likes: post.likes } : p)))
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
    [t],
  )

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

  const filteredPostsEmptyMessage = useMemo(() => {
    if (sideTab === 'saved') return t('comm.empty.saved')
    if (sideTab === 'following') return t('comm.empty.following')
    if (sideTab === 'my') return t('comm.empty.my')
    return t('comm.empty.default')
  }, [sideTab, t])

  return (
    <MainShell className="pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="flex flex-1 max-w-[1280px] mx-auto w-full relative min-w-0">
        <div className="flex flex-1 w-full min-w-0 gap-3 lg:gap-5 px-3 sm:px-5 lg:px-6 py-3 sm:py-4">
          <CommunitySquareLeftNav
            sideTab={sideTab}
            onSideTab={(id) => {
              setSideTab(id)
              setActiveTag(null)
            }}
            activeTag={activeTag}
            onTagClick={handleTagClick}
            onClearTag={() => setActiveTag(null)}
            hotDisplay={hotDisplay}
          />

          <CommunitySquareFeed
            composerSlot={
              <CommunitySquareComposer
                searchMode={searchMode}
                onPosted={(p) => setPosts((prev) => [p, ...prev])}
              />
            }
            sideTab={sideTab}
            onSideTab={(id) => {
              setSideTab(id)
              setActiveTag(null)
            }}
            activeTag={activeTag}
            onTagClick={handleTagClick}
            hotDisplay={hotDisplay}
            searchMode={searchMode}
            searchInputVal={searchInputVal}
            onSearchInputChange={setSearchInputVal}
            onSearchSubmit={() => void handleSearch(searchInputVal, searchTypeFilter)}
            onExitSearch={exitSearch}
            searchTypeFilter={searchTypeFilter}
            onSearchTypeChange={handleSearchTypeChange}
            feedTabs={feedTabs}
            feedTab={feedTab}
            onFeedTabChange={setFeedTab}
            listPanelKey={listPanelKey}
            listSlideDir={listSlideDir}
            searchLoading={searchLoading}
            postsLoading={postsLoading}
            filteredPostsEmptyMessage={filteredPostsEmptyMessage}
            slicePosts={slicePosts}
            visiblePostCount={visiblePostCount}
            listToRenderLength={listToRender.length}
            postSentinelRef={postSentinelRef}
            onLike={(id) => void handleLike(id)}
            onSave={(id) => void handleSave(id)}
            savedPostIds={savedPosts}
            onToggleFollow={handleToggleFollow}
          />

          <CommunitySquareRightColumn
            searchInputVal={searchInputVal}
            onSearchInputChange={setSearchInputVal}
            onSearchSubmit={() => void handleSearch(searchInputVal, searchTypeFilter)}
            suggestedLoading={suggestedLoading}
            suggestedUsers={suggestedUsers}
            hoverSuggestId={hoverSuggestId}
            onHoverSuggestId={setHoverSuggestId}
            postsLoading={postsLoading}
            requireAuth={requireAuth}
            onSuggestFollow={suggestFollow}
          />
        </div>
      </div>
    </MainShell>
  )
}
