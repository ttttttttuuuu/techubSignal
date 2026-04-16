# 后端接入与演示数据说明

本文档供后端与前端联调使用：环境变量、鉴权约定、**已实现 fetch 的路径**、**仍为占位或纯前端的数据源**，以及未完成能力与风险点。

---

## 1. 环境变量

| 变量 | 说明 |
|------|------|
| `VITE_API_URL` | API 基址（无尾斜杠）；未配置时前端默认 `'/api'`（由开发代理转发）。 |
| `VITE_API_KEY` | 可选；存在时以请求头 `X-API-Key` 发送。 |

统一 JSON 请求实现见 [`src/lib/apiRequest.ts`](../src/lib/apiRequest.ts)：合并 `Authorization: Bearer <token>`、`Accept-Language`（与 [`src/lib/acceptLanguage.ts`](../src/lib/acceptLanguage.ts) 及 i18n 语言一致）、`Accept: application/json`、`Content-Type: application/json`（multipart 上传除外）。

---

## 2. 鉴权与存储

### 2.1 当前实现（Bearer + localStorage）

- 登录成功后写入 `localStorage` 键名 **`auth_token`**（见 `AuthPage`、`Navbar` 登出移除）。
- 各 API 模块通过 `apiRequest` 读取该 token 并设置 `Authorization`。
- **未使用 HttpOnly Cookie**。若后端改为 Session / Refresh Cookie，需同步改为 `fetch(..., { credentials: 'include' })`、CSRF 策略，并移除对 `auth_token` 的依赖。

### 2.2 其他浏览器存储（非鉴权）

| 键 / 机制 | 用途 |
|-----------|------|
| `techub:subscription-tier` | 订阅档位 UI 演示（`SubscriptionTierContext`）；**非真实订阅态**。 |
| `article_draft` | 文章编辑器本地草稿。 |
| `kol_view_mode` | KOL 列表视图偏好。 |
| `deep_report_unlock_*`（前缀） | 深度报告页「演示解锁」标记。 |
| 账户资料（`AccountProfilePage` 内自定义 key） | 本地 JSON；API 见下文 TODO。 |
| i18n `localStorage` | 语言偏好。 |
| `sessionStorage`：`signal_creator_demo_v1` | 创作者申请/控制台**前端演示**（`creatorDemo.ts`）。 |

---

## 3. 已实现 HTTP 路径（与 `VITE_API_URL` 对接）

以下路径由 [`communityApi`](../src/services/communityApi.ts)、[`creatorDashboardApi`](../src/services/creatorDashboardApi.ts)、[`kolHubApi`](../src/services/kolHubApi.ts)、[`api/client` `apiClient`](../src/api/client.ts) 调用；响应需与 techubpro 约定一致：若 body 为 `{ code, data }` 且 `code` 存在，前端会 **unwrap `data`**。

### 3.1 社区 `communityApi.ts`

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/auth/me` | 当前用户；`getCurrentUser` 对**并发请求合并为单次** in-flight。 |
| GET | `/posts?...` | 帖子列表（page, limit, tab, type）。 |
| GET | `/users/:userId/posts?...` | 用户帖子。 |
| POST | `/posts` | 发帖。 |
| POST/DELETE | `/posts/:id/like`、`/unlike` | 点赞。 |
| POST/DELETE | `/posts/:id/favorite` | 收藏。 |
| GET | `/posts/search?q=...` | 搜索。 |
| GET | `/users/recommended` | 推荐用户。 |
| POST/DELETE | `/users/:userId/follow` | 关注/取关。 |
| GET/POST | `/posts/:postId/comments`、`POST` 评论 | 评论列表与发表。 |
| POST/DELETE | `/posts/:postId/comments/:commentId/like` | 评论点赞。 |
| DELETE | `/posts/:postId` | 删帖。 |
| PUT | `/users/:userId` | 更新用户资料。 |

### 3.2 创作者 / KOL 控制台 `creatorDashboardApi.ts`

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/creator/application` | 申请状态（无则 404 等由调用方 catch）。 |
| POST | `/creator/apply` | 提交申请。 |
| PUT | `/creator/application` | 更新申请。 |
| GET | `/kol/dashboard/stats` | 仪表盘统计。 |
| GET | `/kol/dashboard/content?...` | 内容列表（type, status, page, limit）。 |
| GET | `/kol/dashboard/subscribers?...` | 订阅者。 |
| GET | `/kol/dashboard/analytics?range=` | 分析曲线（7d/30d/90d）。 |
| PUT | `/kol/dashboard/profile` | 更新 KOL 定价/简介等。 |

