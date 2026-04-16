/**
 * 与 techubpro `apiClient` 对齐的子集：文章 CRUD、文档导入、行情热力图、信号列表。
 * 使用 fetch + 与 communityApi 一致的鉴权与 unwrap（见 `@/lib/apiRequest`）。
 */
import { apiJsonFetch, apiMultipartFetch } from '@/lib/apiRequest'
import type {
  Article,
  ArticleBlock,
  PaginatedResponse,
  PaginationParams,
  Signal,
} from '@/types/article'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeArticle(raw: any): Article {
  const { author, author_avatar, author_id, ...rest } = raw
  return {
    tags: [],
    comments: 0,
    views: 0,
    likes: 0,
    ...rest,
    author:
      typeof author === 'object' && author !== null
        ? author
        : {
            id: author_id || '',
            username: author || '',
            avatar: author_avatar || '',
            role: 'free',
            followers: 0,
            points: 0,
            circles: 0,
          },
  } as Article
}

export interface CoinHeatmapAPI {
  symbol: string
  name: string
  price: number
  change_24h: number
  volume_24h: number
  market_cap: number
  high_24h: number
  low_24h: number
  volume_ratio: number
  volatility: number
  heat_score: number
  rank: number
  source: string
  updated_at: string
}

export interface CoinHeatmapDetailAPI extends CoinHeatmapAPI {
  ai_analysis: string
  generated_at?: string
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  return apiJsonFetch<T>(path, init)
}

export const apiClient = {
  async getArticle(id: string): Promise<Article> {
    const raw = await request<unknown>(`/articles/${id}`)
    return normalizeArticle(raw)
  },

  async createArticle(data: {
    title: string
    blocks: ArticleBlock[]
    tags: string[]
    status: 'draft' | 'published'
    cover_image?: string
    summary?: string
  }): Promise<Article> {
    const raw = await request<unknown>('/articles', {
      method: 'POST',
      body: JSON.stringify(data),
    })
    return normalizeArticle(raw)
  },

  async updateArticle(
    id: string,
    data: Partial<{
      title: string
      blocks: ArticleBlock[]
      tags: string[]
      status: 'draft' | 'published'
      cover_image?: string
      summary?: string
      published_at?: string
    }>,
  ): Promise<Article> {
    const raw = await request<unknown>(`/articles/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
    return normalizeArticle(raw)
  },

  async importDocument(file: File): Promise<{
    title: string
    summary: string
    blocks: { id: string; type: string; access: string; attrs: Record<string, unknown>; content?: string }[]
  }> {
    const formData = new FormData()
    formData.append('file', file)
    return apiMultipartFetch(`/articles/import-document`, formData)
  },

  async getHeatmap(params?: { sort?: string; limit?: number }): Promise<CoinHeatmapAPI[]> {
    const q = new URLSearchParams()
    if (params?.sort) q.set('sort', params.sort)
    if (params?.limit != null) q.set('limit', String(params.limit))
    const qs = q.toString()
    const data = await request<CoinHeatmapAPI[]>(`/market/heatmap${qs ? `?${qs}` : ''}`)
    return data ?? []
  },

  async getHeatmapDetail(symbol: string): Promise<CoinHeatmapDetailAPI | null> {
    const data = await request<CoinHeatmapDetailAPI | null>(`/market/heatmap/${encodeURIComponent(symbol)}`)
    return data ?? null
  },

  async getSignals(params?: PaginationParams): Promise<PaginatedResponse<Signal>> {
    const q = new URLSearchParams()
    if (params?.page) q.set('page', String(params.page))
    if (params?.limit) q.set('limit', String(params.limit))
    const qs = q.toString()
    return request<PaginatedResponse<Signal>>(`/signals${qs ? `?${qs}` : ''}`)
  },

  async unlockArticle(id: string): Promise<Article> {
    const raw = await request<unknown>(`/articles/${id}/unlock`, { method: 'POST' })
    return normalizeArticle(raw)
  },

  async deleteArticle(id: string): Promise<void> {
    await request<unknown>(`/articles/${id}`, { method: 'DELETE' })
  },
}
