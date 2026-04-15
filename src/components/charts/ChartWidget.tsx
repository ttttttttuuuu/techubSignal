import React, { useMemo } from 'react';

export interface ChartDataPoint {
  time: string;
  value: number;
  high?: number;
  low?: number;
  open?: number;
  close?: number;
}

export type ChartType = 'line' | 'bar' | 'area' | 'candlestick';

interface ChartWidgetProps {
  title: string;
  data: ChartDataPoint[];
  type?: ChartType;
  height?: number;
  showLegend?: boolean;
  showGrid?: boolean;
  color?: string;
  onDataPointClick?: (point: ChartDataPoint) => void;
}

export const ChartWidget: React.FC<ChartWidgetProps> = ({
  title,
  data,
  type = 'line',
  height = 300,
  showLegend = true,
  showGrid = true,
  color = 'var(--green)',
  onDataPointClick,
}) => {
  const stats = useMemo(() => {
    if (data.length === 0) return { min: 0, max: 0, avg: 0, current: 0 };

    const values = data.map((d) => d.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const current = values[values.length - 1];

    return { min, max, avg, current };
  }, [data]);

  const getYPosition = (value: number) => {
    const range = stats.max - stats.min || 1;
    return ((stats.max - value) / range) * (height - 60);
  };

  const getXPosition = (index: number) => {
    return (index / (data.length - 1 || 1)) * 100;
  };

  const renderLineChart = () => {
    if (data.length < 2) return null;

    const points = data
      .map((point, idx) => `${getXPosition(idx)}% ${getYPosition(point.value)}px`)
      .join(', ');

    return (
      <svg
        className="chart-svg"
        style={{ height: `${height}px` }}
        viewBox={`0 0 100 ${height}`}
        preserveAspectRatio="none"
      >
        {showGrid && (
          <>
            <line x1="0" y1="20%" x2="100" y2="20%" className="grid-line" />
            <line x1="0" y1="40%" x2="100" y2="40%" className="grid-line" />
            <line x1="0" y1="60%" x2="100" y2="60%" className="grid-line" />
            <line x1="0" y1="80%" x2="100" y2="80%" className="grid-line" />
          </>
        )}
        <polyline
          points={points}
          className="chart-line"
          style={{ stroke: color }}
          fill="none"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  };

  const renderBarChart = () => {
    return (
      <div className="chart-bars" style={{ height: `${height}px` }}>
        {data.map((point, idx) => (
          <div
            key={idx}
            className="chart-bar-item"
            onClick={() => onDataPointClick?.(point)}
            title={`${point.time}: ${point.value}`}
          >
            <div
              className="bar"
              style={{
                height: `${(point.value / stats.max) * 100}%`,
                background: color,
              }}
            ></div>
            <span className="bar-label">{point.time}</span>
          </div>
        ))}
      </div>
    );
  };

  const renderAreaChart = () => {
    if (data.length < 2) return null;

    const points = data
      .map((point, idx) => `${getXPosition(idx)}% ${getYPosition(point.value)}px`)
      .join(', ');

    const closingPath = `${points}, 100% ${height}px, 0% ${height}px`;

    return (
      <svg
        className="chart-svg"
        style={{ height: `${height}px` }}
        viewBox={`0 0 100 ${height}`}
        preserveAspectRatio="none"
      >
        {showGrid && (
          <>
            <line x1="0" y1="20%" x2="100" y2="20%" className="grid-line" />
            <line x1="0" y1="40%" x2="100" y2="40%" className="grid-line" />
            <line x1="0" y1="60%" x2="100" y2="60%" className="grid-line" />
            <line x1="0" y1="80%" x2="100" y2="80%" className="grid-line" />
          </>
        )}
        <polygon
          points={closingPath}
          className="chart-area"
          style={{ fill: `${color}20` }}
        />
        <polyline
          points={points}
          className="chart-line"
          style={{ stroke: color }}
          fill="none"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  };

  return (
    <div className="chart-widget">
      <div className="cw-header">
        <h3 className="cw-title">{title}</h3>
        <div className="cw-stats">
          <span className="stat">最高: {stats.max.toFixed(2)}</span>
          <span className="stat">最低: {stats.min.toFixed(2)}</span>
          <span className="stat">平均: {stats.avg.toFixed(2)}</span>
          <span className="stat current" style={{ color }}>
            当前: {stats.current.toFixed(2)}
          </span>
        </div>
      </div>

      <div className="cw-chart">
        {type === 'line' && renderLineChart()}
        {type === 'bar' && renderBarChart()}
        {type === 'area' && renderAreaChart()}
      </div>

      {showLegend && (
        <div className="cw-legend">
          <div className="legend-item">
            <span className="legend-color" style={{ background: color }}></span>
            <span className="legend-label">{title}</span>
          </div>
        </div>
      )}
    </div>
  );
};
