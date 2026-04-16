/**
 * 创作者流程前端演示（sessionStorage）。
 * 接入真实后端后可删除或改为读取环境变量开关。
 */
import type {
  CreatorApplication,
  CreatorApplyRequest,
  CreatorSubscriberRow,
  DashboardArticle,
  DashboardContentItem,
  DashboardPost,
  KOLDashboardStats,
} from '@/types/creator'

const STORAGE_KEY = 'signal_creator_demo_v1'

export type CreatorDemoSettings = {
  name: string
  avatarUrl: string
  bio: string
  tags: string[]
  price: string
  priceQuarterly: string
  priceYearly: string
}

export type CreatorDemoStore = {
  application: CreatorApplication | null
  settings?: CreatorDemoSettings
}

function readStore(): CreatorDemoStore {
  if (typeof sessionStorage === 'undefined') return { application: null }
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return { application: null }
    const o = JSON.parse(raw) as CreatorDemoStore
    return o && typeof o === 'object' ? o : { application: null }
  } catch {
    return { application: null }
  }
}

function writeStore(store: CreatorDemoStore) {
  if (typeof sessionStorage === 'undefined') return
  if (!store.application && !store.settings) {
    sessionStorage.removeItem(STORAGE_KEY)
    return
  }
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(store))
}

export function loadCreatorDemoStore(): CreatorDemoStore {
  return readStore()
}

export function saveCreatorDemoStore(partial: Partial<CreatorDemoStore>) {
  const prev = readStore()
  const next: CreatorDemoStore = {
    application: partial.application !== undefined ? partial.application : prev.application,
    settings: partial.settings !== undefined ? partial.settings : prev.settings,
  }
  writeStore(next)
}

export function clearCreatorDemo() {
  if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(STORAGE_KEY)
}

export function mergeDemoSettings(settings: CreatorDemoSettings) {
  const prev = readStore()
  saveCreatorDemoStore({
    application: prev.application,
    settings,
  })
}

export function createDemoPendingApplication(data: CreatorApplyRequest): CreatorApplication {
  const now = new Date().toISOString()
  return {
    id: `demo-${Date.now()}`,
    user_id: 'demo',
    display_name: data.display_name,
    avatar_url: data.avatar_url,
    bio: data.bio,
    specialties: data.specialties,
    social_twitter: data.social_twitter,
    social_other: data.social_other,
    portfolio_url: data.portfolio_url,
    portfolio_desc: data.portfolio_desc,
    status: 'pending',
    created_at: now,
  }
}

export function promoteDemoApplicationToApproved() {
  const prev = readStore()
  if (!prev.application) return
  saveCreatorDemoStore({
    application: { ...prev.application, status: 'approved' },
    settings: prev.settings,
  })
}

/** 控制台是否走静态演示数据：已通过演示申请且当前账号不是真实 is_creator */
export function isCreatorDashboardMock(isRealCreator?: boolean): boolean {
  if (isRealCreator) return false
  return readStore().application?.status === 'approved'
}

export function getMockDashboardStats(): KOLDashboardStats {
  const days = 7
  const now = Date.now()
  const subscriber_growth = Array.from({ length: days }, (_, i) => ({
    date: new Date(now - (days - 1 - i) * 86400000).toISOString().slice(0, 10),
    count: 12 + i * 3,
  }))
  const views_trend = Array.from({ length: days }, (_, i) => ({
    date: new Date(now - (days - 1 - i) * 86400000).toISOString().slice(0, 10),
    count: 800 + i * 120,
  }))
  return {
    subscribers: 128,
    total_views: 24_500,
    total_likes: 960,
    earnings: 420,
    articles_count: 6,
    posts_count: 14,
    subscriber_growth,
    views_trend,
    description: '演示：圈子简介将随设置保存到本地。',
    price: 9.9,
    price_quarterly: 24,
    price_yearly: 79,
  }
}

export function getMockDashboardContent(): { data: DashboardContentItem[]; total: number } {
  const articles: DashboardArticle[] = [
    {
      id: 'demo-a1',
      title: '演示文章：市场结构速览',
      status: 'published',
      views: 3200,
      created_at: new Date().toISOString().slice(0, 10),
      likes: 42,
    },
    {
      id: 'demo-a2',
      title: '演示草稿：周报（未发布）',
      status: 'draft',
      views: 0,
      created_at: new Date().toISOString().slice(0, 10),
      likes: 0,
    },
  ]
  const posts: DashboardPost[] = [
    {
      id: 'demo-p1',
      content: '演示动态：短线情绪偏谨慎，关注流动性变化。',
      type: 'signal',
      created_at: new Date().toISOString().slice(0, 10),
      likes: 18,
    },
  ]
  return { data: [...articles, ...posts], total: 3 }
}

export function getMockKolAnalytics(range: '7d' | '30d' | '90d') {
  const n = range === '7d' ? 7 : range === '30d' ? 14 : 21
  const now = Date.now()
  const views = Array.from({ length: n }, (_, i) => ({
    date: new Date(now - (n - 1 - i) * 86400000).toISOString().slice(0, 10),
    count: 500 + i * 80,
  }))
  const engagement = Array.from({ length: n }, (_, i) => ({
    date: new Date(now - (n - 1 - i) * 86400000).toISOString().slice(0, 10),
    rate: 0.04 + (i % 5) * 0.008,
  }))
  const subscribers = Array.from({ length: n }, (_, i) => ({
    date: new Date(now - (n - 1 - i) * 86400000).toISOString().slice(0, 10),
    count: 2 + Math.floor(i / 3),
  }))
  return { views, engagement, subscribers }
}

export function getMockSubscribers(): { data: CreatorSubscriberRow[]; total: number } {
  return {
    data: [
      { id: 's1', username: 'demo_reader_1', avatar: null },
      { id: 's2', username: 'demo_reader_2', avatar: null },
      { id: 's3', username: 'demo_reader_3', avatar: null },
    ],
    total: 3,
  }
}
