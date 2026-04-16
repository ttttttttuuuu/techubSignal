/**
 * KOL 圈接口 — 路径与 techubpro `apiClient` 一致（VITE_API_URL 指向后端 /api）。
 */
import { apiJsonFetch } from '@/lib/apiRequest'
import type { KolSummary, KolTrack, PaginatedKols } from '@/types/kol'
import type { KolArticleItem, KolPostItem, PaginatedList } from '@/types/kolContent'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  return apiJsonFetch<T>(path, init, { lenientBody: true })
}

export async function getKolCategories(): Promise<KolTrack[]> {
  const raw = await request<{ id: string; name: string; slug: string }[] | unknown>('/kol/categories')
  const list = Array.isArray(raw) ? raw : []
  return list.map((c) => ({ id: c.slug ?? c.id, label: c.name, emoji: '' }))
}

export async function getKols(params?: {
  page?: number
  limit?: number
  categories?: string
}): Promise<PaginatedKols> {
  const q = new URLSearchParams()
  if (params?.page != null) q.set('page', String(params.page))
  if (params?.limit != null) q.set('limit', String(params.limit))
  if (params?.categories) q.set('categories', params.categories)
  const qs = q.toString()
  return request<PaginatedKols>(`/kols${qs ? `?${qs}` : ''}`)
}

export async function getKol(kolId: string): Promise<KolSummary> {
  return request<KolSummary>(`/kols/${kolId}`)
}

/** GET /kols/:id/posts — 与 DateForge `ListKOLPosts` / techubpro `getKOLPosts` 一致 */
export async function getKolPosts(
  kolId: string,
  params?: { page?: number; limit?: number; tab?: string; type?: string },
): Promise<PaginatedList<KolPostItem>> {
  const q = new URLSearchParams()
  if (params?.page != null) q.set('page', String(params.page))
  if (params?.limit != null) q.set('limit', String(params.limit))
  if (params?.tab) q.set('tab', params.tab)
  if (params?.type) q.set('type', params.type)
  const qs = q.toString()
  return request<PaginatedList<KolPostItem>>(`/kols/${kolId}/posts${qs ? `?${qs}` : ''}`)
}

/** GET /kols/:id/articles — 与 DateForge `ListKOLArticles` / techubpro `getKOLArticles` 一致 */
export async function getKolArticles(
  kolId: string,
  params?: { page?: number; limit?: number; q?: string },
): Promise<PaginatedList<KolArticleItem>> {
  const q = new URLSearchParams()
  if (params?.page != null) q.set('page', String(params.page))
  if (params?.limit != null) q.set('limit', String(params.limit))
  if (params?.q) q.set('q', params.q)
  const qs = q.toString()
  return request<PaginatedList<KolArticleItem>>(`/kols/${kolId}/articles${qs ? `?${qs}` : ''}`)
}

export async function followUser(userId: string): Promise<void> {
  await request(`/users/${encodeURIComponent(userId)}/follow`, { method: 'POST', body: '{}' })
}

export async function unfollowUser(userId: string): Promise<void> {
  await request(`/users/${encodeURIComponent(userId)}/follow`, { method: 'DELETE' })
}

export async function subscribeKol(
  kolId: string,
  plan: 'monthly' | 'quarterly' | 'yearly' = 'monthly',
): Promise<{ subscribed: boolean; plan?: string; expires_at?: string }> {
  return request(`/kols/${encodeURIComponent(kolId)}/subscribe`, {
    method: 'POST',
    body: JSON.stringify({ plan }),
  })
}
