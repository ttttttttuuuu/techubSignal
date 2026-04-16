import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type CreatorPageHeaderProps = {
  title: ReactNode
  subtitle?: ReactNode
  /** 标题右侧操作区（筛选、按钮等） */
  actions?: ReactNode
  className?: string
}

/**
 * Creator 仪表盘子页统一页头：标题 + 可选副标题 + 可选右侧操作。
 */
export function CreatorPageHeader({ title, subtitle, actions, className }: CreatorPageHeaderProps) {
  const hasActions = actions != null

  return (
    <div
      className={cn(
        hasActions ? 'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between' : undefined,
        className,
      )}
    >
      <div className="min-w-0 space-y-1">
        <h1 className="font-display text-2xl font-bold text-foreground">{title}</h1>
        {subtitle ? <p className="text-sm text-muted-foreground">{subtitle}</p> : null}
      </div>
      {hasActions ? <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center">{actions}</div> : null}
    </div>
  )
}
