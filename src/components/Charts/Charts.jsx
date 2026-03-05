/**
 * Charts Component
 * ----------------
 * Renders data visualizations using Chart.js.
 *
 * CHARTS INCLUDED:
 * 1. Sales by Region — Horizontal Bar Chart
 * 2. Category Distribution — Doughnut Chart
 * 3. Sales Over Time — Line Chart
 *
 * DARK MODE:
 * Chart.js renders to <canvas>, which is outside CSS's reach.
 * We pass an `isDark` prop and compute chart colors in JS to
 * match the current theme. Each chart's options are memoized
 * with the theme as a dependency so they recompute on toggle.
 *
 * PERFORMANCE:
 * - Each chart is wrapped in React.memo to prevent unnecessary re-renders
 * - Chart data is derived via useMemo in the parent (Dashboard)
 * - Chart.js canvas rendering is independent of React's virtual DOM,
 *   so chart updates don't trigger React reconciliation overhead
 */

import React, { useMemo, useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import styles from './Charts.module.css';

// Register Chart.js components (required for tree-shaking)
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

/**
 * Hook to detect mobile viewport for responsive charts.
 */
function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' && window.innerWidth <= breakpoint
  );

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint}px)`);
    const handler = (e) => setIsMobile(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [breakpoint]);

  return isMobile;
}

// Color palette (works in both themes — these are accent colors)
const COLORS = [
  '#3b82f6', '#ef4444', '#10b981', '#f59e0b',
  '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16',
  '#f97316', '#6366f1',
];

/**
 * Returns theme-aware colors for Chart.js options.
 * Since Chart.js renders to canvas (not DOM), CSS variables
 * don't apply — we must pass colors explicitly.
 */
function getChartThemeColors(isDark) {
  return {
    titleColor: isDark ? '#e2e8f0' : '#1e293b',
    tooltipBg: isDark ? '#334155' : '#1e293b',
    gridColor: isDark ? '#1e293b' : '#f1f5f9',
    tickColor: isDark ? '#94a3b8' : '#64748b',
    axisTickColor: isDark ? '#cbd5e1' : '#334155',
    legendColor: isDark ? '#cbd5e1' : '#334155',
    doughnutBorder: isDark ? '#1e293b' : '#ffffff',
    lineFill: isDark ? 'rgba(59, 130, 246, 0.15)' : 'rgba(59, 130, 246, 0.08)',
  };
}

/**
 * Sales by Region — Bar Chart
 */
const SalesByRegionChart = React.memo(function SalesByRegionChart({ data, isDark }) {
  const theme = getChartThemeColors(isDark);
  const isMobile = useIsMobile();

  const chartData = useMemo(() => {
    const labels = Object.keys(data);
    const values = Object.values(data);

    return {
      labels,
      datasets: [
        {
          label: 'Total Sales',
          data: values,
          backgroundColor: COLORS.slice(0, labels.length),
          borderColor: COLORS.slice(0, labels.length),
          borderWidth: 1,
          borderRadius: 6,
          barPercentage: 0.7,
        },
      ],
    };
  }, [data]);

  const options = useMemo(() => ({
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: 'Sales by Region',
        font: { size: isMobile ? 12 : 14, weight: '600' },
        color: theme.titleColor,
        padding: { bottom: isMobile ? 8 : 16 },
      },
      tooltip: {
        backgroundColor: theme.tooltipBg,
        titleFont: { size: 12 },
        bodyFont: { size: 12 },
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => `  ${ctx.parsed.x.toLocaleString()} units`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: theme.gridColor },
        ticks: { color: theme.tickColor, font: { size: isMobile ? 9 : 11 } },
      },
      y: {
        grid: { display: false },
        ticks: { color: theme.axisTickColor, font: { size: isMobile ? 10 : 12, weight: '500' } },
      },
    },
  }), [theme, isMobile]);

  return (
    <div className={styles.chartCard}>
      <div className={styles.chartBody} style={{ height: isMobile ? 220 : 280 }}>
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
});

/**
 * Category Distribution — Doughnut Chart
 */
const CategoryDistributionChart = React.memo(function CategoryDistributionChart({ data, isDark }) {
  const theme = getChartThemeColors(isDark);
  const isMobile = useIsMobile();

  const chartData = useMemo(() => {
    const labels = Object.keys(data);
    const values = Object.values(data);

    return {
      labels,
      datasets: [
        {
          data: values,
          backgroundColor: COLORS.slice(0, labels.length),
          borderColor: theme.doughnutBorder,
          borderWidth: 2,
          hoverOffset: 6,
        },
      ],
    };
  }, [data, theme.doughnutBorder]);

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    cutout: '55%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: theme.legendColor,
          font: { size: isMobile ? 10 : 11 },
          padding: isMobile ? 8 : 12,
          usePointStyle: true,
          pointStyle: 'circle',
          boxWidth: 8,
          boxHeight: 8,
        },
      },
      title: {
        display: true,
        text: 'Category Distribution',
        font: { size: isMobile ? 12 : 14, weight: '600' },
        color: theme.titleColor,
        padding: { bottom: isMobile ? 8 : 12 },
      },
      tooltip: {
        backgroundColor: theme.tooltipBg,
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => {
            const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
            const pct = ((ctx.parsed / total) * 100).toFixed(1);
            return `  ${ctx.label}: ${ctx.parsed.toLocaleString()} (${pct}%)`;
          },
        },
      },
    },
  }), [theme, isMobile]);

  return (
    <div className={styles.chartCard}>
      <div className={styles.doughnutBody} style={{ height: isMobile ? 280 : 340 }}>
        <Doughnut data={chartData} options={options} />
      </div>
    </div>
  );
});

/**
 * Sales Over Time — Line Chart
 */
const SalesOverTimeChart = React.memo(function SalesOverTimeChart({ data, isDark }) {
  const theme = getChartThemeColors(isDark);
  const isMobile = useIsMobile();

  const chartData = useMemo(() => {
    const labels = Object.keys(data);
    const values = Object.values(data);

    return {
      labels,
      datasets: [
        {
          label: 'Sales',
          data: values,
          borderColor: '#3b82f6',
          backgroundColor: theme.lineFill,
          borderWidth: isMobile ? 2 : 2.5,
          pointRadius: labels.length > 18 ? 0 : (isMobile ? 2 : 3),
          pointHoverRadius: isMobile ? 4 : 5,
          pointBackgroundColor: '#3b82f6',
          tension: 0.3,
          fill: true,
        },
      ],
    };
  }, [data, theme.lineFill, isMobile]);

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      intersect: false,
      mode: 'index',
    },
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: 'Sales Over Time',
        font: { size: isMobile ? 12 : 14, weight: '600' },
        color: theme.titleColor,
        padding: { bottom: isMobile ? 8 : 16 },
      },
      tooltip: {
        backgroundColor: theme.tooltipBg,
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => `  ${ctx.parsed.y.toLocaleString()} units`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: {
          color: theme.tickColor,
          font: { size: isMobile ? 8 : 10 },
          maxRotation: 45,
          autoSkip: true,
          maxTicksLimit: isMobile ? 6 : 12,
        },
      },
      y: {
        grid: { color: theme.gridColor },
        ticks: {
          color: theme.tickColor,
          font: { size: isMobile ? 9 : 11 },
          callback: (val) => val >= 1000 ? `${(val / 1000).toFixed(0)}k` : val,
        },
        beginAtZero: true,
      },
    },
  }), [theme, isMobile]);

  return (
    <div className={styles.chartCard}>
      <div className={styles.chartBody} style={{ height: isMobile ? 200 : 280 }}>
        <Line data={chartData} options={options} />
      </div>
    </div>
  );
});

/**
 * Charts Panel — combines all three charts.
 */
const ChartsPanel = React.memo(function ChartsPanel({ chartData, isDark }) {
  if (!chartData) return null;

  const { salesByRegion, categoryDistribution, salesOverTime } = chartData;

  return (
    <div className={styles.chartsGrid}>
      <SalesByRegionChart data={salesByRegion} isDark={isDark} />
      <CategoryDistributionChart data={categoryDistribution} isDark={isDark} />
      <SalesOverTimeChart data={salesOverTime} isDark={isDark} />
    </div>
  );
});

export default ChartsPanel;
