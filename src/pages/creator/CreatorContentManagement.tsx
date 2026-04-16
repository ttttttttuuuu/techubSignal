import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { apiClient } from '@/api/client'
import { useAuthUser } from '@/hooks/useAuthUser'
import { getMockDashboardContent, isCreatorDashboardMock } from '@/lib/creatorDemo'
import { createPost, deletePost } from '@/services/communityApi'
import { getKOLDashboardContent, unwrapDashboardContent } from '@/services/creatorDashboardApi'
import type { DashboardContentItem, DashboardPost } from '@/types/creator'
import { CreatorComposeCard } from '@/components/creator/CreatorComposeCard'
import { AnimatedTabPanel } from '@/components/ui/AnimatedTabPanel'
import { useTabSlideDirection } from '@/hooks/useTabSlideDirection'
import { cn } from '@/lib/utils'
import { CreatorPageHeader } from '@/components/creator/CreatorPageHeader'

type Tab = 'all' | 'article' | 'post'

const CREATOR_CONTENT_TAB_ORDER: readonly Tab[] = ['all', 'article', 'post']

const TAB_API: Record<Tab, string | undefined> = { all: undefined, article: 'article', post: 'post' }

function titleOf(item: DashboardContentItem): string {
  if ('title' in item && item.title) return item.title
  if ('content' in item && item.content) return item.content.slice(0, 80)
  return ''
}

function typeOf(item: DashboardContentItem): 'article' | 'post' {
  return 'title' in item && item.title ? 'article' : 'post'
}

function statusOf(item: DashboardContentItem): 'published' | 'draft' {
  if ('status' in item && item.status === 'draft') return 'draft'
  return 'published'
}

function viewsOf(item: DashboardContentItem): number {
  return 'views' in item ? (item.views ?? 0) : 0
}

const PAGE_SIZE = 20

