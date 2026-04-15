import * as React from 'react'
import { cn } from '@/lib/utils'

type FluoroAnimatedBorderProps = {
  children: React.ReactNode
  className?: string
}

/**
 * 中间推荐档：2px 荧光橙渐变描边 + 闪烁动画，内层白底接 ReflectiveCard。
 */
export function FluoroAnimatedBorder({ children, className }: FluoroAnimatedBorderProps) {
  return (
    <div className={cn('relative flex min-h-0 flex-1 flex-col rounded-3xl p-[2px]', className)}>
      <div
        className="fluoro-border-flash pointer-events-none absolute inset-0 rounded-3xl bg-[linear-gradient(135deg,#ff5a12_0%,#ffb896_45%,#ff7a3d_100%)]"
        aria-hidden
      />
      <div className="relative z-10 flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-[22px] bg-white">
        {children}
      </div>
    </div>
  )
}
