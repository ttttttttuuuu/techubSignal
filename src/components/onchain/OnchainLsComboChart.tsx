import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import Highcharts from 'highcharts'
import { HighchartsReact } from '@/lib/highchartsReact'
import type { LsTimePoint } from '@/types/onchainDashboard'
import { cn } from '@/lib/utils'

export function OnchainLsComboChart({
  data,
  className,
  fillContainer,
}: {
  data: LsTimePoint[]
  className?: string
  /** 在父级固定高度内垂直居中图表（与右侧块对齐） */
  fillContainer?: boolean
}) {
  const { t, i18n } = useTranslation()

  const options = useMemo((): Highcharts.Options => {
    const muted = '#666666'
    const grid = '#e5e5e5'
    const lineColor = '#212121'
    const areaColor = '#06b6d4'

    const ratioData = data.map((d) => [Date.parse(d.at), d.longShortRatio] as [number, number])
    const traderData = data.map((d) => [Date.parse(d.at), d.traders] as [number, number])

    return {
      chart: {
        type: 'line',
        backgroundColor: 'transparent',
        height: 280,
        style: { fontFamily: 'Manrope, system-ui, sans-serif' },
        spacing: [12, 16, 12, 12],
      },
      title: { text: undefined },
      credits: { enabled: false },
      legend: {
        align: 'left',
        verticalAlign: 'top',
        itemStyle: { color: muted, fontWeight: '700', fontSize: '11px' },
        symbolRadius: 2,
      },
      tooltip: {
        shared: true,
        xDateFormat: '%Y-%m-%d',
        valueDecimals: 2,
      },
      xAxis: {
        type: 'datetime',
        lineColor: grid,
        tickColor: grid,
        labels: { style: { color: muted, fontSize: '10px' } },
        gridLineWidth: 0,
      },
      yAxis: [
        {
          title: { text: t('onchain_dashboard.chart.legend_ratio'), style: { color: muted, fontSize: '11px' } },
          labels: { style: { color: muted, fontSize: '10px' } },
          gridLineColor: grid,
          min: undefined,
        },
        {
          title: { text: t('onchain_dashboard.chart.legend_traders'), style: { color: muted, fontSize: '11px' } },
          opposite: true,
          labels: { style: { color: muted, fontSize: '10px' } },
          gridLineWidth: 0,
        },
      ],
      plotOptions: {
        area: {
          fillOpacity: 0.22,
          lineWidth: 1,
          marker: { enabled: false, symbol: 'circle' },
        },
        line: {
          lineWidth: 2,
          marker: { enabled: false, radius: 3 },
        },
      },
      series: [
        {
          type: 'area',
          name: t('onchain_dashboard.chart.legend_traders'),
          yAxis: 1,
          data: traderData,
          color: areaColor,
          tooltip: { valueDecimals: 0 },
        },
        {
          type: 'line',
          name: t('onchain_dashboard.chart.legend_ratio'),
          yAxis: 0,
          data: ratioData,
          color: lineColor,
          tooltip: { valueDecimals: 3 },
        },
      ],
    }
  }, [data, i18n.language, t])

  if (data.length < 2) {
    return (
      <div
        className={cn(
          'flex min-h-[280px] items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 text-sm text-muted-foreground',
          className,
        )}
      >
        {t('onchain_dashboard.chart.empty')}
      </div>
    )
  }

  return (
    <div
      className={cn(
        'min-h-0 rounded-2xl border border-border bg-card/80 p-1 sm:p-2',
        fillContainer && 'flex h-full flex-col items-center justify-center',
        className,
      )}
    >
      <HighchartsReact highcharts={Highcharts} options={options} key={i18n.language} />
    </div>
  )
}
