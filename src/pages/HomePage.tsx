import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { Navbar } from '@/components/layout/Navbar'
import { Sidebar } from '@/components/layout/Sidebar'
import { KPICards } from '@/components/dashboard/KPICards'
import { SignalCard } from '@/components/dashboard/SignalCard'
import { RightPanel } from '@/components/community/RightPanel'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ChevronRight, Filter, X } from 'lucide-react'
import { AppLink } from '@/components/layout/RouteTransition'
import { useSubscriptionTier, useSubscriptionNavBadge } from '@/context/SubscriptionTierContext'
import { cn } from '@/lib/utils'

export default function HomePage() {
  const { t } = useTranslation()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { tier } = useSubscriptionTier()
  const { label: tierBadgeLabel, variant: tierBadgeVariant, className: tierBadgeClass } =
    useSubscriptionNavBadge(t)

  const bannerPlanLine =
    tier === 'basic'
      ? t('subscription_tier.banner_plan_basic')
      : tier === 'pro_month'
        ? t('subscription_tier.banner_plan_pro_month')
        : t('subscription_tier.banner_plan_pro_year')

  return (
    <div className="min-h-screen bg-background flex flex-col font-body selection:bg-primary/20">
      <Navbar onMenuClick={() => setIsMobileMenuOpen(true)} />
      
      <div className="flex flex-1 max-w-[1280px] mx-auto w-full relative">
        
        {/* Mobile Menu Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMobileMenuOpen(false)}
                className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 md:hidden"
              />
              <motion.div 
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="fixed inset-y-0 left-0 w-72 bg-card z-[60] shadow-2xl md:hidden flex flex-col"
              >
                <div className="p-4 flex justify-between items-center border-b border-neutral-200">
                  <div className="flex items-center gap-2 font-display font-bold text-xl">
                    <div className="w-8 h-8 bg-primary text-white rounded-lg flex items-center justify-center text-sm">T</div>
                    <span>Techub<span className="text-primary">Signal</span></span>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(false)}>
                    <X className="w-5 h-5" />
                  </Button>
                </div>
                <div className="flex-1 overflow-y-auto">
                  <Sidebar />
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Main Feed */}
        <main className="flex-1 flex flex-col p-3 sm:p-5 lg:p-8 min-w-0 bg-transparent">
          
          {/* Sub Banner */}
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5 bg-card border border-primary/10 rounded-[24px] mb-6 shadow-sm relative overflow-hidden group backdrop-blur-md hover:border-border-hover transition-all"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl transition-all group-hover:bg-primary/10" />
            <div className="flex items-center gap-4 relative z-10 min-w-0">
              <Badge
                variant={tierBadgeVariant}
                className={cn(
                  'uppercase tracking-widest text-[10px] py-1.5 px-4 rounded-lg shrink-0',
                  tierBadgeClass,
                )}
              >
                {tierBadgeLabel}
              </Badge>
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-lg font-bold font-display tracking-tight text-foreground">
                  {t('common.manage_subscription')}
                </span>
                <span className="text-sm text-secondary-foreground font-medium font-body leading-snug">
                  {bannerPlanLine}
                </span>
                <span className="text-[11px] text-text-muted font-medium uppercase tracking-wider font-ui flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                  {t('common.api_connected')}
                </span>
              </div>
            </div>
            <Button variant="ghost" size="sm" className="text-xs font-bold text-primary hover:text-primary-hover hover:bg-primary/5 group h-11 min-h-11 px-6 rounded-xl border border-primary/10 relative z-10 active:scale-95 transition-all" asChild>
              <AppLink to="/subscribe" routeTitle={t('nav.subscription_plans')} className="inline-flex items-center">
                {t('common.manage_subscription')}{' '}
                <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-0.5 transition-transform" />
              </AppLink>
            </Button>
          </motion.div>

          {/* Category Tabs - Fixed Width Adaptability */}
          <div className="flex items-center justify-start mb-6 w-full overflow-hidden">
            <Tabs defaultValue="all" className="w-fit max-w-full">
              <TabsList className="bg-card border h-14 p-1.5 rounded-2xl shadow-sm w-fit justify-start overflow-x-auto scrollbar-hide hover:border-border-hover transition-all">
                <TabsTrigger value="all" className="rounded-xl text-[11px] font-bold uppercase tracking-widest px-8 h-full font-ui data-[state=active]:bg-primary data-[state=active]:text-white transition-all min-w-max hover:text-primary data-[state=active]:hover:text-white">
                  {t('common.all')}
                </TabsTrigger>
                <TabsTrigger value="news" className="rounded-xl text-[11px] font-bold uppercase tracking-widest px-8 h-full font-ui data-[state=active]:bg-primary data-[state=active]:text-white transition-all min-w-max hover:text-primary data-[state=active]:hover:text-white">
                  {t('common.news')}
                </TabsTrigger>
                <TabsTrigger value="meme" className="rounded-xl text-[11px] font-bold uppercase tracking-widest px-8 h-full font-ui data-[state=active]:bg-primary data-[state=active]:text-white transition-all min-w-max hover:text-primary data-[state=active]:hover:text-white">
                  {t('common.meme')}
                </TabsTrigger>
                <TabsTrigger value="onchain" className="rounded-xl text-[11px] font-bold uppercase tracking-widest px-8 h-full font-ui data-[state=active]:bg-primary data-[state=active]:text-white transition-all min-w-max hover:text-primary data-[state=active]:hover:text-white">
                  {t('common.onchain')}
                </TabsTrigger>
                <TabsTrigger value="report" className="rounded-xl text-[11px] font-bold uppercase tracking-widest px-8 h-full font-ui data-[state=active]:bg-primary data-[state=active]:text-white transition-all min-w-max hover:text-primary data-[state=active]:hover:text-white">
                  {t('common.report')}
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <KPICards />

          {/* Feed Header */}
          <div className="flex items-center justify-between mb-6 mt-4">
            <div className="flex items-center gap-3">
               <h2 className="font-display font-bold text-3xl tracking-tighter">
                 {t('nav.all_signals')}
               </h2>
               <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse mt-2" />
            </div>
            <div className="flex items-center gap-2">
               <Badge variant="outline" className="cursor-pointer hover:bg-primary hover:text-white transition-all font-bold px-5 py-2 text-[10px] uppercase tracking-widest bg-card rounded-xl border-neutral-200 active:scale-95 hover:border-primary">
                 {t('common.all')}
               </Badge>
               <Badge variant="outline" className="cursor-pointer hover:bg-primary hover:text-white transition-all font-bold px-5 py-2 text-[10px] uppercase tracking-widest bg-card rounded-xl border-neutral-200 active:scale-95 hover:border-primary">
                 {t('common.only_important')}
               </Badge>
               <Button variant="outline" size="sm" className="h-10 w-10 p-0 rounded-xl border-neutral-200 bg-card hover:bg-muted transition-all active:scale-95 hover:border-border-hover">
                 <Filter className="w-4 h-4" />
               </Button>
            </div>
          </div>

          {/* Signal Feed */}
          <div className="space-y-4 max-w-full">
            <SignalCard 
              type="whale"
              time="2 分钟前"
              source={t('nav.onchain_tracking')}
              title='已知巨鲸 "0x7a2d...f3e1" 从 Binance 提取 2,500 ETH（约 $4.8M）'
              content="该地址历史胜率 78.3%，过去 30 天净流入 $12.4M。关联地址集群分析显示与某做市商基金相关。"
              stats={{ views: "2,341", comments: "87" }}
              onchainData={[
                { addr: "0x7a2d...f3e1", op: "提币", amount: "2,500 ETH", exch: "Binance", isUp: true },
                { addr: "0x3b1c...a8d4", op: "转入", amount: "850 ETH", exch: "→ Aave V3", isUp: false }
              ]}
            />

            <SignalCard 
              type="meme"
              time="5 分钟前"
              title="$PEPE 聪明钱大量买入"
              content="过去 24 小时内，8 个已标记蓝筹钱包累计买入 $PEPE 总计 $2.1M。"
              stats={{ views: "5,682", comments: "124" }}
              tokens={[
                { name: "PEPE", price: "+18.4%", isUp: true },
                { name: "WIF", price: "+5.2%", isUp: true },
                { name: "BONK", price: "-2.1%", isUp: false }
              ]}
            />
          </div>
        </main>

        <RightPanel />
      </div>
    </div>
  )
}
