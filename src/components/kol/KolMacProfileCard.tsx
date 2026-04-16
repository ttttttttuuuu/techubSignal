import type { MouseEvent } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { KolSummary } from '@/types/kol'

/** macOS Sonoma/Sequoia 风格交通灯（装饰性，不可交互） */
function TrafficLights({ className }: { className?: string }) {
  const light = (from: string, to: string) => (
    <span
      className="relative h-3 w-3 shrink-0 rounded-full"
      style={{
        background: `linear-gradient(180deg, ${from}, ${to})`,
        boxShadow:
          'inset 0 1px 0 rgba(255,255,255,0.45), inset 0 -0.5px 0 rgba(0,0,0,0.12), 0 0.5px 1.5px rgba(0,0,0,0.18)',
      }}
      aria-hidden
    />
  )
  return (
    <div className={cn('flex items-center gap-[7px]', className)} role="presentation">
      {light('#ff8583', '#ff5f57')}
      {light('#ffd666', '#febc2e')}
      {light('#6ee576', '#28c840')}
    </div>
  )
}

export type KolMacProfileCardProps = {
  kol: KolSummary
  badge: { bg: string; label: string }
  priceNum: number
  categoryTags: { id: string; label: string }[]
  onOpenProfile: () => void
  onFollow: (e: MouseEvent<HTMLButtonElement>) => void
  onSubscribe: (e: MouseEvent<HTMLButtonElement>) => void
  layout?: boolean
}

