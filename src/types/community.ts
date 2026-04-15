/** 与 techubpro / 后端社区接口对齐的类型 */

export interface CommunityUser {
  id: string
  username: string
  avatar: string
  role: 'free' | 'pro' | 'vip'
  followers: number
  points: number
  circles: number
  is_following?: boolean
}

export type CommunityPostType = 'alpha' | 'signal' | 'analysis' | 'discussion' | 'news'

export interface CommunityPost {
  id: string
  author: CommunityUser
  content: string
  type: CommunityPostType
  created_at: string
  likes: number
  comments: number
  is_liked: boolean
  is_premium: boolean
  tags?: string[]
}

export interface CommunityComment {
  id: string
  author: CommunityUser
  content: string
  created_at: string
  likes: number
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
}

export interface RecommendedUser {
  id: string
  username: string
  avatar: string | null
  followers_count: number
  is_following: boolean
}
