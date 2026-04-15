import * as React from 'react'
import { cn } from '@/lib/utils'

export type StarBorderProps = {
  as?: React.ElementType
  className?: string
  children?: React.ReactNode
} & Omit<React.HTMLAttributes<HTMLElement>, 'as'>

/**
 * 推荐档：单层细荧光边 + 轻微底部光晕（对齐常见定价页中间卡）。
 */
function StarBorder({ as, className = '', children, ...rest }: StarBorderProps) {
  const Component = as || 'div'

  return (
    <Component
      className={cn(
        'w-full rounded-3xl ring-1 ring-[var(--th-primary)] ring-offset-0',
        'shadow-[0_20px_50px_-12px_rgba(255,90,18,0.16)]',
        className,
      )}
      {...rest}
    >
      {children}
    </Component>
  )
}

export default StarBorder
