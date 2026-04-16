import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { BellIcon } from 'lucide-animated'
import { MainShell } from '@/components/layout/MainShell'
import { Card, CardContent } from '@/components/ui/card'
import { NOTIFICATIONS_DEMO } from '@/data/notificationsDemo'

export default function NotificationsPage() {
  const { t } = useTranslation()
  return (
    <MainShell>
      <div className="mx-auto w-full max-w-[1280px] flex-1 px-3 pb-12 pt-4 sm:px-5 sm:pt-8 lg:px-8">
        <motion.header
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 space-y-2"
        >
          <div className="flex items-center gap-2 text-xs font-ui font-bold uppercase tracking-[0.2em] text-muted-foreground">
            <BellIcon size={16} className="shrink-0 text-primary" aria-hidden />
            {t('notifications_page.badge')}
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-balance text-foreground sm:text-3xl">
            {t('nav.notification_center')}
          </h1>
          <p className="max-w-2xl text-pretty text-sm text-muted-foreground sm:text-base">{t('notifications_page.subtitle')}</p>
        </motion.header>

        <motion.ul
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="space-y-3"
          aria-label={t('nav.notification_center')}
        >
          {NOTIFICATIONS_DEMO.map((item, idx) => (
            <motion.li
              key={item.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(0.04 * idx, 0.2) }}
            >
              <Card className="overflow-hidden rounded-2xl border-border shadow-sm transition-shadow hover:shadow-md">
                <CardContent className="flex flex-col gap-1 p-4 sm:p-5">
                  <p className="text-sm font-medium leading-snug text-foreground">{t(item.titleKey)}</p>
                  <p className="text-[11px] font-ui text-muted-foreground">{t(item.timeKey)}</p>
                </CardContent>
              </Card>
            </motion.li>
          ))}
        </motion.ul>

        <p className="mt-10 text-center text-xs font-ui text-muted-foreground">{t('notifications_page.data_notice')}</p>
      </div>
    </MainShell>
  )
}