export default function CreatorContentManagement() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { user } = useAuthUser()
  const mock = isCreatorDashboardMock(user?.is_creator)
  const mockItemsRef = useRef<DashboardContentItem[] | null>(null)
  const [tab, setTab] = useState<Tab>('all')
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [items, setItems] = useState<DashboardContentItem[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [posting, setPosting] = useState(false)
  const contentTabSlideDir = useTabSlideDirection(tab, CREATOR_CONTENT_TAB_ORDER)

  const getMockItems = useCallback(() => {
    if (!mockItemsRef.current) {
      mockItemsRef.current = [...getMockDashboardContent().data]
    }
    return mockItemsRef.current
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    if (mock) {
      try {
        const all = getMockItems()
        let list = all
        const ta = TAB_API[tab]
        if (ta === 'article') list = all.filter((it) => 'title' in it && it.title)
        else if (ta === 'post') list = all.filter((it) => !('title' in it && it.title))
        const total = list.length
        const start = (page - 1) * PAGE_SIZE
        setItems(list.slice(start, start + PAGE_SIZE))
        setTotal(total)
      } catch {
        setItems([])
        setTotal(0)
      } finally {
        setLoading(false)
      }
      return
    }
    try {
      const res = await getKOLDashboardContent({
        type: TAB_API[tab],
        page,
        limit: PAGE_SIZE,
      })
      setItems(unwrapDashboardContent(res.data as unknown[]))
      setTotal(res.total ?? 0)
    } catch {
      setItems([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }, [tab, page, mock, getMockItems])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    if (!mock) mockItemsRef.current = null
  }, [mock])

  const onPost = async (text: string, type: string, isPremium: boolean) => {
    setPosting(true)
    try {
      if (mock) {
        const newPost: DashboardPost = {
          id: `demo-p-${Date.now()}`,
          content: text,
          type,
          created_at: new Date().toISOString().slice(0, 10),
          likes: 0,
        }
        const all = getMockItems()
        mockItemsRef.current = [newPost, ...all]
        toast.success(t('creator.dash.content.toast_posted'), { description: t('creator.demo.mock_action') })
        void load()
        return
      }
      await createPost({ content: text, type, isPremium })
      toast.success(t('creator.dash.content.toast_posted'))
      void load()
    } catch {
      toast.error(t('creator.dash.content.toast_error'))
    } finally {
      setPosting(false)
    }
  }

  const onDelete = async (item: DashboardContentItem) => {
    const tp = typeOf(item)
    try {
      if (mock) {
        const all = getMockItems().filter((it) => it.id !== item.id)
        mockItemsRef.current = all
        toast.success(t('creator.dash.content.toast_deleted'), { description: t('creator.demo.mock_action') })
        void load()
        return
      }
      if (tp === 'article') await apiClient.deleteArticle(item.id)
      else await deletePost(item.id)
      toast.success(t('creator.dash.content.toast_deleted'))
      void load()
    } catch {
      toast.error(t('creator.dash.content.toast_error'))
    }
  }

  const filtered = search.trim()
    ? items.filter((it) => titleOf(it).toLowerCase().includes(search.toLowerCase()))
    : items

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  return (
    <div className="space-y-6">
      <CreatorPageHeader
        title={t('creator.dash.content.title')}
        actions={
          <Button className="w-full rounded-xl text-primary-foreground sm:w-auto" onClick={() => navigate('/articles/new')}>
            {t('creator.dash.content.new_article')}
          </Button>
        }
      />

      <CreatorComposeCard
        onPost={onPost}
        onWriteArticle={() => navigate('/articles/new')}
        loading={posting}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Tabs
          value={tab}
          onValueChange={(v) => {
            setTab(v as Tab)
            setPage(1)
            setSearch('')
          }}
        >
          <TabsList className="h-auto flex-wrap justify-start rounded-xl bg-muted/60 p-1">
            {(['all', 'article', 'post'] as const).map((k) => (
              <TabsTrigger key={k} value={k} className="rounded-lg px-4 py-2 text-sm">
                {t(`creator.dash.content.tab_${k}`)}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <Input
          className="max-w-md rounded-xl"
          placeholder={t('creator.dash.content.search_ph')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border">
        <AnimatedTabPanel tabKey={tab} direction={contentTabSlideDir} className="min-w-0">
          <div className="min-w-[640px]">
            <div
              className="grid border-b border-border bg-muted/40 px-4 py-2 text-xs font-semibold text-muted-foreground"
              style={{ gridTemplateColumns: '1fr 88px 88px 100px 72px 120px' }}
            >
              <span>{t('creator.dash.content.col_title')}</span>
              <span>{t('creator.dash.content.col_type')}</span>
              <span>{t('creator.dash.content.col_status')}</span>
              <span>{t('creator.dash.content.col_date')}</span>
              <span>{t('creator.dash.content.col_views')}</span>
              <span>{t('creator.dash.content.col_actions')}</span>
            </div>
            {loading ? (
              <div className="space-y-2 p-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full rounded-xl" />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <p className="p-10 text-center text-sm text-muted-foreground">
                {search ? t('creator.dash.content.empty_search') : t('creator.dash.common.empty')}
              </p>
            ) : (
              filtered.map((item) => {
                const tp = typeOf(item)
                const st = statusOf(item)
                return (
                  <div
                    key={item.id}
                    className={cn(
                      'grid items-center border-b border-border px-4 py-3 text-sm last:border-b-0',
                    )}
                    style={{ gridTemplateColumns: '1fr 88px 88px 100px 72px 120px' }}
                  >
                    <button
                      type="button"
                      className={cn(
                        'truncate text-left font-medium',
                        tp === 'article' ? 'text-primary hover:underline' : 'text-foreground',
                      )}
                      onClick={() => tp === 'article' && navigate(`/articles/${item.id}`)}
                    >
                      {titleOf(item) || t('creator.dash.common.untitled')}
                    </button>
                    <span className="text-xs">
                      <span
                        className={cn(
                          'rounded-lg px-2 py-0.5 font-ui font-semibold',
                          tp === 'article' ? 'bg-primary/10 text-primary' : 'bg-muted text-foreground',
                        )}
                      >
                        {tp === 'article' ? t('creator.dash.content.type_article') : t('creator.dash.content.type_post')}
                      </span>
                    </span>
                    <span className="text-xs">
                      <span
                        className={cn(
                          'rounded-lg px-2 py-0.5 font-medium',
                          st === 'published' ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400' : 'bg-amber-500/10 text-amber-800 dark:text-amber-300',
                        )}
                      >
                        {st === 'published' ? t('creator.dash.content.status_published') : t('creator.dash.content.status_draft')}
                      </span>
                    </span>
                    <span className="text-xs text-muted-foreground">{(item.created_at || '').slice(0, 10)}</span>
                    <span className="text-xs text-muted-foreground">{viewsOf(item).toLocaleString()}</span>
                    <div className="flex flex-wrap gap-1">
                      {tp === 'article' ? (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 rounded-lg px-2 text-xs"
                          onClick={() => navigate(`/articles/${item.id}/edit`)}
                        >
                          {t('creator.dash.content.edit')}
                        </Button>
                      ) : null}
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 rounded-lg px-2 text-xs text-destructive"
                        onClick={() => void onDelete(item)}
                      >
                        {t('creator.dash.content.delete')}
                      </Button>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </AnimatedTabPanel>
      </div>

      {!search && totalPages > 1 ? (
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            className="rounded-xl"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            {t('creator.dash.common.prev')}
          </Button>
          <span className="text-sm text-muted-foreground">
            {page} / {totalPages}
          </span>
          <Button
            variant="outline"
            className="rounded-xl"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            {t('creator.dash.common.next')}
          </Button>
        </div>
      ) : null}
    </div>
  )
}
