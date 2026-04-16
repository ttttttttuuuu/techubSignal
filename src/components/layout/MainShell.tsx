import { useCallback, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { Navbar } from '@/components/layout/Navbar'
import { MobileSidebarDrawer } from '@/components/layout/MobileSidebarDrawer'

export type MainShellProps = {
  children: ReactNode
  /** 合并到根容器（如订阅页背景色、社区页 safe-area padding） */
  className?: string
}

/**
 * 带顶栏 + 移动端侧栏抽屉的主站外壳；桌面侧栏由各页自行决定是否展示。
 */
export function MainShell({ children, className }: MainShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const closeDrawer = useCallback(() => setMobileMenuOpen(false), [])

  return (
    <div
      className={cn(
        'flex min-h-screen flex-col bg-background font-body selection:bg-primary/20',
        className,
      )}
    >
      <Navbar onMenuClick={() => setMobileMenuOpen(true)} />
      <MobileSidebarDrawer open={mobileMenuOpen} onClose={closeDrawer} />
      {children}
    </div>
  )
}
