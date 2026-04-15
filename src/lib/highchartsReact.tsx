import type { ComponentType } from 'react'
import type { HighchartsReactProps } from 'highcharts-react-official'
import * as HighchartsReactModule from 'highcharts-react-official'

/**
 * `memo(forwardRef(...))` 在运行时是带 `$$typeof` 的对象，不是 `function`。
 * Vite 下默认导出还可能再包一层 `{ default, HighchartsReact }`。
 */
function isRenderableComponentType(x: unknown): x is ComponentType<HighchartsReactProps> {
  if (typeof x === 'function') return true
  if (x !== null && typeof x === 'object' && '$$typeof' in x) {
    return true
  }
  return false
}

function resolveHighchartsReact(): ComponentType<HighchartsReactProps> {
  const n = HighchartsReactModule as Record<string, unknown>
  const tries: unknown[] = [n.HighchartsReact, n.default]

  const d = n.default
  if (d !== null && typeof d === 'object') {
    const inner = d as Record<string, unknown>
    if ('HighchartsReact' in inner) tries.push(inner.HighchartsReact)
    if ('default' in inner) tries.push(inner.default)
  }

  for (const c of tries) {
    if (isRenderableComponentType(c)) return c
  }

  throw new Error('[highchartsReact] Could not resolve HighchartsReact component from highcharts-react-official')
}

export const HighchartsReact = resolveHighchartsReact()
