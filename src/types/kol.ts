/** KOL 圈 / 观点页 — 与 techubpro 后端字段对齐 */

export interface KolCategoryRef {
  id: string
  name: string
  slug: string
}

export interface KolSummary {
  id: string
  user_id?: string
  name: string
  avatar: string
  description: string
  followers: number
  subscribers: number
  price: number
  price_quarterly?: number
  price_yearly?: number
  is_online: boolean
  badge: 'gold' | 'blue' | 'green'
  is_following?: boolean
  is_subscribed?: boolean
  subscription_plan?: string
  subscription_expires_at?: string
  categories?: KolCategoryRef[]
  members?: number
  win_rate?: number
  return_30d?: number
}

export interface KolTrack {
  id: string
  label: string
  emoji?: string
}

export interface PaginatedKols {
  data: KolSummary[]
  total: number
  page: number
  limit: number
}
