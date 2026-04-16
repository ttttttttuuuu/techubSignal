import { useMemo } from 'react'
import Highcharts from 'highcharts'
import { HighchartsReact } from '@/lib/highchartsReact'

type Metric = 'views' | 'engagement' | 'subscribers'

export function CreatorAnalyticsChart({
  metric,
  views,
  engagement,
  subscribers,
}: {
  metric: Metric
  views: { date: string; count: number }[]
  engagement: { date: string; rate: number }[]
  subscribers: { date: string; count: number }[]
}) {
  const options = useMemo((): Highcharts.Options => {
    const isDark = document.documentElement.classList.contains('dark')
    const muted = isDark ? '#a1a1aa' : '#666666'
    const grid = isDark ? '#27272a' : '#e5e5e5'

    let series: Highcharts.SeriesLineOptions[] = []
    let yTitle = ''

    if (metric === 'views') {
      series = [
        {
          type: 'line',
          name: 'views',
          data: views.map((d) => [new Date(`${d.date}T00:00:00`).getTime(), d.count]),
          color: '#ff5a12',
        },
      ]
    } else if (metric === 'engagement') {
      series = [
        {
          type: 'line',
          name: 'engagement',
          data: engagement.map((d) => [new Date(`${d.date}T00:00:00`).getTime(), Number((d.rate * 100).toFixed(2))]),
          color: '#10b981',
        },
      ]
      yTitle = '%'
    } else {
      series = [
        {
          type: 'line',
          name: 'subscribers',
          data: subscribers.map((d) => [new Date(`${d.date}T00:00:00`).getTime(), d.count]),
          color: '#3b82f6',
        },
      ]
    }

    return {
      chart: {
        type: 'line',
        backgroundColor: 'transparent',
        height: 280,
        style: { fontFamily: 'Manrope, system-ui, sans-serif' },
      },
      title: { text: undefined },
      credits: { enabled: false },
      legend: { enabled: false },
      xAxis: {
        type: 'datetime',
        lineColor: grid,
        tickColor: grid,
        labels: { style: { color: muted, fontSize: '10px' } },
      },
      yAxis: {
        title: yTitle ? { text: yTitle, style: { color: muted } } : { text: undefined },
        gridLineColor: grid,
        labels: { style: { color: muted, fontSize: '10px' } },
      },
      tooltip: {
        xDateFormat: '%Y-%m-%d',
        pointFormat: '<b>{point.y}</b>',
      },
      plotOptions: {
        line: { marker: { radius: 3 }, lineWidth: 2 },
      },
      series,
      lang: { numericSymbols: ['k', 'M', 'G'] },
    }
  }, [metric, views, engagement, subscribers])

  if (
    (metric === 'views' && views.length === 0) ||
    (metric === 'engagement' && engagement.length === 0) ||
    (metric === 'subscribers' && subscribers.length === 0)
  ) {
    return null
  }

  return <HighchartsReact highcharts={Highcharts} options={options} />
}
