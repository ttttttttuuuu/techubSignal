/**
 * KOL 圈接口 — 路径与 techubpro `apiClient` 一致（VITE_API_URL 指向后端 /api）。
 */
import type { KolSummary, KolTrack, PaginatedKols } from '@/types/kol'
import type { KolArticleItem, KolPostItem, PaginatedList } from '@/types/kolContent'
import { getAcceptLanguageHeader } from '@/lib/acceptLanguage'

const baseUrl = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || '/api'
const apiKey = (import.meta.env.VITE_API_KEY as string | undefined) || ''

function authHeaders(): HeadersInit {
  const token = typeof localStorage !== 'undefined' ? localStorage.getItem('auth_token') : null
  const h: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept-Language': getAcceptLanguageHeader(),
  }
  if (apiKey) h['X-API-Key'] = apiKey
  if (token) h.Authorization = `Bearer ${token}`
  return h
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function unwrapPayload(raw: any): any {
  if (raw && typeof raw === 'object' && 'code' in raw && 'data' in raw && raw.code !== undefined) {
    return raw.data !== null && raw.data !== undefined ? raw.data : raw
  }
  return raw
}

async function parseJson(res: Response): Promise<unknown> {
  const text = await res.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${baseUrl}${path.startsWith('/') ? path : `/${path}`}`, {
    ...init,
    headers: { ...authHeaders(), ...(init?.headers || {}) },
  })
  const body = (await parseJson(res)) as unknown
  if (!res.ok) {
    const msg =
      typeof body === 'object' && body !== null && 'message' in body
        ? String((body as { message: string }).message)
        : res.statusText
    throw new Error(msg || `HTTP ${res.status}`)
  }
  return unwrapPayload(body) as T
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
  await request(`/users/${userId}/follow`, { method: 'POST', body: '{}' })
}

export async function unfollowUser(userId: string): Promise<void> {
  await request(`/users/${userId}/follow`, { method: 'DELETE' })
}

export async function subscribeKol(
  kolId: string,
  plan: 'monthly' | 'quarterly' | 'yearly' = 'monthly',
): Promise<{ subscribed: boolean; plan?: string; expires_at?: string }> {
  return request(`/kols/${kolId}/subscribe`, {
    method: 'POST',
    body: JSON.stringify({ plan }),
  })
}
