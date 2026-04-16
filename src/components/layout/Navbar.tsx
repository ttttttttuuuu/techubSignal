import * as React from "react"
import { useTranslation } from "react-i18next"
import {
  SearchIcon,
  MenuIcon,
  TrendingUpIcon,
  ClockIcon,
  ZapIcon,
  BlocksIcon,
  UsersIcon,
  MessageSquareIcon,
  BookTextIcon,
  SparklesIcon,
  UserIcon,
  SquarePenIcon,
  LogoutIcon,
  LockOpenIcon,
} from 'lucide-animated'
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
  React.ComponentPropsWithoutRef<"a"> & {
    icon?: React.ReactNode
    title: string
    to?: string
    routeTitle?: string
    scrollTopOnSamePath?: boolean
  }
>(({ className, title, children, icon, to, routeTitle, scrollTopOnSamePath, ...props }, ref) => {
  return (
    <li>
      <NavigationMenuLink asChild>
        {to ? (
          <AppLink
            ref={ref}
            to={to}
            routeTitle={routeTitle ?? title}
            scrollTopOnSamePath={scrollTopOnSamePath}
            className={cn(
              "block select-none space-y-1 rounded-xl p-3 leading-none no-underline outline-none transition-all hover:bg-primary/5 hover:text-primary focus:bg-primary/10 focus:text-primary",
              className
            )}
          >
            <div className="flex min-w-0 items-start gap-2">
              {icon && <div className="mt-0.5 shrink-0">{icon}</div>}
              <div className="min-w-0 flex-1 text-pretty break-words text-sm font-bold leading-snug [overflow-wrap:anywhere]">
                {title}
              </div>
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
            <div className="flex min-w-0 items-start gap-2">
              {icon && <div className="mt-0.5 shrink-0">{icon}</div>}
              <div className="min-w-0 flex-1 text-pretty break-words text-sm font-bold leading-snug [overflow-wrap:anywhere]">
                {title}
              </div>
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
            <MenuIcon size={22} className="text-muted-foreground" />
          </Button>
        ) : (
          <div className="md:hidden w-10 shrink-0" aria-hidden />
        )}

        {/* Logo */}
        <AppLink
          to="/"
          routeTitle={t('nav.all_signals')}
          scrollTopOnSamePath
          aria-label="Techub Signal"
          className="group flex shrink-0 cursor-pointer items-center gap-1.5 border-r border-neutral-100 pr-2 sm:gap-2 sm:pr-3"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground shadow-md transition-transform group-hover:rotate-6 sm:h-9 sm:w-9 sm:rounded-xl sm:text-sm">
            T
          </div>
          <span className="hidden select-none font-grotesk text-[0.95rem] font-normal leading-none tracking-[0.04em] text-foreground sm:text-[1.05rem] sm:tracking-[0.055em] md:text-[1.12rem] md:tracking-[0.065em] lg:inline-block">
            Techub<span className="text-primary">Signal</span>
          </span>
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
                    <ListItem
                      title={t('nav.all_signals')}
                      to="/"
                      scrollTopOnSamePath
                      icon={<TrendingUpIcon size={16} />}
                    >
                      {t('nav.all_signals_desc')}
                    </ListItem>
                    <ListItem title={t('nav.flash_news')} to="/flash" icon={<ClockIcon size={16} />}>
                      {t('nav.flash_news_desc')}
                    </ListItem>
                    <ListItem title={t('nav.meme_signals')} to="/meme" icon={<ZapIcon size={16} />}>
                      {t('nav.meme_signals_desc')}
                    </ListItem>
                    <ListItem title={t('nav.onchain_data')} to="/onchain" icon={<SearchIcon size={16} />}>
                      {t('nav.onchain_data_desc')}
                    </ListItem>
                    <ListItem title={t('nav.whale_monitoring')} to="/whale" icon={<BlocksIcon size={16} />}>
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
                    <ListItem title={t('nav.community_square')} to="/community" icon={<UsersIcon size={16} />}>
                      {t('nav.community_square_desc')}
                    </ListItem>
                    <ListItem
                      title={t('nav.qa_area')}
                      to="/coming-soon"
                      routeTitle={t('nav.qa_area')}
                      icon={<MessageSquareIcon size={16} />}
                    >
                      {t('nav.qa_area_desc')}
                    </ListItem>
                    <ListItem title={t('nav.deep_report')} to="/deep-report" icon={<BookTextIcon size={16} />}>
                      {t('nav.deep_report_desc')}
                    </ListItem>
                    <ListItem title={t('nav.kol_views')} to="/kol" icon={<SparklesIcon size={16} />}>
                      {t('nav.kol_views_desc')}
                    </ListItem>
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <AppLink
                    to="/coming-soon"
                    routeTitle={t('nav.ai_assistant')}
                    className={cn(
                      navigationMenuTriggerStyle(),
                      'h-10 rounded-xl bg-transparent px-4 font-ui text-xs font-bold uppercase tracking-widest transition-all hover:text-primary active:text-primary',
                    )}
                  >
                    {t('nav.ai_assistant')}
                  </AppLink>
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
                      <UserIcon size={16} className="mr-2 shrink-0" />
                      {t('nav.account_center')}
                    </AppLink>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <AppLink
                      to="/creator"
                      routeTitle={t('nav.creator_center')}
                      className="flex cursor-pointer items-center gap-0"
                    >
                      <SquarePenIcon size={16} className="mr-2 shrink-0" />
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
                    <LogoutIcon size={16} className="mr-2 shrink-0" />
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
                  <LockOpenIcon size={16} className="shrink-0" />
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
