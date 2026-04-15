import i18n from '@/i18n/config'

/** 后端返回的中文类目名 → i18n key；未命中则原样显示 */
const KOL_CATEGORY_MAP: Record<string, string> = {
  公链: 'kol.cat_public_chain',
  链上: 'kol.cat_onchain_tag',
  量化: 'kol.cat_quant_tag',
  预测市场: 'kol.cat_prediction_tag',
}

export function localizeKolCategoryLabel(raw: string): string {
  const key = KOL_CATEGORY_MAP[raw.trim()]
  if (key) return i18n.t(key)
  return raw
}
