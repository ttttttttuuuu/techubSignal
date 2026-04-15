/** 演示用通知列表（下拉与通知页共用，接入 API 后可替换） */
export type DemoNotification = {
  id: string
  titleKey: string
  timeKey: string
}

export const NOTIFICATIONS_DEMO: DemoNotification[] = [
  { id: '1', titleKey: 'nav.notification_demo_1', timeKey: 'nav.notification_time_1' },
  { id: '2', titleKey: 'nav.notification_demo_2', timeKey: 'nav.notification_time_2' },
  { id: '3', titleKey: 'nav.notification_demo_3', timeKey: 'nav.notification_time_3' },
  { id: '4', titleKey: 'nav.notification_demo_4', timeKey: 'nav.notification_time_4' },
]

/** 顶栏下拉仅展示前两条 */
export const NOTIFICATIONS_DEMO_PREVIEW = NOTIFICATIONS_DEMO.slice(0, 2)
