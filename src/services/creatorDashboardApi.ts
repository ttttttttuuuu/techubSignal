/**
 * 创作者申请 + KOL 控制台接口 — 路径与 techubpro `apiClient` 一致（VITE_API_URL）。
 */
import { apiJsonFetch } from '@/lib/apiRequest'
import type {
  CreatorApplication,
  CreatorApplyRequest,
  CreatorSubscriberRow,
  DashboardArticle,
  DashboardContentItem,
  DashboardPost,
  KOLDashboardStats,
  PaginatedCreatorResponse,
} from '@/types/creator'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  return apiJsonFetch<T>(path, init)
}

/** 与 techubpro `unwrapContentItems` 一致 */
export function unwrapDashboardContent(data: unknown[]): DashboardContentItem[] {
  if (!Array.isArray(data)) return []
  return data.map((item: unknown) => {
    const o = item as Record<string, unknown>
    if (o.kind === 'post' && o.post) return o.post as DashboardPost
    if (o.kind === 'article' && o.article) return o.article as DashboardArticle
    return item as DashboardContentItem
  })
}

export async function getCreatorApplication(): Promise<CreatorApplication | null> {
  try {
    return await request<CreatorApplication>('/creator/application', { method: 'GET' })
  } catch {
    return null
  }
}

export async function applyCreator(data: CreatorApplyRequest): Promise<CreatorApplication> {
  return request<CreatorApplication>('/creator/apply', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function updateCreatorApplication(data: CreatorApplyRequest): Promise<CreatorApplication> {
  return request<CreatorApplication>('/creator/application', {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export async function getKOLDashboardStats(): Promise<KOLDashboardStats> {
  return request<KOLDashboardStats>('/kol/dashboard/stats', { method: 'GET' })
}

export async function getKOLDashboardContent(params?: {
  type?: string
  status?: string
  page?: number
  limit?: number
}): Promise<PaginatedCreatorResponse<DashboardContentItem>> {
  const q = new URLSearchParams()
  if (params?.type) q.set('type', params.type)
  if (params?.status) q.set('status', params.status)
  if (params?.page != null) q.set('page', String(params.page))
  if (params?.limit != null) q.set('limit', String(params.limit))
  const qs = q.toString()
  const raw = await request<Record<string, unknown>>(`/kol/dashboard/content${qs ? `?${qs}` : ''}`, {
    method: 'GET',
  })
  const list = Array.isArray(raw.data) ? unwrapDashboardContent(raw.data as unknown[]) : []
  return {
    data: list,
    total: Number(raw.total ?? list.length),
    page: Number(raw.page ?? 1),
    limit: Number(raw.limit ?? 20),
  }
}

export async function getKOLSubscribers(params?: {
  page?: number
  limit?: number
}): Promise<PaginatedCreatorResponse<CreatorSubscriberRow>> {
  const q = new URLSearchParams()
  if (params?.page != null) q.set('page', String(params.page))
  if (params?.limit != null) q.set('limit', String(params.limit))
  const qs = q.toString()
  const raw = await request<Record<string, unknown>>(`/kol/dashboard/subscribers${qs ? `?${qs}` : ''}`, {
    method: 'GET',
  })
  const rows = Array.isArray(raw.data) ? raw.data : []
  const data: CreatorSubscriberRow[] = rows.map((r: unknown) => {
    const o = r as Record<string, unknown>
    return {
      id: String(o.id ?? ''),
      username: String(o.username ?? ''),
      avatar: (o.avatar as string | null | undefined) ?? null,
    }
  })
  return {
    data,
    total: Number(raw.total ?? data.length),
    page: Number(raw.page ?? 1),
    limit: Number(raw.limit ?? 10),
  }
}

export async function getKOLAnalytics(
  range?: '7d' | '30d' | '90d',
): Promise<{
  views: { date: string; count: number }[]
  engagement: { date: string; rate: number }[]
  subscribers: { date: string; count: number }[]
}> {
  const q = range ? `?range=${encodeURIComponent(range)}` : ''
  return request(`/kol/dashboard/analytics${q}`, { method: 'GET' })
}

export async function updateKOLProfile(data: {
  circle_price?: number
  price_quarterly?: number
  price_yearly?: number
  bio?: string
}): Promise<void> {
  await request('/kol/dashboard/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}
