import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  CalendarDaysIcon,
  ChartColumnIncreasingIcon,
  ChartLineIcon,
  CheckIcon,
  ChevronDownIcon,
  GalleryThumbnailsIcon,
  MapPinIcon,
  SmileIcon,
} from 'lucide-animated'
import { cn } from '@/lib/utils'
import { COMMUNITY_REACTION_INSERTS } from '@/data/communityHotTags'
import * as communityApi from '@/services/communityApi'
import type { CommunityPost, CommunityPostType } from '@/types/community'
import { useAuthUser } from '@/hooks/useAuthUser'
import { CommunitySquareChartPanel } from '@/components/community/square/CommunitySquareChartPanel'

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
        <SmileIcon size={18} />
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

export type CommunitySquareComposerProps = {
  /** 搜索模式下隐藏发帖卡片 */
  searchMode: boolean
  /** 发帖成功（含 API 失败时的本地 fallback）后由父级合并进列表 */
  onPosted: (post: CommunityPost) => void
}

export function CommunitySquareComposer({ searchMode, onPosted }: CommunitySquareComposerProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { user } = useAuthUser()

  const [postInput, setPostInput] = useState('')
  const [postType, setPostType] = useState<CommunityPostType>('discussion')
  const [showChart, setShowChart] = useState(false)
  const [chartPair, setChartPair] = useState('BTC/USDT')
  const [chartTf, setChartTf] = useState('1h')
  const [audienceOpen, setAudienceOpen] = useState(false)
  const [audience, setAudience] = useState<'everyone' | 'followers'>('everyone')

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

  const requireAuth = useCallback(
    (fn: () => void) => {
      if (!localStorage.getItem('auth_token')) {
        window.alert(t('comm.login_required'))
        return
      }
      fn()
    },
    [t],
  )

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
    [postInput],
  )

  const handlePost = async () => {
    if (!postInput.trim()) return
    try {
      const newPost = await communityApi.createPost({ content: postInput, type: postType })
      onPosted(newPost)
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
      onPosted(fallback)
    }
    setPostInput('')
    setShowChart(false)
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
  }

  if (searchMode) return null

  return (
    <div className="rounded-2xl border border-border bg-card pt-3.5 px-4 pb-3 shadow-sm">
      <div className="relative mb-2.5" ref={audienceRef}>
        <button
          type="button"
          className="inline-flex h-7 items-center rounded-lg border border-primary bg-transparent px-3 text-xs font-semibold text-primary transition-colors hover:bg-primary/10"
          onClick={() => setAudienceOpen((o) => !o)}
        >
          {audience === 'everyone' ? t('comm.audience.all') : t('comm.audience.followers')}
          <ChevronDownIcon size={14} className="ml-1 opacity-70" />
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
                  {audience === opt && <CheckIcon size={14} className="text-primary" />}
                  {opt === 'everyone' ? t('comm.audience.all') : t('comm.audience.followers')}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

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

      <CommunitySquareChartPanel
        showChart={showChart}
        chartPair={chartPair}
        chartTf={chartTf}
        onPairChange={setChartPair}
        onTfChange={setChartTf}
        onClose={() => setShowChart(false)}
      />

      <div className="mt-1 flex flex-col gap-3 border-t border-border pt-2.5 md:flex-row md:flex-wrap md:items-center md:gap-2">
        <div className="flex w-full items-center justify-between gap-0.5 overflow-x-auto pb-1 [-webkit-overflow-scrolling:touch] md:flex-1 md:min-w-[120px] md:justify-start md:pb-0">
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
            title={t('comm.tool.image')}
          >
            <GalleryThumbnailsIcon size={18} />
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
            <ChartColumnIncreasingIcon size={18} />
          </button>
          <ComposerEmojiPicker onSelect={insertEmoji} />
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
            title={t('comm.tool.schedule')}
          >
            <CalendarDaysIcon size={18} />
          </button>
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
            title={t('comm.tool.location')}
          >
            <MapPinIcon size={18} />
          </button>
          <button
            type="button"
            className={cn(
              'inline-flex items-center justify-center rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary',
              showChart && 'bg-primary/15 text-primary',
            )}
            title={t('comm.tool.chart')}
            onClick={() => setShowChart((s) => !s)}
          >
            <ChartLineIcon size={18} />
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
                  : 'border-border bg-muted/80 text-muted-foreground hover:bg-muted',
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
            !postInput.trim() && 'cursor-not-allowed opacity-40 hover:bg-primary',
          )}
          onClick={() => requireAuth(() => void handlePost())}
        >
          {t('comm.post')}
        </button>
      </div>
    </div>
  )
}
