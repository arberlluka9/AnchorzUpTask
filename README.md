# Analytics Dashboard (React + Vite)

A modern, filterable, and customizable analytics dashboard built with React, Vite, recharts, react-grid-layout, and TanStack Table.

 Tech Stack
- React 18, Vite 5, React Router
- recharts (charts), react-grid-layout (layout)
- TanStack Table (data grid)
- date-fns, PapaParse, jsPDF (+ autotable)

## Getting Started
```bash
npm install
npm run dev
```

## Architectural Choices & Trade-offs
- Vite for fast dev/build and modern tooling.
- LocalStorage for persistence; no backend required (can be swapped for API later).
- Mock data + client-side filters
- React Grid Layout for responsive drag/resizing; breakpoint layouts are clamped for consistency.
- Context API for shared state; avoids prop drilling; easy to replace with Redux/Zustand if needed.

## Data & Interactivity
- Mock JSON data is loaded locally (no network calls).
- All widgets react to global filters and widget-level settings (chart type).
- Table provides client-side sorting, pagination, search, and status filtering.
- Charts support drill-down on click and CSV export.

## Persistence
- Layout, widget visibility, chart types, filters, and preferred layout are stored in `localStorage`.
- Default layout is applied when nothing is stored.

## Testing
- Manual: run `npm run dev` and exercise login, filters, drag/resize, widget toggles, chart type switches, save/load preferred layout, exports, and table sorting/pagination.
- No automated tests included yet; components are structured for easy addition (e.g., Vitest/RTL).