export function KolMacProfileCard({
  kol,
  badge,
  priceNum,
  categoryTags,
  onOpenProfile,
  onFollow,
  onSubscribe,
  layout = true,
}: KolMacProfileCardProps) {
  const { t } = useTranslation()

  return (
    <motion.div
      layout={layout}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      onClick={onOpenProfile}
      className={cn(
        'group flex cursor-pointer flex-col overflow-hidden rounded-[20px]',
        'border border-white/55 bg-white/55 shadow-2xl ring-1 ring-black/[0.06]',
        'backdrop-blur-2xl dark:border-white/10 dark:bg-zinc-900/55 dark:ring-white/[0.06]',
        'transition-[box-shadow,border-color] duration-300 hover:border-primary/25 hover:shadow-[0_28px_60px_-12px_rgba(0,0,0,0.28)]',
      )}
    >
      {/* 标题栏：磨砂 + 交通灯 */}
      <div
        className={cn(
          'relative z-10 flex h-11 shrink-0 items-center gap-3 px-3',
          'border-b border-black/[0.06] bg-white/35 backdrop-blur-xl dark:border-white/[0.08] dark:bg-zinc-900/40',
        )}
      >
        <TrafficLights className="pl-0.5" />
        <span className="min-w-0 flex-1 truncate text-center text-[11px] font-semibold tracking-tight text-black/45 dark:text-white/45">
          {kol.name}
        </span>
        <span className="w-[52px] shrink-0" aria-hidden />
      </div>

      {/* 内容区：横幅用主题橙轻雾；头像单独叠层，避免下方磨砂层 backdrop-blur 盖住头像 */}
      <div className="relative flex flex-1 flex-col overflow-visible">
        {/* 顶栏色带：主题橙 + 较高透明度，与白底形成轻微对比 */}
        <div
          className="relative h-[72px] shrink-0"
          style={{
            background: `linear-gradient(
              165deg,
              rgb(255 90 18 / 0.16) 0%,
              rgb(255 90 18 / 0.07) 42%,
              rgba(255, 255, 255, 0.06) 88%
            )`,
          }}
          aria-hidden
        />

        <div className="relative z-0 flex flex-1 flex-col bg-white/45 px-4 pb-4 pt-10 text-center backdrop-blur-md dark:bg-zinc-950/40 dark:backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <span className="font-display text-base font-bold text-foreground">{kol.name}</span>
            <span
              className="rounded-md px-1.5 py-px text-[10px] font-semibold"
              style={{ backgroundColor: `${badge.bg}2e`, color: badge.bg }}
            >
              {badge.label}
            </span>
          </div>
          {categoryTags.length > 0 && (
            <div className="mt-1.5 flex flex-wrap justify-center gap-1">
              {categoryTags.map((tag) => (
                <span
                  key={tag.id}
                  className="rounded-full bg-black/[0.05] px-2 py-0.5 text-[10px] font-medium text-muted-foreground dark:bg-white/[0.08]"
                >
                  {tag.label}
                </span>
              ))}
            </div>
          )}
          <p className="mb-3 mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-muted-foreground">
            {kol.description || t('kol.no_bio')}
          </p>
          <div className="mb-3 flex justify-around rounded-xl border border-black/[0.06] bg-white/50 py-2.5 text-center dark:border-white/[0.08] dark:bg-zinc-900/35">
            <div className="relative flex-1 after:pointer-events-none after:absolute after:right-0 after:top-1/2 after:h-8 after:w-px after:-translate-y-1/2 after:bg-black/[0.08] dark:after:bg-white/[0.1]">
              <div className="text-[15px] font-bold tabular-nums text-foreground">
                {(kol.subscribers || 0).toLocaleString()}
              </div>
              <div className="text-[10px] text-muted-foreground">{t('kol.th_subscribers')}</div>
            </div>
            <div className="relative flex-1 after:pointer-events-none after:absolute after:right-0 after:top-1/2 after:h-8 after:w-px after:-translate-y-1/2 after:bg-black/[0.08] dark:after:bg-white/[0.1]">
              <div className="text-[15px] font-bold tabular-nums text-foreground">
                {(kol.followers || 0).toLocaleString()}
              </div>
              <div className="text-[10px] text-muted-foreground">{t('kol.th_followers')}</div>
            </div>
            <div className="flex-1">
              <div
                className={cn(
                  'text-[15px] font-bold tabular-nums',
                  priceNum ? 'text-primary' : 'text-muted-foreground',
                )}
              >
                {priceNum ? `$${priceNum}` : t('common.free')}
              </div>
              <div className="text-[10px] text-muted-foreground">{t('kol.th_price')}</div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant={kol.is_following ? 'outline' : 'default'}
              className="h-10 flex-1 rounded-[10px] text-[13px] font-semibold shadow-sm"
              onClick={onFollow}
            >
              {kol.is_following ? t('community_square.following') : `+ ${t('community_square.follow')}`}
            </Button>
            {kol.is_subscribed ? (
              <span className="flex h-10 flex-1 items-center justify-center rounded-[10px] border border-emerald-500/35 bg-emerald-500/[0.12] text-[13px] font-semibold text-emerald-600 dark:text-emerald-400">
                {t('kol.subscribed')}
              </span>
            ) : (
              <Button
                type="button"
                variant="outline"
                className={cn(
                  'h-10 flex-1 rounded-[10px] text-[13px] font-semibold backdrop-blur-sm',
                  priceNum > 0
                    ? 'border-amber-500/45 text-amber-600 hover:bg-amber-500/10 dark:text-amber-400'
                    : 'border-emerald-500/45 text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-400',
                )}
                onClick={onSubscribe}
              >
                {priceNum > 0 ? `$${priceNum}${t('common.per_month')}` : t('kol.subscribe_free')}
              </Button>
            )}
          </div>
        </div>

        <div
          className={cn(
            'pointer-events-none absolute left-1/2 z-30 flex h-[68px] w-[68px] -translate-x-1/2 items-center justify-center overflow-hidden rounded-full border-[3px] border-white/90 text-2xl font-bold text-white shadow-md ring-1 ring-black/[0.04] dark:border-zinc-800/90 dark:ring-white/[0.06]',
            !kol.avatar && 'bg-gradient-to-br',
          )}
          style={{
            top: '38px',
            ...(kol.avatar
              ? {}
              : { backgroundImage: `linear-gradient(135deg, ${badge.bg}aa, ${badge.bg})` }),
          }}
          aria-hidden
        >
          {kol.avatar ? (
            <img src={kol.avatar} alt="" loading="lazy" className="h-full w-full object-cover" />
          ) : (
            kol.name.charAt(0)
          )}
        </div>
      </div>
    </motion.div>
  )
}
