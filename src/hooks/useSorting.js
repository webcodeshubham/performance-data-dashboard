/**
 * useSorting Hook
 * ---------------
 * Manages column sorting state and logic.
 *
 * TOGGLE BEHAVIOR:
 * Clicking a column header cycles through:
 *   unsorted → ascending → descending → unsorted
 *
 * STATE ISOLATION:
 * Sorting state is isolated in its own hook so that
 * sort-related re-renders don't affect filter or pagination state.
 */

import { useState, useCallback } from 'react';

/**
 * @returns {Object} Sorting state and handlers
 * @property {string}   sortField     — Current field being sorted
 * @property {string}   sortDirection — 'asc' or 'desc'
 * @property {Function} toggleSort    — Toggle sort for a field
 * @property {Function} clearSort     — Reset to unsorted
 */
export function useSorting() {
  const [sortField, setSortField] = useState('');
  const [sortDirection, setSortDirection] = useState('asc');

  /**
   * Toggles sort for a given field.
   *
   * Logic:
   * - If clicking a new field → sort ascending
   * - If clicking same field (asc) → sort descending
   * - If clicking same field (desc) → clear sort
   */
  const toggleSort = useCallback(
    (field) => {
      if (sortField === field) {
        if (sortDirection === 'asc') {
          setSortDirection('desc');
        } else {
          // Clear sort on third click
          setSortField('');
          setSortDirection('asc');
        }
      } else {
        setSortField(field);
        setSortDirection('asc');
      }
    },
    [sortField, sortDirection]
  );

  /**
   * Resets sort to default (no sorting).
   */
  const clearSort = useCallback(() => {
    setSortField('');
    setSortDirection('asc');
  }, []);

  return {
    sortField,
    sortDirection,
    toggleSort,
    clearSort,
  };
}
