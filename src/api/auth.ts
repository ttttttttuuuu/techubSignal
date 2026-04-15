/**
 * 登录 / 注册 API（占位）。
 * 接入后端时替换为真实 fetch，并保持返回类型一致。
 */

export type AuthSuccess = { ok: true; token: string }
export type AuthFailure = { ok: false; error: string }
export type AuthResult = AuthSuccess | AuthFailure

export type RegisterPayload = {
  email: string
  verificationCode: string
  password: string
  inviteCode: string
}

/** 延迟模拟网络请求 */
function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
}

/** 邮箱 + 密码登录 */
export async function loginWithPassword(email: string, password: string): Promise<AuthResult> {
  await delay(400)
  // TODO: POST /api/auth/login { email, password }
  if (!email.trim() || !password) {
    return { ok: false, error: 'invalid_credentials' }
  }
  return { ok: true, token: 'stub-token-password' }
}

/** 邮箱 + 验证码登录 */
export async function loginWithOtp(email: string, code: string): Promise<AuthResult> {
  await delay(400)
  // TODO: POST /api/auth/login/otp { email, code }
  if (!email.trim() || code.length < 6) {
    return { ok: false, error: 'invalid_credentials' }
  }
  return { ok: true, token: 'stub-token-otp' }
}

/** 注册 */
export async function registerAccount(payload: RegisterPayload): Promise<AuthResult> {
  await delay(500)
  const { email, verificationCode, password } = payload
  if (!email.trim() || verificationCode.length < 6 || !password) {
    return { ok: false, error: 'invalid_payload' }
  }
  // TODO: POST /api/auth/register — payload.inviteCode 可为空
  return { ok: true, token: 'stub-token-register' }
}

/** 发送邮箱验证码（注册 / 登录场景由后端区分） */
export async function sendEmailVerificationCode(
  email: string,
  scene: 'register' | 'login',
): Promise<{ ok: boolean; error?: string }> {
  await delay(300)
  void scene
  // TODO: POST /api/auth/send-code { email, scene }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return { ok: false, error: 'invalid_email' }
  }
  return { ok: true }
}
