# Z2 Workout Analytics

A client-side React application for analysing Zone 2 cycling and running workouts from CSV exports. Upload five CSV files and get an interactive dashboard with performance trends, correlation analysis, training load tracking, AI-generated insights, and PDF export — all without any data leaving your browser.

---

## Features

- **CSV Upload** — drag-and-drop or click-to-browse for all five required files; visual progress indicators per file
- **Date Range Filtering** — narrow analysis to any date window with MUI date pickers
- **Workout Type Filter** — toggle between 75-min sessions, 120-min sessions, or both
- **Stats Overview** — summary cards: total workouts, distance, calories, avg HR, avg cadence, Zone 2 efficiency
- **Performance Trends** — Chart.js time-series of HR, cadence, and speed over time with fullscreen modal support
- **Correlation Analysis** — Pearson correlation scatter plots: HR vs cadence, duration vs calories, speed vs distance
- **Training Load** — visualises cumulative training load and workout distribution across heart-rate zones
- **AI Insights** — algorithmically generated recommendations (HR trends, cadence changes, Z2 efficiency, training consistency)
- **Workout History** — paginated table of all sessions with key metrics
- **Configurable HR Zones** — adjust Zone 1–5 BPM thresholds to match your personal zones
- **PDF Export** — one-click export of the current dashboard view via html2canvas + jsPDF
- **Catppuccin Mocha theme** — polished dark UI with light/dark toggle
- **Fully offline** — all parsing and computation is done in the browser; no server, no API, no data upload

---

## Tech Stack

| Layer | Library | Version |
|---|---|---|
| Framework | React | 19 |
| Language | TypeScript | 6 (strict) |
| UI Components | MUI (Material UI) | 9 |
| Charts | Chart.js + react-chartjs-2 | 4 / 5 |
| CSV Parsing | PapaParse | 5 |
| Date Utilities | date-fns | 4 |
| PDF Export | jsPDF + html2canvas | 4 / 1 |
| Build Tool | Vite | 8 |

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Install & Run

```bash
# from the repo root (monorepo)
cd apps/react/z2-workout-analytics

npm install
npm run dev        # starts Vite dev server at http://localhost:5173
```

### Other Commands

```bash
npm run build      # type-check (tsc) then build to dist/
npm run lint       # run ESLint
npm run preview    # preview the production build locally
```

---

## CSV File Format

The app expects **five CSV files** exported from Garmin Connect (or a compatible tool). All files must use comma-separated values with a header row.

### 1. Workout Summary (`Zone 2 Workouts Summary — Sheet1.csv`)

One row per workout session. Required columns:

| Column | Type | Example |
|---|---|---|
| `Date` | string | `26/05/2025` |
| `Time` | string | `06:30:00` |
| `Duration` | string (`HH:MM` or `HH:MM:SS`) | `1:15:00` |
| `Distance` | number (km) | `12.4` |
| `Avg speed` | number (km/h) | `9.9` |
| `Max speed` | number (km/h) | `11.2` |
| `Calories` | number | `620` |
| `Steps` | number | `7200` |
| `Avg HR` | number (bpm) | `128` |
| `Max HR` | number (bpm) | `148` |
| `Avg cadence` | number (spm/rpm) | `162` |
| `Max cadence` | number (spm/rpm) | `180` |
| `Perceived Effort` | number (1–10) | `6` |
| `Zone 1 %` | string | `5%` |
| `Zone 2 %` | string | `78%` |
| `Zone 3 %` | string | `12%` |
| `Zone 4 %` | string | `4%` |
| `Zone 5 %` | string | `1%` |
| `Workout Type` | string | `Running` |
| `Source` | string (optional) | `Garmin` |

### 2. Heart Rate — 75 min (`HR_Short_Z2 (1).csv`)

Minute-by-minute HR readings for sessions ≤ 75 minutes. The first column is a time index (`0`, `1`, `2`, …) and subsequent columns are date-keyed (header = workout date in `d/M/yyyy` format, value = bpm at that minute).

```
time,26/5/2025,27/5/2025,...
0,112,108,...
1,118,115,...
```

### 3. Heart Rate — 120 min (`HR_Long_Z2 (1).csv`)

Same structure as above but for sessions up to 120 minutes.

### 4. Cadence — 75 min (`Cadence_Short_Z2 (1).csv`)

Same column structure as the HR files, but values are cadence (spm/rpm) per minute for ≤ 75-min sessions.

### 5. Cadence — 120 min (`Cadence_Long_Z2 (1).csv`)

Same structure for sessions up to 120 minutes.

