import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { TFunction } from 'i18next'

const STORAGE_KEY = 'techub:subscription-tier'

export type SubscriptionTierId = 'basic' | 'pro_month' | 'pro_year'

function parseTier(raw: string | null): SubscriptionTierId | null {
  if (raw === 'basic' || raw === 'pro_month' || raw === 'pro_year') return raw
  return null
}

function readTier(): SubscriptionTierId {
  try {
    const p = parseTier(localStorage.getItem(STORAGE_KEY))
    if (p) return p
  } catch {
    /* ignore */
  }
  return 'basic'
}

function persistTier(tier: SubscriptionTierId) {
  try {
    localStorage.setItem(STORAGE_KEY, tier)
  } catch {
    /* ignore */
  }
}

export function subscriptionNavBadgeLabel(tier: SubscriptionTierId, t: TFunction): string {
  switch (tier) {
    case 'basic':
      return t('subscription_tier.nav_badge_basic')
    case 'pro_month':
      return t('subscription_tier.nav_badge_pro_month')
    case 'pro_year':
      return t('subscription_tier.nav_badge_pro_year')
    default:
      return t('subscription_tier.nav_badge_basic')
  }
}

type Ctx = {
  tier: SubscriptionTierId
  setTier: (tier: SubscriptionTierId) => void
}

const SubscriptionTierContext = createContext<Ctx | null>(null)

export function SubscriptionTierProvider({ children }: { children: ReactNode }) {
  const [tier, setTierState] = useState<SubscriptionTierId>(() => readTier())

  const setTier = useCallback((next: SubscriptionTierId) => {
    persistTier(next)
    setTierState(next)
  }, [])

  const value = useMemo(() => ({ tier, setTier }), [tier, setTier])

  return <SubscriptionTierContext.Provider value={value}>{children}</SubscriptionTierContext.Provider>
}

export function useSubscriptionTier(): Ctx {
  const ctx = useContext(SubscriptionTierContext)
  if (!ctx) {
    throw new Error('useSubscriptionTier must be used within SubscriptionTierProvider')
  }
  return ctx
}

/** Navbar / 首页横幅：等级角标样式与文案 */
export function useSubscriptionNavBadge(t: TFunction) {
  const { tier } = useSubscriptionTier()
  const label = subscriptionNavBadgeLabel(tier, t)
  const variant =
    tier === 'basic' ? ('secondary' as const) : tier === 'pro_month' ? ('warning' as const) : ('default' as const)
  const className =
    tier === 'pro_year'
      ? 'border-transparent bg-amber-600 text-amber-50 hover:bg-amber-600/90'
      : undefined
  return { tier, label, variant, className }
}
