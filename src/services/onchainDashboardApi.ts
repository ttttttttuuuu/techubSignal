import type { OnchainDashboardSnapshot } from '@/types/onchainDashboard'
import { buildOnchainDashboardMock } from '@/services/onchainDashboardMock'

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
}

/**
 * 统一入口：页面只依赖此函数。当前返回 `buildOnchainDashboardMock()`；
 * 接入真实 API 时改为 fetch + DTO 映射即可。
 */
export async function fetchOnchainDashboardSnapshot(signal?: AbortSignal): Promise<OnchainDashboardSnapshot> {
  await delay(280)
  if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
  return structuredClone(buildOnchainDashboardMock())
}
