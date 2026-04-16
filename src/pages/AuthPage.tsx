import { useCallback, useEffect, useMemo, useState } from 'react'
import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router-dom'
import { REGEXP_ONLY_DIGITS_AND_CHARS } from 'input-otp'
import { toast } from 'sonner'
import {
  loginWithOtp,
  loginWithPassword,
  registerAccount,
  sendEmailVerificationCode,
} from '@/api/auth'
import { TermsOfServiceDialog } from '@/components/auth/TermsOfServiceDialog'
import { AppLink } from '@/components/layout/RouteTransition'
import { Navbar } from '@/components/layout/Navbar'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { cn } from '@/lib/utils'
import { LockOpenIcon, UserRoundPlusIcon } from 'lucide-animated'

const PAGE_BG = 'bg-[#faf9f6]'

const OTP_LEN = 6
const CODE_COOLDOWN_SEC = 60

const inputClass =
  'h-11 min-h-11 w-full rounded-xl border-neutral-200 bg-white px-3 text-base placeholder:text-neutral-400'

function isValidEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
}

function isValidPasswordRule(v: string) {
  return v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v)
}

/** 登录/注册成功后仅允许站内相对路径回跳，防止开放重定向 */
function getPostAuthPath(state: unknown): string {
  const from =
    typeof state === 'object' && state !== null && 'from' in state
      ? (state as { from?: unknown }).from
      : undefined
  if (typeof from !== 'string' || !from.startsWith('/')) return '/'
  if (from.startsWith('//') || from.includes('://')) return '/'
  return from
}

function AuthHeroImage({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'relative hidden min-h-0 w-full items-center justify-center p-6 lg:flex lg:h-full',
        /* 与配图融为一体的暖色过渡，避免与画面割裂 */
        'bg-gradient-to-br from-[#fffbf8] via-[#faf4ee] to-[#f2e8e0]',
        className,
      )}
    >
      <img
        src="/techub_signal_final.png"
        alt=""
        className="max-h-full max-w-full object-contain object-center"
        loading="lazy"
      />
    </div>
  )
}

