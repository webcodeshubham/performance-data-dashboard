/**
 * VirtualizedTable Component
 * --------------------------
 * Renders a large dataset efficiently using react-window v2.
 *
 * WHAT IS VIRTUALIZATION?
 * Instead of rendering all 10,000+ rows in the DOM, virtualization
 * only renders the rows currently visible in the viewport (plus a
 * small buffer). As the user scrolls, rows are recycled — old ones
 * are removed and new ones are added.
 *
 * WHY THIS MATTERS:
 * - 10k DOM nodes = ~300MB memory, slow layout, jank
 * - 20 visible DOM nodes = ~2MB memory, smooth 60fps scrolling
 *
 * REACT.MEMO:
 * The entire table is wrapped in React.memo to prevent re-renders
 * when parent state changes that don't affect table data.
 */

import React, { useCallback, useMemo } from 'react';
import { List } from 'react-window';
import styles from './VirtualizedTable.module.css';
import { formatCurrency, formatNumber } from '../../utils/performanceUtils';

const ROW_HEIGHT = 44;
const ROW_HEIGHT_MOBILE = 40;
const TABLE_HEIGHT = 520;
const TABLE_HEIGHT_MOBILE = 400;

const COLUMNS = [
  { key: 'id', label: 'ID', flex: '0 0 60px', hideOnMobile: true },
  { key: 'name', label: 'Name', flex: '2 1 120px' },
  { key: 'category', label: 'Category', flex: '1.4 1 100px', hideOnMobile: true },
  { key: 'price', label: 'Price', flex: '1 1 80px' },
  { key: 'sales', label: 'Sales', flex: '1 1 70px' },
  { key: 'region', label: 'Region', flex: '1.4 1 100px' },
  { key: 'date', label: 'Date', flex: '1.2 1 90px' },
  { key: 'rating', label: 'Rating', flex: '0.8 1 70px' },
];

/**
 * Hook to detect mobile viewport for responsive column display.
 */
function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = React.useState(
    typeof window !== 'undefined' && window.innerWidth <= breakpoint
  );

  React.useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpoint}px)`);
    const handler = (e) => setIsMobile(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [breakpoint]);

  return isMobile;
}

/**
 * Individual row renderer (react-window v2 rowComponent).
 *
 * PERFORMANCE:
 * This function is called for every visible row. It receives the row
 * index and style (position) from react-window, plus any extra props
 * passed via `rowProps`.
 *
 * react-window v2 API: The row component receives:
 *   - index: the row index
 *   - style: positioning styles (position, transform, height, width)
 *   - ...rowProps: any extra props passed to the List
 */
function TableRow({ index, style, items, columns }) {
  const item = items[index];

  if (!item) return null;

  const isEven = index % 2 === 0;

  return (
    <div
      className={`${styles.row} ${isEven ? styles.rowEven : styles.rowOdd}`}
      style={style}
      role="row"
      aria-rowindex={index + 2}
    >
      {columns.map((col) => {
        let value = item[col.key];

        if (col.key === 'price') value = formatCurrency(value);
        else if (col.key === 'sales') value = formatNumber(value);
        else if (col.key === 'rating') value = `⭐ ${value}`;

        return (
          <div
            key={col.key}
            className={styles.cell}
            style={{ flex: col.flex }}
            role="cell"
          >
            {value}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Sort indicator for column headers.
 */
function SortIndicator({ field, sortField, sortDirection }) {
  if (field !== sortField) {
    return <span className={styles.sortIcon}>⇅</span>;
  }
  return (
    <span className={styles.sortIconActive}>
      {sortDirection === 'asc' ? '↑' : '↓'}
    </span>
  );
}

/**
 * Main VirtualizedTable component.
 */
const VirtualizedTable = React.memo(function VirtualizedTable({
  data,
  sortField,
  sortDirection,
  onSort,
}) {
  const isMobile = useIsMobile();

  /**
   * Filter columns for mobile — hide less important columns
   * to fit the table in the viewport without horizontal scroll.
   */
  const visibleColumns = useMemo(
    () => (isMobile ? COLUMNS.filter((col) => !col.hideOnMobile) : COLUMNS),
    [isMobile]
  );

  /**
   * Memoize the row props passed to each row via rowProps.
   * This prevents unnecessary re-renders of rows when
   * the parent re-renders for unrelated reasons.
   */
  const rowProps = useMemo(
    () => ({
      items: data,
      columns: visibleColumns,
    }),
    [data, visibleColumns]
  );

  /**
   * Memoized sort handler.
   * useCallback ensures this function reference is stable,
   * preventing header re-renders.
   */
  const handleSort = useCallback(
    (field) => {
      if (onSort) onSort(field);
    },
    [onSort]
  );

  return (
    <div className={styles.tableContainer} role="table" aria-label="Product data table">
      {/* Table Header */}
      <div className={styles.header} role="row">
        {visibleColumns.map((col) => (
          <div
            key={col.key}
            className={styles.headerCell}
            style={{ flex: col.flex }}
            onClick={() => handleSort(col.key)}
            role="columnheader"
            aria-sort={
              sortField === col.key
                ? sortDirection === 'asc'
                  ? 'ascending'
                  : 'descending'
                : 'none'
            }
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleSort(col.key);
              }
            }}
          >
            <span>{col.label}</span>
            <SortIndicator
              field={col.key}
              sortField={sortField}
              sortDirection={sortDirection}
            />
          </div>
        ))}
      </div>

      {/* Virtualized Rows — react-window v2 API */}
      <div style={{ height: isMobile ? TABLE_HEIGHT_MOBILE : TABLE_HEIGHT }}>
        <List
          defaultHeight={isMobile ? TABLE_HEIGHT_MOBILE : TABLE_HEIGHT}
          rowCount={data.length}
          rowHeight={isMobile ? ROW_HEIGHT_MOBILE : ROW_HEIGHT}
          rowComponent={TableRow}
          rowProps={rowProps}
          overscanCount={10}
          style={{ height: isMobile ? TABLE_HEIGHT_MOBILE : TABLE_HEIGHT, overflow: 'auto' }}
        />
      </div>
    </div>
  );
});

export default VirtualizedTable;
