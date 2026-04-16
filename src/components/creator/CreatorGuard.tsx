import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthUser } from '@/hooks/useAuthUser'
import { getCreatorApplication } from '@/services/creatorDashboardApi'
import { loadCreatorDemoStore } from '@/lib/creatorDemo'
import { Skeleton } from '@/components/ui/skeleton'

/**
 * 真实环境：已登录且（`is_creator` 或审核已通过）。
 * 演示：未登录但 session 中已通过「模拟审核」时也可进入控制台。
 */
export function CreatorGuard() {
  const { user, loading } = useAuthUser()
  const location = useLocation()
  const [checked, setChecked] = useState(false)
  const [allowed, setAllowed] = useState(false)

  useEffect(() => {
    if (loading) return

    const demoApproved = loadCreatorDemoStore().application?.status === 'approved'

    if (!user) {
      queueMicrotask(() => {
        setAllowed(demoApproved)
        setChecked(true)
      })
      return
    }

    if (user.is_creator) {
      queueMicrotask(() => {
        setAllowed(true)
        setChecked(true)
      })
      return
    }

    let cancelled = false
    getCreatorApplication()
      .then((app) => {
        if (cancelled) return
        queueMicrotask(() => {
          setAllowed(app?.status === 'approved' || demoApproved)
          setChecked(true)
        })
      })
      .catch(() => {
        if (cancelled) return
        queueMicrotask(() => {
          setAllowed(demoApproved)
          setChecked(true)
        })
      })

    return () => {
      cancelled = true
    }
  }, [loading, user])

  if (loading || !checked) {
    return (
      <div className="flex min-h-[50vh] flex-col gap-4 p-6">
        <Skeleton className="h-8 w-48 rounded-xl" />
        <Skeleton className="h-32 w-full max-w-2xl rounded-xl" />
        <Skeleton className="h-32 w-full max-w-2xl rounded-xl" />
      </div>
    )
  }

  if (!user && !loadCreatorDemoStore().application) {
    return <Navigate to="/creator/apply" replace state={{ from: `${location.pathname}${location.search}` }} />
  }

  if (!allowed) {
    return <Navigate to="/creator/apply" replace />
  }

  return <Outlet />
}
