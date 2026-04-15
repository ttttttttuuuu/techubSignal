import type { DeepReport } from './types'

/** 微信原文参考（静态资料与 KPI 结构来源） */
export const DEEP_REPORT_SOURCE_URL = 'https://mp.weixin.qq.com/s/jifo78ZKWg9BmsyVKiPt1w'

export const DEEP_REPORTS: DeepReport[] = [
  {
    id: '2026-04-14',
    dateISO: '2026-04-14',
    title: '一夜之间18万人爆仓！BTC暴涨4.72%，空头血洗$4.3亿 | 4月14日深度',
    preamble:
      '预告语: 昨夜BTC从$71,080暴涨至$74,437，涨幅4.72%。18.1万人被清算，空头$430M惨遭血洗。恐惧指数从12回升至21。听起来像大反转——但ETF同日流出$3.26亿，霍尔木兹封锁令今日执行，明天4/15还有$28亿报税抛压。今日TECHUB NEWS深度解析这个「涨了但仍要谨慎」的市场...',
    metaLine: '2026年04月14日 | 星期二 | 数据截止: 2026-04-14 04:42 UTC',
    access: 'preview_then_paywall',
    lockedPercentHint: 75,
    sourceUrl: DEEP_REPORT_SOURCE_URL,
    kpis: [
      { label: 'BTC价格', value: '$74,437', sub: '+4.72%' },
      { label: 'ETH价格', value: '$2,366.47', sub: '+7.64%', warn: true },
      { label: 'F&G指数', value: '21', sub: '极度恐惧' },
      { label: '总市值', value: '$2.60T', sub: '+4.31%' },
      { label: 'BTC ETF日流 (4/13)', value: '-$325.81M', sub: '与反弹背离', warn: true },
      { label: 'ETH ETF日流 (4/13)', value: '+$7.73M' },
      { label: '总OI', value: '$124.68B', sub: '+9.40%', warn: true },
      { label: '今日评分', value: '5.6/10' },
    ],
    sections: [
      {
        id: 's0',
        title: '速览',
        premium: false,
        blocks: [
          {
            type: 'table',
            caption: '关键位与事件',
            columns: ['指标', '数值/说明'],
            rows: [
              ['BTC支撑位', 'S1: ~$71,000 / S2: ~$68,000'],
              ['BTC阻力位', 'R1: ~$76,000 / R2: ~$78,500'],
              ['今日头条事件', '[!] ETF流出$325.81M与价格反弹背离 + 税季$2.8B压力'],
              ['BTC主导率', '57.26%'],
              ['24h成交量', '$126.60B (+77.86%) [!]'],
              ['最大风险事件', 'BTC ETF持续流出 + 税季截止日4/15'],
            ],
          },
          {
            type: 'callout',
            text: '重要免责声明: 本报告仅供信息参考, 不构成任何投资建议或邀约。数字资产具有高波动性及风险, 投资前请独立判断并咨询专业顾问。',
          },
        ],
      },
      {
        id: 'ch1',
        title: '第一章 市场概览与核心指标',
        premium: false,
        blocks: [
          { type: 'h', level: 3, text: '1.1 主要资产价格表' },
          {
            type: 'table',
            caption: '来源: CoinGecko API',
            columns: ['资产', '现价(USD)', '24h涨跌', '市值', '备注'],
            rows: [
              ['BTC', '$74,437', '+4.72%', '$1.49T', '强力反弹; 空头遭大规模清算'],
              ['ETH', '$2,366.47', '+7.64%', '$285.62B', '[!] 领涨主流'],
              ['BNB', '$615.70', '+3.16%', '$83.95B', '跟涨反弹'],
              ['SOL', '$85.76', '+4.34%', '$49.32B', '同步反弹'],
            ],
          },
          { type: 'h', level: 3, text: '1.3 恐贪指数近7日走势' },
          {
            type: 'p',
            text: '恐贪指数从昨日周期低点12回升至今日21(+9)，但仍处于极度恐惧区间。BTC单日+4.72%反弹为主要推动力。逆向指标视角：F&G=12是近期极端读数；但税季截止日4/15在即，ETF连续流出构成压力，反弹持续性需密切跟踪。',
          },
          {
            type: 'table',
            caption: '1.4 与昨日数据对比（节选）',
            columns: ['指标', '昨日', '今日', '评估'],
            rows: [
              ['BTC价格', '$71,080', '$74,437', '强力反弹'],
              ['F&G指数', '12', '21 (+9)', '改善仍极度恐惧'],
              ['清算量', '$170.29M', '$534.60M', '空头清算占80.5%'],
            ],
          },
          {
            type: 'p',
            text: '【AI解读 - 市场概览】若BTC能站稳$74,000以上且ETF资金在税季结束后转为净流入，则此次反弹具备可持续性；若BTC在$74,000-$76,000区间遇阻且ETF持续净流出，则本次反弹可能仅为技术性修复。',
          },
        ],
      },
      {
        id: 'ch2',
        title: '第二章 BTC/ETH 技术面分析',
        premium: false,
        blocks: [
          { type: 'h', level: 3, text: '2.1 BTC关键价格位' },
          {
            type: 'table',
            columns: ['类型', '价格位', '说明'],
            rows: [
              ['阻力位 R2', '~$78,500', '前期高点区域'],
              ['阻力位 R1', '~$76,000', '多头短期目标'],
              ['现价', '$74,437', '位于R1下方'],
              ['支撑位 S1', '~$71,000', '昨日低点区域'],
              ['支撑位 S2', '~$68,000', '本轮调整关键底部'],
            ],
          },
          {
            type: 'p',
            text: 'BTC量价齐升，但全市场成交量暴增可能含大量空头被动平仓。ETH领涨+7.64%且OI+14.12%，资金在反弹中向ETH倾斜。清算以空头为主($430M≈80.5%)，短期做空成本急剧上升。',
          },
        ],
      },
      {
        id: 'ch3',
        title: '第三章 ETF与现货资金面',
        premium: false,
        blocks: [
          {
            type: 'p',
            text: '[!] 重要背离信号：BTC价格单日+4.72%强力反弹，但BTC ETF同日净流出$325.81M — 价格与资金流呈现罕见背离。ETF资金面总评：4/14数据将决定背离是否持续。',
          },
          {
            type: 'table',
            caption: '3.1 BTC现货ETF综合数据（节选）',
            columns: ['指标', '数据', '备注'],
            rows: [
              ['4月13日单日净流量', '-$325.81M', '4月以来最大单日净流出'],
              ['累计总净流入', '$56.42B', '自获批以来'],
            ],
          },
          {
            type: 'p',
            text: '【AI解读 - ETF资金面】若BTC ETF次日数据转为净流入，则4/13流出为税季一次性行为；若连续多日净流出且ETH ETF同步转负，则机构全面撤离信号需高度重视。',
          },
        ],
      },
      {
        id: 'ch4',
        title: '第四章 链上、稳定币与流动性',
        premium: true,
        blocks: [
          {
            type: 'p',
            text: '数据截止: 2026-04-14 12:45 CST | 来源: DefiLlama / CryptoQuant / Glassnode / Blockchain.com。本章含链上筹码、稳定币净流入、流动性分布与风险情景推演 —— 完整版含多表与机构级标注。',
          },
          {
            type: 'p',
            text: '（以下为付费区示意）稳定币总市值与交易所净流入若持续背离，往往预示波动率抬升；配合霍尔木兹地缘与税季结束后的ETF数据，可构建三套情景概率。解锁后可见完整图表与操作建议框架。',
          },
        ],
      },
      {
        id: 'ch5',
        title: '第五章 宏观与风控清单（VIP）',
        premium: true,
        blocks: [
          {
            type: 'p',
            text: '本章仅对付费会员开放：含一周事件日历、关键数据发布时间、仓位与对冲清单模板。',
          },
        ],
      },
    ],
    disclaimer:
      '重要免责声明: 本报告仅供信息参考, 不构成任何投资建议或邀约。数字资产具有高波动性及风险, 投资前请独立判断并咨询专业顾问。',
  },
  {
    id: '2026-04-13',
    dateISO: '2026-04-13',
    title: '税季前夕：资金费率与清算结构全拆解 | 4月13日深度',
    preamble: '',
    metaLine: '2026年04月13日 | 数据截止: 2026-04-13 08:00 UTC',
    access: 'premium_only',
    sourceUrl: DEEP_REPORT_SOURCE_URL,
    lockedPercentHint: 100,
    kpis: [],
    premiumTeaser:
      '本日为机构级完整版：含全市场清算热力、山寨季指标与期权偏度。订阅 PRO 后可与历史日报对照复盘。',
    sections: [],
    disclaimer:
      '重要免责声明: 本报告仅供信息参考, 不构成任何投资建议或邀约。数字资产具有高波动性及风险, 投资前请独立判断并咨询专业顾问。',
  },
  {
    id: '2026-04-11',
    dateISO: '2026-04-11',
    title: '震荡市生存指南：波动率与区间策略 | 4月11日深度',
    preamble: '市场在极度恐惧区间反复，本文给出区间交易与仓位管理要点（试读含第一节）。',
    metaLine: '2026年04月11日 | 数据截止: 2026-04-11 06:00 UTC',
    access: 'preview_then_paywall',
    lockedPercentHint: 50,
    sourceUrl: DEEP_REPORT_SOURCE_URL,
    kpis: [
      { label: 'BTC价格', value: '$72,100', sub: '-1.2%' },
      { label: 'F&G指数', value: '15', sub: '极度恐惧' },
    ],
    sections: [
      {
        id: 'a1',
        title: '第一节 波动率与区间',
        premium: false,
        blocks: [
          {
            type: 'p',
            text: '隐含波动率回落而 realized vol 仍高，说明期权定价与现货走势存在缺口；短线宜缩小杠杆，以区间上沿减仓、下沿分批为主。',
          },
        ],
      },
      {
        id: 'a2',
        title: '第二节 案例与复盘（付费）',
        premium: true,
        blocks: [
          {
            type: 'p',
            text: '含三套历史震荡行情复盘与参数化回测表格；解锁后可见。',
          },
        ],
      },
    ],
    disclaimer:
      '重要免责声明: 本报告仅供信息参考, 不构成任何投资建议或邀约。数字资产具有高波动性及风险, 投资前请独立判断并咨询专业顾问。',
  },
]

export function getReportById(id: string): DeepReport | undefined {
  return DEEP_REPORTS.find((r) => r.id === id)
}
