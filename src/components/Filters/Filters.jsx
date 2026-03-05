/**
 * Filters Component
 * -----------------
 * Provides filter controls for the dashboard.
 *
 * PERFORMANCE CONSIDERATIONS:
 * 1. React.memo prevents re-rendering when unrelated state changes
 * 2. useCallback for event handlers prevents child re-renders
 * 3. Controlled inputs for predictable state management
 * 4. Search input uses debouncing (handled by useFilters hook)
 *
 * ACCESSIBILITY:
 * All inputs have associated labels and ARIA attributes
 * for screen reader support.
 */

import React, { useCallback } from 'react';
import { CATEGORIES, REGIONS } from '../../mock/dataset';
import styles from './Filters.module.css';

const Filters = React.memo(function Filters({
  filters,
  onFilterChange,
  onReset,
  hasActiveFilters,
  totalResults,
}) {
  /**
   * Generic change handler.
   * Wrapped in useCallback to maintain referential equality.
   */
  const handleChange = useCallback(
    (field) => (e) => {
      onFilterChange(field, e.target.value);
    },
    [onFilterChange]
  );

  return (
    <div className={styles.filterPanel}>
      <div className={styles.filterHeader}>
        <h3 className={styles.filterTitle}>Filters</h3>
        {hasActiveFilters && (
          <button className={styles.clearButton} onClick={onReset}>
            Clear All
          </button>
        )}
      </div>

      <div className={styles.filterGrid}>
        {/* Search Input */}
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel} htmlFor="search-filter">
            Search
          </label>
          <div className={styles.searchWrapper}>
            <span className={styles.searchIcon}>🔍</span>
            <input
              id="search-filter"
              type="text"
              className={styles.searchInput}
              placeholder="Search products, categories, regions..."
              value={filters.searchQuery}
              onChange={handleChange('searchQuery')}
              aria-label="Search products"
            />
          </div>
        </div>

        {/* Category Filter */}
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel} htmlFor="category-filter">
            Category
          </label>
          <select
            id="category-filter"
            className={styles.filterSelect}
            value={filters.category}
            onChange={handleChange('category')}
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Region Filter */}
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel} htmlFor="region-filter">
            Region
          </label>
          <select
            id="region-filter"
            className={styles.filterSelect}
            value={filters.region}
            onChange={handleChange('region')}
          >
            <option value="all">All Regions</option>
            {REGIONS.map((reg) => (
              <option key={reg} value={reg}>
                {reg}
              </option>
            ))}
          </select>
        </div>

        {/* Price Range */}
        <div className={styles.filterGroup}>
          <label className={styles.filterLabel}>Price Range</label>
          <div className={styles.priceRange}>
            <input
              type="number"
              className={styles.priceInput}
              placeholder="Min"
              value={filters.priceMin}
              onChange={handleChange('priceMin')}
              min="0"
              aria-label="Minimum price"
            />
            <span className={styles.priceSeparator}>—</span>
            <input
              type="number"
              className={styles.priceInput}
              placeholder="Max"
              value={filters.priceMax}
              onChange={handleChange('priceMax')}
              min="0"
              aria-label="Maximum price"
            />
          </div>
        </div>
      </div>

      {/* Results Count */}
      {totalResults !== undefined && (
        <div className={styles.resultsCount}>
          {totalResults.toLocaleString()} results found
        </div>
      )}
    </div>
  );
});

export default Filters;