### 3.3 KOL 公域 `kolHubApi.ts`

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/kol/categories` | 分类列表。 |
| GET | `/kols?...` | KOL 分页。 |
| GET | `/kols/:kolId` | KOL 详情。 |
| GET | `/kols/:kolId/posts?...` | 动态。 |
| GET | `/kols/:kolId/articles?...` | 文章。 |
| POST/DELETE | `/users/:userId/follow` | 关注（body `'{}'` on POST）。 |
| POST | `/kols/:kolId/subscribe` | 订阅计划 `monthly` \| `quarterly` \| `yearly`。 |

### 3.4 文章与市场 `apiClient`（`src/api/client.ts`）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/articles/:id` | 文章详情。 |
| POST | `/articles` | 创建。 |
| PUT | `/articles/:id` | 更新。 |
| POST | `/articles/import-document` | multipart 文档导入。 |
| GET | `/market/heatmap?...` | 热力图列表。 |
| GET | `/market/heatmap/:symbol` | 热力图详情。 |
| GET | `/signals?...` | 信号分页。 |
| POST | `/articles/:id/unlock` | 解锁付费块。 |
| DELETE | `/articles/:id` | 删除文章。 |

---

## 4. 占位 API（代码中仍为 stub / 空实现）

| 模块 | 文件 | 说明 |
|------|------|------|
| 登录注册发码 | [`src/api/auth.ts`](../src/api/auth.ts) | `delay` + 固定 `stub-token-*`；需接 `POST /api/auth/login`、`login/otp`、`register`、`send-code`（以产品最终路径为准）。 |
| 账户资料 | [`src/services/accountProfileApi.ts`](../src/services/accountProfileApi.ts) | `fetchAccountProfileFromApi` / `saveAccountProfileToApi` 为空；建议 `GET/PUT /account/profile` 或与 `/auth/me` 合并。 |

---

## 5. 纯前端 Mock / 静态数据（需替换为 API 或保留降级）

| 领域 | 位置 | 数据形态概要 |
|------|------|----------------|
| 首页信号流 | `HomePage.tsx` | 硬编码 `demo-whale` / `demo-meme` 等卡片字段。 |
| 交易机会 OI | `TradingOpportunitiesCard.tsx` | `DEMO_24H` / `DEMO_1H` 静态行。 |
| 快讯 | `data/flashNewsDemo.ts` + `FlashNewsPage.tsx` | 种子展开为日历/时间线。 |
| 通知 | `data/notificationsDemo.ts` + `NotificationsPage` / `NavbarNotificationsMenu` | i18n key 驱动的演示条。 |
| 社区 K 线侧栏 | `CommunitySquarePage.tsx` | `genCandles`、`CHART_DATA`、价格字符串。 |
| 社区热标签 | `data/communityHotTags.ts` | 标签与表情插入片段。 |
| 深度报告 | `data/deepReportStatic/*` | 静态 Markdown / 类型。 |
| 链上看板 | `onchainDashboardApi.ts` → `buildOnchainDashboardMock()` | 全量 DTO 见 `types/onchainDashboard.ts`。 |
| 巨鲸监控 | `whaleIntelApi.ts` | 本地常量 + 延迟；类型 `types/whaleIntel.ts`。 |
| 创作者演示 | `lib/creatorDemo.ts` | `sessionStorage` 申请态、mock 统计/内容/订阅者；`isCreatorDashboardMock()` 为真时走内存而非部分真实 API。 |
| 订阅档位 | `SubscriptionTierContext` | 仅 localStorage，无账单接口。 |
| Meme / Checkout 等页 | 若干页面 | 无上述 service 调用时为纯 UI 或本地状态。 |

后端可为以上领域新增 REST/GraphQL；前端替换对应 `fetch` 或页面数据源即可，类型文件已部分标注「可与后端对齐」。

---

## 6. 未完成能力与风险

1. **认证**：全为占位；正式环境需 JWT 过期刷新、登出撤销、与 `getCurrentUser` 错误码处理（401 清 token 等）。
2. **订阅**：导航角标与 `SubscriptionPage` 与**真实订阅**未打通；需订阅状态 API 与支付 webhook 一致化。
3. **创作者 Guard**：`CreatorGuard` 同时认可「后端已通过」与「sessionStorage 演示通过」，上线前应通过环境变量或构建开关关闭演示路径。
4. **深度报告解锁**：依赖 localStorage；应对接订阅校验与内容 CDN/权限 URL。
5. **首页 / 信号 / 行情**：与 `apiClient.getSignals`、热力图等可合并产品线，避免首页长期静态。
6. **`getCurrentUser` 缓存**：当前仅合并**并发**重复请求；跨页面重复拉取可在后续引入 SWR/React Query + `staleTime`。

---

## 7. 与计划对应的代码变更摘要

- 删除未引用文件：`CircularText.tsx`、根目录重复 `Stepper.tsx` / `FuzzyText.tsx`、`StubNavPage.tsx`。
- 新增 [`src/lib/apiRequest.ts`](../src/lib/apiRequest.ts)，统一 `communityApi` / `creatorDashboardApi` / `kolHubApi` / `apiClient` 的 fetch 与 unwrap。
- 路由：`App.tsx` 使用 `React.lazy` + `Suspense`；`ComingSoonPage` / `NotFoundPage` 对 Matter.js / Canvas 效果组件动态 import。

---

*文档版本与仓库同步维护；接口路径以各 `src/services/*.ts` 与 `src/api/client.ts` 为准。*
