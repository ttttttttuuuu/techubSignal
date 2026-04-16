import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  HeartIcon,
  MessageCircleIcon,
  BookmarkIcon,
  LinkIcon,
  CheckIcon,
  SmileIcon,
} from 'lucide-animated'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { formatRelativeTime } from '@/lib/relativeTime'
import * as communityApi from '@/services/communityApi'
import type { CommunityComment, CommunityPost } from '@/types/community'
import { COMMUNITY_REACTION_INSERTS } from '@/data/communityHotTags'

const AV_COLORS = [
  'linear-gradient(135deg,#3b82f6,#8b5cf6)',
  'linear-gradient(135deg,#06b6d4,#3b82f6)',
  'linear-gradient(135deg,#f59e0b,#ef4444)',
  'linear-gradient(135deg,#10b981,#3b82f6)',
  'linear-gradient(135deg,#8b5cf6,#ec4899)',
]

type UiComment = {
  id: string
  author: string
  role: string
  time: string
  content: string
  likes: number
  replies?: { id: string; author: string; time: string; content: string; likes: number }[]
}

const DEFAULT_COMMENTS: UiComment[] = [
  { id: 'dc1', author: '社区用户', role: 'free', time: '', content: '很有帮助，感谢分享！', likes: 3 },
  { id: 'dc2', author: '加密观察', role: 'pro', time: '', content: '数据很详实，值得关注。', likes: 7 },
]

