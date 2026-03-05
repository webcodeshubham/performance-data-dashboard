/**
 * useTheme Hook
 * -------------
 * Manages light/dark theme state with localStorage persistence.
 *
 * APPROACH:
 * We use CSS custom properties (variables) for theming.
 * This hook toggles a `data-theme="dark"` attribute on <html>,
 * which activates the dark variable set defined in global.css.
 *
 * WHY CSS VARIABLES + data-theme?
 * 1. Zero JS overhead — the browser handles color swaps natively
 * 2. Works with CSS Modules — variables cascade through all scoped styles
 * 3. No React context needed — any CSS in the tree reads variables
 * 4. Instant — no re-render required for the color swap itself
 *
 * WHY localStorage?
 * Users expect their theme preference to persist across visits.
 * We also check the OS-level preference (prefers-color-scheme)
 * as a default for first-time visitors.
 */

import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'dashboard-theme';

/**
 * Detects the user's OS-level color scheme preference.
 */
function getSystemPreference() {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

/**
 * Reads the stored theme or falls back to system preference.
 */
function getInitialTheme() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
  } catch {
    // localStorage may be unavailable (private browsing, etc.)
  }
  return getSystemPreference();
}

/**
 * @returns {Object} Theme state and controls
 * @property {string}   theme       — 'light' or 'dark'
 * @property {boolean}  isDark      — Convenience boolean
 * @property {Function} toggleTheme — Switches between light/dark
 */
export function useTheme() {
  const [theme, setTheme] = useState(getInitialTheme);

  /**
   * Apply the theme to the HTML element and persist to localStorage.
   * This runs as a side effect so the DOM attribute stays in sync.
   */
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);

    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Silently fail if localStorage is unavailable
    }
  }, [theme]);

  /**
   * Toggle between light and dark.
   */
  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  return {
    theme,
    isDark: theme === 'dark',
    toggleTheme,
  };
}
