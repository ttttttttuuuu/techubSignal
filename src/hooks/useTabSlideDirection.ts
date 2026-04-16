import { useLayoutEffect, useRef, useState } from 'react'

/**
 * 根据 tab 在 order 中的前后顺序返回滑动方向：向右切换为 +1，向左为 -1。
 */
export function useTabSlideDirection<T extends string>(value: T, order: readonly T[]): number {
  const prevRef = useRef(value)
  const [direction, setDirection] = useState(1)

  useLayoutEffect(() => {
    const prev = prevRef.current
    if (prev === value) return
    const pi = order.indexOf(prev)
    const ni = order.indexOf(value)
    if (pi >= 0 && ni >= 0) {
      setDirection(ni > pi ? 1 : ni < pi ? -1 : 1)
    }
    prevRef.current = value
  }, [value, order])

  return direction
}
