/**
 * useFilters Hook
 * ---------------
 * Manages filter state for the dashboard.
 *
 * STATE ISOLATION PATTERN:
 * Filters are managed in their own hook rather than a global state.
 * This means only components that consume filter state will re-render
 * when filters change — other unrelated components stay untouched.
 *
 * DEBOUNCING:
 * The search query uses debouncing to prevent filtering 10k+ records
 * on every keystroke. The debounced value only updates after the user
 * stops typing for 300ms.
 */

import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { debounce } from '../utils/performanceUtils';

const INITIAL_FILTERS = {
  searchQuery: '',
  category: 'all',
  region: 'all',
  priceMin: '',
  priceMax: '',
};

/**
 * @returns {Object} Filter state and handlers
 */
export function useFilters() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');

  /**
   * Debounced search updater.
   * We use useRef to keep a stable reference to the debounced function
   * across re-renders. This prevents creating a new debounce timer
   * on each render.
   */
  const debouncedSetSearch = useRef(
    debounce((value) => {
      setDebouncedSearch(value);
    }, 300)
  ).current;

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      debouncedSetSearch.cancel();
    };
  }, [debouncedSetSearch]);

  /**
   * Updates a single filter field.
   * Using a functional update pattern to avoid stale state.
   */
  const updateFilter = useCallback(
    (field, value) => {
      setFilters((prev) => ({ ...prev, [field]: value }));

      // Apply debouncing only for search queries
      if (field === 'searchQuery') {
        debouncedSetSearch(value);
      }
    },
    [debouncedSetSearch]
  );

  /**
   * Resets all filters to their initial state.
   */
  const resetFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
    setDebouncedSearch('');
  }, []);

  /**
   * The "effective" filters combine immediate filters
   * with the debounced search query.
   *
   * This is the value that data processing should use.
   */
  const effectiveFilters = useMemo(
    () => ({
      ...filters,
      searchQuery: debouncedSearch,
    }),
    [filters, debouncedSearch]
  );

  /**
   * Whether any filter is currently active.
   * Useful for showing a "Clear filters" button.
   */
  const hasActiveFilters = useMemo(() => {
    return (
      filters.searchQuery !== '' ||
      filters.category !== 'all' ||
      filters.region !== 'all' ||
      filters.priceMin !== '' ||
      filters.priceMax !== ''
    );
  }, [filters]);

  return {
    filters,          // Raw filter state (for controlled inputs)
    effectiveFilters, // Debounced filters (for data processing)
    updateFilter,
    resetFilters,
    hasActiveFilters,
  };
}
