# Wimera IIoT Manufacturing Dashboard — PT2 CNC Plant

A production-grade, frontend-only Industrial IoT (IIoT) Manufacturing Dashboard built for **Wimera Systems** (*"Connect, Optimize, Grow"*).

## Tech Stack
- **Vite + React 18 + TypeScript** (strict mode)
- **Tailwind CSS** with CSS custom properties for **Dark Glass** (default) and **Light Glass** themes (`data-theme` attribute + `@supports not (backdrop-filter: blur(1px))` fallback)
- **React Router v6** (`/plant`, `/zone/:zoneId`, `/machine/:machineId`, `/alerts`, `/energy`)
- **Recharts** for area, bar, composed Pareto, and donut charts + custom SVG for the OEE gauge, health rings, machine illustrations, and interactive plant floor map
- **Framer Motion** for smooth transitions, needle sweep, and drawers/sheets
- **lucide-react** (consistent `1.75` stroke width)
- **Zustand** for global state (theme, shift, language, selected zone, alerts, approvals, live simulation)
- **Typography**: `Inter`, `Space Grotesk`, and `JetBrains Mono` (`tabular-nums`)

## Run Instructions
```bash
npm install
npm run dev
```
Open `http://127.0.0.1:5173` in your browser.

To build for production:
```bash
npm run build
npm run preview
```

## Folder Structure
```text
src/
├── assets/          # Brand logo (wimera-logo.jpg)
├── components/
│   ├── charts/      # OeeGauge, StatusDonut, ChartTooltip
│   ├── layout/      # AppShell, Sidebar, Topbar, AlertTicker, AlertDrawer, MobileTabBar, SplashScreen
│   └── ui/          # GlassCard, KpiTile, StatusBadge, ProgressBar, HealthRing, MachineIcon, DataTable, Drawer, Toast, Skeleton
├── data/            # mockData.ts (21 machines across 6 zones, alerts, approvals, energy heatmap)
├── features/
│   ├── plant/       # PlantDashboard & interactive SVG PlantFloorMap
│   ├── zone/        # ZoneDashboard (tabs, machine grid, Pareto, approval queue)
│   ├── machine/     # MachineDashboard (KPIs, hourly chart, entry forms, PM checklist, IoT docs drawer)
│   ├── alerts/      # AlertsDashboard (live feed, Andon zone tiles, TV wallboard mode)
│   └── energy/      # EnergyDashboard (kWh metrics, zone comparison, peak-hour heatmap, savings insights)
├── hooks/           # useLiveData.ts (4s telemetry tick)
├── store/           # useAppStore.ts (Zustand global store)
├── types/           # Strict TypeScript domain interfaces
└── utils/           # oee.ts, status.ts, i18n.ts
```

## Screenshots & Verification Notes
Verified in browser across Dark Glass and Light Glass themes at mobile (`375px`), tablet (`768px`), and desktop (`1280px` / `1440px` / `1920px`) viewports with zero horizontal overflow and zero console errors.
