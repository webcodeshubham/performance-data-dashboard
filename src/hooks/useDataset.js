/**
 * useDataset Hook
 * ---------------
 * Manages the lifecycle of dataset fetching.
 *
 * RESPONSIBILITIES:
 * 1. Fetches data from the API service
 * 2. Manages loading / error / success states
 * 3. Provides retry functionality
 *
 * WHY A CUSTOM HOOK?
 * Extracting data-fetching logic into a hook:
 * - Keeps components focused on rendering
 * - Makes the fetch logic reusable
 * - Centralizes error/loading state management
 * - Follows the "separation of concerns" principle
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchProducts, fetchWithRetry } from '../services/api';

/**
 * @returns {Object} Dataset state and controls
 * @property {Array}   data      — The fetched dataset
 * @property {boolean} loading   — Whether data is being fetched
 * @property {Error}   error     — Any fetch error that occurred
 * @property {Function} refetch  — Trigger a fresh data fetch
 */
export function useDataset() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const isMounted = useRef(true);

  /**
   * Fetches data with retry logic.
   * Wrapped in useCallback so it can be called as a retry handler
   * without causing extra re-renders.
   */
  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetchWithRetry(
        () => fetchProducts({ delay: 600 }),
        { maxRetries: 2, baseDelay: 500 }
      );

      if (isMounted.current) {
        setData(response.data);
        setLoading(false);
      }
    } catch (err) {
      if (isMounted.current) {
        setError(err);
        setLoading(false);
      }
    }
  }, []);

  /**
   * Fetch data on mount.
   * Cleanup prevents state updates on unmounted components
   * (a common source of React memory leak warnings).
   */
  useEffect(() => {
    isMounted.current = true;
    loadData();

    return () => {
      isMounted.current = false;
    };
  }, [loadData]);

  return {
    data,
    loading,
    error,
    refetch: loadData,
  };
}
