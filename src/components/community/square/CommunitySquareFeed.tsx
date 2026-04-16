import type { ReactNode, RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import {
  BookmarkIcon,
  EarthIcon,
  SquarePenIcon,
  UsersIcon,
} from 'lucide-animated'
import { AnimatedTabPanel } from '@/components/ui/AnimatedTabPanel'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { COMMUNITY_HOT_TAGS } from '@/data/communityHotTags'
import type { CommunityPost } from '@/types/community'
import { CommunityPostItem } from '@/components/community/CommunityPostItem'
import { CommunityPostSkeleton } from '@/components/community/CommunityPostSkeleton'
import type { CommunitySquareSideTab } from '@/components/community/square/communitySquareTypes'

export type FeedTabItem = { id: string; label: string }

export type CommunitySquareFeedProps = {
  /** 发帖卡片：插在移动端筛选与 Feed Tab 之间（与旧版布局一致） */
  composerSlot?: ReactNode
  sideTab: CommunitySquareSideTab
  onSideTab: (tab: CommunitySquareSideTab) => void
  activeTag: string | null
  onTagClick: (tag: string) => void
  hotDisplay: (tag: string) => string
  searchMode: boolean
  searchInputVal: string
  onSearchInputChange: (v: string) => void
  onSearchSubmit: () => void
  onExitSearch: () => void
  searchTypeFilter: string
  onSearchTypeChange: (type: string) => void
  feedTabs: FeedTabItem[]
  feedTab: string
  onFeedTabChange: (id: string) => void
  listPanelKey: string
  listSlideDir: number
  searchLoading: boolean
  postsLoading: boolean
  filteredPostsEmptyMessage: string
  slicePosts: CommunityPost[]
  visiblePostCount: number
  listToRenderLength: number
  postSentinelRef: RefObject<HTMLDivElement | null>
  onLike: (id: string) => void
  onSave: (id: string) => void
  savedPostIds: Set<string>
  onToggleFollow: (authorId: string) => void
}

export function CommunitySquareFeed({
  composerSlot,
  sideTab,
  onSideTab,
  activeTag,
  onTagClick,
  hotDisplay,
  searchMode,
  searchInputVal,
  onSearchInputChange,
  onSearchSubmit,
  onExitSearch,
  searchTypeFilter,
  onSearchTypeChange,
  feedTabs,
  feedTab,
  onFeedTabChange,
  listPanelKey,
  listSlideDir,
  searchLoading,
  postsLoading,
  filteredPostsEmptyMessage,
  slicePosts,
  visiblePostCount,
  listToRenderLength,
  postSentinelRef,
  onLike,
  onSave,
  savedPostIds,
  onToggleFollow,
}: CommunitySquareFeedProps) {
  const { t } = useTranslation()

  const sideItems: { id: CommunitySquareSideTab; icon: React.ReactNode; label: string }[] = [
    { id: 'community', icon: <EarthIcon size={16} className="shrink-0" />, label: t('comm.side.square') },
    { id: 'following', icon: <UsersIcon size={16} className="shrink-0" />, label: t('comm.side.following') },
    { id: 'my', icon: <SquarePenIcon size={16} className="shrink-0" />, label: t('comm.side.my') },
    { id: 'saved', icon: <BookmarkIcon size={16} className="shrink-0" />, label: t('comm.side.saved') },
  ]

  return (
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
              sideTab === item.id && 'bg-primary hover:bg-primary-hover text-white',
            )}
            onClick={() => onSideTab(item.id)}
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
              activeTag === tag && 'text-white',
            )}
            onClick={() => onTagClick(tag)}
          >
            #{hotDisplay(tag)}
          </Badge>
        ))}
      </div>

      {searchMode && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-card p-3 shadow-sm">
          <Button type="button" variant="outline" size="sm" className="min-h-10 shrink-0 rounded-xl" onClick={onExitSearch}>
            {t('common.back')}
          </Button>
          <form
            className="flex flex-1 min-w-0 gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              onSearchSubmit()
            }}
          >
            <Input
              autoFocus
              value={searchInputVal}
              onChange={(e) => onSearchInputChange(e.target.value)}
              placeholder={t('comm.search_posts_ph')}
              className="min-h-10 flex-1 text-base sm:text-sm"
            />
            <Button type="submit" className="min-h-10 shrink-0 rounded-xl bg-primary hover:bg-primary-hover text-white font-bold">
              {t('comm.search_btn')}
            </Button>
          </form>
        </div>
      )}

      {composerSlot}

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
              onClick={() => onSearchTypeChange(tab.id)}
              className={cn(
                'shrink-0 px-4 py-3 text-xs font-bold font-ui uppercase tracking-wider rounded-t-xl min-h-11 border-b-2 -mb-px transition-colors',
                searchTypeFilter === tab.id ? 'text-primary border-primary bg-primary/5' : 'text-muted-foreground border-transparent',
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
              onClick={() => onFeedTabChange(tab.id)}
              className={cn(
                'shrink-0 px-4 py-3 text-xs font-bold font-ui uppercase tracking-wider rounded-t-xl min-h-11 border-b-2 -mb-px transition-colors',
                feedTab === tab.id
                  ? 'text-primary border-primary bg-primary/5'
                  : 'text-muted-foreground border-transparent hover:text-foreground',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      <AnimatedTabPanel tabKey={listPanelKey} direction={listSlideDir} className="min-w-0">
        <div
          className="space-y-4"
          aria-busy={searchMode ? searchLoading : postsLoading}
          aria-label={
            (searchMode && searchLoading) || (!searchMode && postsLoading) ? t('nav.route_loading_data') : undefined
          }
        >
          {searchMode && searchLoading ? (
            <div className="min-h-[26rem] space-y-4">
              <CommunityPostSkeleton />
              <CommunityPostSkeleton />
            </div>
          ) : searchMode ? (
            slicePosts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border py-16 text-center text-sm text-muted-foreground">
                {t('comm.no_posts')}
              </div>
            ) : (
              <>
                {slicePosts.map((post) => (
                  <CommunityPostItem
                    key={post.id}
                    post={post}
                    onLike={() => onLike(post.id)}
                    onSave={() => onSave(post.id)}
                    isSaved={savedPostIds.has(post.id)}
                    isFollowing={post.author.is_following}
                    onToggleFollow={onToggleFollow}
                  />
                ))}
                {visiblePostCount < listToRenderLength && <div ref={postSentinelRef} className="h-1" />}
              </>
            )
          ) : postsLoading ? (
            <div className="min-h-[38rem] space-y-4">
              <CommunityPostSkeleton />
              <CommunityPostSkeleton />
              <CommunityPostSkeleton />
            </div>
          ) : slicePosts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border px-4 py-16 text-center text-sm text-muted-foreground">
              {filteredPostsEmptyMessage}
            </div>
          ) : (
            <>
              {slicePosts.map((post) => (
                <CommunityPostItem
                  key={post.id}
                  post={post}
                  onLike={() => onLike(post.id)}
                  onSave={() => onSave(post.id)}
                  isSaved={savedPostIds.has(post.id)}
                  isFollowing={post.author.is_following}
                  onToggleFollow={onToggleFollow}
                />
              ))}
              {visiblePostCount < listToRenderLength && <div ref={postSentinelRef} className="h-1" />}
            </>
          )}
        </div>
      </AnimatedTabPanel>
    </main>
  )
}
