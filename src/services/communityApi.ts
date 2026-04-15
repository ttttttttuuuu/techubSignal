/**
 * 社区 API：与 techubpro `apiClient` 同路径、同 unwrap 规则，基址为 VITE_API_URL。
 */
import type {
  CommunityComment,
  CommunityPost,
  CommunityUser,
  PaginatedResponse,
  RecommendedUser,
} from '@/types/community'
import i18n from '@/i18n/config'

const baseUrl = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || '/api'
const apiKey = (import.meta.env.VITE_API_KEY as string | undefined) || ''

function acceptLanguageHeader(): string {
  const lng = i18n.language || 'zh-CN'
  if (lng === 'zh-HK') return 'zh-HK, zh-TW;q=0.9, en;q=0.8'
  if (lng.startsWith('zh')) return 'zh-CN, zh;q=0.9, en;q=0.8'
  return 'en-US, en;q=0.9'
}

function authHeaders(): HeadersInit {
  const token = typeof localStorage !== 'undefined' ? localStorage.getItem('auth_token') : null
  const h: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept-Language': acceptLanguageHeader(),
  }
  if (token) h.Authorization = `Bearer ${token}`
  if (apiKey) h['X-API-Key'] = apiKey
  return h
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function unwrap<T>(raw: any): T {
  if (raw && typeof raw === 'object' && 'code' in raw && 'data' in raw && raw.code !== undefined) {
    return (raw.data !== null && raw.data !== undefined ? raw.data : raw) as T
  }
  return raw as T
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${baseUrl}${path.startsWith('/') ? path : `/${path}`}`, {
    ...init,
    headers: { ...authHeaders(), ...(init?.headers || {}) },
  })
  const text = await res.text()
  let json: unknown = {}
  try {
    json = text ? JSON.parse(text) : {}
  } catch {
    throw new Error(`Invalid JSON (${res.status})`)
  }
  if (!res.ok) {
    const msg = (json as { message?: string })?.message || res.statusText
    throw new Error(msg || `HTTP ${res.status}`)
  }
  return unwrap<T>(json)
}

function normalizeUser(raw: unknown): CommunityUser {
  if (!raw || typeof raw !== 'object') {
    return { id: '', username: '—', avatar: '', role: 'free', followers: 0, points: 0, circles: 0 }
  }
  const r = raw as Record<string, unknown>
  return {
    id: String(r.id ?? ''),
    username: String(r.username ?? ''),
    avatar: String(r.avatar ?? ''),
    role: (r.role as CommunityUser['role']) || 'free',
    followers: Number(r.followers ?? 0),
    points: Number(r.points ?? 0),
    circles: Number(r.circles ?? 0),
    is_following: r.is_following as boolean | undefined,
  }
}

function normalizePost(raw: unknown): CommunityPost {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const author = normalizeUser(r.author)
  const liked = Boolean(r.is_liked ?? r.isLiked)
  return {
    id: String(r.id ?? ''),
    author,
    content: String(r.content ?? ''),
    type: (r.type as CommunityPost['type']) || 'discussion',
    created_at: String(r.created_at ?? new Date().toISOString()),
    likes: Number(r.likes ?? 0),
    comments: Number(r.comments ?? 0),
    is_liked: liked,
    is_premium: Boolean(r.is_premium ?? r.isPremium),
    tags: Array.isArray(r.tags) ? (r.tags as string[]) : undefined,
  }
}

function normalizeComment(raw: unknown): CommunityComment {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  return {
    id: String(r.id ?? ''),
    author: normalizeUser(r.author),
    content: String(r.content ?? ''),
    created_at: String(r.created_at ?? ''),
    likes: Number(r.likes ?? 0),
  }
}

const q = (p: Record<string, string | number | undefined>) =>
  new URLSearchParams(
    Object.entries(p)
      .filter(([, v]) => v !== undefined && v !== '')
      .map(([k, v]) => [k, String(v)])
  ).toString()

export async function getCurrentUser(): Promise<CommunityUser> {
  const data = await request<unknown>('/auth/me', { method: 'GET' })
  return normalizeUser(data)
}

export async function getPosts(
  params: { page?: number; limit?: number; tab?: string; type?: string }
): Promise<PaginatedResponse<CommunityPost>> {
  const qs = q({ page: params.page ?? 1, limit: params.limit ?? 20, tab: params.tab, type: params.type })
  const raw = await request<unknown>(`/posts?${qs}`, { method: 'GET' })
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const list = Array.isArray(o.data) ? o.data.map(normalizePost) : []
  return {
    data: list,
    total: Number(o.total ?? list.length),
    page: Number(o.page ?? 1),
    limit: Number(o.limit ?? 20),
  }
}

export async function getUserPosts(
  userId: string,
  params: { page?: number; limit?: number; tab?: string; type?: string }
): Promise<PaginatedResponse<CommunityPost>> {
  const qs = q({ page: params.page ?? 1, limit: params.limit ?? 20, tab: params.tab, type: params.type })
  const raw = await request<unknown>(`/users/${encodeURIComponent(userId)}/posts?${qs}`, { method: 'GET' })
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const list = Array.isArray(o.data) ? o.data.map(normalizePost) : []
  return {
    data: list,
    total: Number(o.total ?? list.length),
    page: Number(o.page ?? 1),
    limit: Number(o.limit ?? 20),
  }
}

export async function createPost(body: {
  content: string
  type: string
  isPremium?: boolean
}): Promise<CommunityPost> {
  const raw = await request<unknown>('/posts', {
    method: 'POST',
    body: JSON.stringify(body),
  })
  return normalizePost(raw)
}

export async function likePost(postId: string): Promise<CommunityPost> {
  const raw = await request<unknown>(`/posts/${encodeURIComponent(postId)}/like`, { method: 'POST' })
  return normalizePost(raw)
}

export async function unlikePost(postId: string): Promise<CommunityPost> {
  const raw = await request<unknown>(`/posts/${encodeURIComponent(postId)}/unlike`, { method: 'POST' })
  return normalizePost(raw)
}

export async function favoritePost(postId: string): Promise<{ favorited: boolean }> {
  return request(`/posts/${encodeURIComponent(postId)}/favorite`, { method: 'POST' })
}

export async function unfavoritePost(postId: string): Promise<{ favorited: boolean }> {
  return request(`/posts/${encodeURIComponent(postId)}/favorite`, { method: 'DELETE' })
}

export async function searchPosts(
  qstr: string,
  params?: { type?: string; page?: number; limit?: number }
): Promise<PaginatedResponse<CommunityPost>> {
  const qs = q({
    q: qstr.trim(),
    page: params?.page ?? 1,
    limit: params?.limit ?? 20,
    type: params?.type,
  })
  const raw = await request<unknown>(`/posts/search?${qs}`, { method: 'GET' })
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const list = Array.isArray(o.data) ? o.data.map(normalizePost) : []
  return {
    data: list,
    total: Number(o.total ?? list.length),
    page: Number(o.page ?? 1),
    limit: Number(o.limit ?? 20),
  }
}

export async function getRecommendedUsers(): Promise<RecommendedUser[]> {
  const raw = await request<unknown>('/users/recommended', { method: 'GET' })
  if (!Array.isArray(raw)) return []
  return raw.map((row) => {
    const r = row as Record<string, unknown>
    return {
      id: String(r.id ?? ''),
      username: String(r.username ?? ''),
      avatar: (r.avatar as string | null) ?? null,
      followers_count: Number(r.followers_count ?? r.followers ?? 0),
      is_following: Boolean(r.is_following ?? r.isFollowing),
    }
  })
}

export async function followUser(userId: string): Promise<void> {
  await request(`/users/${encodeURIComponent(userId)}/follow`, { method: 'POST' })
}

export async function unfollowUser(userId: string): Promise<void> {
  await request(`/users/${encodeURIComponent(userId)}/follow`, { method: 'DELETE' })
}

export async function getComments(
  postId: string,
  params: { page?: number; limit?: number }
): Promise<PaginatedResponse<CommunityComment>> {
  const qs = q({ page: params.page ?? 1, limit: params.limit ?? 20 })
  const raw = await request<unknown>(
    `/posts/${encodeURIComponent(postId)}/comments?${qs}`,
    { method: 'GET' }
  )
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const list = Array.isArray(o.data) ? o.data.map(normalizeComment) : []
  return {
    data: list,
    total: Number(o.total ?? list.length),
    page: Number(o.page ?? 1),
    limit: Number(o.limit ?? 20),
  }
}

export async function createComment(
  postId: string,
  body: { content: string; parentId?: string }
): Promise<CommunityComment> {
  const raw = await request<unknown>(`/posts/${encodeURIComponent(postId)}/comments`, {
    method: 'POST',
    body: JSON.stringify(body),
  })
  return normalizeComment(raw)
}

export async function likeComment(
  postId: string,
  commentId: string
): Promise<{ liked: boolean }> {
  return request(`/posts/${encodeURIComponent(postId)}/comments/${encodeURIComponent(commentId)}/like`, {
    method: 'POST',
  })
}

export async function unlikeComment(
  postId: string,
  commentId: string
): Promise<{ liked: boolean }> {
  return request(`/posts/${encodeURIComponent(postId)}/comments/${encodeURIComponent(commentId)}/like`, {
    method: 'DELETE',
  })
}
