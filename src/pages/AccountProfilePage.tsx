import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { ScanFaceIcon } from 'lucide-animated'
import { toast } from 'sonner'
import { Navbar } from '@/components/layout/Navbar'
import SpotlightCard from '@/components/SpotlightCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuthUser } from '@/hooks/useAuthUser'
import { useRequireAuth } from '@/hooks/useRequireAuth'
import { cn } from '@/lib/utils'
import {
  fetchAccountProfileFromApi,
  saveAccountProfileToApi,
  type AccountDisplayProfilePayload
} from '@/services/accountProfileApi'

const STORAGE_KEY = 'techub_signal_account_spotlight_v1'
const LEGACY_STORAGE_KEY = 'techub_signal_local_profile_v1'

const MAX_AVATAR_BYTES = 1_800_000

type Stored = AccountDisplayProfilePayload

function loadStored(): Stored {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null
    if (raw) {
      const o = JSON.parse(raw) as Record<string, unknown>
      return {
        displayName: String(o.displayName ?? ''),
        avatarUrl: String(o.avatarUrl ?? '')
      }
    }
    const legacy = typeof localStorage !== 'undefined' ? localStorage.getItem(LEGACY_STORAGE_KEY) : null
    if (legacy) {
      const o = JSON.parse(legacy) as Record<string, unknown>
      return {
        displayName: String(o.name ?? ''),
        avatarUrl: String(o.avatar ?? '')
      }
    }
  } catch {
    /* ignore */
  }
  return { displayName: '', avatarUrl: '' }
}

function saveStored(data: Stored): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}

export default function AccountProfilePage() {
  const { t } = useTranslation()
  const { user, loading } = useAuthUser()
  const { isLoggedIn, ensureLoggedIn } = useRequireAuth()

  const [hydrated, setHydrated] = useState(false)
  /** 已在本地（或迁移数据）保存过展示名，与接口预填区分 */
  const [committed, setCommitted] = useState(false)
  const [editing, setEditing] = useState(false)
  const [displayName, setDisplayName] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (loading) return
    if (!isLoggedIn) ensureLoggedIn()
  }, [loading, isLoggedIn, ensureLoggedIn])

  useEffect(() => {
    const local = loadStored()
    const hasLocal = local.displayName.trim().length > 0
    setDisplayName(local.displayName)
    setAvatarUrl(local.avatarUrl)
    setCommitted(hasLocal)
    setHydrated(true)

    let cancelled = false
    fetchAccountProfileFromApi()
      .then((remote) => {
        if (cancelled || !remote?.displayName?.trim()) return
        setDisplayName(remote.displayName.trim())
        setAvatarUrl(remote.avatarUrl?.trim() ?? '')
        setCommitted(true)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!user || !hydrated || committed) return
    setDisplayName((n) => (n.trim() ? n : user.username || ''))
    setAvatarUrl((a) => (a.trim() ? a : user.avatar || ''))
  }, [user, hydrated, committed])

  const hasSavedProfile = committed && !editing

  const persist = useCallback(
    async (payload: Stored): Promise<boolean> => {
      if (!saveStored(payload)) {
        toast.error(t('account_spotlight.storage_error'))
        return false
      }
      try {
        await saveAccountProfileToApi(payload)
      } catch {
        /* 后端未接 */
      }
      return true
    },
    [t]
  )

  const onPickFile: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !file.type.startsWith('image/')) return
    if (file.size > MAX_AVATAR_BYTES) {
      toast.error(t('account_spotlight.avatar_too_large'))
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const r = reader.result
      if (typeof r === 'string') setAvatarUrl(r)
    }
    reader.readAsDataURL(file)
  }

  const onSave = async () => {
    const name = displayName.trim()
    if (!name) {
      toast.error(t('account_spotlight.name_required'))
      return
    }
    const ok = await persist({ displayName: name, avatarUrl: avatarUrl.trim() })
    if (!ok) return
    setCommitted(true)
    setEditing(false)
    toast.success(t('account_spotlight.saved'))
  }

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-background font-body">
        <Navbar />
        <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center gap-4 px-4 py-16">
          <Skeleton className="h-48 w-full max-w-md rounded-3xl" />
        </main>
      </div>
    )
  }

  if (!isLoggedIn) {
    return (
      <div className="flex min-h-screen flex-col bg-background font-body">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-4">
          <p className="text-sm text-muted-foreground">{t('account_page.redirecting_login')}</p>
        </main>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-background font-body selection:bg-primary/15">
      <Navbar />

      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-12 sm:py-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="w-full"
        >
          <SpotlightCard
            spotlightColor="rgba(255, 90, 18, 0.12)"
            className="p-6 sm:p-10"
          >
            {hasSavedProfile ? (
              <div className="flex flex-col items-center gap-8 text-center">
                <div
                  className={cn(
                    'flex size-28 shrink-0 items-center justify-center overflow-hidden rounded-full border-[3px] border-white/90 shadow-md ring-1 ring-black/[0.04] dark:border-zinc-800/90 dark:ring-white/[0.06] sm:size-32',
                    !avatarUrl &&
                      'bg-gradient-to-br from-primary to-primary-hover font-display text-3xl font-bold text-white'
                  )}
                >
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
                  ) : (
                    displayName.trim().charAt(0).toUpperCase()
                  )}
                </div>
                <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                  {displayName.trim()}
                </h1>
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-lg border-black/[0.08] bg-white/60 backdrop-blur-sm hover:bg-white/80 dark:border-white/[0.1] dark:bg-zinc-900/40"
                  onClick={() => setEditing(true)}
                >
                  {t('account_spotlight.edit')}
                </Button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-8">
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPickFile} />

                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className={cn(
                    'group relative flex size-32 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-dashed border-black/[0.12] bg-white/40 shadow-sm transition-all',
                    'hover:border-primary/35 hover:bg-white/70 dark:border-white/[0.12] dark:bg-zinc-900/30 dark:hover:border-primary/30 sm:size-36'
                  )}
                >
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="" className="size-full object-cover" />
                  ) : (
                    <ScanFaceIcon size={40} className="text-muted-foreground transition-transform group-hover:scale-110 group-hover:text-primary" />
                  )}
                  <span className="absolute inset-x-0 bottom-0 border-t border-black/[0.05] bg-white/70 py-2 text-center text-[10px] font-medium uppercase tracking-widest text-muted-foreground backdrop-blur-sm dark:border-white/[0.08] dark:bg-zinc-900/60">
                    {t('account_spotlight.upload')}
                  </span>
                </button>

                <div className="w-full max-w-xs space-y-2">
                  <Label htmlFor="acct-name" className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
                    {t('account_spotlight.name')}
                  </Label>
                  <Input
                    id="acct-name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder={t('account_spotlight.name_placeholder')}
                    className="h-12 rounded-lg border-input bg-background/80 backdrop-blur-sm"
                    autoComplete="nickname"
                  />
                </div>

                <Button type="button" onClick={onSave} className="h-12 min-w-[160px] rounded-lg">
                  {t('account_spotlight.save')}
                </Button>
              </div>
            )}
          </SpotlightCard>
        </motion.div>
      </main>
    </div>
  )
}