export default function AuthPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const postAuthPath = useMemo(() => getPostAuthPath(location.state), [location.state])

  const [termsOpen, setTermsOpen] = useState(false)
  const [view, setView] = useState<'login' | 'register'>('login')

  const [loginMode, setLoginMode] = useState<'password' | 'otp'>('password')
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginOtp, setLoginOtp] = useState('')

  const [regEmail, setRegEmail] = useState('')
  const [regOtp, setRegOtp] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [regPassword2, setRegPassword2] = useState('')
  const [inviteCode, setInviteCode] = useState('')
  const [agreeTerms, setAgreeTerms] = useState(false)

  const [loginCodeCooldown, setLoginCodeCooldown] = useState(0)
  const [registerCodeCooldown, setRegisterCodeCooldown] = useState(0)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (loginCodeCooldown <= 0) return
    const id = window.setTimeout(() => setLoginCodeCooldown((c) => Math.max(0, c - 1)), 1000)
    return () => window.clearTimeout(id)
  }, [loginCodeCooldown])

  useEffect(() => {
    if (registerCodeCooldown <= 0) return
    const id = window.setTimeout(() => setRegisterCodeCooldown((c) => Math.max(0, c - 1)), 1000)
    return () => window.clearTimeout(id)
  }, [registerCodeCooldown])

  const otpSlots = useMemo(
    () => Array.from({ length: OTP_LEN }, (_, i) => i),
    [],
  )

  const finishAuth = useCallback(
    (token: string) => {
      localStorage.setItem('auth_token', token)
      toast.success(t('auth_page.toast_logged_in'))
      navigate(postAuthPath, { replace: true })
    },
    [navigate, t, postAuthPath],
  )

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isValidEmail(loginEmail)) {
      toast.error(t('auth_page.error_email'))
      return
    }
    if (loginMode === 'password') {
      if (!loginPassword) {
        toast.error(t('auth_page.error_password_required'))
        return
      }
    } else if (loginOtp.length < OTP_LEN) {
      toast.error(t('auth_page.error_otp_incomplete'))
      return
    }

    setSubmitting(true)
    try {
      const res =
        loginMode === 'password'
          ? await loginWithPassword(loginEmail.trim(), loginPassword)
          : await loginWithOtp(loginEmail.trim(), loginOtp)
      if (res.ok) {
        finishAuth(res.token)
      } else {
        toast.error(t('auth_page.error_generic'))
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleSendCode = async (scene: 'register' | 'login') => {
    const email = scene === 'register' ? regEmail : loginEmail
    if (!isValidEmail(email)) {
      toast.error(t('auth_page.error_email'))
      return
    }
    if (scene === 'login' && loginCodeCooldown > 0) return
    if (scene === 'register' && registerCodeCooldown > 0) return
    const r = await sendEmailVerificationCode(email.trim(), scene)
    if (r.ok) {
      toast.message(t('auth_page.code_sent'))
      if (scene === 'login') setLoginCodeCooldown(CODE_COOLDOWN_SEC)
      else setRegisterCodeCooldown(CODE_COOLDOWN_SEC)
    } else {
      toast.error(t('auth_page.error_email'))
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isValidEmail(regEmail)) {
      toast.error(t('auth_page.error_email'))
      return
    }
    if (regOtp.length < OTP_LEN) {
      toast.error(t('auth_page.error_otp_incomplete'))
      return
    }
    if (!isValidPasswordRule(regPassword)) {
      toast.error(t('auth_page.error_password_rule'))
      return
    }
    if (regPassword !== regPassword2) {
      toast.error(t('auth_page.error_password_mismatch'))
      return
    }
    if (!agreeTerms) {
      toast.error(t('auth_page.error_terms'))
      return
    }

    setSubmitting(true)
    try {
      const res = await registerAccount({
        email: regEmail.trim(),
        verificationCode: regOtp,
        password: regPassword,
        inviteCode: inviteCode.trim() || '',
      })
      if (res.ok) {
        localStorage.setItem('auth_token', res.token)
        toast.success(t('auth_page.success_register'))
        navigate(postAuthPath, { replace: true })
      } else {
        toast.error(t('auth_page.error_generic'))
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className={cn(
        'flex h-[100dvh] max-h-[100dvh] flex-col overflow-hidden font-body text-foreground selection:bg-primary/15',
        PAGE_BG,
      )}
    >
      <Navbar />

      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-2">
        <AuthHeroImage />

        <div className="flex min-h-0 flex-col bg-white lg:border-l lg:border-neutral-200/90">
          <div className="flex min-h-0 flex-1 flex-col justify-center overflow-y-auto px-5 py-6 sm:px-10 lg:px-12 lg:py-8">
            {view === 'login' ? (
              <LoginFormBody
                t={t}
                loginMode={loginMode}
                setLoginMode={setLoginMode}
                loginEmail={loginEmail}
                setLoginEmail={setLoginEmail}
                loginPassword={loginPassword}
                setLoginPassword={setLoginPassword}
                loginOtp={loginOtp}
                setLoginOtp={setLoginOtp}
                otpSlots={otpSlots}
                loginCodeCooldown={loginCodeCooldown}
                handleSendCode={handleSendCode}
                handleLogin={handleLogin}
                submitting={submitting}
                inputClass={inputClass}
                goRegister={() => setView('register')}
              />
            ) : (
              <RegisterFormBody
                t={t}
                regEmail={regEmail}
                setRegEmail={setRegEmail}
                regOtp={regOtp}
                setRegOtp={setRegOtp}
                regPassword={regPassword}
                setRegPassword={setRegPassword}
                regPassword2={regPassword2}
                setRegPassword2={setRegPassword2}
                inviteCode={inviteCode}
                setInviteCode={setInviteCode}
                agreeTerms={agreeTerms}
                setAgreeTerms={setAgreeTerms}
                otpSlots={otpSlots}
                registerCodeCooldown={registerCodeCooldown}
                handleSendCode={handleSendCode}
                handleRegister={handleRegister}
                submitting={submitting}
                inputClass={inputClass}
                goLogin={() => setView('login')}
                setTermsOpen={setTermsOpen}
              />
            )}
          </div>

          <div className="safe-area-p-bottom mb-5 shrink-0 border-t border-transparent py-2 text-center">
            <AppLink
              to="/"
              routeTitle={t('auth_page.back_home')}
              className="text-sm font-medium text-neutral-500 hover:text-primary hover:underline"
            >
              {t('auth_page.back_home')}
            </AppLink>
          </div>
        </div>
      </div>

      <TermsOfServiceDialog open={termsOpen} onOpenChange={setTermsOpen} />
    </div>
  )
}

function LoginFormBody({
  t,
  loginMode,
  setLoginMode,
  loginEmail,
  setLoginEmail,
  loginPassword,
  setLoginPassword,
  loginOtp,
  setLoginOtp,
  otpSlots,
  loginCodeCooldown,
  handleSendCode,
  handleLogin,
  submitting,
  inputClass,
  goRegister,
}: {
  t: TFunction
  loginMode: 'password' | 'otp'
  setLoginMode: (m: 'password' | 'otp') => void
  loginEmail: string
  setLoginEmail: (v: string) => void
  loginPassword: string
  setLoginPassword: (v: string) => void
  loginOtp: string
  setLoginOtp: (v: string) => void
  otpSlots: number[]
  loginCodeCooldown: number
  handleSendCode: (s: 'register' | 'login') => void
  handleLogin: (e: React.FormEvent) => void
  submitting: boolean
  inputClass: string
  goRegister: () => void
}) {
  return (
    <form
      onSubmit={handleLogin}
      className="mx-auto flex w-full max-w-[400px] flex-col gap-4 pb-2"
    >
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-neutral-950">
          {t('auth_page.page_title')}
        </h1>
        <p className="mt-1 text-sm text-neutral-500">{t('auth_page.page_subtitle_login')}</p>
      </div>

      <Input
        type="email"
        name="email"
        autoComplete="email"
        placeholder={t('auth_page.ph_email')}
        value={loginEmail}
        onChange={(e) => setLoginEmail(e.target.value)}
        className={inputClass}
      />

      {loginMode === 'password' ? (
        <Input
          type="password"
          name="password"
          autoComplete="current-password"
          placeholder={t('auth_page.ph_password')}
          value={loginPassword}
          onChange={(e) => setLoginPassword(e.target.value)}
          className={inputClass}
        />
      ) : (
        <div className="flex items-stretch gap-2">
          <InputOTP
            maxLength={OTP_LEN}
            pattern={REGEXP_ONLY_DIGITS_AND_CHARS}
            inputMode="text"
            value={loginOtp}
            onChange={setLoginOtp}
            containerClassName="min-h-11 min-w-0 flex-1 items-stretch justify-between gap-1 sm:gap-1.5"
            aria-label={t('auth_page.verification_code')}
          >
            <InputOTPGroup className="h-11 min-h-11 w-full gap-1 sm:gap-1.5">
              {otpSlots.map((i) => (
                <InputOTPSlot
                  key={i}
                  index={i}
                  className="h-11 min-h-11 min-w-0 flex-1 rounded-lg text-base first:rounded-l-lg last:rounded-r-lg"
                />
              ))}
            </InputOTPGroup>
          </InputOTP>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-11 min-h-11 shrink-0 self-stretch rounded-xl px-3 font-ui text-xs font-bold whitespace-nowrap sm:px-4"
            disabled={loginCodeCooldown > 0}
            onClick={() => void handleSendCode('login')}
          >
            {loginCodeCooldown > 0
              ? t('auth_page.get_code_cooldown', { seconds: loginCodeCooldown })
              : t('auth_page.get_code')}
          </Button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
        <button
          type="button"
          className="font-ui font-medium text-foreground underline-offset-2 hover:underline"
          onClick={() => setLoginMode(loginMode === 'password' ? 'otp' : 'password')}
        >
          {loginMode === 'password' ? t('auth_page.switch_to_otp') : t('auth_page.switch_to_password')}
        </button>
        <button
          type="button"
          className="font-ui font-semibold text-primary underline-offset-2 hover:text-primary-hover hover:underline"
          onClick={goRegister}
        >
          {t('auth_page.prompt_sign_up')}
        </button>
      </div>

      <Button
        type="submit"
        variant="authDark"
        size="auth"
        disabled={submitting}
        className="w-full font-ui"
      >
        {submitting ? (
          t('auth_page.submitting')
        ) : (
          <>
            <LockOpenIcon size={18} aria-hidden className="shrink-0 opacity-95" />
            {t('auth_page.submit_login')}
          </>
        )}
      </Button>
    </form>
  )
}

function RegisterFormBody({
  t,
  regEmail,
  setRegEmail,
  regOtp,
  setRegOtp,
  regPassword,
  setRegPassword,
  regPassword2,
  setRegPassword2,
  inviteCode,
  setInviteCode,
  agreeTerms,
  setAgreeTerms,
  otpSlots,
  registerCodeCooldown,
  handleSendCode,
  handleRegister,
  submitting,
  inputClass,
  goLogin,
  setTermsOpen,
}: {
  t: TFunction
  regEmail: string
  setRegEmail: (v: string) => void
  regOtp: string
  setRegOtp: (v: string) => void
  regPassword: string
  setRegPassword: (v: string) => void
  regPassword2: string
  setRegPassword2: (v: string) => void
  inviteCode: string
  setInviteCode: (v: string) => void
  agreeTerms: boolean
  setAgreeTerms: (v: boolean) => void
  otpSlots: number[]
  registerCodeCooldown: number
  handleSendCode: (s: 'register' | 'login') => void
  handleRegister: (e: React.FormEvent) => void
  submitting: boolean
  inputClass: string
  goLogin: () => void
  setTermsOpen: (v: boolean) => void
}) {
  return (
    <form
      onSubmit={handleRegister}
      className="mx-auto flex w-full max-w-[400px] flex-col gap-3.5 pb-2"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-neutral-950">
            {t('auth_page.register_title')}
          </h1>
          <p className="mt-1 text-sm text-neutral-500">{t('auth_page.page_subtitle_register')}</p>
        </div>
        <button
          type="button"
          className="shrink-0 pt-1 text-sm font-ui font-semibold text-primary hover:underline"
          onClick={goLogin}
        >
          {t('auth_page.prompt_sign_in')}
        </button>
      </div>

      <Input
        type="email"
        autoComplete="email"
        placeholder={t('auth_page.ph_email')}
        value={regEmail}
        onChange={(e) => setRegEmail(e.target.value)}
        className={inputClass}
      />

      <div className="flex items-stretch gap-2">
        <InputOTP
          maxLength={OTP_LEN}
          pattern={REGEXP_ONLY_DIGITS_AND_CHARS}
          inputMode="text"
          value={regOtp}
          onChange={setRegOtp}
          containerClassName="min-h-11 min-w-0 flex-1 items-stretch justify-between gap-1 sm:gap-1.5"
          aria-label={t('auth_page.verification_code')}
        >
          <InputOTPGroup className="h-11 min-h-11 w-full gap-1 sm:gap-1.5">
            {otpSlots.map((i) => (
              <InputOTPSlot
                key={i}
                index={i}
                className="h-11 min-h-11 min-w-0 flex-1 rounded-lg text-base first:rounded-l-lg last:rounded-r-lg"
              />
            ))}
          </InputOTPGroup>
        </InputOTP>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-11 min-h-11 shrink-0 self-stretch rounded-xl px-3 font-ui text-xs font-bold whitespace-nowrap sm:px-4"
          disabled={registerCodeCooldown > 0}
          onClick={() => void handleSendCode('register')}
        >
          {registerCodeCooldown > 0
            ? t('auth_page.get_code_cooldown', { seconds: registerCodeCooldown })
            : t('auth_page.get_code')}
        </Button>
      </div>

      <Input
        type="password"
        autoComplete="new-password"
        placeholder={t('auth_page.ph_password_reg')}
        value={regPassword}
        onChange={(e) => setRegPassword(e.target.value)}
        className={inputClass}
      />
      <p className="text-[11px] leading-snug text-neutral-400">{t('auth_page.password_hint_inline')}</p>

      <Input
        type="password"
        autoComplete="new-password"
        placeholder={t('auth_page.ph_confirm_password')}
        value={regPassword2}
        onChange={(e) => setRegPassword2(e.target.value)}
        className={inputClass}
      />

      <div>
        <Input
          placeholder={t('auth_page.ph_invite')}
          value={inviteCode}
          onChange={(e) => setInviteCode(e.target.value)}
          className={inputClass}
          autoCapitalize="characters"
        />
        <p className="mt-1 text-[11px] leading-snug text-neutral-400">{t('auth_page.invite_optional_note')}</p>
      </div>

      <div className="flex gap-2.5 rounded-xl border border-neutral-100 bg-neutral-50/90 px-3 py-2.5">
        <Checkbox
          id="terms"
          checked={agreeTerms}
          onCheckedChange={(v) => setAgreeTerms(v === true)}
          className="mt-0.5"
        />
        <label htmlFor="terms" className="text-[13px] leading-snug text-neutral-700">
          <span>{t('auth_page.agree_prefix')}</span>{' '}
          <button
            type="button"
            className="font-semibold text-primary underline-offset-2 hover:underline"
            onClick={() => setTermsOpen(true)}
          >
            {t('auth_page.terms_link')}
          </button>
        </label>
      </div>

      <Button
        type="submit"
        variant="authDark"
        size="auth"
        disabled={submitting}
        className="w-full font-ui"
      >
        {submitting ? (
          t('auth_page.submitting')
        ) : (
          <>
            <UserRoundPlusIcon size={18} aria-hidden className="shrink-0 opacity-95" />
            {t('auth_page.submit_register')}
          </>
        )}
      </Button>
    </form>
  )
}
