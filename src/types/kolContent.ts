/** KOL 详情页列表项 — 与 DateForge / techubpro 返回字段宽松对齐 */

export interface KolPostItem {
  id: string
  content: string
  type?: string
  created_at: string
  likes?: number
  comments?: number
  is_liked?: boolean
  is_premium?: boolean
  author?: {
    id?: string
    username?: string
    avatar?: string
  }
}

export interface KolArticleItem {
  id: string
  title: string
  summary?: string
  cover_image?: string
  views?: number
  likes?: number
  published_at?: string
  created_at?: string
  read_time?: string | number
  is_premium?: boolean
  tags?: string[]
}

export interface PaginatedList<T> {
  data: T[]
  total: number
  page: number
  limit: number
}
