/**
 * Performance Utilities
 * ---------------------
 * Helper functions for optimizing runtime performance.
 *
 * These utilities demonstrate common performance patterns
 * used in production React applications.
 */

/**
 * Debounce — delays function execution until after a wait period
 * of inactivity.
 *
 * WHY DEBOUNCE?
 * When users type in a search box, we don't want to filter
 * 10,000 records on every keystroke. Debouncing waits until
 * the user stops typing before executing the filter.
 *
 * EXAMPLE:
 *   Without debounce: "h", "he", "hel", "hell", "hello" → 5 filter operations
 *   With debounce (300ms): "hello" → 1 filter operation
 *
 * @param {Function} fn — Function to debounce
 * @param {number} delay — Wait time in ms (default: 300)
 * @returns {Function} Debounced function
 */
export function debounce(fn, delay = 300) {
  let timeoutId;

  const debounced = (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };

  debounced.cancel = () => {
    clearTimeout(timeoutId);
  };

  return debounced;
}

/**
 * Throttle — limits function execution to at most once per interval.
 *
 * WHY THROTTLE?
 * For scroll events or resize events that fire rapidly,
 * throttling ensures we process at most N times per second
 * rather than hundreds of times.
 *
 * @param {Function} fn — Function to throttle
 * @param {number} limit — Minimum interval between executions (ms)
 * @returns {Function} Throttled function
 */
export function throttle(fn, limit = 100) {
  let inThrottle = false;

  return (...args) => {
    if (!inThrottle) {
      fn(...args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
}

/**
 * Formats a number with commas for display.
 * e.g., 1234567 → "1,234,567"
 *
 * @param {number} num — Number to format
 * @returns {string} Formatted number string
 */
export function formatNumber(num) {
  if (num === null || num === undefined) return '—';
  return num.toLocaleString('en-US');
}

/**
 * Formats a price value as currency.
 * e.g., 299.99 → "$299.99"
 *
 * @param {number} price — Price to format
 * @returns {string} Formatted currency string
 */
export function formatCurrency(price) {
  if (price === null || price === undefined) return '—';
  return `$${price.toFixed(2)}`;
}

/**
 * Measures execution time of a function.
 * Useful during development to identify bottlenecks.
 *
 * @param {string} label — Label for the console output
 * @param {Function} fn — Function to measure
 * @returns {any} Result of the function
 */
export function measurePerformance(label, fn) {
  const start = performance.now();
  const result = fn();
  const end = performance.now();

  console.log(`⏱️ [${label}] took ${(end - start).toFixed(2)}ms`);
  return result;
}

/**
 * Creates a simple hash for cache keys.
 * Used to determine if derived data needs recomputation.
 *
 * @param {Object} obj — Object to hash
 * @returns {string} Simple hash string
 */
export function simpleHash(obj) {
  return JSON.stringify(obj);
}
