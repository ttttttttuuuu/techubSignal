import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'framer-motion'
import { XIcon } from 'lucide-animated'
import { useLocation } from 'react-router-dom'
import { AppLink } from '@/components/layout/RouteTransition'
import { Button } from '@/components/ui/button'
import { Sidebar } from '@/components/layout/Sidebar'
import { cn } from '@/lib/utils'

export type MobileSidebarDrawerProps = {
  open: boolean
  onClose: () => void
}

/**
 * 全站统一的移动端侧栏抽屉（遮罩 + 滑入 + Sidebar）。
 * 路由变化时自动收起，避免与 AppLink 重复手写 onClose。
 */
export function MobileSidebarDrawer({ open, onClose }: MobileSidebarDrawerProps) {
  const { t } = useTranslation()
  const { pathname } = useLocation()

  useEffect(() => {
    onClose()
  }, [pathname, onClose])

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="mobile-sidebar-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm md:hidden"
            aria-hidden
          />
          <motion.div
            key="mobile-sidebar-panel"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 left-0 z-[60] flex w-[min(100vw-2.5rem,18rem)] max-w-[18rem] flex-col bg-card shadow-2xl md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label={t('nav.signal_center')}
          >
            <div className="flex items-start justify-between gap-2 border-b border-border p-4">
              <AppLink
                to="/"
                routeTitle={t('nav.all_signals')}
                scrollTopOnSamePath
                onClick={onClose}
                className={cn(
                  'flex min-w-0 flex-1 items-start gap-2 rounded-lg font-display font-bold outline-none',
                  'text-base leading-tight sm:text-lg',
                )}
              >
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
                  T
                </div>
                <span className="min-w-0 break-words text-pretty [overflow-wrap:anywhere]">
                  Techub<span className="text-primary">Signal</span>
                </span>
              </AppLink>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="mt-0.5 h-11 min-h-11 w-11 min-w-11 shrink-0 rounded-xl"
                aria-label={t('common.close')}
              >
                <XIcon size={20} className="text-muted-foreground" />
              </Button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <Sidebar />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