function EmojiPicker({ onSelect }: { onSelect: (e: string) => void }) {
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
      <Button type="button" variant="ghost" size="icon" className="size-8 rounded-md" onClick={() => setOpen((o) => !o)}>
        <SmileIcon size={16} className="text-muted-foreground" />
      </Button>
      {open && (
        <div className="absolute bottom-full left-0 z-[80] mb-2 max-h-48 w-[220px] overflow-y-auto rounded-xl border border-border bg-popover p-2 shadow-xl">
          <div className="grid grid-cols-8 gap-0.5">
            {COMMUNITY_REACTION_INSERTS.map((insert) => (
              <button
                key={insert}
                type="button"
                title={insert}
                className="rounded p-1 text-[9px] font-mono leading-none text-muted-foreground hover:bg-muted hover:text-foreground"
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

export interface CommunityPostItemProps {
  post: CommunityPost
  onLike: (id: string) => void
  onSave?: (id: string) => void
  isSaved?: boolean
  isFollowing?: boolean
  onToggleFollow?: (authorId: string) => void
  hideFollow?: boolean
}

export function CommunityPostItem({
  post,
  onLike,
  onSave,
  isSaved,
  isFollowing,
  onToggleFollow,
  hideFollow,
}: CommunityPostItemProps) {
  const { t, i18n } = useTranslation()
  const lng = i18n.language
  const liked = post.is_liked
  const likes = post.likes
  const saved = isSaved ?? false
  const followed = isFollowing ?? post.author.is_following ?? false
  const [followHover, setFollowHover] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [showComments, setShowComments] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const [commentInput, setCommentInput] = useState('')
  const [copied, setCopied] = useState(false)
  const [openReplies, setOpenReplies] = useState<Set<string>>(new Set())
  const [replyInputs, setReplyInputs] = useState<Record<string, string>>({})
  const [allComments, setAllComments] = useState<UiComment[]>([])
  const [commentsLoaded, setCommentsLoaded] = useState(false)
  const [commentLikes, setCommentLikes] = useState<Record<string, number>>({})
  const [likedComments, setLikedComments] = useState<Set<string>>(new Set())
  const [replyLikes, setReplyLikes] = useState<Record<string, number>>({})
  const [likedReplies, setLikedReplies] = useState<Set<string>>(new Set())

  const requireAuth = useCallback(
    (fn: () => void) => {
      if (!localStorage.getItem('auth_token')) {
        window.alert(t('comm.login_required'))
        return
      }
      fn()
    },
    [t]
  )

  const typeCls = useMemo(
    () =>
      ({
        signal: 'bg-green-500/15 text-green-700 dark:text-green-400',
        analysis: 'bg-blue-500/15 text-blue-700 dark:text-blue-400',
        alpha: 'bg-violet-500/15 text-violet-700 dark:text-violet-400',
        discussion: 'bg-orange-500/15 text-orange-700 dark:text-orange-400',
        news: 'bg-slate-500/15 text-slate-700 dark:text-slate-300',
      })[post.type] || 'bg-muted text-muted-foreground',
    [post.type]
  )

  const typeLabel = t(`comm.type.${post.type}`, { defaultValue: String(post.type) })

  const handleCommentLike = (cid: string, base: number) => {
    setLikedComments((prev) => {
      const next = new Set(prev)
      if (next.has(cid)) {
        next.delete(cid)
        setCommentLikes((l) => ({ ...l, [cid]: (l[cid] ?? base) - 1 }))
      } else {
        next.add(cid)
        setCommentLikes((l) => ({ ...l, [cid]: (l[cid] ?? base) + 1 }))
      }
      return next
    })
  }

  const handleReplyLike = (rid: string, base: number) => {
    setLikedReplies((prev) => {
      const next = new Set(prev)
      if (next.has(rid)) {
        next.delete(rid)
        setReplyLikes((l) => ({ ...l, [rid]: (l[rid] ?? base) - 1 }))
      } else {
        next.add(rid)
        setReplyLikes((l) => ({ ...l, [rid]: (l[rid] ?? base) + 1 }))
      }
      return next
    })
  }

  const handleShare = () => {
    const url = `${window.location.origin}/community`
    void navigator.clipboard?.writeText(url).catch(() => {})
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  const toggleReplies = (cid: string, authorName: string) => {
    setOpenReplies((prev) => {
      const next = new Set(prev)
      if (next.has(cid)) next.delete(cid)
      else {
        next.add(cid)
        setReplyInputs((ri) => ({ ...ri, [cid]: ri[cid] !== undefined ? ri[cid] : `@${authorName} ` }))
      }
      return next
    })
  }

  const submitReply = (cid: string) => {
    const txt = (replyInputs[cid] ?? '').trim()
    if (!txt) return
    const newReply = {
      id: `r${Date.now()}`,
      author: t('comm.me'),
      time: t('comm.just_now'),
      content: txt,
      likes: 0,
    }
    setAllComments((prev) =>
      prev.map((c) => (c.id === cid ? { ...c, replies: [newReply, ...(c.replies ?? [])] } : c))
    )
    setReplyInputs((prev) => ({ ...prev, [cid]: '' }))
  }

  useEffect(() => {
    if (!showComments || commentsLoaded) return
    communityApi
      .getComments(post.id, { page: 1, limit: 20 })
      .then((res) => {
        if (res.data?.length) {
          setAllComments(
            res.data.map((c: CommunityComment) => ({
              id: c.id,
              author: c.author.username,
              role: c.author.role,
              time: formatRelativeTime(c.created_at, lng),
              content: c.content,
              likes: c.likes,
              replies: [],
            }))
          )
        } else {
          setAllComments(
            DEFAULT_COMMENTS.map((c) => ({
              ...c,
              time: t('comm.just_now'),
            }))
          )
        }
      })
      .catch(() =>
        setAllComments(
          DEFAULT_COMMENTS.map((c) => ({
            ...c,
            time: t('comm.just_now'),
          }))
        )
      )
      .finally(() => setCommentsLoaded(true))
  }, [showComments, commentsLoaded, post.id, lng, t])

  const submitNewComment = async () => {
    if (!commentInput.trim()) return
    const text = commentInput
    setCommentInput('')
    try {
      const c = await communityApi.createComment(post.id, { content: text })
      const nc: UiComment = {
        id: c.id,
        author: c.author.username,
        role: c.author.role,
        time: formatRelativeTime(c.created_at, lng),
        content: c.content,
        likes: 0,
      }
      setAllComments((prev) => [nc, ...prev])
    } catch {
      const nc: UiComment = {
        id: `c${Date.now()}`,
        author: t('comm.me'),
        role: 'pro',
        time: t('comm.just_now'),
        content: text,
        likes: 0,
      }
      setAllComments((prev) => [nc, ...prev])
    }
  }

  const previewComments = allComments.slice(0, 2)
  const avIdx = Math.abs(post.author.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0)) % AV_COLORS.length
  const avColor = AV_COLORS[avIdx]
  const isLong = post.content.length > 120
  const displayedComments = showAll ? allComments.slice(0, 6) : previewComments

  const initials = post.author.username?.charAt(0)?.toUpperCase() || '?'

  return (
    <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex gap-3">
        <Avatar className="size-11 shrink-0 ring-2 ring-primary/10">
          {post.author.avatar ? (
            <AvatarImage src={post.author.avatar} alt="" />
          ) : null}
          <AvatarFallback className="text-sm font-bold text-white" style={{ background: avColor }}>
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display font-bold text-sm text-foreground">{post.author.username}</span>
                {post.author.role === 'pro' && (
                  <Badge variant="warning" className="text-[9px] py-0 h-5">
                    PRO
                  </Badge>
                )}
                {post.author.role === 'vip' && (
                  <Badge className="text-[9px] py-0 h-5 bg-violet-600">
                    VIP
                  </Badge>
                )}
                <span className={cn('text-[10px] font-ui font-bold px-2 py-0.5 rounded-md', typeCls)}>{typeLabel}</span>
              </div>
              <div className="text-[11px] text-muted-foreground font-ui mt-0.5">
                <span>{formatRelativeTime(post.created_at, lng)}</span>
                <span className="mx-1.5">·</span>
                <span>
                  {(post.author.followers ?? 0).toLocaleString()} {t('comm.suggest.followers')}
                </span>
              </div>
            </div>
            {!hideFollow && (
              <Button
                type="button"
                variant={followed ? 'outline' : 'default'}
                size="sm"
                className={cn(
                  'h-8 max-w-[7rem] shrink-0 justify-center rounded-lg px-2 text-xs font-bold tabular-nums sm:px-2.5',
                  !followed && 'bg-primary hover:bg-primary-hover text-white'
                )}
                onMouseEnter={() => setFollowHover(true)}
                onMouseLeave={() => setFollowHover(false)}
                onClick={() => requireAuth(() => onToggleFollow?.(post.author.id))}
              >
                <span className="truncate max-w-full">
                  {followed ? (followHover ? t('common.unfollow') : t('common.following')) : t('common.follow')}
                </span>
              </Button>
            )}
          </div>

          <div className="space-y-1">
            <p className={cn('text-sm text-secondary-foreground font-body leading-relaxed whitespace-pre-wrap break-words', isLong && !expanded && 'line-clamp-4')}>
              {post.content}
            </p>
            {isLong && (
              <button type="button" className="text-xs font-bold text-primary font-ui" onClick={() => setExpanded((e) => !e)}>
                {expanded ? t('comm.collapse') : t('comm.expand')}
              </button>
            )}
            {post.is_premium && (
              <div className="rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-xs font-body text-foreground flex flex-wrap items-center gap-2">
                <span>{t('comm.premium_lock')}</span>
                <Button size="sm" variant="default" className="h-7 text-xs bg-primary text-white">
                  {t('comm.premium_unlock')}
                </Button>
              </div>
            )}
            {post.tags && post.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {post.tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="text-[10px] rounded-lg font-body">
                    #{tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-2 border-t border-border">
            <button
              type="button"
              className={cn(
                'flex items-center gap-1.5 text-xs font-bold font-ui min-h-10 rounded-lg px-1 hover:text-primary',
                liked && 'text-primary'
              )}
              onClick={() => requireAuth(() => onLike(post.id))}
            >
              <HeartIcon size={16} className={cn(liked && 'text-primary')} />
              {likes}
            </button>
            <button
              type="button"
              className={cn(
                'flex items-center gap-1.5 text-xs font-bold font-ui min-h-10 rounded-lg px-1 hover:text-primary',
                showComments && 'text-primary'
              )}
              onClick={() => {
                setShowComments(!showComments)
                setShowAll(false)
              }}
            >
              <MessageCircleIcon size={16} />
              {commentsLoaded ? allComments.length : post.comments}
            </button>
            <button
              type="button"
              className={cn(
                'flex items-center gap-1.5 text-xs font-bold font-ui min-h-10 rounded-lg px-1 hover:text-primary',
                saved && 'text-primary'
              )}
              onClick={() => requireAuth(() => onSave?.(post.id))}
            >
              <BookmarkIcon size={16} className={cn(saved && 'text-primary')} />
              {saved ? t('comm.saved') : t('comm.save')}
            </button>
            <button
              type="button"
              className={cn(
                'flex items-center gap-1.5 text-xs font-bold font-ui min-h-10 rounded-lg px-1 hover:text-primary',
                copied && 'text-primary'
              )}
              onClick={handleShare}
            >
              {copied ? <CheckIcon size={16} /> : <LinkIcon size={16} />}
              {copied ? t('comm.copied') : t('comm.share')}
            </button>
          </div>

          {showComments && (
            <div className="mt-3 rounded-xl border border-border bg-muted/20 p-3 space-y-3">
              <div className="space-y-3">
                {displayedComments.map((c) => (
                  <div key={c.id} className="border-b border-border/80 pb-3 last:border-0 last:pb-0">
                    <div className="flex gap-2">
                      <Avatar className="size-8 shrink-0">
                        <AvatarFallback className="text-[10px] text-white" style={{ background: AV_COLORS[c.id.length % AV_COLORS.length] }}>
                          {c.author.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                          <span className="text-xs font-bold">{c.author}</span>
                          {c.role === 'pro' && (
                            <Badge variant="warning" className="text-[8px] h-4 px-1">
                              PRO
                            </Badge>
                          )}
                          <span className="text-[10px] text-muted-foreground">{c.time}</span>
                        </div>
                        <p className="text-[13px] text-foreground/90 leading-snug">{c.content}</p>
                        <div className="flex items-center gap-3 mt-1">
                          <button
                            type="button"
                            className={cn(
                              'text-[11px] font-bold flex items-center gap-1 rounded-md px-1 py-0.5 hover:text-primary',
                              likedComments.has(c.id) && 'text-primary'
                            )}
                            onClick={() => requireAuth(() => handleCommentLike(c.id, c.likes))}
                          >
                            ↑ {commentLikes[c.id] ?? c.likes}
                          </button>
                          <button type="button" className="text-[11px] font-bold hover:text-primary" onClick={() => toggleReplies(c.id, c.author)}>
                            {t('comm.reply')}
                            {(c.replies?.length ?? 0) > 0 ? ` (${c.replies!.length})` : ''}
                          </button>
                        </div>
                        {openReplies.has(c.id) && (
                          <div className="ml-6 mt-2 border-l-2 border-border pl-3 space-y-2">
                            {(c.replies ?? []).map((r) => (
                              <div key={r.id}>
                                <div className="flex items-center gap-1.5 text-[11px]">
                                  <span className="font-bold">{r.author}</span>
                                  <span className="text-muted-foreground">{r.time}</span>
                                </div>
                                <p className="text-xs mt-0.5">{r.content}</p>
                                <button
                                  type="button"
                                  className={cn(
                                    'text-[10px] font-bold mt-0.5 hover:text-primary',
                                    likedReplies.has(r.id) && 'text-primary'
                                  )}
                                  onClick={() => requireAuth(() => handleReplyLike(r.id, r.likes))}
                                >
                                  ↑ {replyLikes[r.id] ?? r.likes}
                                </button>
                              </div>
                            ))}
                            <div className="flex items-center gap-2 pt-1">
                              <EmojiPicker onSelect={(em) => setReplyInputs((prev) => ({ ...prev, [c.id]: (prev[c.id] ?? '') + em }))} />
                              <input
                                value={replyInputs[c.id] ?? ''}
                                onChange={(e) => setReplyInputs((prev) => ({ ...prev, [c.id]: e.target.value }))}
                                onKeyDown={(e) => e.key === 'Enter' && submitReply(c.id)}
                                placeholder={t('comm.reply_ph', { name: c.author })}
                                className="flex-1 min-w-0 h-8 rounded-lg border border-border bg-background px-2 text-[11px]"
                              />
                              <Button type="button" size="sm" className="h-8 text-xs shrink-0" disabled={!(replyInputs[c.id] ?? '').trim()} onClick={() => requireAuth(() => submitReply(c.id))}>
                                {t('comm.send')}
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {!showAll && allComments.length > 2 && (
                <button type="button" className="text-xs font-bold text-primary" onClick={() => setShowAll(true)}>
                  {t('comm.expand_comments', { n: allComments.length })}
                </button>
              )}
              <div className="flex items-center gap-2 pt-1">
                <EmojiPicker onSelect={(em) => setCommentInput((prev) => prev + em)} />
                <input
                  className="flex-1 min-w-0 h-10 rounded-xl border border-border bg-background px-3 text-sm"
                  placeholder={t('comm.comment_ph')}
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') void submitNewComment()
                  }}
                />
                <Button type="button" className="h-10 shrink-0 rounded-xl text-xs font-bold" disabled={!commentInput.trim()} onClick={() => requireAuth(() => void submitNewComment())}>
                  {t('comm.send')}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
