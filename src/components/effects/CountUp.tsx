import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

export interface CountUpProps {
  from?: number
  to: number
  duration?: number
  delay?: number
  separator?: string
  direction?: 'up' | 'down'
  className?: string
  formatDisplay?: (n: number) => string
  integerPad?: number
}

function formatValue(
  n: number,
  separator: string | undefined,
  formatDisplay: CountUpProps['formatDisplay'],
  integerPad: number | undefined,
): string {
  if (formatDisplay) return formatDisplay(n)
  const rounded = Math.round(n)
  if (integerPad != null) return String(rounded).padStart(integerPad, '0')
  if (separator) return rounded.toLocaleString('en-US')
  return String(rounded)
}

export default function CountUp({
  from = 0,
  to,
  duration = 1,
  delay = 0,
  separator = ',',
  className,
  formatDisplay,
  integerPad,
}: CountUpProps) {
  const [value, setValue] = useState(from)
  const rafRef = useRef(0)
  const startTimeRef = useRef<number | null>(null)

  useEffect(() => {
    setValue(from)
    startTimeRef.current = null
    const delayMs = Math.max(0, delay * 1000)
    const durationMs = Math.max(0.05, duration) * 1000

    const startTimeout = window.setTimeout(() => {
      const tick = (now: number) => {
        if (startTimeRef.current === null) startTimeRef.current = now
        const elapsed = now - startTimeRef.current
        const t = Math.min(1, elapsed / durationMs)
        const eased = 1 - (1 - t) ** 3
        const v = from + (to - from) * eased
        setValue(v)
        if (t < 1) {
          rafRef.current = requestAnimationFrame(tick)
        } else {
          setValue(to)
        }
      }
      rafRef.current = requestAnimationFrame(tick)
    }, delayMs)

    return () => {
      window.clearTimeout(startTimeout)
      cancelAnimationFrame(rafRef.current)
      startTimeRef.current = null
    }
  }, [from, to, duration, delay])

  return (
    <span className={cn('tabular-nums', className)}>{formatValue(value, separator, formatDisplay, integerPad)}</span>
  )
}
