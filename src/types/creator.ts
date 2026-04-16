/** 与 techubpro 创作者申请 / KOL 控制台类型对齐 */

export type CreatorApplicationStatus = 'pending' | 'approved' | 'rejected'

export interface CreatorApplication {
  id: string
  user_id: string
  display_name: string
  avatar_url?: string
  bio?: string
  specialties: string[]
  categories?: { id: string; name: string; slug: string; sort_order: number }[]
  social_twitter?: string
  social_other?: string
  portfolio_url?: string
  portfolio_desc?: string
  status: CreatorApplicationStatus
  reject_reason?: string
  reviewed_at?: string
  created_at: string
}

export interface CreatorApplyRequest {
  display_name: string
  avatar_url?: string
  bio?: string
  specialties: string[]
  category_ids?: string[]
  social_twitter?: string
  social_other?: string
  portfolio_url?: string
  portfolio_desc?: string
}

export interface KOLDashboardStats {
  subscribers: number
  total_views: number
  total_likes: number
  earnings: number
  articles_count: number
  posts_count: number
  subscriber_growth: { date: string; count: number }[]
  views_trend: { date: string; count: number }[]
  /** 圈子简介（techubpro 控制台设置用 `stats.description`） */
  description?: string
  price?: number
  price_quarterly?: number
  price_yearly?: number
}

/** 控制台内容列表 — 文章或动态 */
export interface DashboardPost {
  id: string
  content: string
  type?: string
  created_at: string
  likes?: number
}

export interface DashboardArticle {
  id: string
  title: string
  status?: 'draft' | 'published'
  views?: number
  created_at: string
  likes?: number
  content?: string
}

export type DashboardContentItem = DashboardPost | DashboardArticle

export interface CreatorSubscriberRow {
  id: string
  username: string
  avatar?: string | null
}

export interface PaginatedCreatorResponse<T> {
  data: T[]
  total: number
  page?: number
  limit?: number
}
