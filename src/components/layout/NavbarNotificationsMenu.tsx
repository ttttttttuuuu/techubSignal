import { Bell } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { AppLink } from '@/components/layout/RouteTransition'
import { NOTIFICATIONS_DEMO_PREVIEW } from '@/data/notificationsDemo'
import { cn } from '@/lib/utils'

const ICON_CLASS = 'h-[1.125rem] w-[1.125rem] stroke-[1.75]'

type NavbarNotificationsMenuProps = {
  /** 与语言切换、工作区按钮统一的触发器样式 */
  triggerClassName?: string
}

export function NavbarNotificationsMenu({ triggerClassName }: NavbarNotificationsMenuProps) {
  const { t } = useTranslation()

  const items = NOTIFICATIONS_DEMO_PREVIEW.map((row) => ({
    id: row.id,
    title: t(row.titleKey),
    time: t(row.timeKey),
  }))

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className={cn(triggerClassName)}
          aria-label={t('common.notifications')}
          aria-haspopup="menu"
        >
          <Bell className={ICON_CLASS} aria-hidden />
          <span
            className="pointer-events-none absolute right-1 top-1 size-2 rounded-full bg-primary ring-2 ring-background"
            aria-hidden
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-[min(calc(100vw-1rem),380px)] overflow-hidden rounded-xl border border-border bg-popover p-0 shadow-xl"
      >
        <div className="border-b border-border px-4 py-3">
          <p className="font-display text-sm font-bold tracking-tight text-foreground">
            {t('nav.notification_center')}
          </p>
          <p className="mt-0.5 text-[11px] font-ui text-muted-foreground">{t('nav.notification_subtitle')}</p>
        </div>
        <ul className="max-h-[min(50vh,280px)] overflow-y-auto py-1" role="list">
          {items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className="flex w-full flex-col gap-0.5 px-4 py-3 text-left transition-colors hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/30"
              >
                <span className="text-sm font-medium leading-snug text-foreground">{item.title}</span>
                <span className="text-[11px] font-ui text-muted-foreground">{item.time}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="border-t border-border p-2">
          <DropdownMenuItem asChild className="cursor-pointer rounded-lg p-0 focus:bg-transparent">
            <AppLink
              to="/notifications"
              routeTitle={t('nav.notification_center')}
              className="flex h-9 w-full items-center justify-center rounded-lg text-xs font-ui font-semibold text-primary transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            >
              {t('nav.notification_view_all')}
            </AppLink>
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
