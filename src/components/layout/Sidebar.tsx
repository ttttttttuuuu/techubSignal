import {
  TrendingUpIcon,
  ClockIcon,
  ZapIcon,
  SearchIcon,
  BlocksIcon,
  UsersIcon,
  MessageSquareIcon,
  BookTextIcon,
  SparklesIcon,
  ShieldCheckIcon,
  WorkflowIcon,
  CpuIcon,
  SettingsIcon,
  SquarePenIcon,
} from 'lucide-animated'
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useTranslation } from "react-i18next"
import { useLocation } from "react-router-dom"
import { AppLink } from "@/components/layout/RouteTransition"

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  count?: number;
  isLive?: boolean;
}

function NavItem({ icon, label, active, count, isLive }: NavItemProps) {
  const content = (
    <div className={cn(
      "flex items-start gap-3 px-4 py-3 rounded-2xl cursor-pointer transition-all group",
      active 
        ? "bg-primary/10 text-primary font-bold shadow-sm" 
        : "text-muted-foreground hover:bg-muted/80 hover:text-foreground"
    )}>
      <div className={cn("mt-0.5 shrink-0 transition-transform group-hover:scale-110", active && "text-primary")}>
        {icon}
      </div>
      <span className="min-w-0 flex-1 text-pretty break-words text-sm font-ui leading-snug [overflow-wrap:anywhere] hyphens-auto">
        {label}
      </span>
      {isLive && <div className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-green-500 animate-pulse" />}
      {count !== undefined && (
        <span className="mt-0.5 shrink-0 self-start rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground transition-colors group-hover:bg-primary group-hover:text-white">
          {count}
        </span>
      )}
    </div>
  )
  return content
}

export function Sidebar() {
  const { t } = useTranslation()
  const { pathname } = useLocation()

  return (
    <aside className="flex flex-col w-full h-full p-4 gap-8 overflow-y-auto bg-card shadow-[4px_0_24px_-12px_rgb(0_0_0_/_0.06)]">
      {/* Signal Center */}
      <div className="space-y-1.5">
        <h4 className="mb-3 break-words px-4 text-[11px] font-bold font-ui uppercase leading-snug tracking-[0.2em] text-muted-foreground text-pretty">
          {t('nav.signal_center')}
        </h4>
        <AppLink to="/" routeTitle={t('nav.all_signals')} scrollTopOnSamePath className="block">
          <NavItem icon={<TrendingUpIcon size={18} />} label={t('nav.all_signals')} active={pathname === '/'} isLive />
        </AppLink>
        <AppLink to="/flash" routeTitle={t('nav.flash_news')} className="block">
          <NavItem icon={<ClockIcon size={18} />} label={t('nav.flash_news')} active={pathname === '/flash'} count={128} />
        </AppLink>
        <AppLink to="/meme" routeTitle={t('nav.meme_signals')} className="block">
          <NavItem icon={<ZapIcon size={18} />} label={t('nav.meme_signals')} active={pathname === '/meme'} />
        </AppLink>
        <AppLink to="/onchain" routeTitle={t('nav.onchain_data')} className="block">
          <NavItem icon={<SearchIcon size={18} />} label={t('nav.onchain_data')} active={pathname === '/onchain'} />
        </AppLink>
        <AppLink to="/whale" routeTitle={t('nav.whale_monitoring')} className="block">
          <NavItem icon={<BlocksIcon size={18} />} label={t('nav.whale_monitoring')} active={pathname === '/whale'} />
        </AppLink>
      </div>

      {/* Think Tank */}
      <div className="space-y-1.5">
        <h4 className="mb-3 break-words px-4 text-[11px] font-bold font-ui uppercase leading-snug tracking-[0.2em] text-muted-foreground text-pretty">
          {t('nav.think_tank')}
        </h4>
        <AppLink to="/community" routeTitle={t('nav.community_square')} className="block">
          <NavItem icon={<UsersIcon size={18} />} label={t('nav.community_square')} active={pathname === '/community'} />
        </AppLink>
        <AppLink to="/kol" routeTitle={t('nav.kol_views')} className="block">
          <NavItem icon={<SparklesIcon size={18} />} label={t('nav.kol_views')} active={pathname === '/kol' || pathname.startsWith('/kol/')} />
        </AppLink>
        <AppLink to="/creator" routeTitle={t('nav.creator_center')} className="block">
          <NavItem
            icon={<SquarePenIcon size={18} />}
            label={t('nav.creator_center')}
            active={pathname === '/creator' || pathname.startsWith('/creator/')}
          />
        </AppLink>
        <NavItem icon={<MessageSquareIcon size={18} />} label={t('nav.qa_area')} count={37} />
        <AppLink to="/deep-report" routeTitle={t('nav.deep_report')} className="block">
          <NavItem icon={<BookTextIcon size={18} />} label={t('nav.deep_report')} active={pathname === '/deep-report'} />
        </AppLink>
        <AppLink to="/subscribe" routeTitle={t('nav.subscription_plans')} className="block">
          <NavItem icon={<ShieldCheckIcon size={18} />} label={t('nav.vip_exclusive')} active={pathname === '/subscribe'} />
        </AppLink>
      </div>

      {/* Tools */}
      <div className="space-y-1.5">
        <h4 className="mb-3 break-words px-4 text-[11px] font-bold font-ui uppercase leading-snug tracking-[0.2em] text-muted-foreground text-pretty">
          {t('common.tools')}
        </h4>
        <NavItem icon={<WorkflowIcon size={18} />} label={t('nav.ai_assistant')} />
        <NavItem icon={<CpuIcon size={18} />} label="API / MCP" />
        <NavItem icon={<SettingsIcon size={18} />} label={t('nav.settings')} />
      </div>

      {/* Upgrade Card */}
      <div className="mt-auto pt-6">
        <div className="bg-primary/5 border border-primary/10 rounded-3xl p-5 text-center space-y-4 shadow-sm relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <p className="text-xs text-text-muted relative z-10 font-body">
            {t('common.upgrade_annual')} <span className="text-foreground font-bold font-display">17,523 / 50,000</span>
          </p>
          <div className="h-2 w-full bg-muted rounded-full overflow-hidden relative z-10 shadow-inner">
            <div className="h-full bg-primary rounded-full w-[35%] transition-all duration-1000" />
          </div>
          <Button asChild className="w-full bg-primary hover:bg-primary-hover text-white text-xs font-bold h-11 rounded-2xl shadow-lg shadow-primary/20 relative z-10 transition-all active:scale-95">
            <AppLink to="/subscribe" routeTitle={t('nav.subscription_plans')} className="inline-flex items-center justify-center">
              {t('common.upgrade_annual')}
            </AppLink>
          </Button>
        </div>
      </div>
    </aside>
  )
}
