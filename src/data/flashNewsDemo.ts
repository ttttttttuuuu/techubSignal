export type TitlePart = { text: string; emphasize?: boolean }

export type FlashNewsSeed = {
  id: string
  time: string
  dayOffset: number
  title: TitlePart[]
  summary: string
  tags: string[]
  important: boolean
}

export type FlashNewsItem = Omit<FlashNewsSeed, 'dayOffset'> & { dayKey: string }

export type CalendarEventSeed = {
  id: string
  dayOffset: number
  time: string
  headline: string
}

export type CalendarEvent = Omit<CalendarEventSeed, 'dayOffset'> & { dayKey: string }

export function formatDayKey(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function addDays(base: Date, offset: number): Date {
  const next = new Date(base)
  next.setHours(12, 0, 0, 0)
  next.setDate(next.getDate() + offset)
  return next
}

export function expandFlashNewsSeeds(seeds: FlashNewsSeed[], now = new Date()): FlashNewsItem[] {
  return seeds.map((s) => {
    const { dayOffset, ...rest } = s
    return { ...rest, dayKey: formatDayKey(addDays(now, dayOffset)) }
  })
}

export function expandCalendarEventSeeds(seeds: CalendarEventSeed[], now = new Date()): CalendarEvent[] {
  return seeds.map((s) => {
    const { dayOffset, ...rest } = s
    return { ...rest, dayKey: formatDayKey(addDays(now, dayOffset)) }
  })
}

/** 演示数据：标题结构支持局部主题色强调（对齐设计稿） */
export const FLASH_NEWS_SEEDS: FlashNewsSeed[] = [
  {
    id: '1',
    time: '17:27',
    dayOffset: 0,
    title: [
      { text: '币安 ', emphasize: false },
      { text: 'Alpha Box', emphasize: true },
      { text: ' 上线：用户可领取空投与积分', emphasize: false },
    ],
    summary: '币安宣布 Alpha Box 开放首批任务，完成交互可领取积分并参与后续空投分配。',
    tags: ['币安', '产品', '空投'],
    important: true,
  },
  {
    id: '2',
    time: '16:58',
    dayOffset: 0,
    title: [{ text: '某 L2 官方公布主网升级窗口，短时可能出现拥堵', emphasize: false }],
    summary: '团队建议在升级期间避免大额跨链，预计维护约 45 分钟。',
    tags: ['Layer2', '基础设施'],
    important: false,
  },
  {
    id: '3',
    time: '16:12',
    dayOffset: 0,
    title: [
      { text: '美 SEC ', emphasize: false },
      { text: '推迟', emphasize: true },
      { text: ' 对多只现货 ETF 的裁决日期', emphasize: false },
    ],
    summary: '文件显示多份决议期限延后至下季度，市场短线波动收窄。',
    tags: ['美国', '监管/政策'],
    important: true,
  },
  {
    id: '4',
    time: '15:40',
    dayOffset: 0,
    title: [{ text: '稳定币市值过去 7 日净增约 1.8%，链上转账笔数回升', emphasize: false }],
    summary: '主要增量来自亚洲时段的链上转账与 CEX 净流入。',
    tags: ['稳定币', '链上数据'],
    important: false,
  },
  {
    id: '5',
    time: '14:05',
    dayOffset: -1,
    title: [{ text: '以太坊核心开发者会议：EOF 相关 EIP 进入最后评审阶段', emphasize: false }],
    summary: '若测试网无阻塞问题，主网激活时间将在下次会议公布。',
    tags: ['以太坊', '开发者'],
    important: false,
  },
  {
    id: '6',
    time: '11:22',
    dayOffset: -1,
    title: [{ text: '某头部 CEX 冷钱包地址出现大额归集，属常规风控调度', emphasize: false }],
    summary: '链上监测显示资金仍在同一实体标签集群内，未流向未知地址。',
    tags: ['CEX', '巨鲸'],
    important: true,
  },
]

export const CALENDAR_EVENT_SEEDS: CalendarEventSeed[] = [
  { id: 'e1', dayOffset: 0, time: '17:30', headline: '美联储理事讲话（宏观波动风险）' },
  { id: 'e2', dayOffset: 0, time: '20:00', headline: '主流 L2 代币解锁监测提醒' },
  { id: 'e3', dayOffset: 0, time: '22:15', headline: '期权交割窗口 · 大额 Gamma 敞口' },
  { id: 'e4', dayOffset: -1, time: '09:00', headline: '亚洲盘稳定币流入统计更新' },
  { id: 'e5', dayOffset: -1, time: '15:30', headline: '开发者大会：Rollup 安全主题专场' },
  { id: 'e6', dayOffset: -2, time: '10:00', headline: '季度财报：多家矿企公布持仓与成本' },
]
