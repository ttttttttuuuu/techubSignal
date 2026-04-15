import { useCallback, useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuthUser } from '@/hooks/useAuthUser'

/**
 * 与顶栏一致：存在 `auth_token` 或已拉到 `user` 视为已登录（见 Navbar）。
 * 未登录时跳转到 `/login`，并带上 `state.from` 供登录成功后返回。
 */
export function useRequireAuth() {
  const { user } = useAuthUser()
  const navigate = useNavigate()
  const location = useLocation()

  const isLoggedIn = useMemo(() => {
    if (typeof localStorage === 'undefined') return !!user
    return !!user || !!localStorage.getItem('auth_token')
  }, [user])

  /** @returns 已登录为 true；未登录则已发起跳转，返回 false */
  const ensureLoggedIn = useCallback((): boolean => {
    const token = typeof localStorage !== 'undefined' ? localStorage.getItem('auth_token') : null
    if (user || token) return true
    navigate('/login', {
      state: { from: `${location.pathname}${location.search}` },
    })
    return false
  }, [user, navigate, location.pathname, location.search])

  return { isLoggedIn, ensureLoggedIn }
}
