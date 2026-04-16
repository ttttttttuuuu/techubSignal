import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { CreatorPageHeader } from '@/components/creator/CreatorPageHeader'
import { useAuthUser } from '@/hooks/useAuthUser'
import { getMockSubscribers, isCreatorDashboardMock } from '@/lib/creatorDemo'
import { getKOLSubscribers } from '@/services/creatorDashboardApi'
import type { CreatorSubscriberRow } from '@/types/creator'
const PAGE_SIZE = 10

const GRADIENTS = [
  'linear-gradient(135deg,#ff5a12,#e04e10)',
  'linear-gradient(135deg,#3b82f6,#8b5cf6)',
  'linear-gradient(135deg,#10b981,#3b82f6)',
  'linear-gradient(135deg,#8b5cf6,#ec4899)',
]

export default function CreatorSubscribersPage() {
  const { t } = useTranslation()
  const { user } = useAuthUser()
  const mock = isCreatorDashboardMock(user?.is_creator)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [rows, setRows] = useState<CreatorSubscriberRow[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let c = false
    ;(async () => {
      setLoading(true)
      if (mock) {
        if (!c) {
          const { data, total } = getMockSubscribers()
          const start = (page - 1) * PAGE_SIZE
          setRows(data.slice(start, start + PAGE_SIZE))
          setTotal(total)
          setLoading(false)
        }
        return
      }
      try {
        const res = await getKOLSubscribers({ page, limit: PAGE_SIZE })
        if (c) return
        setRows(res.data)
        setTotal(res.total)
      } catch {
        if (!c) {
          setRows([])
          setTotal(0)
        }
      } finally {
        if (!c) setLoading(false)
      }
    })()
    return () => {
      c = true
    }
  }, [page, mock])

  const filtered = useMemo(() => {
    if (!search.trim()) return rows
    return rows.filter((r) => r.username.toLowerCase().includes(search.toLowerCase()))
  }, [rows, search])

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  return (
    <div className="space-y-6">
      <CreatorPageHeader
        title={
          <>
            {t('creator.dash.subscribers.title')}
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              {t('creator.dash.subscribers.count', { n: total })}
            </span>
          </>
        }
        actions={
          <Input
            className="max-w-xs rounded-xl"
            placeholder={t('creator.dash.subscribers.search_ph')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        }
      />

      <div className="rounded-2xl border border-border">
        {loading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full rounded-xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <p className="p-10 text-center text-sm text-muted-foreground">
            {search ? t('creator.dash.subscribers.empty_search') : t('creator.dash.common.empty')}
          </p>
        ) : (
          <ul>
            {filtered.map((sub, i) => (
              <li
                key={sub.id}
                className="flex items-center gap-3 border-b border-border px-4 py-3 last:border-b-0"
              >
                {sub.avatar ? (
                  <img
                    src={sub.avatar}
                    alt=""
                    className="h-10 w-10 shrink-0 rounded-xl object-cover"
                  />
                ) : (
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white"
                    style={{ background: GRADIENTS[i % GRADIENTS.length] }}
                  >
                    {sub.username.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="font-medium text-foreground">{sub.username}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {!search && totalPages > 1 ? (
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            className="rounded-xl"
            disabled={page <= 1}
            onClick={() => {
              setPage((p) => p - 1)
              setSearch('')
            }}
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
            onClick={() => {
              setPage((p) => p + 1)
              setSearch('')
            }}
          >
            {t('creator.dash.common.next')}
          </Button>
        </div>
      ) : null}
    </div>
  )
}
