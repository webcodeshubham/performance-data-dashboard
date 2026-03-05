/**
 * DataTable Component
 * -------------------
 * Orchestrator component that combines the virtualized table
 * with pagination controls and table metadata.
 *
 * COMPONENT COMPOSITION PATTERN:
 * Rather than building one monolithic table component, we compose:
 * - VirtualizedTable (rendering)
 * - Pagination controls (navigation)
 * - Table info bar (metadata)
 *
 * This keeps each piece focused and independently testable.
 */

import React, { useMemo } from 'react';
import VirtualizedTable from '../VirtualizedTable/VirtualizedTable';
import { EmptyState } from '../LoadingState/LoadingState';
import { formatNumber } from '../../utils/performanceUtils';
import styles from './DataTable.module.css';

const ArrowFirst = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="11 17 6 12 11 7" />
    <polyline points="18 17 13 12 18 7" />
  </svg>
);
const ArrowPrev = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
);
const ArrowNext = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6" />
  </svg>
);
const ArrowLast = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="13 17 18 12 13 7" />
    <polyline points="6 17 11 12 6 7" />
  </svg>
);

/**
 * Pagination controls component.
 */
const Pagination = React.memo(function Pagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  hasNextPage,
  hasPreviousPage,
  onNextPage,
  onPrevPage,
  onFirstPage,
  onLastPage,
  onPageSizeChange,
  startIndex,
  endIndex,
}) {
  return (
    <div className={styles.paginationBar}>
      <div className={styles.paginationInfo}>
        Showing {formatNumber(startIndex + 1)}–{formatNumber(endIndex)} of{' '}
        {formatNumber(totalItems)} records
      </div>

      <div className={styles.paginationControls}>
        <label className={styles.pageSizeLabel}>
          Rows:
          <select
            className={styles.pageSizeSelect}
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
          >
            <option value={50}>50</option>
            <option value={100}>100</option>
            <option value={250}>250</option>
            <option value={500}>500</option>
          </select>
        </label>

        <div className={styles.pageButtons}>
          <button
            className={styles.pageButton}
            onClick={onFirstPage}
            disabled={!hasPreviousPage}
            aria-label="First page"
          >
            <ArrowFirst />
          </button>
          <button
            className={styles.pageButton}
            onClick={onPrevPage}
            disabled={!hasPreviousPage}
            aria-label="Previous page"
          >
            <ArrowPrev />
          </button>

          <span className={styles.pageIndicator}>
            Page {page} of {totalPages}
          </span>

          <button
            className={styles.pageButton}
            onClick={onNextPage}
            disabled={!hasNextPage}
            aria-label="Next page"
          >
            <ArrowNext />
          </button>
          <button
            className={styles.pageButton}
            onClick={onLastPage}
            disabled={!hasNextPage}
            aria-label="Last page"
          >
            <ArrowLast />
          </button>
        </div>
      </div>
    </div>
  );
});

/**
 * Main DataTable wrapper.
 */
const DataTable = React.memo(function DataTable({
  data,
  sortField,
  sortDirection,
  onSort,
  pagination,
}) {
  const {
    page,
    totalPages,
    totalItems,
    pageSize,
    hasNextPage,
    hasPreviousPage,
    nextPage,
    prevPage,
    firstPage,
    lastPage,
    changePageSize,
    startIndex,
    endIndex,
  } = pagination;

  /**
   * Compute the display slice based on pagination.
   * useMemo prevents re-slicing on every render.
   */
  const displayData = useMemo(() => {
    const start = (page - 1) * pageSize;
    const end = Math.min(start + pageSize, data.length);
    return data.slice(start, end);
  }, [data, page, pageSize]);

  if (data.length === 0) {
    return <EmptyState message="No records match your filters" />;
  }

  return (
    <div className={styles.dataTableWrapper}>
      <div className={styles.tableInfo}>
        <span className={styles.recordCount}>
          {formatNumber(totalItems)} records
        </span>
        {sortField && (
          <span className={styles.sortInfo}>
            Sorted by <strong>{sortField}</strong> ({sortDirection === 'asc' ? '↑ ascending' : '↓ descending'})
          </span>
        )}
      </div>

      <VirtualizedTable
        data={displayData}
        sortField={sortField}
        sortDirection={sortDirection}
        onSort={onSort}
      />

      <Pagination
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={pageSize}
        hasNextPage={hasNextPage}
        hasPreviousPage={hasPreviousPage}
        onNextPage={nextPage}
        onPrevPage={prevPage}
        onFirstPage={firstPage}
        onLastPage={lastPage}
        onPageSizeChange={changePageSize}
        startIndex={(page - 1) * pageSize}
        endIndex={Math.min(page * pageSize, totalItems)}
      />
    </div>
  );
});

export default DataTable;
