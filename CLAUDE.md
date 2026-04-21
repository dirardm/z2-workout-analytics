# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Start Vite dev server
npm run build     # Type-check (tsc) then build
npm run lint      # Run ESLint
npm run preview   # Preview production build
```

## Architecture

Single-page React + TypeScript app for analyzing Z2 cycling/running workouts from exported CSV data. No routing, no external state library, no API calls — purely client-side data processing and visualization.

### Data Flow

1. **Upload**: `CSVUploader` reads 5 CSV files via FileReader (summary + HR 75min/120min + cadence 75min/120min)
2. **Parse**: `src/utils/csvParser.ts` normalizes dates (d/M/yyyy format), aggregates time series, and returns `ProcessedWorkoutData`
3. **State**: `App.tsx` holds the single top-level state (`workoutData: ProcessedWorkoutData | null`); prop-drilled down
4. **Filter**: `Dashboard.tsx` owns date range state and derives filtered workouts via `useMemo`
5. **Render**: Tab-based dashboard (Performance Trends → Correlation → Training Load → Insights → Workout History)

### Key Types (`src/types/index.ts`)

- `WorkoutSummary` — per-workout metadata (date, duration, HR zones, cadence, etc.)
- `TimeSeriesData` — HR or cadence readings indexed by date
- `ProcessedWorkoutData` — container: summaries array + 4 time-series arrays
- `PerformanceMetrics` — calculated aggregates (Pearson correlations, zone efficiency, trends)
- `Insight` — algorithmic recommendation with `type: 'positive' | 'negative' | 'neutral'`

### Component Responsibilities

- `App.tsx` — theme (MUI dark/light), top-level state, conditional render of uploader vs. dashboard
- `Dashboard.tsx` — tab navigation (MUI AppBar + Tabs), date range filtering, passes filtered data down
- `csvParser.ts` — all parsing logic and metrics calculation (Pearson correlation, trend analysis, insight generation)
- `WorkoutCharts.tsx` — Chart.js time-series charts with fullscreen modal support

### Stack

- **UI**: MUI v9 (components + theming + date pickers)
- **Charts**: Chart.js 4 via react-chartjs-2
- **CSV**: PapaParse
- **Dates**: date-fns
- **Build**: Vite + TypeScript (strict mode, `noUnusedLocals`, `noUnusedParameters` enforced)
