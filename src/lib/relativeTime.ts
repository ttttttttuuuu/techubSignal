/** 相对时间：按语言返回简短文案 */
export function formatRelativeTime(iso: string, lng: string): string {
  const t = new Date(iso).getTime()
  if (Number.isNaN(t)) return '—'
  const diff = Date.now() - t
  const m = Math.floor(diff / 60000)
  const isEn = lng.startsWith('en')
  const isHK = lng === 'zh-HK'

  if (m < 1) {
    if (isEn) return 'just now'
    if (isHK) return '剛剛'
    return '刚刚'
  }
  if (m < 60) {
    if (isEn) return `${m}m ago`
    if (isHK) return `${m} 分鐘前`
    return `${m} 分钟前`
  }
  const h = Math.floor(m / 60)
  if (h < 24) {
    if (isEn) return `${h}h ago`
    if (isHK) return `${h} 小時前`
    return `${h} 小时前`
  }
  const d = Math.floor(h / 24)
  if (isEn) return `${d}d ago`
  if (isHK) return `${d} 天前`
  return `${d} 天前`
}
