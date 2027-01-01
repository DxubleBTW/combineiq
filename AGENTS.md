# CombineIQ — Agent guide

## Project overview

CombineIQ is an interactive NFL Draft analytics platform wrapping the BDB 2027 research findings.
Stack: Next.js 16, TypeScript, Tailwind CSS 4, Canvas 2D, static export via `output: 'export'`.

## Key files

| File | What it is |
|---|---|
| `lib/data.ts` | Synthetic player data + `predictGameSpeed()`. All data lives here. |
| `app/page.tsx` | Home (client component — uses `dynamic` for canvas). |
| `app/insight/page.tsx` | All four findings + sidebar widgets. |
| `app/scout/ScoutClient.tsx` | Interactive scatter plot explorer. |
| `app/predict/PredictClient.tsx` | Prospect speed predictor. |
| `components/HeroField.tsx` | Animated canvas background (client only, SSR-off). |
| `components/ScatterPlot.tsx` | Reusable canvas scatter plot with hover tooltips. |
| `components/FieldReplay.tsx` | Animated go-route replay on canvas. |
| `components/AnimatedCorrelation.tsx` | The click-to-animate correlation scatter. |

## Rules

- No comments in code (TS, TSX, CSS). Notes go here or in README.
- After any edit: `bun run --bun tsc --noEmit`, then `node_modules/.bin/next build`.
- No external charting libraries (recharts is installed but not used). All charts are Canvas 2D.
- All canvas components are `"use client"` and imported with `dynamic({ ssr: false })`.
- Color variables live in `app/globals.css`. Never use hardcoded hex except in Canvas 2D code.
- `lib/data.ts` generates all synthetic data from `seed()`. Keep it deterministic.

## Commands

```powershell
bun run dev                      # dev server
bun run --bun tsc --noEmit       # type check
node_modules\.bin\next build     # production build + static export to out/
```

## Deployment

The static export in `out/` can be deployed to Vercel, Netlify, Cloudflare Pages, or any static host.
For Vercel: `vercel deploy --prod` from the project root.
