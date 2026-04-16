import {
  TrendingUpIcon,
  ClockIcon,
  ZapIcon,
  UsersIcon,
  ArrowUpRightIcon,
  ArrowDownRightIcon,
} from 'lucide-animated'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { useTranslation } from 'react-i18next'
import CountUp from '@/components/effects/CountUp'

interface KPICardProps {
  label: string
  value: number
  changePct: number
  isUp?: boolean
  icon: React.ReactNode
  /** 主数字是否带小数（如 MEME 热度） */
  decimal?: boolean
}

function KPICard({ label, value, changePct, isUp, icon, decimal }: KPICardProps) {
  return (
    <Card className="group flex h-full cursor-pointer flex-col rounded-2xl border-neutral-100 bg-card backdrop-blur-md transition-all hover:border-border-hover hover:shadow-lg active:scale-[0.98]">
      <CardContent className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
        <div className="flex items-center justify-between text-text-muted transition-colors group-hover:text-primary">
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase leading-tight tracking-[0.1em] font-ui md:text-xs">
            {icon}
            <span className="line-clamp-2">{label}</span>
          </div>
          {isUp ? (
            <span className="inline-flex shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
              <ArrowUpRightIcon size={16} />
            </span>
          ) : (
            <span className="inline-flex shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5">
              <ArrowDownRightIcon size={16} />
            </span>
          )}
        </div>

        <div className="mt-auto flex items-end justify-between">
          <span className="font-display text-2xl font-bold tabular-nums leading-none tracking-tighter text-foreground md:text-3xl">
            {decimal ? (
              <CountUp
                from={0}
                to={value}
                separator=""
                direction="up"
                duration={1.1}
                delay={0.05}
                formatDisplay={(n) => n.toFixed(1)}
                className="tabular-nums"
              />
            ) : (
              <CountUp
                from={0}
                to={value}
                separator=","
                direction="up"
                duration={1.1}
                delay={0.05}
                className="tabular-nums"
              />
            )}
          </span>
          <span
            className={cn(
              'flex shrink-0 items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums transition-all',
              isUp ? 'bg-green-500/10 text-green-600' : 'bg-red-500/10 text-red-600',
            )}
          >
            {isUp ? '↑' : '↓'} {changePct.toFixed(1)}%
          </span>
        </div>
      </CardContent>
    </Card>
  )
}

export function KPICards() {
  const { t } = useTranslation()

  return (
    <div className="mb-8 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
      <KPICard
        label={t('kpi.today_signals')}
        value={2847}
        changePct={12.3}
        isUp
        icon={<ZapIcon size={14} />}
      />
      <KPICard
        label={t('kpi.whale_movements')}
        value={156}
        changePct={28.7}
        isUp
        icon={<ClockIcon size={14} />}
      />
      <KPICard
        label={t('kpi.meme_heat')}
        value={89.4}
        changePct={3.2}
        isUp={false}
        decimal
        icon={<TrendingUpIcon size={14} />}
      />
      <KPICard
        label={t('kpi.community_activity')}
        value={1204}
        changePct={5.8}
        isUp
        icon={<UsersIcon size={14} />}
      />
    </div>
  )
}
