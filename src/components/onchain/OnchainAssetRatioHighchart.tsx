import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import Highcharts from 'highcharts'
import { HighchartsReact } from '@/lib/highchartsReact'
import type { AssetLongShortRow } from '@/types/onchainDashboard'
import { cn } from '@/lib/utils'

export function OnchainAssetRatioHighchart({
  rows,
  className,
}: {
  rows: AssetLongShortRow[]
  className?: string
}) {
  const { t, i18n } = useTranslation()

  const options = useMemo((): Highcharts.Options => {
    const text = '#212121'
    const muted = '#666666'
    const grid = '#e5e5e5'
    const categories = rows.map((r) => r.symbol)
    const longData = rows.map((r) => r.longPct)
    const shortData = rows.map((r) => r.shortPct)
    const barH = Math.max(22, Math.min(32, Math.floor(360 / Math.max(rows.length, 1))))

    const LONG = '#65ca8d'
    const SHORT = '#e8758a'
    /** 仅绿/红相接的窄带做过渡；主体仍是实色（堆叠条左右各一段渐变） */
    const seam = '#b8c2b2'
    const longGradient: Highcharts.GradientColorObject = {
      linearGradient: { x1: 0, y1: 0, x2: 1, y2: 0 },
      stops: [
        [0, LONG],
        [0.9, LONG],
        [1, seam],
      ],
    }
    const shortGradient: Highcharts.GradientColorObject = {
      linearGradient: { x1: 0, y1: 0, x2: 1, y2: 0 },
      stops: [
        [0, seam],
        [0.12, SHORT],
        [1, SHORT],
      ],
    }

    return {
      chart: {
        type: 'bar',
        inverted: true,
        backgroundColor: 'transparent',
        height: Math.max(260, rows.length * (barH + 10) + 80),
        style: { fontFamily: 'Manrope, system-ui, sans-serif' },
        spacing: [8, 12, 8, 8],
      },
      title: { text: undefined },
      credits: { enabled: false },
      legend: {
        align: 'right',
        verticalAlign: 'top',
        itemStyle: { color: muted, fontWeight: '700', fontSize: '11px' },
      },
      tooltip: {
        shared: true,
        pointFormat: '<span style="color:{series.color}">\u25CF</span> {series.name}: <b>{point.y:.2f}%</b><br/>',
      },
      xAxis: {
        categories,
        lineWidth: 0,
        tickLength: 0,
        labels: { style: { color: text, fontWeight: '700', fontSize: '11px' } },
      },
      yAxis: {
        min: 0,
        max: 100,
        title: { text: undefined },
        labels: { format: '{value}%', style: { color: muted, fontSize: '10px' } },
        gridLineColor: grid,
      },
      plotOptions: {
        series: {
          stacking: 'normal',
          borderWidth: 0,
          dataLabels: {
            enabled: true,
            inside: true,
            format: '{point.y:.2f}%',
            style: { fontSize: '10px', fontWeight: '700', textOutline: 'none' },
          },
        },
        bar: { pointPadding: 0.12, groupPadding: 0.08, borderRadius: 4 },
      },
      series: [
        {
          type: 'bar',
          name: t('onchain_dashboard.chart.series_long'),
          data: longData,
          color: longGradient,
          dataLabels: {
            style: {
              color: '#ffffff',
              textOutline: '1px rgba(0,0,0,0.28)',
            },
          },
        },
        {
          type: 'bar',
          name: t('onchain_dashboard.chart.series_short'),
          data: shortData,
          color: shortGradient,
          dataLabels: {
            style: {
              color: '#1f2937',
              textOutline: '1px rgba(255,255,255,0.75)',
            },
          },
        },
      ],
    }
  }, [rows, i18n.language, t])

  if (rows.length === 0) {
    return (
      <div className={cn('flex min-h-[200px] items-center justify-center rounded-2xl border border-dashed border-border text-sm text-muted-foreground', className)}>
        {t('onchain_dashboard.chart.empty')}
      </div>
    )
  }

  return (
    <div className={cn('flex min-h-0 min-w-0 flex-col rounded-2xl border border-border bg-card/80 p-1 sm:p-2', className)}>
      <div className="min-h-0 min-w-0 flex-1">
        <HighchartsReact highcharts={Highcharts} options={options} key={i18n.language} />
      </div>
    </div>
  )
}
