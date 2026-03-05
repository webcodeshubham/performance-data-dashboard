/**
 * LoadingState Component
 * ----------------------
 * Displays loading, error, and empty states.
 *
 * WHY DEDICATED LOADING STATES?
 * Good UX requires communicating system status to users.
 * A blank screen during data loading creates uncertainty.
 * Skeleton screens or spinners tell users "data is coming."
 */

import React from 'react';
import styles from './LoadingState.module.css';

/**
 * Loading spinner component.
 */
export const LoadingSpinner = React.memo(function LoadingSpinner({ message = 'Loading data...' }) {
  return (
    <div className={styles.loadingContainer}>
      <div className={styles.spinner}>
        <div className={styles.spinnerRing}></div>
      </div>
      <p className={styles.loadingMessage}>{message}</p>
    </div>
  );
});

/**
 * Error state with retry button.
 */
export const ErrorState = React.memo(function ErrorState({ error, onRetry }) {
  return (
    <div className={styles.errorContainer}>
      <div className={styles.errorIcon}>⚠️</div>
      <h3 className={styles.errorTitle}>Something went wrong</h3>
      <p className={styles.errorMessage}>
        {error?.message || 'An unexpected error occurred.'}
      </p>
      {onRetry && (
        <button className={styles.retryButton} onClick={onRetry}>
          Try Again
        </button>
      )}
    </div>
  );
});

/**
 * Empty state when no data matches filters.
 */
export const EmptyState = React.memo(function EmptyState({
  message = 'No data found',
  suggestion = 'Try adjusting your filters.',
}) {
  return (
    <div className={styles.emptyContainer}>
      <div className={styles.emptyIcon}>📭</div>
      <h3 className={styles.emptyTitle}>{message}</h3>
      <p className={styles.emptySuggestion}>{suggestion}</p>
    </div>
  );
});
