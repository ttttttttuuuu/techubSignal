import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type AppBootLoadingProps = {
  /** 为 false 时触发淡出 */
  active: boolean
  /** 页面名称，居中展示 */
  title: string
  /** 副标题（路由切换提示或 Meme 同步文案等） */
  subtitle: string
  /** fixed：全屏路由过渡；absolute：嵌入父级 relative 容器（如 Meme 图库） */
  position?: 'fixed' | 'absolute'
  className?: string
  /** 底部可点击区域（如「开发中」页的返回首页）；absolute 时父层为 pointer-events-none，此处会恢复点击 */
  footer?: ReactNode
}

/**
 * 全站统一的启动/路由过渡动效（由 Meme 图库启动层抽取）。
 */
export function AppBootLoading({
  active,
  title,
  subtitle,
  position = 'fixed',
  className,
  footer,
}: AppBootLoadingProps) {
  const pos =
    position === 'fixed'
      ? 'fixed inset-0 z-[100] flex flex-col items-center justify-center'
      : 'absolute inset-0 z-[22] flex flex-col items-center justify-center'

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        pos,
        position === 'absolute' && 'pointer-events-none',
        'gap-8 bg-background/88 px-6 backdrop-blur-md transition-opacity duration-500 ease-out motion-reduce:transition-none',
        active ? 'opacity-100' : 'opacity-0',
        position === 'fixed' && !active && 'pointer-events-none',
        className,
      )}
      aria-hidden={!active}
    >
      <div className="relative flex h-32 w-32 items-center justify-center">
        <div
          className="meme-boot-ring absolute inset-0 rounded-[28px] border-2 border-dashed border-primary/35"
          aria-hidden
        />
        <div
          className="meme-boot-ring meme-boot-ring--rev absolute inset-4 rounded-2xl border border-primary/55"
          aria-hidden
        />
        <div className="pointer-events-none max-w-[12rem] text-center font-display text-lg font-bold leading-tight tracking-tight text-foreground md:text-xl">
          {title}
        </div>
      </div>
      <p className="max-w-md text-pretty text-center text-[11px] font-medium uppercase leading-relaxed tracking-[0.26em] text-muted-foreground">
        {subtitle}
      </p>
      {footer ? <div className="pointer-events-auto mt-6">{footer}</div> : null}
    </div>
  )
}
