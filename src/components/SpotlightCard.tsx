import React, { useRef, useState } from 'react'
import { cn } from '@/lib/utils'

interface Position {
  x: number
  y: number
}

export interface SpotlightCardProps extends React.PropsWithChildren {
  className?: string
  spotlightColor?: string
}

/**
 * 亮色磨砂卡片 + 鼠标追光；边框/阴影对齐 KOL Mac 卡（`KolMacProfileCard`）的苹果质感。
 */
const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
  spotlightColor = 'rgba(255, 90, 18, 0.1)'
}) => {
  const divRef = useRef<HTMLDivElement>(null)
  const [isFocused, setIsFocused] = useState(false)
  const [position, setPosition] = useState<Position>({ x: 0, y: 0 })
  const [opacity, setOpacity] = useState(0)

  const handleMouseMove: React.MouseEventHandler<HTMLDivElement> = (e) => {
    if (!divRef.current || isFocused) return
    const rect = divRef.current.getBoundingClientRect()
    setPosition({ x: e.clientX - rect.left, y: e.clientY - rect.top })
  }

  const handleFocus = () => {
    setIsFocused(true)
    setOpacity(0.55)
  }

  const handleBlur = () => {
    setIsFocused(false)
    setOpacity(0)
  }

  const handleMouseEnter = () => setOpacity(0.55)
  const handleMouseLeave = () => setOpacity(0)

  return (
    <div
      ref={divRef}
      tabIndex={0}
      onMouseMove={handleMouseMove}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={cn(
        'group relative overflow-hidden rounded-[20px] border border-white/55 bg-white/55 p-8 shadow-2xl ring-1 ring-black/[0.06]',
        'backdrop-blur-2xl outline-none transition-[box-shadow,border-color,transform] duration-300',
        'hover:border-primary/25 hover:shadow-[0_28px_60px_-12px_rgba(0,0,0,0.22)]',
        'focus-visible:ring-2 focus-visible:ring-black/10 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        'dark:border-white/10 dark:bg-zinc-900/55 dark:ring-white/[0.06] dark:hover:border-primary/30 dark:hover:shadow-[0_28px_60px_-12px_rgba(0,0,0,0.45)]',
        className
      )}
    >
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-500 ease-in-out"
        style={{
          opacity,
          background: `radial-gradient(circle at ${position.x}px ${position.y}px, ${spotlightColor}, transparent 78%)`
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  )
}

export default SpotlightCard
