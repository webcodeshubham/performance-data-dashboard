/**
 * Data Processing Utilities
 * -------------------------
 * Pure functions for filtering, sorting, paginating, and aggregating data.
 *
 * DESIGN PRINCIPLES:
 * 1. Pure functions — no side effects, same input = same output
 * 2. Composable — functions can be chained together
 * 3. Optimized — designed for large datasets (10k+ records)
 *
 * WHY PURE FUNCTIONS?
 * Pure functions are essential for React performance:
 * - They work perfectly with useMemo (referential equality)
 * - They're easy to test in isolation
 * - They prevent subtle bugs from mutation
 */

/**
 * Filters a dataset based on multiple criteria.
 *
 * PERFORMANCE:
 * Single-pass filtering — all conditions checked in one .filter() call
 * rather than chaining multiple .filter() calls (which would iterate
 * the array multiple times).
 *
 * @param {Array} data — Full dataset
 * @param {Object} filters — Filter criteria
 * @returns {Array} Filtered dataset
 */
export function filterData(data, filters) {
  const { searchQuery, category, region, priceMin, priceMax } = filters;

  const normalizedSearch = searchQuery?.toLowerCase().trim() || '';

  return data.filter((item) => {
    // Search filter — checks name, category, and region
    if (normalizedSearch) {
      const matchesSearch =
        item.name.toLowerCase().includes(normalizedSearch) ||
        item.category.toLowerCase().includes(normalizedSearch) ||
        item.region.toLowerCase().includes(normalizedSearch);
      if (!matchesSearch) return false;
    }

    // Category filter
    if (category && category !== 'all' && item.category !== category) {
      return false;
    }

    // Region filter
    if (region && region !== 'all' && item.region !== region) {
      return false;
    }

    // Price range filter
    if (priceMin !== undefined && priceMin !== '' && item.price < Number(priceMin)) {
      return false;
    }
    if (priceMax !== undefined && priceMax !== '' && item.price > Number(priceMax)) {
      return false;
    }

    return true;
  });
}

/**
 * Sorts a dataset by a given field and direction.
 *
 * PERFORMANCE:
 * Uses Array.prototype.sort with a custom comparator.
 * For 10k records, this is O(n log n) which is acceptable.
 * We create a shallow copy to avoid mutating the original array.
 *
 * @param {Array} data — Dataset to sort
 * @param {string} sortField — Field name to sort by
 * @param {string} sortDirection — 'asc' or 'desc'
 * @returns {Array} Sorted copy of the dataset
 */
export function sortData(data, sortField, sortDirection = 'asc') {
  if (!sortField) return data;

  const multiplier = sortDirection === 'asc' ? 1 : -1;

  return [...data].sort((a, b) => {
    const valA = a[sortField];
    const valB = b[sortField];

    // Handle string comparison
    if (typeof valA === 'string' && typeof valB === 'string') {
      return multiplier * valA.localeCompare(valB);
    }

    // Handle numeric / date comparison
    if (valA < valB) return -1 * multiplier;
    if (valA > valB) return 1 * multiplier;
    return 0;
  });
}

/**
 * Paginates a dataset.
 *
 * @param {Array} data — Full dataset
 * @param {number} page — Current page (1-indexed)
 * @param {number} pageSize — Number of items per page
 * @returns {Object} Paginated result with metadata
 */
export function paginateData(data, page = 1, pageSize = 100) {
  const totalItems = data.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.max(1, Math.min(page, totalPages));
  const startIndex = (safePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);

  return {
    items: data.slice(startIndex, endIndex),
    page: safePage,
    pageSize,
    totalItems,
    totalPages,
    startIndex,
    endIndex,
    hasNextPage: safePage < totalPages,
    hasPreviousPage: safePage > 1,
  };
}

/**
 * Aggregates data for chart visualizations.
 *
 * PERFORMANCE:
 * Single-pass aggregation using reduce — O(n).
 * Creates all chart data in one iteration to avoid
 * multiple passes over the dataset.
 *
 * @param {Array} data — Dataset to aggregate
 * @returns {Object} Aggregated data for charts
 */
export function aggregateChartData(data) {
  const salesByRegion = {};
  const categoryDistribution = {};
  const salesOverTime = {};

  data.forEach((item) => {
    // Sales by region (for bar chart)
    salesByRegion[item.region] = (salesByRegion[item.region] || 0) + item.sales;

    // Category distribution (for pie chart)
    categoryDistribution[item.category] =
      (categoryDistribution[item.category] || 0) + 1;

    // Sales over time — aggregate by month (for line chart)
    const monthKey = item.date.substring(0, 7); // 'YYYY-MM'
    salesOverTime[monthKey] = (salesOverTime[monthKey] || 0) + item.sales;
  });

  // Sort time-series data chronologically
  const sortedMonths = Object.keys(salesOverTime).sort();
  const sortedSalesOverTime = {};
  sortedMonths.forEach((month) => {
    sortedSalesOverTime[month] = salesOverTime[month];
  });

  return {
    salesByRegion,
    categoryDistribution,
    salesOverTime: sortedSalesOverTime,
  };
}
