import { AnimatePresence, motion } from 'framer-motion'
import { XIcon } from 'lucide-animated'
import { cn } from '@/lib/utils'

function genCandles(seed: number, count = 20) {
  const candles: { open: number; close: number; high: number; low: number }[] = []
  let price = 80000 + seed * 1000
  for (let i = 0; i < count; i++) {
    const open = price
    const change = (Math.sin(i * seed * 0.7 + seed) * 0.03 + (Math.random() - 0.49) * 0.02) * price
    const close = open + change
    const high = Math.max(open, close) + Math.abs(change) * (0.3 + Math.random() * 0.4)
    const low = Math.min(open, close) - Math.abs(change) * (0.3 + Math.random() * 0.4)
    candles.push({ open, close, high, low })
    price = close
  }
  return candles
}

const CHART_DATA: Record<string, Record<string, ReturnType<typeof genCandles>>> = {
  'BTC/USDT': { '15m': genCandles(1), '1h': genCandles(2), '4h': genCandles(3) },
  'ETH/USDT': { '15m': genCandles(4, 20), '1h': genCandles(5, 20), '4h': genCandles(6, 20) },
}

const CHART_PRICES: Record<string, { price: string; change: string; up: boolean }> = {
  'BTC/USDT': { price: '83,420', change: '+2.34%', up: true },
  'ETH/USDT': { price: '3,218', change: '-0.87%', up: false },
}

function KLineMiniChart({ pair, tf }: { pair: string; tf: string }) {
  const candles = CHART_DATA[pair]?.[tf] ?? []
  const W = 380
  const H = 120
  const pad = { l: 4, r: 4, t: 6, b: 4 }
  const allHigh = candles.map((c) => c.high)
  const allLow = candles.map((c) => c.low)
  const hi = Math.max(...allHigh, 1)
  const lo = Math.min(...allLow)
  const scaleY = (v: number) => pad.t + (1 - (v - lo) / (hi - lo)) * (H - pad.t - pad.b)
  const cw = (W - pad.l - pad.r) / Math.max(candles.length, 1)
  const bw = Math.max(2, cw * 0.55)
  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} className="block max-h-[120px]" aria-hidden>
      {candles.map((c, i) => {
        const x = pad.l + i * cw + cw / 2
        const isUp = c.close >= c.open
        const col = isUp ? '#00d97e' : '#f6637a'
        const bodyTop = scaleY(Math.max(c.open, c.close))
        const bodyBot = scaleY(Math.min(c.open, c.close))
        const bodyH = Math.max(1, bodyBot - bodyTop)
        return (
          <g key={i}>
            <line x1={x} y1={scaleY(c.high)} x2={x} y2={scaleY(c.low)} stroke={col} strokeWidth="1" />
            <rect x={x - bw / 2} y={bodyTop} width={bw} height={bodyH} fill={col} />
          </g>
        )
      })}
    </svg>
  )
}

export type CommunitySquareChartPanelProps = {
  showChart: boolean
  chartPair: string
  chartTf: string
  onPairChange: (pair: string) => void
  onTfChange: (tf: string) => void
  onClose: () => void
}

export function CommunitySquareChartPanel({
  showChart,
  chartPair,
  chartTf,
  onPairChange,
  onTfChange,
  onClose,
}: CommunitySquareChartPanelProps) {
  return (
    <AnimatePresence>
      {showChart && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="mb-2.5 overflow-hidden rounded-xl border border-border bg-muted/30"
        >
          <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2 pt-2.5">
            <div className="flex gap-1">
              {['BTC/USDT', 'ETH/USDT'].map((p) => (
                <button
                  key={p}
                  type="button"
                  className={cn(
                    'rounded-lg border px-2.5 py-0.5 text-[11px] font-semibold transition-colors',
                    chartPair === p
                      ? 'border-primary bg-primary/15 text-primary'
                      : 'border-border bg-transparent text-muted-foreground',
                  )}
                  onClick={() => onPairChange(p)}
                >
                  {p}
                </button>
              ))}
            </div>
            <div className="ml-auto flex items-center gap-2 text-sm font-display">
              <span className="text-[15px] font-bold">{CHART_PRICES[chartPair]?.price}</span>
              <span
                className={cn('text-xs font-semibold', CHART_PRICES[chartPair]?.up ? 'text-green-600' : 'text-red-500')}
              >
                {CHART_PRICES[chartPair]?.change}
              </span>
              <button
                type="button"
                className="flex size-[22px] items-center justify-center rounded-full text-muted-foreground hover:bg-destructive/20 hover:text-destructive"
                onClick={onClose}
              >
                <XIcon size={14} className="text-muted-foreground" />
              </button>
            </div>
          </div>
          <div className="flex gap-1 px-3 pb-1.5">
            {(['15m', '1h', '4h'] as const).map((tf) => (
              <button
                key={tf}
                type="button"
                className={cn(
                  'rounded-md border px-2 py-0.5 text-[11px] transition-colors',
                  chartTf === tf
                    ? 'border-primary bg-primary/15 text-primary'
                    : 'border-border text-muted-foreground',
                )}
                onClick={() => onTfChange(tf)}
              >
                {tf}
              </button>
            ))}
          </div>
          <div className="px-2 pb-2 pt-0.5">
            <KLineMiniChart pair={chartPair} tf={chartTf} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
