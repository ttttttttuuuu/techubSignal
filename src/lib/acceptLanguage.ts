import i18n from '@/i18n/config'

/** 与 techubpro `getAcceptLanguageHeader` 一致，供 DateForge Lang 中间件解析 */
export function getAcceptLanguageHeader(): string {
  const lng = i18n.language || 'zh-CN'
  if (lng.startsWith('en')) return 'en-US,en;q=0.9,zh-CN;q=0.5'
  if (lng === 'zh-HK' || lng === 'zh-TW') return 'zh-HK,zh;q=0.9,en;q=0.5'
  return 'zh-CN,zh;q=0.9,en;q=0.5'
}
