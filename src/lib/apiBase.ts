/** 与 `VITE_API_URL` 一致的后端基址（无尾部斜杠） */
export function apiBaseUrl(): string {
  return (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || '/api'
}
