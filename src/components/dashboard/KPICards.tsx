import { TrendingUp, Clock, Zap, Users, ArrowUpRight, ArrowDownRight } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { useTranslation } from "react-i18next"

interface KPICardProps {
  label: string;
  value: string;
  change: string;
  isUp?: boolean;
  icon: React.ReactNode;
}

function KPICard({ label, value, change, isUp, icon }: KPICardProps) {
  return (
    <Card className="transition-all cursor-pointer group rounded-2xl bg-card backdrop-blur-md border-neutral-100 flex flex-col h-full active:scale-[0.98] hover:shadow-lg hover:border-border-hover">
      <CardContent className="p-4 sm:p-5 flex flex-col justify-between flex-1 gap-4">
        <div className="flex items-center justify-between text-text-muted group-hover:text-primary transition-colors">
          <div className="flex items-center gap-2 text-[10px] md:text-xs font-bold uppercase tracking-[0.1em] font-ui leading-tight">
            {icon}
            <span className="line-clamp-2">{label}</span>
          </div>
          {isUp ? <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /> : <ArrowDownRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />}
        </div>
        
        <div className="flex items-end justify-between mt-auto">
          <span className="text-2xl md:text-3xl font-display font-bold tabular-nums tracking-tighter text-foreground leading-none">{value}</span>
          <span className={cn(
            "text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 shrink-0 transition-all",
            isUp ? "bg-green-500/10 text-green-600" : "bg-red-500/10 text-red-600"
          )}>
            {isUp ? "↑" : "↓"} {change}
          </span>
        </div>
      </CardContent>
    </Card>
  )
}

export function KPICards() {
  const { t } = useTranslation()

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-8">
      <KPICard 
        label={t('kpi.today_signals')} 
        value="2,847" 
        change="12.3%" 
        isUp 
        icon={<Zap className="w-3.5 h-3.5" />} 
      />
      <KPICard 
        label={t('kpi.whale_movements')} 
        value="156" 
        change="28.7%" 
        isUp 
        icon={<Clock className="w-3.5 h-3.5" />} 
      />
      <KPICard 
        label={t('kpi.meme_heat')} 
        value="89.4" 
        change="3.2%" 
        isUp={false} 
        icon={<TrendingUp className="w-3.5 h-3.5" />} 
      />
      <KPICard 
        label={t('kpi.community_activity')} 
        value="1,204" 
        change="5.8%" 
        isUp 
        icon={<Users className="w-3.5 h-3.5" />} 
      />
    </div>
  )
}
