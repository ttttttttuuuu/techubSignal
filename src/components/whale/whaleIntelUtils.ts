import type { WhaleChain } from '@/types/whaleIntel'

export function chainRingClass(chain: WhaleChain): string {
  const map: Record<WhaleChain, string> = {
    ETH: 'bg-sky-500 shadow-[0_0_0_2px_rgba(14,165,233,0.25)]',
    BTC: 'bg-amber-500 shadow-[0_0_0_2px_rgba(245,158,11,0.25)]',
    SOL: 'bg-violet-500 shadow-[0_0_0_2px_rgba(139,92,246,0.25)]',
    ARB: 'bg-blue-600 shadow-[0_0_0_2px_rgba(37,99,235,0.25)]',
    BASE: 'bg-blue-500 shadow-[0_0_0_2px_rgba(59,130,246,0.25)]',
  }
  return map[chain]
}

export function formatRelativeShort(iso: string, locale: string): string {
  const then = new Date(iso).getTime()
  const diffSec = Math.round((then - Date.now()) / 1000)
  const loc = locale.startsWith('zh') ? 'zh-CN' : locale === 'zh-HK' ? 'zh-Hant' : 'en'
  try {
    const rtf = new Intl.RelativeTimeFormat(loc, { numeric: 'auto' })
    if (diffSec > -90) return rtf.format(diffSec, 'second')
    const diffMin = Math.round(diffSec / 60)
    if (diffMin > -120) return rtf.format(diffMin, 'minute')
    const diffHr = Math.round(diffMin / 60)
    if (diffHr > -48) return rtf.format(diffHr, 'hour')
    const diffDay = Math.round(diffHr / 24)
    return rtf.format(diffDay, 'day')
  } catch {
    return new Date(iso).toLocaleString(locale)
  }
}

export function tokenDotClass(sym: string): string {
  const c = sym.charCodeAt(0) + (sym.charCodeAt(1) ?? 0)
  const palette = [
    'bg-sky-500',
    'bg-violet-500',
    'bg-amber-500',
    'bg-emerald-500',
    'bg-rose-500',
    'bg-primary',
  ]
  return palette[c % palette.length] ?? 'bg-primary'
}
