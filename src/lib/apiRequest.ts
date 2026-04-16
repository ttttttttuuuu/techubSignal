/**
 * 统一 API 基址、鉴权头、unwrap 与 JSON fetch，供 community / creator / kol / article client 复用。
 */
import { getAcceptLanguageHeader } from '@/lib/acceptLanguage'

export function getApiBaseUrl(): string {
  return (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || '/api'
}

export function getApiKey(): string {
  return (import.meta.env.VITE_API_KEY as string | undefined) || ''
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function unwrapApiPayload<T>(raw: any): T {
  if (raw && typeof raw === 'object' && 'code' in raw && 'data' in raw && raw.code !== undefined) {
    return (raw.data !== null && raw.data !== undefined ? raw.data : raw) as T
  }
  return raw as T
}

/** JSON 请求：含 Content-Type、Accept、Accept-Language、Bearer、X-API-Key */
export function buildJsonAuthHeaders(): HeadersInit {
  const token = typeof localStorage !== 'undefined' ? localStorage.getItem('auth_token') : null
  const apiKey = getApiKey()
  const h: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'Accept-Language': getAcceptLanguageHeader(),
  }
  if (token) h.Authorization = `Bearer ${token}`
  if (apiKey) h['X-API-Key'] = apiKey
  return h
}

/** multipart：不设 Content-Type，由浏览器带 boundary */
export function buildMultipartAuthHeaders(): HeadersInit {
  const token = typeof localStorage !== 'undefined' ? localStorage.getItem('auth_token') : null
  const apiKey = getApiKey()
  const h: Record<string, string> = {
    Accept: 'application/json',
    'Accept-Language': getAcceptLanguageHeader(),
  }
  if (token) h.Authorization = `Bearer ${token}`
  if (apiKey) h['X-API-Key'] = apiKey
  return h
}

function resolveUrl(path: string): string {
  const baseUrl = getApiBaseUrl()
  return `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`
}

function parseJsonBody(text: string, lenient: boolean): unknown {
  if (!text) return lenient ? null : {}
  try {
    return JSON.parse(text)
  } catch {
    if (lenient) return text
    throw new Error('Invalid JSON')
  }
}

export type ApiJsonFetchOptions = {
  /** 为 true 时非 JSON 响应体返回原始字符串（与 kolHubApi 历史行为一致） */
  lenientBody?: boolean
}

/**
 * 标准 JSON API：严格解析；失败时抛出带 status 的 Error。
 */
export async function apiJsonFetch<T>(
  path: string,
  init?: RequestInit,
  options?: ApiJsonFetchOptions,
): Promise<T> {
  const lenient = options?.lenientBody === true
  const res = await fetch(resolveUrl(path), {
    ...init,
    headers: { ...buildJsonAuthHeaders(), ...(init?.headers || {}) },
  })
  const text = await res.text()
  let json: unknown
  try {
    json = parseJsonBody(text, lenient)
  } catch {
    throw new Error(`Invalid JSON (${res.status})`)
  }
  if (!res.ok) {
    const msg =
      typeof json === 'object' && json !== null && 'message' in json
        ? String((json as { message: string }).message)
        : typeof json === 'string'
          ? json
          : res.statusText
    throw new Error(msg || `HTTP ${res.status}`)
  }
  return unwrapApiPayload<T>(json)
}

export async function apiMultipartFetch<T>(path: string, formData: FormData): Promise<T> {
  const res = await fetch(resolveUrl(path), {
    method: 'POST',
    headers: buildMultipartAuthHeaders(),
    body: formData,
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
  return unwrapApiPayload<T>(json)
}
