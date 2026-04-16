import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  forwardRef,
  type MouseEvent,
} from 'react'
import { flushSync } from 'react-dom'
import { Link, useLocation, useNavigate, type LinkProps } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AppBootLoading } from '@/components/layout/AppBootLoading'

/* Provider 与 AppLink / useNavWithTransition 同文件，避免循环依赖与重复上下文 */

function linkTargetToString(to: LinkProps['to']): string {
  if (typeof to === 'string') return to
  if (typeof to === 'object' && to !== null) {
    const o = to as { pathname?: string; search?: string; hash?: string }
    return `${o.pathname ?? ''}${o.search ?? ''}${o.hash ?? ''}`
  }
  return '/'
}

type Pending = { to: string; title: string; startedAt: number }

type RouteTransitionContextValue = {
  beginRouteTransition: (to: string, title: string) => void
}

const RouteTransitionContext = createContext<RouteTransitionContextValue | null>(null)

function useRouteTransitionContext() {
  const ctx = useContext(RouteTransitionContext)
  if (!ctx) {
    throw new Error('RouteTransition hooks must be used within RouteTransitionProvider')
  }
  return ctx
}

export function RouteTransitionProvider({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation()
  const { t } = useTranslation()
  const [pending, setPending] = useState<Pending | null>(null)

  const beginRouteTransition = useCallback((to: string, title: string) => {
    if (to === pathname) return
    setPending({ to, title, startedAt: performance.now() })
  }, [pathname])

  useLayoutEffect(() => {
    if (!pending) return
    if (pathname !== pending.to) return
    const elapsed = performance.now() - pending.startedAt
    const minMs = pending.to === '/meme' ? 160 : 280
    const wait = Math.max(0, minMs - elapsed)
    const id = window.setTimeout(() => setPending(null), wait)
    return () => window.clearTimeout(id)
  }, [pathname, pending])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  const subtitle =
    pending?.to === '/meme' ? t('nav.meme_gallery_boot') : t('nav.route_switching')

  const value = useMemo(() => ({ beginRouteTransition }), [beginRouteTransition])

  return (
    <RouteTransitionContext.Provider value={value}>
      {pending ? (
        <AppBootLoading
          position="fixed"
          active
          title={pending.title}
          subtitle={subtitle}
          className="z-[100]"
        />
      ) : null}
      {children}
    </RouteTransitionContext.Provider>
  )
}

export type AppLinkProps = LinkProps & {
  /** 路由过渡层中间展示的页面名（已翻译文案） */
  routeTitle: string
  /** 与当前路径相同时仍滚动到页面顶部（用于 Logo 回首页） */
  scrollTopOnSamePath?: boolean
}

export const AppLink = forwardRef<HTMLAnchorElement, AppLinkProps>(function AppLink(
  { to, routeTitle, onClick, scrollTopOnSamePath, className, children, ...rest },
  ref,
) {
  const { pathname } = useLocation()
  const { beginRouteTransition } = useRouteTransitionContext()

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented) return
    if (e.button !== 0) return
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const dest = linkTargetToString(to)
    if (!dest) return
    if (dest === pathname) {
      if (scrollTopOnSamePath) {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
      return
    }
    flushSync(() => beginRouteTransition(dest, routeTitle))
  }

  return (
    <Link ref={ref} to={to} className={className} onClick={handleClick} {...rest}>
      {children}
    </Link>
  )
})

/** 编程式导航时与 AppLink 一致的路由过渡（需已在 Provider 内） */
export function useNavWithTransition() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { beginRouteTransition } = useRouteTransitionContext()

  return useCallback(
    (to: string, title: string) => {
      if (to === pathname) return
      flushSync(() => beginRouteTransition(to, title))
      navigate(to)
    },
    [beginRouteTransition, navigate, pathname],
  )
}
