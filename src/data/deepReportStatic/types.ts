export type DeepReportAccess = 'preview_then_paywall' | 'premium_only'

export interface KpiItem {
  label: string
  value: string
  sub?: string
  warn?: boolean
}

export type ContentBlock =
  | { type: 'p'; text: string }
  | { type: 'h'; level: 2 | 3; text: string }
  | { type: 'table'; caption?: string; columns: string[]; rows: string[][] }
  | { type: 'callout'; text: string }

export interface ReportSection {
  id: string
  title: string
  blocks: ContentBlock[]
  /** 付费部分在「可试读」报告中隐藏，解锁后展示 */
  premium?: boolean
}

export interface DeepReport {
  id: string
  dateISO: string
  title: string
  preamble: string
  metaLine: string
  access: DeepReportAccess
  /** 试读结束后提示的剩余比例（示意，对接后端后可改为真实值） */
  lockedPercentHint?: number
  sourceUrl?: string
  kpis: KpiItem[]
  sections: ReportSection[]
  disclaimer: string
  /** 整篇仅 VIP 时的短摘要 */
  premiumTeaser?: string
}
