import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  BookmarkIcon,
  EarthIcon,
  SquarePenIcon,
  UsersIcon,
} from 'lucide-animated'
import { cn } from '@/lib/utils'
import { COMMUNITY_HOT_TAGS } from '@/data/communityHotTags'
import type { CommunitySquareSideTab } from '@/components/community/square/communitySquareTypes'

export type CommunitySquareLeftNavProps = {
  sideTab: CommunitySquareSideTab
  onSideTab: (tab: CommunitySquareSideTab) => void
  activeTag: string | null
  onTagClick: (tag: string) => void
  onClearTag: () => void
  hotDisplay: (tag: string) => string
}

export function CommunitySquareLeftNav({
  sideTab,
  onSideTab,
  activeTag,
  onTagClick,
  onClearTag,
  hotDisplay,
}: CommunitySquareLeftNavProps) {
  const { t } = useTranslation()

  const sideItems: { id: CommunitySquareSideTab; icon: ReactNode; label: string }[] = [
    { id: 'community', icon: <EarthIcon size={16} className="shrink-0" />, label: t('comm.side.square') },
    { id: 'following', icon: <UsersIcon size={16} className="shrink-0" />, label: t('comm.side.following') },
    { id: 'my', icon: <SquarePenIcon size={16} className="shrink-0" />, label: t('comm.side.my') },
    { id: 'saved', icon: <BookmarkIcon size={16} className="shrink-0" />, label: t('comm.side.saved') },
  ]

  return (
    <aside className="hidden lg:flex flex-col w-[200px] shrink-0 gap-3 sticky top-16 self-start max-h-[calc(100dvh-4rem)] overflow-y-auto">
      <div className="rounded-2xl border border-border bg-card p-2 shadow-sm">
        {sideItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onSideTab(item.id)
            }}
            className={cn(
              'w-full flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-ui transition-all text-left min-h-12',
              sideTab === item.id
                ? 'bg-primary/10 text-primary font-bold'
                : 'text-muted-foreground hover:bg-muted/80 hover:text-foreground',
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
          <button type="button" className="text-xs text-primary font-ui mb-2 px-1" onClick={onClearTag}>
            {t('comm.clear_filter')}
          </button>
        )}
        <div className="space-y-1">
          {COMMUNITY_HOT_TAGS.map(({ tag, count }) => (
            <button
              key={tag}
              type="button"
              onClick={() => onTagClick(tag)}
              className={cn(
                'w-full flex items-center justify-between rounded-xl px-2 py-2 text-xs font-body transition-colors min-h-11',
                activeTag === tag ? 'bg-primary/10 text-primary' : 'hover:bg-muted/60 text-foreground',
              )}
            >
              <span className="font-semibold">#{hotDisplay(tag)}</span>
              <span className="text-muted-foreground tabular-nums">{count.toLocaleString()}</span>
            </button>
          ))}
        </div>
      </div>
    </aside>
  )
}
