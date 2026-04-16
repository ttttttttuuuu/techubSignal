import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

export type SuggestedUserRow = {
  id: string
  username: string
  avatar: string | null
  followers_count: number
  is_following: boolean
}

export type CommunitySquareRightColumnProps = {
  searchInputVal: string
  onSearchInputChange: (v: string) => void
  onSearchSubmit: () => void
  suggestedLoading: boolean
  suggestedUsers: SuggestedUserRow[]
  hoverSuggestId: string | null
  onHoverSuggestId: (id: string | null) => void
  postsLoading: boolean
  requireAuth: (fn: () => void) => void
  onSuggestFollow: (u: SuggestedUserRow) => void
}

export function CommunitySquareRightColumn({
  searchInputVal,
  onSearchInputChange,
  onSearchSubmit,
  suggestedLoading,
  suggestedUsers,
  hoverSuggestId,
  onHoverSuggestId,
  postsLoading,
  requireAuth,
  onSuggestFollow,
}: CommunitySquareRightColumnProps) {
  const { t } = useTranslation()

  return (
    <aside className="hidden xl:flex flex-col w-[280px] shrink-0 gap-3 sticky top-16 self-start max-h-[calc(100dvh-4rem)] overflow-y-auto">
      <form
        className="rounded-2xl border border-border bg-card p-3 shadow-sm flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          onSearchSubmit()
        }}
      >
        <Input
          value={searchInputVal}
          onChange={(e) => onSearchInputChange(e.target.value)}
          placeholder={t('comm.search_posts_ph')}
          className="min-h-11 border-border bg-muted/30 text-sm font-body"
        />
        <Button
          type="submit"
          className="min-h-11 shrink-0 rounded-xl bg-primary hover:bg-primary-hover text-white font-bold text-xs px-3"
        >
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
                    !u.is_following && 'bg-primary hover:bg-primary-hover text-white',
                  )}
                  onMouseEnter={() => onHoverSuggestId(u.id)}
                  onMouseLeave={() => onHoverSuggestId(null)}
                  onClick={() => requireAuth(() => void onSuggestFollow(u))}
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
              <span className={cn('text-xs font-display font-bold', row.up ? 'text-green-600' : 'text-red-500')}>
                {row.val}
              </span>
            </div>
          ))
        )}
      </div>
    </aside>
  )
}
