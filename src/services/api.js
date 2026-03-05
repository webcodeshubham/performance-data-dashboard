/**
 * API Service Layer
 * -----------------
 * Handles all data fetching, error handling, and retry logic.
 *
 * ARCHITECTURE NOTE:
 * Separating API calls into a service layer provides:
 * 1. Single source of truth for all network requests
 * 2. Centralized error handling and retry logic
 * 3. Easy swapping between mock and real APIs
 * 4. Testability — services can be mocked independently
 *
 * PERFORMANCE NOTE:
 * We simulate network latency to demonstrate proper loading states
 * and async handling patterns used in production dashboards.
 */

import { MOCK_DATASET, CATEGORIES, REGIONS } from '../mock/dataset';

/**
 * Simulates network delay to demonstrate async patterns.
 * In production, this would be actual network latency.
 */
function simulateDelay(ms = 800) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Simulates a random failure for demonstrating retry logic.
 * @param {number} failRate — Probability of failure (0–1)
 */
function maybeThrow(failRate = 0.0) {
  if (Math.random() < failRate) {
    throw new Error('Network error: Failed to fetch data. Please try again.');
  }
}

/**
 * Fetches the full product dataset.
 *
 * In production, this would hit a real REST endpoint like:
 *   GET /api/products?page=1&limit=100
 *
 * Here we simulate it with mock data + artificial delay.
 *
 * @param {Object} options
 * @param {number} options.delay — Simulated network delay in ms
 * @param {number} options.failRate — Probability of simulated failure (0–1)
 * @returns {Promise<Array>} Array of product records
 */
export async function fetchProducts({ delay = 800, failRate = 0.0 } = {}) {
  await simulateDelay(delay);
  maybeThrow(failRate);

  // Simulate a REST API JSON response
  return {
    data: MOCK_DATASET,
    total: MOCK_DATASET.length,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Fetches available filter options (categories and regions).
 *
 * In production: GET /api/filters
 *
 * @returns {Promise<Object>} Filter options
 */
export async function fetchFilterOptions() {
  await simulateDelay(200);

  return {
    categories: CATEGORIES,
    regions: REGIONS,
    priceRange: { min: 10, max: 1000 },
  };
}

/**
 * Generic fetch wrapper with retry logic.
 *
 * WHY RETRY LOGIC MATTERS:
 * Network requests can fail due to:
 * - Temporary server issues
 * - Network instability
 * - Rate limiting
 *
 * Implementing exponential backoff prevents overwhelming
 * a struggling server while giving requests a fair chance.
 *
 * @param {Function} fetchFn — The async function to retry
 * @param {Object} options
 * @param {number} options.maxRetries — Maximum retry attempts
 * @param {number} options.baseDelay — Initial delay before first retry (ms)
 * @returns {Promise<any>} Result from fetchFn
 */
export async function fetchWithRetry(
  fetchFn,
  { maxRetries = 3, baseDelay = 1000 } = {}
) {
  let lastError;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fetchFn();
    } catch (error) {
      lastError = error;

      if (attempt < maxRetries) {
        // Exponential backoff: 1s, 2s, 4s, ...
        const retryDelay = baseDelay * Math.pow(2, attempt);
        console.warn(
          `Fetch attempt ${attempt + 1} failed. Retrying in ${retryDelay}ms...`,
          error.message
        );
        await simulateDelay(retryDelay);
      }
    }
  }

  throw lastError;
}
