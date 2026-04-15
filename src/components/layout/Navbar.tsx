import * as React from "react"
import { useTranslation } from "react-i18next"
import { 
  Search,
  Layers,
  Menu, 
  TrendingUp, 
  Clock, 
  Zap, 
  LayoutGrid, 
  Users, 
  MessageSquare, 
  BookOpen, 
  Star,
  User,
  PenLine,
  LogOut,
  LogIn,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"
import { LanguageToggle } from "@/components/LanguageToggle"
import { NavbarNotificationsMenu } from "@/components/layout/NavbarNotificationsMenu"
import { cn } from "@/lib/utils"

import { AppLink } from "@/components/layout/RouteTransition"
import { useSubscriptionNavBadge } from "@/context/SubscriptionTierContext"
import { useAuthUser } from "@/hooks/useAuthUser"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface NavbarProps {
  onMenuClick?: () => void;
}

const ListItem = React.forwardRef<
  React.ElementRef<"a">,
  React.ComponentPropsWithoutRef<"a"> & { icon?: React.ReactNode; title: string; to?: string; routeTitle?: string }
>(({ className, title, children, icon, to, routeTitle, ...props }, ref) => {
  return (
    <li>
      <NavigationMenuLink asChild>
        {to ? (
          <AppLink
            ref={ref}
            to={to}
            routeTitle={routeTitle ?? title}
            className={cn(
              "block select-none space-y-1 rounded-xl p-3 leading-none no-underline outline-none transition-all hover:bg-primary/5 hover:text-primary focus:bg-primary/10 focus:text-primary",
              className
            )}
          >
            <div className="flex items-center gap-2">
              {icon && <div className="shrink-0">{icon}</div>}
              <div className="text-sm font-bold leading-none">{title}</div>
            </div>
            <p className="line-clamp-2 text-xs leading-snug text-muted-foreground mt-1.5 font-body">
              {children}
            </p>
          </AppLink>
        ) : (
          <a
            ref={ref}
            className={cn(
              "block select-none space-y-1 rounded-xl p-3 leading-none no-underline outline-none transition-all hover:bg-primary/5 hover:text-primary focus:bg-primary/10 focus:text-primary",
              className
            )}
            {...props}
          >
            <div className="flex items-center gap-2">
              {icon && <div className="shrink-0">{icon}</div>}
              <div className="text-sm font-bold leading-none">{title}</div>
            </div>
            <p className="line-clamp-2 text-xs leading-snug text-muted-foreground mt-1.5 font-body">
              {children}
            </p>
          </a>
        )}
      </NavigationMenuLink>
    </li>
  )
})
ListItem.displayName = "ListItem"

/** 顶栏右侧：语言 / 通知 / 工作区 — 统一尺寸、圆角、颜色与交互动效 */
const NAV_TOOLBAR_ICON =
  "relative inline-flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg border border-transparent bg-transparent text-muted-foreground shadow-none transition-all duration-200 hover:bg-background hover:text-primary hover:border-neutral-200/80 hover:shadow-sm active:scale-[0.97] data-[state=open]:bg-background data-[state=open]:text-primary data-[state=open]:border-neutral-200/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35 focus-visible:ring-offset-1 focus-visible:ring-offset-background"

export function Navbar({ onMenuClick }: NavbarProps) {
  const { t } = useTranslation()
  const { label: tierBadgeLabel, variant: tierBadgeVariant, className: tierBadgeClass } =
    useSubscriptionNavBadge(t)
  const { user, reload } = useAuthUser()
  const [hasToken, setHasToken] = React.useState(
    () => typeof localStorage !== "undefined" && !!localStorage.getItem("auth_token"),
  )

  /** 有 token 或已拉到 user 视为已登录（与社区区 /auth 行为一致） */
  const isLoggedIn = !!user || hasToken

  const handleLogout = React.useCallback(() => {
    localStorage.removeItem("auth_token")
    setHasToken(false)
    reload()
  }, [reload])

  const avatarInitials = React.useMemo(() => {
    const u = user?.username?.trim()
    if (u && u.length >= 2) return u.slice(0, 2).toUpperCase()
    if (u && u.length === 1) return u.toUpperCase()
    return "TH"
  }, [user?.username])

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-xl safe-area-p-top shadow-sm border-neutral-100">
      <div className="flex h-14 md:h-16 items-center px-3 sm:px-5 gap-2.5 sm:gap-3 max-w-[1280px] mx-auto w-full min-w-0">
        
        {/* Mobile Menu — 仅在有侧栏抽屉的页面传入 onMenuClick */}
        {onMenuClick ? (
          <Button
            variant="ghost"
            size="icon"
            onClick={onMenuClick}
            className="md:hidden shrink-0 w-10 h-10 active:scale-95 transition-all hover:text-primary"
          >
            <Menu className="w-6 h-6" />
          </Button>
        ) : (
          <div className="md:hidden w-10 shrink-0" aria-hidden />
        )}

        {/* Logo */}
        <AppLink to="/" routeTitle={t('nav.all_signals')} className="flex items-center gap-2 font-display font-bold text-lg sm:text-xl shrink-0 group cursor-pointer pr-2 sm:pr-3 border-r border-neutral-100">
          <div className="w-8 h-8 sm:w-9 sm:h-9 bg-primary text-white rounded-lg sm:rounded-xl flex items-center justify-center text-xs sm:text-sm shadow-md group-hover:rotate-6 transition-transform">T</div>
          <span className="hidden lg:inline-block tracking-tight">Techub<span className="text-primary">Signal</span></span>
        </AppLink>

        {/* Navigation — 占满 Logo 与右侧之间的空间，条目左对齐 */}
        <div className="hidden md:flex flex-1 min-w-0 items-center pl-2 lg:pl-4">
          <NavigationMenu className="max-w-full justify-start">
            <NavigationMenuList className="flex-wrap gap-0.5 sm:gap-1">
              <NavigationMenuItem>
                <NavigationMenuTrigger className="bg-transparent font-bold text-xs uppercase tracking-widest px-4 h-10 rounded-xl hover:text-primary transition-all font-ui data-[state=open]:text-primary">
                  {t('nav.signal_center')}
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid w-[400px] gap-2 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px] bg-card border rounded-2xl shadow-xl glass-effect border-neutral-100">
                    <ListItem title={t('nav.all_signals')} to="/" icon={<TrendingUp className="w-4 h-4" />}>
                      {t('nav.all_signals_desc')}
                    </ListItem>
                    <ListItem title={t('nav.flash_news')} to="/flash" icon={<Clock className="w-4 h-4" />}>
                      {t('nav.flash_news_desc')}
                    </ListItem>
                    <ListItem title={t('nav.meme_signals')} to="/meme" icon={<Zap className="w-4 h-4" />}>
                      {t('nav.meme_signals_desc')}
                    </ListItem>
                    <ListItem title={t('nav.onchain_data')} to="/onchain" icon={<Search className="w-4 h-4" />}>
                      {t('nav.onchain_data_desc')}
                    </ListItem>
                    <ListItem title={t('nav.whale_monitoring')} to="/whale" icon={<LayoutGrid className="w-4 h-4" />}>
                      {t('nav.whale_monitoring_desc')}
                    </ListItem>
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuTrigger className="bg-transparent font-bold text-xs uppercase tracking-widest px-4 h-10 rounded-xl hover:text-primary transition-all font-ui data-[state=open]:text-primary">
                  {t('nav.think_tank')}
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid w-[400px] gap-2 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px] bg-card border rounded-2xl shadow-xl glass-effect border-neutral-100">
                    <ListItem title={t('nav.community_square')} to="/community" icon={<Users className="w-4 h-4" />}>
                      {t('nav.community_square_desc')}
                    </ListItem>
                    <ListItem title={t('nav.qa_area')} href="#" icon={<MessageSquare className="w-4 h-4" />}>
                      {t('nav.qa_area_desc')}
                    </ListItem>
                    <ListItem title={t('nav.deep_report')} to="/deep-report" icon={<BookOpen className="w-4 h-4" />}>
                      {t('nav.deep_report_desc')}
                    </ListItem>
                    <ListItem title={t('nav.kol_views')} to="/kol" icon={<Star className="w-4 h-4" />}>
                      {t('nav.kol_views_desc')}
                    </ListItem>
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <a
                    href="#"
                    className={cn(
                      navigationMenuTriggerStyle(),
                      "bg-transparent font-bold text-xs uppercase tracking-widest px-4 h-10 rounded-xl hover:text-primary transition-all font-ui active:text-primary"
                    )}
                  >
                    {t('nav.ai_assistant')}
                  </a>
                </NavigationMenuLink>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </div>

        {/* 右侧：语言 / 通知 / 工作区（同一容器内样式一致）→ 账号 */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto">
          <div className="flex items-center gap-0.5 rounded-xl bg-muted/30 p-0.5">
            <LanguageToggle triggerClassName={NAV_TOOLBAR_ICON} />
            <NavbarNotificationsMenu triggerClassName={NAV_TOOLBAR_ICON} />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={NAV_TOOLBAR_ICON}
              aria-label={t('common.workspace')}
            >
              <Layers className="h-[1.125rem] w-[1.125rem] stroke-[1.75]" />
            </Button>
          </div>

          {isLoggedIn ? (
            <div
              className={cn(
                'flex items-center gap-2 sm:gap-3 pl-2 sm:pl-3 rounded-xl py-1 pr-1 -mr-1',
                'outline-none hover:bg-muted/50 focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-2 focus-within:ring-offset-background transition-colors',
              )}
            >
              <AppLink
                to="/subscribe"
                routeTitle={t('nav.subscription_plans')}
                className="flex min-w-0 items-center gap-2 sm:gap-2 rounded-lg outline-none"
                aria-label={t('subscription_tier.nav_link_aria', { badge: tierBadgeLabel })}
              >
                <Badge
                  variant={tierBadgeVariant}
                  className={cn(
                    'font-ui uppercase tracking-widest text-[9px] py-1 px-3 rounded-lg shrink-0',
                    tierBadgeClass,
                  )}
                >
                  {tierBadgeLabel}
                </Badge>
              </AppLink>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="rounded-full outline-none ring-offset-background transition-all hover:opacity-95 active:scale-95 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    aria-label={t('nav.account_center')}
                  >
                    <Avatar className="w-9 h-9 md:w-10 md:h-10 ring-2 ring-primary/5 cursor-pointer hover:ring-primary/20">
                      <AvatarFallback className="bg-primary text-[10px] font-bold text-primary-foreground md:text-xs font-display">
                        {avatarInitials}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-[12rem]">
                  <DropdownMenuItem asChild>
                    <AppLink
                      to="/account"
                      routeTitle={t('nav.account_center')}
                      className="flex cursor-pointer items-center gap-0"
                    >
                      <User className="mr-2 h-4 w-4 shrink-0" />
                      {t('nav.account_center')}
                    </AppLink>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <AppLink
                      to="/creator"
                      routeTitle={t('nav.creator_center')}
                      className="flex cursor-pointer items-center gap-0"
                    >
                      <PenLine className="mr-2 h-4 w-4 shrink-0" />
                      {t('nav.creator_center')}
                    </AppLink>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive"
                    onSelect={(e) => {
                      e.preventDefault()
                      handleLogout()
                    }}
                  >
                    <LogOut className="mr-2 h-4 w-4 shrink-0" />
                    {t('nav.logout')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <Button
              asChild
              variant="default"
              size="lg"
              className={cn(
                'gap-2 px-4 font-ui font-semibold shadow-sm',
                /* variant=default 但不用主题橙：中性深色底 */
                '!border-neutral-800 !bg-neutral-900 !text-white',
                'hover:!bg-neutral-800 hover:!text-white',
                'focus-visible:!border-neutral-600 focus-visible:!ring-neutral-500/35',
                '[&_a]:!no-underline [&_a]:hover:!bg-neutral-800',
              )}
            >
              <AppLink to="/login" routeTitle={t('common.login')} className="inline-flex items-center gap-2">
                <span className="inline-flex text-white animate-nav-login-icon" aria-hidden>
                  <LogIn className="size-4 shrink-0" strokeWidth={2.25} />
                </span>
                {t('common.login')}
              </AppLink>
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
