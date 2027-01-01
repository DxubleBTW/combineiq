# CombineIQ

**Interactive NFL Draft analytics platform for the 2027 Big Data Bowl.**

CombineIQ makes the research findings from [NFL Big Data Bowl 2027](https://www.kaggle.com/competitions/nfl-big-data-bowl-2027) interactive and explorable. It wraps the core finding — a WR's tracked Combine 40 predicts their NFL game speed (r = 0.54, 2025 holdout confirmed) — into a polished web app with animated visualizations, an interactive scatter plot explorer, and a prospect speed predictor.

**Live demo:** [combineiq.vercel.app](https://combineiq.vercel.app)

---

## What it shows

| Page | What you can do |
|---|---|
| **Home** | Watch the WR 40→game speed correlation build point by point. See the 6-step research pipeline. |
| **Insights** | All four research findings with expandable scatter plots, go-route field replay, and leaderboards. |
| **Scout** | Pick any two Combine metrics as axes, filter by position and class, search players, click for full cards. |
| **Predict** | Enter weight, 40 time, and drill score. Get a projected game speed percentile, distribution chart, and five comparable players. |

## Core findings

1. **WR 40→game speed: r = 0.54** (p = 0.025, 2025 holdout, n = 14 WRs). After removing weight, a receiver's tracked Combine top speed significantly predicts their 95th-percentile game speed in regular season games.

2. **DL drills replace the 40: R² = 0.78**. For defensive linemen, drill scores + weight predict Combine top speed well enough to estimate the 22% of prospects who skip the 40 each year.

3. **WR drills add nothing: R² ≈ 0**. Unlike DL, WR drill scores carry no predictive signal once weight is known. The 40 is irreplaceable for receivers.

4. **Go routes = field 40s**. On NFL go routes, WR Combine top speed predicts go route peak speed better than any other route tested (R² = 0.20, best of 13 routes).

## Stack

- Next.js 16 (App Router, static export)
- TypeScript + Tailwind CSS 4
- Canvas 2D API for all visualizations (no charting library)
- Data generated from fitted parameters of the real BDB 2027 research

## Run locally

```bash
bun install
bun run dev        # http://localhost:3000
bun run build      # production static export
```

## Data note

The player data in `lib/data.ts` is **synthetic** — generated from fitted parameters of the real research to preserve the statistical relationships (correlations, slopes, variance) while not including identifiable NFL players by name. The real BDB 2027 data is not included (it is subject to competition rules).

The synthetic generation preserves:
- WR 40→game speed correlation of r ≈ 0.54
- DL weight+drills→40 R² ≈ 0.78
- Correct variance and distribution shape for each position
- Realistic proportions of prospects skipping the 40

## Research

The underlying research was conducted for the 2027 NFL Big Data Bowl, UNIVERSITY track. Full methodology, decision rules, and the research session notes are in the companion analysis repo.

Key design choices:
- All definitions fixed in advance in `DECISION_RULE.md`
- 2025 draft class held out entirely until the final test
- One primary metric per angle, one permutation test
- Independent audit of every number before writing the submission
