你是一个专业的 UI/UX 设计师 + React 开发者。

项目目标：生成一个响应式 Web 首页（后续可轻松扩展为 Dashboard、其他页面），以 Web 为主，同时考虑 React Native 移动适配（Expo 或 Capacitor），方便我统一管理同一套代码。

技术栈要求：
- React + TypeScript + Tailwind CSS（优先使用 Tailwind v4）
- 使用 shadcn/ui 组件库（所有按钮、卡片、输入框、对话框等优先基于 shadcn/ui 构建或直接使用）
- Icon：统一使用 lucide-animated（带动画效果的版本）
- 动画：使用 Framer Motion 实现页面过渡、hover 微交互、骨架屏动画
- 文本内容优化：集成 https://github.com/chenglou/pretext 用于动态文本布局计算（尤其长标题、正文换行、高度预测等场景）
- 项目要求：同一套代码在 Web（H5）和 App（Expo / Capacitor + React Native Web）中保持高度一致。优先使用响应式 Tailwind 类，避免仅依赖浏览器特有功能。
- i18 繁体/简体/English 

颜色系统（使用 Tailwind CSS Variables + CSS Variables 统一管理，支持暗黑模式）：
- 背景色：亮色模式默认 #FFFFFF 或柔和米白 #FAF9F6，暗黑模式 #0A0A0A
- 主题色（Primary）：#ff5a12（橙色），hover 态 #e04e10，active 态 #c9440d
- 文字颜色：主文字 #212121，正文/次要文字 #424242 / #666666
- 中性色：边框 #E5E5E5（亮模式） / #27272A（暗模式），卡片背景 #FFFFFF（亮） / #171717（暗）
- 请在代码中通过 CSS Variables 定义，便于 shadcn/ui 覆盖和暗黑模式切换
- **主题色实底与文字对比度（必读）**：凡使用实色主题橙底（`bg-primary` / `background: var(--th-primary)` 等），其上文字**必须**为浅色（`#FFFFFF` 或 `text-primary-foreground` / `--text-on-primary`）。**禁止**在橙色实底上使用主文字色（`text-foreground`、`#212121`）或仅继承默认正文色，否则对比度不足、难以阅读。shadcn 的 `Button`/`Badge` 的 `default` 变体依赖 `--color-primary-foreground`（映射到 `--text-on-primary`）；新增组件时若手写 `bg-primary`，须同时写明 `text-white` 或 `text-primary-foreground`。

字体配置（使用 variable font + Tailwind CSS Variables）：
- 标题 / Display 字体：Clash Grotesk（优先）或 PP Mori（备选），用于 H1、H2、大标题，字重 500-700
- 正文字体：Satoshi Regular / Medium，用于正文、卡片内容
- 次要 / UI 字体：Manrope 或 Inter，用于按钮、导航、次要说明文字
- 在 Tailwind 配置中通过 @theme 或 CSS Variables 定义：
  --font-display: 'Clash Grotesk', system-ui, sans-serif;
  --font-body: 'Satoshi', system-ui, sans-serif;
  --font-ui: 'Manrope', system-ui, sans-serif;
- 移动端正文字体大小不小于 16px

布局要求（Layout Requirements）：
- 采用 Mobile-first 设计策略：先为移动端（手机）设计核心体验，然后逐步增强平板和桌面端。
- 必须完美适配不同手机屏幕：包括小屏 Android（~320-400px）、iPhone SE / 标准 iPhone（~375-430px）、大屏手机（~480px+）。确保按钮足够大（最小 44px 点击区域）、文字不挤压、导航在底部或易触控位置。
- 同时支持浏览器不同尺寸：从手机浏览器 → 平板（768px+） → 桌面（1024px+、1280px+、1536px+）。在宽屏时合理利用空间（如增加侧边栏、多列布局），但不要让内容过宽或空洞。页面内容最大宽度控制在 1280px 以内（mx-auto）。
- 使用 Tailwind CSS 的响应式断点（mobile-first）：
  - 默认样式 = 移动端（<640px）
  - sm: （640px+）
  - md: （768px+，适合平板/小桌面）
  - lg: （1024px+）
  - xl: （1280px+）
  - 2xl: （1536px+）
- 布局系统：优先使用 Flexbox 和 CSS Grid。卡片、列表、表单等组件要自动换行或调整列数。
- 间距与圆角：统一使用 4px/8px/12px/16px 等 Tailwind spacing 刻度，卡片圆角 12-16px，阴影柔和（适合现代科技感）。
- **圆角与控件形态（必读）**：按钮、筛选 Chip、Tab 触发器、关注/取消关注、发帖类型标签、工具栏图标按钮等交互控件须使用**统一矩形圆角**（如 `rounded-lg` 8px、`rounded-xl` 12px，或与卡片一致的 12–16px）。**禁止**将 `rounded-full` / 胶囊形（pill）作为上述控件的默认样式，避免出现横向拉长的椭圆形按钮。圆形仅保留于头像、状态点等语义上应为圆形的元素。
- 触控友好：移动端按钮 padding 至少 12-16px，Hero 区和 CTA 按钮置于易点击位置（屏幕底部友好）。特别优化小屏手机：内容垂直堆叠，减少水平空间使用；按钮高度不小于 48px；考虑 iOS Safe Area Insets。
- 额外要求：添加合理的空状态（Empty State）、骨架屏（Skeleton Loading）、错误状态。页面过渡平滑（使用 Framer Motion）。支持暗黑模式切换时布局不变形。
- 使用清晰的视觉层次：大标题（font-display font-bold） > 子标题 > 正文。卡片采用柔和阴影和圆角 12-16px，hover 时轻微抬升效果。

请先生成首页的完整布局代码（包含 Hero 区、导航、特色卡片、CTA 按钮、页脚等），使用 Tailwind 类 + shadcn/ui 组件 + lucide-animated + Framer Motion。
代码要干净、可直接运行，并标注重要部分（如哪里使用了 pretext、lucide-animated、CSS Variables 等）。
严格遵守以上所有规则，确保在手机浏览器、不同尺寸桌面浏览器、以及 Expo/Capacitor App 中都表现优秀。