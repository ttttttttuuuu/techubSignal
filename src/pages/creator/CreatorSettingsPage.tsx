import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuthUser } from '@/hooks/useAuthUser'
import { getMockDashboardStats, isCreatorDashboardMock, loadCreatorDemoStore, mergeDemoSettings } from '@/lib/creatorDemo'
import { updateUser } from '@/services/communityApi'
import { CreatorPageHeader } from '@/components/creator/CreatorPageHeader'
import { getKOLDashboardStats, updateKOLProfile } from '@/services/creatorDashboardApi'
export default function CreatorSettingsPage() {
  const { t } = useTranslation()
  const { user, loading: authLoading, reload } = useAuthUser()
  const mock = isCreatorDashboardMock(user?.is_creator)
  const [name, setName] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [bio, setBio] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  const [price, setPrice] = useState('0')
  const [priceQuarterly, setPriceQuarterly] = useState('0')
  const [priceYearly, setPriceYearly] = useState('0')
  const [saving, setSaving] = useState(false)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    if (authLoading) return

    if (mock) {
      const store = loadCreatorDemoStore()
      const stats = getMockDashboardStats()
      const s = store.settings
      if (user) {
        setName(s?.name ?? user.username ?? '')
        setAvatarUrl(s?.avatarUrl ?? user.avatar ?? '')
        setTags(s?.tags && s.tags.length > 0 ? s.tags : user.creator_specialties ?? [])
      } else {
        setName(s?.name ?? t('creator.demo.guest_name'))
        setAvatarUrl(s?.avatarUrl ?? '')
        setTags(s?.tags ?? [])
      }
      setBio(s?.bio ?? stats.description ?? '')
      setPrice(s?.price ?? String(stats.price ?? 0))
      setPriceQuarterly(s?.priceQuarterly ?? String(stats.price_quarterly ?? 0))
      setPriceYearly(s?.priceYearly ?? String(stats.price_yearly ?? 0))
      setHydrated(true)
      return
    }

    if (!user) {
      setHydrated(false)
      return
    }

    setName(user.username || '')
    setAvatarUrl(user.avatar || '')
    setTags(user.creator_specialties || [])
    setHydrated(true)
    getKOLDashboardStats()
      .then((stats) => {
        setBio(stats.description || '')
        if (stats.price != null) setPrice(String(stats.price))
        if (stats.price_quarterly != null) setPriceQuarterly(String(stats.price_quarterly))
        if (stats.price_yearly != null) setPriceYearly(String(stats.price_yearly))
      })
      .catch(() => {})
  }, [authLoading, user, mock, t])

  const addTag = () => {
    const v = tagInput.trim()
    if (v && !tags.includes(v)) setTags([...tags, v])
    setTagInput('')
  }

  const removeTag = (tag: string) => setTags(tags.filter((x) => x !== tag))

  const onSave = async () => {
    if (mock) {
      setSaving(true)
      mergeDemoSettings({
        name,
        avatarUrl,
        bio,
        tags,
        price,
        priceQuarterly,
        priceYearly,
      })
      toast.success(t('creator.dash.settings.toast_saved'), { description: t('creator.demo.mock_action') })
      if (user) void reload()
      setSaving(false)
      return
    }
    if (!user) return
    setSaving(true)
    try {
      await Promise.all([
        updateUser(user.id, {
          username: name,
          avatar: avatarUrl,
          creator_specialties: tags,
        }),
        updateKOLProfile({
          circle_price: parseFloat(price) || 0,
          price_quarterly: parseFloat(priceQuarterly) || 0,
          price_yearly: parseFloat(priceYearly) || 0,
          bio,
        }),
      ])
      toast.success(t('creator.dash.settings.toast_saved'))
      void reload()
    } catch {
      toast.error(t('creator.dash.settings.toast_error'))
    } finally {
      setSaving(false)
    }
  }

  if (authLoading || !hydrated) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-40 rounded-xl" />
        <Skeleton className="h-48 rounded-2xl" />
      </div>
    )
  }

  const pm = parseFloat(price) || 0
  const pq = parseFloat(priceQuarterly) || 0
  const py = parseFloat(priceYearly) || 0
  const discQ = pm > 0 && pq > 0 ? Math.round((1 - pq / (pm * 3)) * 100) : null
  const discY = pm > 0 && py > 0 ? Math.round((1 - py / (pm * 12)) * 100) : null

  return (
    <div className="space-y-8">
      <CreatorPageHeader title={t('creator.dash.settings.title')} />

      <section className="space-y-4 rounded-2xl border border-border bg-muted/15 p-5">
        <h2 className="font-display text-base font-semibold">{t('creator.dash.settings.section_profile')}</h2>
        <div>
          <Label>{t('creator.dash.settings.field_name')}</Label>
          <Input className="mt-1.5 max-w-md rounded-xl" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <Label>{t('creator.dash.settings.field_avatar')}</Label>
          <Input
            className="mt-1.5 max-w-md rounded-xl"
            value={avatarUrl}
            placeholder="https://"
            onChange={(e) => setAvatarUrl(e.target.value)}
          />
        </div>
        <div>
          <Label>{t('creator.dash.settings.field_bio')}</Label>
          <textarea
            className="mt-1.5 min-h-[100px] w-full max-w-md resize-y rounded-xl border border-input bg-background px-3 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          />
        </div>
        <div>
          <Label>{t('creator.dash.settings.field_tags')}</Label>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-lg border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
              >
                {tag}
                <button
                  type="button"
                  className="ml-1 rounded-md px-1 text-primary hover:bg-primary/20"
                  onClick={() => removeTag(tag)}
                  aria-label={t('creator.dash.settings.remove_tag')}
                >
                  ×
                </button>
              </span>
            ))}
            <Input
              className="max-w-[160px] rounded-xl"
              value={tagInput}
              placeholder={t('creator.dash.settings.tag_ph')}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  addTag()
                }
              }}
              onBlur={addTag}
            />
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-border bg-muted/15 p-5">
        <h2 className="font-display text-base font-semibold">{t('creator.dash.settings.section_pricing')}</h2>
        <p className="text-xs text-muted-foreground">{t('creator.dash.settings.pricing_hint')}</p>
        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap">
          <div className="min-w-[140px] flex-1">
            <Label>{t('creator.dash.settings.price_month')}</Label>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-sm text-muted-foreground">$</span>
              <Input
                type="number"
                min={0}
                step="0.01"
                className="max-w-[140px] rounded-xl"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
              <span className="text-xs text-muted-foreground">{t('creator.dash.settings.per_month')}</span>
            </div>
          </div>
          <div className="min-w-[140px] flex-1">
            <Label>{t('creator.dash.settings.price_quarter')}</Label>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-sm text-muted-foreground">$</span>
              <Input
                type="number"
                min={0}
                step="0.01"
                className="max-w-[140px] rounded-xl"
                value={priceQuarterly}
                onChange={(e) => setPriceQuarterly(e.target.value)}
              />
              <span className="text-xs text-muted-foreground">{t('creator.dash.settings.per_quarter')}</span>
            </div>
            {discQ != null && discQ > 0 ? (
              <p className="mt-1 text-xs text-primary">{t('creator.dash.settings.discount', { pct: discQ })}</p>
            ) : null}
          </div>
          <div className="min-w-[140px] flex-1">
            <Label>{t('creator.dash.settings.price_year')}</Label>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-sm text-muted-foreground">$</span>
              <Input
                type="number"
                min={0}
                step="0.01"
                className="max-w-[140px] rounded-xl"
                value={priceYearly}
                onChange={(e) => setPriceYearly(e.target.value)}
              />
              <span className="text-xs text-muted-foreground">{t('creator.dash.settings.per_year')}</span>
            </div>
            {discY != null && discY > 0 ? (
              <p className="mt-1 text-xs text-primary">{t('creator.dash.settings.discount', { pct: discY })}</p>
            ) : null}
          </div>
        </div>
      </section>

      <Button
        className="min-h-[48px] rounded-xl text-primary-foreground"
        disabled={saving}
        onClick={() => void onSave()}
      >
        {saving ? t('creator.dash.settings.saving') : t('creator.dash.settings.save')}
      </Button>
    </div>
  )
}
