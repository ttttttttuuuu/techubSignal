/**
 * 个人资料展示 / 保存 — 后端就绪后在此对接真实接口。
 * 当前页面逻辑：优先读本地；保存时写本地并尝试调用下方方法（未实现则静默跳过）。
 */

export interface AccountDisplayProfilePayload {
  displayName: string
  /** 公网 URL 或本地 `data:image/...;base64,...` */
  avatarUrl: string
}

/** TODO: GET /account/profile 或合并进 /auth/me */
export async function fetchAccountProfileFromApi(): Promise<AccountDisplayProfilePayload | null> {
  await Promise.resolve()
  return null
}

/** TODO: PUT /account/profile，Content-Type multipart 或 JSON */
export async function saveAccountProfileToApi(payload: AccountDisplayProfilePayload): Promise<void> {
  void payload
  await Promise.resolve()
}
