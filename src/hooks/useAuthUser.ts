import { useCallback, useEffect, useState } from 'react'
import { getCurrentUser } from '@/services/communityApi'
import type { CommunityUser } from '@/types/community'

export function useAuthUser() {
  const [user, setUser] = useState<CommunityUser | null>(null)
  const [loading, setLoading] = useState(true)

  const reload = useCallback(() => {
    const token = typeof localStorage !== 'undefined' ? localStorage.getItem('auth_token') : null
    if (!token) {
      setUser(null)
      setLoading(false)
      return
    }
    setLoading(true)
    getCurrentUser()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const id = window.setTimeout(() => reload(), 0)
    return () => window.clearTimeout(id)
  }, [reload])

  return { user, loading, reload, setUser }
}
