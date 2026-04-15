import type { CSSProperties, HTMLAttributes } from 'react';
import { motion } from 'framer-motion';
import {
  ActivityIcon,
  AngryIcon,
  BanIcon,
  BellIcon,
  BookmarkIcon,
  BotIcon,
  BrainIcon,
  ChartColumnIncreasingIcon,
  ChartLineIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  CircleDollarSignIcon,
  ClockIcon,
  CloudSunIcon,
  CpuIcon,
  DeleteIcon,
  DownloadIcon,
  EarthIcon,
  EyeIcon,
  FileTextIcon,
  FishSymbolIcon,
  FlameIcon,
  FrownIcon,
  HeartIcon,
  HistoryIcon,
  HomeIcon,
  LinkIcon,
  LockIcon,
  LogoutIcon,
  MenuIcon,
  MessageCircleIcon,
  MoonIcon,
  PartyPopperIcon,
  PlayIcon,
  PlugZapIcon,
  RefreshCwIcon,
  RocketIcon,
  SearchIcon,
  SettingsIcon,
  ShieldCheckIcon,
  SmileIcon,
  SparklesIcon,
  SunIcon,
  SquarePenIcon,
  TrendingDownIcon,
  TrendingUpIcon,
  UploadIcon,
  UpvoteIcon,
  UserIcon,
  UsersIcon,
  WaypointsIcon,
  ZapIcon,
  BlocksIcon,
} from 'lucide-animated';

const ICON_MAP = {
  activity: ActivityIcon,
  angry: AngryIcon,
  ban: BanIcon,
  bell: BellIcon,
  bookmark: BookmarkIcon,
  bot: BotIcon,
  brain: BrainIcon,
  chart: ChartColumnIncreasingIcon,
  chartLine: ChartLineIcon,
  check: CheckIcon,
  chevronDown: ChevronDownIcon,
  chevronUp: ChevronUpIcon,
  coin: CircleDollarSignIcon,
  clock: ClockIcon,
  cloud: CloudSunIcon,
  cpu: CpuIcon,
  delete: DeleteIcon,
  download: DownloadIcon,
  earth: EarthIcon,
  eye: EyeIcon,
  pen: SquarePenIcon,
  file: FileTextIcon,
  fish: FishSymbolIcon,
  flame: FlameIcon,
  frown: FrownIcon,
  heart: HeartIcon,
  history: HistoryIcon,
  home: HomeIcon,
  link: LinkIcon,
  lock: LockIcon,
  logout: LogoutIcon,
  menu: MenuIcon,
  blocks: BlocksIcon,
  message: MessageCircleIcon,
  moon: MoonIcon,
  party: PartyPopperIcon,
  play: PlayIcon,
  plugZap: PlugZapIcon,
  refresh: RefreshCwIcon,
  rocket: RocketIcon,
  search: SearchIcon,
  settings: SettingsIcon,
  shieldCheck: ShieldCheckIcon,
  smile: SmileIcon,
  sparkles: SparklesIcon,
  sun: SunIcon,
  trendDown: TrendingDownIcon,
  trendUp: TrendingUpIcon,
  upvote: UpvoteIcon,
  upload: UploadIcon,
  user: UserIcon,
  users: UsersIcon,
  target: WaypointsIcon,
  zap: ZapIcon,
} as const;

export type AppIconKind = keyof typeof ICON_MAP;

export type AppAnimatedIconProps = {
  kind: AppIconKind;
  size?: number;
  className?: string;
  style?: CSSProperties;
  withMotion?: boolean;
} & Omit<HTMLAttributes<HTMLSpanElement>, 'children'>;

export function AppAnimatedIcon({
  kind,
  size = 18,
  className = '',
  style,
  withMotion = true,
  ...rest
}: AppAnimatedIconProps) {
  const Icon = ICON_MAP[kind];
  const inner = <Icon size={size} style={{ display: 'block' }} />;
  const mergedStyle: CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    lineHeight: 1,
    ...style,
  };
  const cn = className.trim();

  if (!withMotion) {
    return (
      <span className={cn} style={mergedStyle} {...rest}>
        {inner}
      </span>
    );
  }

  return (
    <motion.span
      className={cn}
      style={mergedStyle}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 480, damping: 28 }}
    >
      {inner}
    </motion.span>
  )
}

/** 帖子类型角标 */
export const postTypeIconKind = (type: string): AppIconKind => {
  const m: Record<string, AppIconKind> = {
    alpha: 'flame',
    signal: 'chart',
    analysis: 'file',
    discussion: 'message',
    news: 'file',
  };
  return m[type] ?? 'pen';
}

/**
 * 社群快捷标记：界面用动画图标，插入正文为 ASCII 短码（全站无 Unicode 绘文字）。
 */
export const REACTION_CELLS: { insert: string; kind: AppIconKind }[] = [
  { insert: ':r-smile:', kind: 'smile' },
  { insert: ':r-lol:', kind: 'smile' },
  { insert: ':r-rofl:', kind: 'party' },
  { insert: ':r-in-love:', kind: 'heart' },
  { insert: ':r-party:', kind: 'party' },
  { insert: ':r-cool:', kind: 'smile' },
  { insert: ':r-think:', kind: 'brain' },
  { insert: ':r-angry:', kind: 'angry' },
  { insert: ':r-rocket:', kind: 'rocket' },
  { insert: ':r-moon:', kind: 'moon' },
  { insert: ':r-gem:', kind: 'sparkles' },
  { insert: ':r-fire:', kind: 'flame' },
  { insert: ':r-upchart:', kind: 'trendUp' },
  { insert: ':r-downchart:', kind: 'trendDown' },
  { insert: ':r-money:', kind: 'coin' },
  { insert: ':r-flymoney:', kind: 'trendDown' },
  { insert: ':r-bull:', kind: 'trendUp' },
  { insert: ':r-bear:', kind: 'trendDown' },
  { insert: ':r-zap:', kind: 'zap' },
  { insert: ':r-ok:', kind: 'check' },
  { insert: ':r-x:', kind: 'ban' },
  { insert: ':r-100:', kind: 'sparkles' },
  { insert: ':r-hands:', kind: 'party' },
  { insert: ':r-eyes:', kind: 'eye' },
  { insert: ':r-strong:', kind: 'activity' },
  { insert: ':r-shake:', kind: 'users' },
  { insert: ':r-wow:', kind: 'smile' },
  { insert: ':r-shock:', kind: 'frown' },
  { insert: ':r-mind:', kind: 'brain' },
  { insert: ':r-plus:', kind: 'trendUp' },
  { insert: ':r-minus:', kind: 'trendDown' },
  { insert: ':r-heart:', kind: 'heart' },
  { insert: ':r-broken:', kind: 'heart' },
  { insert: ':r-aim:', kind: 'target' },
  { insert: ':r-warn:', kind: 'ban' },
  { insert: ':r-bell:', kind: 'bell' },
  { insert: ':r-idea:', kind: 'sparkles' },
  { insert: ':r-brain:', kind: 'brain' },
  { insert: ':r-data:', kind: 'chart' },
  { insert: ':r-cup:', kind: 'party' },
];
