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
import { apiJsonFetch } from '@/lib/apiRequest'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  return apiJsonFetch<T>(path, init)
}

/** 并发挂载时合并为单次 /auth/me，避免瀑布重复请求 */
let getCurrentUserPending: Promise<CommunityUser> | null = null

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
    is_creator: r.is_creator as boolean | undefined,
    creator_specialties: Array.isArray(r.creator_specialties)
      ? (r.creator_specialties as string[])
      : undefined,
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
  if (getCurrentUserPending) return getCurrentUserPending
  getCurrentUserPending = request<unknown>('/auth/me', { method: 'GET' })
    .then(normalizeUser)
    .finally(() => {
      getCurrentUserPending = null
    })
  return getCurrentUserPending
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

export async function deletePost(postId: string): Promise<void> {
  await request(`/posts/${encodeURIComponent(postId)}`, { method: 'DELETE' })
}

export async function updateUser(
  userId: string,
  data: Partial<{
    username: string
    avatar: string
    creator_specialties: string[]
  }>,
): Promise<unknown> {
  return request(`/users/${encodeURIComponent(userId)}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}
