/**
 * Dashboard Component
 * -------------------
 * Main orchestrator that composes all sub-components and manages
 * the data processing pipeline.
 *
 * DATA FLOW:
 *
 *   Raw Data (from API)
 *       ↓
 *   Filter (via effectiveFilters)
 *       ↓
 *   Sort (via sortField + sortDirection)
 *       ↓
 *   Paginate (via page + pageSize)
 *       ↓
 *   Render: Table + Charts
 *
 * PERFORMANCE ARCHITECTURE:
 * Each transformation step is memoized with useMemo.
 * This means if only the page changes, filtering and sorting
 * are NOT recomputed — only pagination slicing runs.
 *
 * Similarly, charts aggregate from filteredData (before sorting
 * and pagination), so changing sort order does not recompute
 * chart data.
 */

import React, { useMemo, useCallback, useEffect } from 'react';
import Filters from '../Filters/Filters';
import DataTable from '../DataTable/DataTable';
import ChartsPanel from '../Charts/Charts';
import { LoadingSpinner, ErrorState } from '../LoadingState/LoadingState';
import { useDataset } from '../../hooks/useDataset';
import { useFilters } from '../../hooks/useFilters';
import { useSorting } from '../../hooks/useSorting';
import { usePagination } from '../../hooks/usePagination';
import { useTheme } from '../../hooks/useTheme';
import { filterData, sortData, aggregateChartData } from '../../utils/dataProcessing';
import { formatNumber } from '../../utils/performanceUtils';
import styles from './Dashboard.module.css';

const Dashboard = React.memo(function Dashboard() {
  // ─── Theme ──────────────────────────────────────────────────────
  const { theme, isDark, toggleTheme } = useTheme();

  // ─── Data Fetching ──────────────────────────────────────────────
  const { data: rawData, loading, error, refetch } = useDataset();

  // ─── Filter State ───────────────────────────────────────────────
  const {
    filters,
    effectiveFilters,
    updateFilter,
    resetFilters,
    hasActiveFilters,
  } = useFilters();

  // ─── Sorting State ──────────────────────────────────────────────
  const { sortField, sortDirection, toggleSort } = useSorting();

  // ─── Data Processing Pipeline (Memoized) ────────────────────────

  /**
   * STEP 1: Filter
   * Only recomputes when rawData or effectiveFilters change.
   * Changing sort or page does NOT trigger re-filtering.
   */
  const filteredData = useMemo(() => {
    if (!rawData.length) return [];
    return filterData(rawData, effectiveFilters);
  }, [rawData, effectiveFilters]);

  /**
   * STEP 2: Sort
   * Only recomputes when filteredData, sortField, or sortDirection change.
   * Changing page does NOT trigger re-sorting.
   */
  const sortedData = useMemo(() => {
    return sortData(filteredData, sortField, sortDirection);
  }, [filteredData, sortField, sortDirection]);

  /**
   * STEP 3: Chart Aggregation
   * Uses filteredData (not sorted/paginated) for complete picture.
   * Only recomputes when filters change — not on sort or page changes.
   */
  const chartData = useMemo(() => {
    if (!filteredData.length) return null;
    return aggregateChartData(filteredData);
  }, [filteredData]);

  // ─── Pagination ─────────────────────────────────────────────────
  const pagination = usePagination(sortedData.length);

  /**
   * Reset to page 1 when filters or sorting changes.
   * This prevents showing an empty page when filters
   * reduce the total number of pages.
   */
  useEffect(() => {
    pagination.resetPage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveFilters, sortField, sortDirection]);

  /**
   * Memoized sort handler passed to the table.
   */
  const handleSort = useCallback(
    (field) => {
      toggleSort(field);
    },
    [toggleSort]
  );

  // ─── Loading & Error States ─────────────────────────────────────
  if (loading) {
    return (
      <div className={styles.dashboard}>
        <Header isDark={isDark} onToggleTheme={toggleTheme} />
        <LoadingSpinner message="Loading 12,000 records..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.dashboard}>
        <Header isDark={isDark} onToggleTheme={toggleTheme} />
        <ErrorState error={error} onRetry={refetch} />
      </div>
    );
  }

  // ─── Summary Stats ──────────────────────────────────────────────
  const stats = {
    totalRecords: rawData.length,
    filteredRecords: filteredData.length,
    avgPrice:
      filteredData.length > 0
        ? (filteredData.reduce((sum, d) => sum + d.price, 0) / filteredData.length).toFixed(2)
        : 0,
    totalSales:
      filteredData.reduce((sum, d) => sum + d.sales, 0),
  };

  return (
    <div className={styles.dashboard}>
      <Header isDark={isDark} onToggleTheme={toggleTheme} />

      {/* Stats Cards */}
      <div className={styles.statsGrid}>
        <StatCard
          label="Total Records"
          value={formatNumber(stats.totalRecords)}
          accent="#3b82f6"
        />
        <StatCard
          label="Filtered Results"
          value={formatNumber(stats.filteredRecords)}
          accent="#10b981"
        />
        <StatCard
          label="Avg. Price"
          value={`$${stats.avgPrice}`}
          accent="#f59e0b"
        />
        <StatCard
          label="Total Sales"
          value={formatNumber(stats.totalSales)}
          accent="#8b5cf6"
        />
      </div>

      {/* Filters */}
      <Filters
        filters={filters}
        onFilterChange={updateFilter}
        onReset={resetFilters}
        hasActiveFilters={hasActiveFilters}
        totalResults={filteredData.length}
      />

      {/* Charts */}
      <ChartsPanel chartData={chartData} isDark={isDark} />

      {/* Data Table */}
      <DataTable
        data={sortedData}
        sortField={sortField}
        sortDirection={sortDirection}
        onSort={handleSort}
        pagination={pagination}
      />
    </div>
  );
});

/**
 * Dashboard Header with theme toggle.
 */
const Header = React.memo(function Header({ isDark, onToggleTheme }) {
  return (
    <header className={styles.header}>
      <div className={styles.headerLeft}>
        <h1 className={styles.title}>Data Explorer Dashboard</h1>
        <p className={styles.subtitle}>
          Performance-optimized dashboard for exploring large datasets
        </p>
      </div>
      <div className={styles.headerRight}>
        <button
          className={styles.themeToggle}
          onClick={onToggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? '☀️' : '🌙'}
        </button>
        <div className={styles.badge}>
          <span className={styles.badgeDot}></span>
          Performance Mode
        </div>
      </div>
    </header>
  );
});

/**
 * Stat Card — displays a single KPI metric.
 */
const StatCard = React.memo(function StatCard({ label, value, accent }) {
  return (
    <div className={styles.statCard}>
      <div className={styles.statAccent} style={{ backgroundColor: accent }}></div>
      <div className={styles.statContent}>
        <span className={styles.statLabel}>{label}</span>
        <span className={styles.statValue}>{value}</span>
      </div>
    </div>
  );
});

export default Dashboard;
