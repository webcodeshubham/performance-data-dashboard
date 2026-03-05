# Performance-Optimized Data Explorer Dashboard

A **production-quality React dashboard** that demonstrates how to efficiently render, filter, sort, and visualize large datasets (12,000+ records) while maintaining smooth, responsive UI performance.

Built for frontend engineering portfolios and interview preparation.

---

## Table of Contents

1. [Features](#features)
2. [Tech Stack](#tech-stack)
3. [Quick Start](#quick-start)
4. [Folder Structure](#folder-structure)
5. [Architecture Overview](#architecture-overview)
6. [Data Processing Pipeline](#data-processing-pipeline)
7. [Performance Techniques](#performance-techniques)
8. [Code Walkthrough — Every File Explained](#code-walkthrough--every-file-explained)
9. [Theme System (Light/Dark Mode)](#theme-system-lightdark-mode)
10. [Responsive Design](#responsive-design)
11. [Dataset](#dataset)
12. [How to Extend](#how-to-extend)
13. [Interview Questions & Answers](#interview-questions--answers)
14. [Real-World Usage](#real-world-usage)

---

## Features

- **Virtualized Data Table** — Only visible rows render via `react-window`, preventing DOM overload on 12,000+ records
- **Real-time Filtering** — Search, category, region, and price range filters with debounced input
- **Column Sorting** — Three-state toggle: unsorted → ascending → descending → unsorted
- **Pagination** — Configurable page sizes (50 / 100 / 250 / 500 rows) with full navigation controls
- **Chart Visualizations** — Sales by region (bar), category distribution (doughnut with bottom legend), sales over time (line)
- **Light/Dark Mode** — System preference detection, localStorage persistence, CSS custom properties approach
- **Fully Responsive** — Works on desktop (1280px), tablet (768px), and mobile (480px) with adaptive layouts
- **Polished Pagination** — SVG arrow icons, clean layout, responsive stacking on mobile
- **Centered Loading States** — Full-viewport-height centered spinner and error screens
- **Performance Optimized** — `React.memo`, `useMemo`, `useCallback`, debouncing, single-pass data processing
- **Async Data Handling** — Loading states, error handling, retry with exponential backoff
- **Accessibility** — ARIA attributes, keyboard navigation, focus management

---

## Tech Stack

| Layer | Technology |
|---|---|
| Build Tool | Vite |
| UI Framework | React 19 (functional components) |
| Language | JavaScript ES6+ |
| Virtualization | react-window v2 |
| Charts | Chart.js + react-chartjs-2 |
| Styling | CSS Modules + CSS Custom Properties |
| Data Source | Mock API (simulated REST with retry) |

---

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## Folder Structure

```
src/
├── components/
│   ├── Dashboard/          # Main layout orchestrator + header + stat cards
│   ├── DataTable/           # Table wrapper + pagination controls
│   ├── VirtualizedTable/    # react-window virtualized row rendering
│   ├── Filters/             # Filter panel (search, category, region, price range)
│   ├── Charts/              # Chart.js visualizations (bar, doughnut, line)
│   └── LoadingState/        # Loading spinner, error state, empty state components
│
├── hooks/
│   ├── useDataset.js        # Data fetching + retry logic + loading/error state
│   ├── useFilters.js        # Filter state + debounced search
│   ├── useSorting.js        # Sort field + direction + three-state toggle
│   ├── usePagination.js     # Page navigation + page size management
│   └── useTheme.js          # Light/dark theme + localStorage persistence
│
├── services/
│   └── api.js               # REST API service layer with retry + exponential backoff
│
├── utils/
│   ├── dataProcessing.js    # Filter, sort, paginate, aggregate (pure functions)
│   └── performanceUtils.js  # Debounce, throttle, formatting helpers
│
├── mock/
│   └── dataset.js           # 12,000 record generator (seeded PRNG, deterministic)
│
├── styles/
│   └── global.css           # Reset + CSS custom properties (light/dark theme variables)
│
├── App.jsx                  # Root component (thin shell)
└── main.jsx                 # Entry point
```

---

## Architecture Overview

The application follows a **layered architecture** with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────┐
│  Layer 4: Dashboard (Orchestrator)                       │
│  Composes all components, manages the data pipeline      │
├─────────────────────────────────────────────────────────┤
│  Layer 3: Components (UI)                                │
│  Filters, Charts, DataTable, VirtualizedTable            │
├─────────────────────────────────────────────────────────┤
│  Layer 2: Hooks (State Logic)                            │
│  useDataset, useFilters, useSorting, usePagination       │
├─────────────────────────────────────────────────────────┤
│  Layer 1: Utils + Services (Pure Logic)                  │
│  dataProcessing, performanceUtils, api.js                │
└─────────────────────────────────────────────────────────┘
```

**Key design decisions:**
- **State isolation** — Filter, sort, and pagination each have their own hook. Changing sort doesn't trigger filter re-renders.
- **Cascading memoization** — The data pipeline (filter → sort → paginate) is memoized at each step. Only the affected stage recomputes.
- **Pure functions** — All data transformation (filtering, sorting, aggregation) is done in pure functions, making them testable and compatible with `useMemo`.

---

## Data Processing Pipeline

```
API / Mock Data (12,000 records)
       ↓
   filterData()      ← useMemo([rawData, effectiveFilters])
       ↓
   sortData()        ← useMemo([filteredData, sortField, sortDirection])
       ↓
   paginateData()    ← useMemo([sortedData, page, pageSize])
       ↓
   ┌─────────┐
   │  Table   │   (virtualized — only visible rows in DOM)
   │  Charts  │   (aggregated from filteredData — independent of sort/page)
   └─────────┘
```

**Why this matters:**

| User Action | Filter recomputes? | Sort recomputes? | Charts recompute? |
|---|---|---|---|
| Changes filter | Yes | Yes (input changed) | Yes |
| Changes sort | No | Yes | No |
| Changes page | No | No | No |

Charts use `filteredData` (not `sortedData`) because sorting doesn't change aggregate totals. Pagination doesn't affect chart accuracy.

---

## Performance Techniques

### 1. Virtualization (react-window)
Only ~15-35 rows exist in the DOM at any time (15 visible + overscan buffer), regardless of dataset size. This reduces DOM nodes from 96,000 (10k rows × 8 cells + row divs) to ~280.

| Approach | DOM Nodes | Memory | Scroll Performance |
|---|---|---|---|
| Render all rows | 96,000 | ~250 MB | Janky, drops frames |
| Virtualized | ~280 | ~5 MB | Smooth 60fps |

### 2. Memoization (React.memo / useMemo / useCallback)
- **React.memo** on every component prevents re-renders when props haven't changed
- **useMemo** caches expensive computations (filtering 12k records, sorting, aggregation)
- **useCallback** stabilizes function references so child `React.memo` components can skip re-renders

### 3. Debouncing
Search input waits 300ms after the user stops typing before triggering the filter. Without debounce: typing "hello" triggers 5 filter operations. With debounce: 1 operation.

### 4. Single-Pass Processing
All filter conditions are checked in one `.filter()` call (not chained). Chart aggregation computes all three chart datasets in one `.forEach()` pass.

### 5. State Isolation
Filter, sort, and pagination state live in separate hooks. Changing sort doesn't trigger filter-related re-renders. Each hook is independently testable.

---

## Code Walkthrough — Every File Explained

### `mock/dataset.js` — Data Generation
- Uses a **seeded PRNG** (Linear Congruential Generator) for deterministic data
- Generates 12,000 product records with realistic distributions across 10 categories and 6 regions
- Same seed = same data every run = reproducible testing and consistent demos

### `services/api.js` — API Service Layer
- `fetchProducts()` — simulates REST API with configurable delay and failure rate
- `fetchWithRetry()` — **exponential backoff** retry pattern (delays: 500ms → 1s → 2s)
- Separated from components so you can swap mock data for real API calls without touching UI code

### `utils/dataProcessing.js` — Data Transformation
- `filterData()` — **single-pass** filtering, all conditions in one `.filter()` call
- `sortData()` — **immutable** sorting (copies array first, never mutates original)
- `paginateData()` — array slicing with metadata (totalPages, hasNext, etc.)
- `aggregateChartData()` — **single-pass** aggregation for all three charts in one loop

### `utils/performanceUtils.js` — Performance Helpers
- `debounce(fn, delay)` — delays execution until inactivity period, with `.cancel()` cleanup
- `throttle(fn, limit)` — limits execution to at most once per interval
- `formatNumber()` / `formatCurrency()` — display formatting

### `hooks/useDataset.js` — Data Fetching
- Manages loading/error/success lifecycle with `useState`
- `useRef` for cleanup to prevent state updates on unmounted components (memory leak prevention)
- `useCallback` for stable `refetch` function reference

### `hooks/useFilters.js` — Filter State
- Separates **raw filters** (for input display) from **effective filters** (debounced, for processing)
- `useRef` holds the debounce function to avoid timer recreation on re-renders
- Cleanup on unmount cancels pending debounce timers

### `hooks/useSorting.js` — Sort State
- **Three-state toggle**: unsorted → ascending → descending → unsorted
- Isolated state — sort changes don't affect filter or pagination hooks
- `useCallback` for stable `toggleSort` reference

### `hooks/usePagination.js` — Pagination State
- Full navigation: next, prev, first, last, goTo, changePageSize
- Auto-clamps page number to valid range
- `resetPage()` called externally when filters/sort change

### `hooks/useTheme.js` — Theme Management
- Reads initial theme from localStorage → falls back to system preference (`prefers-color-scheme`)
- Sets `data-theme` attribute on `<html>` element
- Persists choice to localStorage
- Zero re-render overhead for color changes (CSS handles it natively)

### `components/Dashboard/Dashboard.jsx` — Orchestrator
- Composes all hooks: useDataset, useFilters, useSorting, usePagination, useTheme
- Implements the **memoized data processing pipeline** (filter → sort → paginate)
- Renders stat cards, filters, charts, and data table
- Includes Header and StatCard sub-components (both `React.memo`'d)

### `components/Filters/Filters.jsx` — Filter Panel
- Controlled inputs for search, category dropdown, region dropdown, price range
- Generic `handleChange` factory function wrapped in `useCallback`
- "Clear All" button appears only when filters are active

### `components/Charts/Charts.jsx` — Visualizations
- Three charts: Bar (sales by region), Doughnut (category distribution), Line (sales over time)
- **Chart.js tree-shaking**: only imports needed chart types (CategoryScale, BarElement, etc.)
- Theme-aware: since Chart.js renders to canvas (not DOM), colors are passed explicitly via `getChartThemeColors(isDark)`
- Doughnut legend always at bottom with perfectly circular point styles (`boxWidth`/`boxHeight` equal)
- Doughnut canvas constrained to `max-width: 400px` to prevent oval stretching

### `components/DataTable/DataTable.jsx` — Table + Pagination
- Composes VirtualizedTable with Pagination controls and table info bar
- `displayData` computed via `useMemo` — only re-slices when data, page, or pageSize change
- Pagination uses inline SVG arrow components (ArrowFirst, ArrowPrev, ArrowNext, ArrowLast) for crisp, scalable icons
- Shows empty state when no records match filters

### `components/VirtualizedTable/VirtualizedTable.jsx` — Virtual Scrolling
- Uses `react-window` v2 `List` component with `rowComponent` API
- `TableRow` renders each visible row with column-specific formatting
- **Flex-based columns** — columns use CSS `flex` shorthand (`flex: '2 1 120px'`) instead of fixed pixel widths, so they stretch to fill full container width
- `min-width: 700px` on rows ensures horizontal scroll on narrow screens instead of squishing
- `overscanCount={10}` renders extra rows above/below viewport for smooth scrolling
- Column headers with sort indicators, keyboard accessible (Enter/Space to sort)

### `components/LoadingState/LoadingState.jsx` — UI States
- `LoadingSpinner` — CSS-animated spinner ring, **centered on full viewport** (`min-height: calc(100vh - 200px)`)
- `ErrorState` — error message with retry button, also full-viewport centered
- `EmptyState` — friendly message when no data matches filters

---

## Theme System (Light/Dark Mode)

### How It Works

1. **CSS Custom Properties** — `global.css` defines 40+ variables under `:root` (light) and `[data-theme="dark"]` (dark)
2. **useTheme Hook** — manages state, sets `data-theme` attribute on `<html>`, persists to localStorage
3. **System Preference** — first visit detects `prefers-color-scheme: dark`
4. **Chart.js Integration** — since canvas doesn't use CSS, chart colors are computed in JS via `getChartThemeColors(isDark)` and passed as options

### Why CSS Variables?
- Zero JS overhead — the browser handles color swaps natively via attribute selector
- Works with CSS Modules — variables cascade through all scoped styles
- No React context needed — any CSS in the tree reads the variables
- Instant — no component re-render required for color swap itself

---

## Responsive Design

The dashboard uses a unified breakpoint system (`768px` primary, `480px` extra-small):

| Breakpoint | Layout Changes |
|---|---|
| > 768px (Desktop) | Stats: 4-column, Filters: 2-column, Charts: 2-column side-by-side |
| <= 768px (Tablet/Mobile) | Stats: 2-column, Filters: 1-column, Charts: stacked, pagination stacks, compact padding/fonts |
| <= 480px (Small Mobile) | Performance badge hidden, stats remain 2-column for density |

**Key responsive features:**
- **Flex-based table columns** — stretch to fill container width, horizontal scroll with `min-width: 700px` on narrow screens
- **Doughnut chart** — legend always at bottom, canvas constrained to `max-width: 400px` for perfect circles
- **Chart heights** — reduced on mobile (240px bar, 220px line) to save vertical space
- **Pagination** — SVG arrows scale cleanly, controls stack vertically on mobile
- **Loading/Error states** — full-viewport centered (`min-height: calc(100vh - 200px)`)
- Data table uses `-webkit-overflow-scrolling: touch` for smooth momentum scrolling on iOS

---

## Dataset

The mock dataset contains **12,000 records** with fields:

| Field | Type | Example |
|---|---|---|
| `id` | number | 1021 |
| `name` | string | "Premium Widget 1021" |
| `category` | string | "Electronics" |
| `price` | number | 299.50 |
| `sales` | number | 540 |
| `region` | string | "North America" |
| `date` | string | "2025-10-12" |
| `rating` | number | 4.2 |
| `stock` | number | 350 |

Generated with a seeded PRNG for deterministic, reproducible results across sessions.

---

## How to Extend

### Add a New Column to the Table
1. Add the column definition in `COLUMNS` array in `VirtualizedTable.jsx`
2. Add formatting logic in `TableRow` if needed
3. The column is automatically sortable

### Add Server-Side Pagination
Replace mock `fetchProducts()` with a real API call:
```javascript
export async function fetchProducts({ page, pageSize }) {
  const res = await fetch(`/api/products?page=${page}&limit=${pageSize}`);
  return res.json();
}
```

### Add a New Chart
1. Create a new chart component following the pattern in `Charts.jsx`
2. Add the aggregation logic in `aggregateChartData()` in `dataProcessing.js`
3. Render it inside `ChartsPanel`

### Add Real-Time Updates
Use WebSocket connection in `useDataset` and merge incoming updates with existing data. Throttle UI updates to prevent re-rendering on every message.

---

## Interview Questions & Answers

### Q1: Why virtualization instead of just pagination?

**A:** Pagination alone limits what the user sees on screen, but virtualization goes further — it limits what exists in the DOM. Even with pagination showing 100 rows, that's 800+ DOM nodes. Virtualization reduces it to ~35 rows (visible + overscan). The two techniques complement each other: pagination provides familiar UX and reduces the virtualization window, while virtualization ensures smooth scrolling within each page.

### Q2: Why `useMemo` for the data pipeline instead of `useEffect` + state?

**A:** `useEffect` + state would cause two renders: one with stale data, then one with updated data. `useMemo` computes synchronously during the render, so the UI always shows the correct data. It also avoids the complexity of managing derived state separately.

### Q3: Why separate hooks for filter, sort, and pagination?

**A:** State isolation. If all state lived in one hook, every sort change would cause filter components to re-render (since they'd share the same state object). Separate hooks mean each concern only triggers re-renders in components that consume it.

### Q4: Why does chart data use `filteredData` instead of `sortedData`?

**A:** Charts show aggregate statistics (totals by region, counts by category). Sorting doesn't change these totals — only filtering does. By connecting charts to `filteredData`, we avoid recomputing chart aggregation when the user just changes sort order.

### Q5: How does the debounce implementation work?

**A:** `debounce()` returns a wrapper function that delays executing the original function until a specified wait period has elapsed since the last call. Each new call resets the timer. The `useRef` in `useFilters` ensures the same debounce instance persists across re-renders, preventing timer recreation. Cleanup on unmount calls `.cancel()` to prevent stale updates.

### Q6: Why exponential backoff for retries?

**A:** If a server is struggling, immediately retrying N times at once makes things worse. Exponential backoff (500ms → 1s → 2s) gives the server progressively more time to recover. This is the same pattern AWS SDKs, Google Cloud client libraries, and gRPC use.

### Q7: How would you handle 1 million records?

**A:** Client-side filtering/sorting won't scale to 1M records. The approach changes to:
1. **Server-side filtering/sorting/pagination** — API handles the heavy lifting
2. **Pre-aggregated chart data** — separate API endpoint for chart aggregates
3. **Incremental loading** — load data in chunks as needed
4. **Web Workers** — offload any remaining client-side computation off the main thread

### Q8: Why `React.memo` on every component?

**A:** In a dashboard where parent state changes frequently (typing in search, sorting, paginating), every child re-renders by default. `React.memo` ensures components only re-render when their specific props change. For example, StatCards don't re-render when the user types in the search box — their values haven't changed.

### Q9: How does the theme system avoid re-rendering the entire app?

**A:** CSS custom properties are handled by the browser's CSS engine, not React. When `data-theme` changes on `<html>`, the browser re-evaluates CSS variables and repaints — no React re-render needed for color changes. Only Chart.js needs React-level theme awareness because it renders to canvas (outside CSS).

### Q10: What's the tradeoff of client-side vs server-side data processing?

**A:**
| Aspect | Client-Side (this project) | Server-Side |
|---|---|---|
| Latency | Instant after initial load | Network round-trip per action |
| Scalability | Limited by browser memory (~100k records) | Handles billions |
| Offline | Works offline after load | Requires connection |
| Server cost | Zero | Compute per request |
| UX | Instant feedback | Loading states on every action |

This project uses client-side for datasets up to ~100k. Beyond that, server-side is necessary.

---

## Real-World Usage

| Company / Product | How They Build Dashboards |
|---|---|
| **Google Analytics** | Server-side aggregation, virtual scrolling, canvas charts, WebWorkers |
| **Bloomberg Terminal** | WebSocket real-time data, canvas grids (not HTML tables), object pooling |
| **Grafana** | Time-series DB queries, downsampled charts, lazy loading, IntersectionObserver |
| **Datadog** | Pre-aggregated metrics, stale-while-revalidate caching, Web Workers |
| **Shopify Admin** | Pagination + filtering via GraphQL, polaris component library |

---

## License

MIT