> **Date format note:** Column headers in time-series files are parsed as `d/M/yyyy` (single- or double-digit day and month). Dashes (`-`) are treated as slashes during parsing, so `26-5-2025` and `26/5/2025` are both accepted.

---

## Screenshots

> _Screenshots coming soon._

| Upload Screen | Performance Trends | Correlation Analysis |
|---|---|---|
| ![Upload](docs/screenshots/upload.png) | ![Trends](docs/screenshots/trends.png) | ![Correlation](docs/screenshots/correlation.png) |

| Training Load | Insights | Workout History |
|---|---|---|
| ![Load](docs/screenshots/training-load.png) | ![Insights](docs/screenshots/insights.png) | ![History](docs/screenshots/history.png) |

---

## Data Privacy

**All data processing happens entirely in your browser.** No workout data, heart-rate readings, or personal metrics are ever sent to a server or third-party service. The CSV files you upload are read via the browser's `FileReader` API, parsed in memory, and discarded when you close the tab. There is no analytics, no telemetry, and no network requests.

---

## Project Structure

```
.
├── index.html                     # Vite HTML entry point
├── vite.config.ts                 # Vite build configuration
├── tsconfig.json                  # TypeScript root config (references app + node)
├── tsconfig.app.json              # TypeScript config for src/ (strict mode)
├── tsconfig.node.json             # TypeScript config for vite.config.ts
├── eslint.config.js               # ESLint flat config
├── package.json                   # Dependencies and npm scripts
├── public/
│   └── vite.svg                   # Static assets served verbatim
└── src/
    ├── main.tsx                   # React DOM entry point; wraps App in StrictMode
    ├── App.tsx                    # Top-level state, MUI theme provider, upload vs. dashboard toggle
    ├── App.css                    # App-level styles
    ├── index.css                  # CSS reset and base styles
    ├── theme.ts                   # Catppuccin Mocha palette and MUI v9 theme definition
    ├── vite-env.d.ts              # Vite client type declarations
    ├── assets/
    │   └── react.svg              # React logo asset
    ├── components/
    │   ├── CSVUploader.tsx        # File upload UI — drag-and-drop, per-file progress
    │   ├── Dashboard.tsx          # Tab navigation, date/type filters, PDF export trigger
    │   ├── StatsOverview.tsx      # Summary metric cards (totals, averages)
    │   ├── PerformanceTrends.tsx  # Chart.js time-series: HR, cadence, speed
    │   ├── CorrelationAnalysis.tsx # Scatter plots with Pearson r labels
    │   ├── TrainingLoad.tsx       # Cumulative load chart + HR zone distribution
    │   ├── Insights.tsx           # Insight cards (positive / neutral / negative)
    │   ├── WorkoutTable.tsx       # Paginated workout history table
    │   ├── WorkoutCharts.tsx      # Fullscreen chart modal
    │   ├── DateRangeFilter.tsx    # MUI date pickers for date window selection
    │   └── ThemeToggle.tsx        # Dark / light mode switch
    ├── hooks/
    │   └── useLocalStorage.ts     # Persists HR zone thresholds across sessions
    ├── types/
    │   └── index.ts               # Shared TypeScript interfaces (WorkoutSummary, TimeSeriesData, etc.)
    └── utils/
        ├── csvParser.ts           # CSV parsing, metrics calculation, insight generation
        ├── aiInsights.ts          # AI-powered insight logic (extends algorithmic insights)
        └── exportUtils.ts         # PDF export via html2canvas + jsPDF
```

---

## Theming

The app uses the **Catppuccin Mocha** palette, applied via MUI v9's `createTheme` in `src/theme.ts`. A light/dark toggle (via `ThemeToggle.tsx`) lets you switch between the dark Mocha theme and a lighter variant at runtime.

| Role | Token | Hex |
|---|---|---|
| Background | Base | `#1e1e2e` |
| Surface / paper | Surface 0 | `#313244` |
| Body text | Text | `#cdd6f4` |
| Primary accent | Mauve / Purple | `#cba6f7` |
| Error / warning highlight | Pink / Red | `#f38ba8` |
| Positive / success | Green | `#a6e3a1` |
| Caution / info highlight | Yellow | `#f9e2af` |
| Link / secondary accent | Blue | `#89b4fa` |

All chart colours, MUI component overrides, and CSS custom properties are derived from this palette to keep the visual language consistent across the dashboard.

---

## ⚠️ Disclaimer

**Use this application at your own risk.** The authors and contributors are not responsible for any injuries, health issues, data loss, or damages arising from the use of this software. Always consult a qualified professional before making health or fitness decisions based on this app's output.
