/**
 * usePagination Hook
 * ------------------
 * Manages pagination state for the data table.
 *
 * WHY PAGINATION WITH VIRTUALIZATION?
 * Even though virtualization handles rendering, pagination:
 * 1. Reduces the data slice that virtualization manages
 * 2. Provides a familiar UX pattern for users
 * 3. Enables server-side pagination in production
 * 4. Demonstrates the data pipeline pattern
 */

import { useState, useCallback, useMemo } from 'react';

/**
 * @param {number} totalItems — Total number of items in the dataset
 * @param {number} initialPageSize — Items per page (default: 100)
 * @returns {Object} Pagination state and controls
 */
export function usePagination(totalItems = 0, initialPageSize = 100) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(totalItems / pageSize)),
    [totalItems, pageSize]
  );

  const goToPage = useCallback(
    (targetPage) => {
      setPage(Math.max(1, Math.min(targetPage, totalPages)));
    },
    [totalPages]
  );

  const nextPage = useCallback(() => {
    setPage((prev) => Math.min(prev + 1, totalPages));
  }, [totalPages]);

  const prevPage = useCallback(() => {
    setPage((prev) => Math.max(prev - 1, 1));
  }, []);

  const firstPage = useCallback(() => {
    setPage(1);
  }, []);

  const lastPage = useCallback(() => {
    setPage(totalPages);
  }, [totalPages]);

  const changePageSize = useCallback((newSize) => {
    setPageSize(newSize);
    setPage(1); // Reset to first page when page size changes
  }, []);

  /**
   * Reset to first page.
   * Called when filters or sorting changes to avoid
   * showing an empty page.
   */
  const resetPage = useCallback(() => {
    setPage(1);
  }, []);

  return {
    page,
    pageSize,
    totalPages,
    totalItems,
    goToPage,
    nextPage,
    prevPage,
    firstPage,
    lastPage,
    changePageSize,
    resetPage,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
}
