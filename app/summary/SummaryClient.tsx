"use client";

import Link from "next/link";

interface StatBox {
  stat: string;
  label: string;
  sub: string;
  color: string;
  positions: string;
}

const STAT_BOXES: StatBox[] = [
  {
    stat: "r = 0.54",
    label: "WR 40 → game speed",
    sub: "2025 holdout, p = 0.025",
    color: "#00d4ff",
    positions: "WR",
  },
  {
    stat: "R² = 0.78",
    label: "DL drills → Combine 40",
    sub: "weight + drills, leave-one-class-out",
    color: "#7c3aed",
    positions: "DL",
  },
  {
    stat: "R² ≈ 0",
    label: "WR drills → 40",
    sub: "null result confirmed",
    color: "#ff6b35",
    positions: "WR",
  },
  {
    stat: "R² = 0.20",
    label: "Go route best of 13",
    sub: "permutation p < 0.001",
    color: "#4ade80",
    positions: "WR",
  },
  {
    stat: "r = 0.92",
    label: "WR 40 split-half reliability",
    sub: "n = 94 WRs",
    color: "#00d4ff",
    positions: "WR",
  },
  {
    stat: "25 / 89",
    label: "DL prospects skip the 40",
    sub: "per class · now estimable",
    color: "#7c3aed",
    positions: "DL",
  },
];

const TIMELINE = [
  { date: "Dec 28", title: "Data + reliability", detail: "Tracked 40 peaks, split-half checks, drill scores." },
  { date: "Dec 28", title: "Angle exploration", detail: "Catch tax (null), drill speed (null), missing 40 (positive)." },
  { date: "Dec 28", title: "Blind reproduction", detail: "Independent session reproduced a, b without seeing scripts." },
  { date: "Dec 28", title: "Pre-registration", detail: "PRESPEC_4 v3 frozen. 2025 sealed." },
  { date: "Dec 28", title: "Route mix check", detail: "Deep/slot/route controls added — result unchanged." },
  { date: "Dec 28", title: "2025 holdout run", detail: "r = 0.54, p = 0.025. Second session confirmed blind." },
  { date: "Jan 1", title: "Audit + notebook", detail: "Codex audit on every number. Notebook v3 published." },
];

export default function SummaryClient() {
  return (
    <div className="max-w-5xl mx-auto px-6 md:px-10 py-16">
      <div className="section-label mb-3">Research summary</div>
      <h1 className="text-4xl font-bold mb-2">The missing 40.</h1>
      <p className="text-[var(--muted)] mb-12 text-sm max-w-2xl">
        What a team loses when a receiver won&apos;t run. NFL Big Data Bowl 2027, UNIVERSITY track.
        183 prospects, 3 draft classes, 1 held-out test.
      </p>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-16">
        {STAT_BOXES.map(box => (
          <div
            key={box.label}
            className="p-5 rounded-xl"
            style={{
              background: "var(--surface)",
              border: `1px solid ${box.color}30`,
            }}
          >
            <div
              className="text-2xl font-bold font-mono mb-1"
              style={{ color: box.color }}
            >
              {box.stat}
            </div>
            <div className="text-sm font-medium mb-1">{box.label}</div>
            <div className="text-xs text-[var(--muted)]">{box.sub}</div>
            <div
              className="inline-block mt-2 text-xs px-2 py-0.5 rounded-full"
              style={{
                background: `color-mix(in srgb, ${box.color} 12%, transparent)`,
                color: box.color,
              }}
            >
              {box.positions}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
        <div>
          <div className="section-label mb-4">What we found</div>
          <div className="space-y-5">
            {[
              {
                num: "1",
                color: "#00d4ff",
                title: "A receiver's 40 carries.",
                text: "After removing weight, every SD in Combine top speed predicts +0.4 mph in NFL game speed. The 2025 holdout confirmed it.",
              },
              {
                num: "2",
                color: "#7c3aed",
                title: "DL drills can replace a missing 40.",
                text: "Weight alone explains 66% of DL 40 variance. Drills raise it to 78% (leave-one-class-out), consistently across all three held-out classes.",
              },
              {
                num: "3",
                color: "#ff6b35",
                title: "WR drills don't substitute.",
                text: "WR 40 variance is tiny (SD = 0.56 mph). No drill adds anything once weight is in. The 40 is irreplaceable for receivers.",
              },
              {
                num: "4",
                color: "#4ade80",
                title: "Go routes are the field version of the 40.",
                text: "One drill, on one route type, tracks a receiver's top speed more accurately than any other in-game route. r = 0.46 (leave-one-class-out).",
              },
            ].map(item => (
              <div key={item.num} className="flex gap-4">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 mt-0.5"
                  style={{
                    background: `color-mix(in srgb, ${item.color} 15%, transparent)`,
                    color: item.color,
                  }}
                >
                  {item.num}
                </div>
                <div>
                  <div className="font-semibold mb-1 text-sm">{item.title}</div>
                  <p className="text-xs text-[var(--muted)] leading-relaxed">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="section-label mb-4">How it was built</div>
          <div className="relative">
            <div
              className="absolute top-0 bottom-0 left-3 w-px"
              style={{ background: "var(--border)" }}
            />
            <div className="space-y-4">
              {TIMELINE.map((item, i) => (
                <div key={i} className="flex gap-4 relative">
                  <div
                    className="w-6 h-6 rounded-full border-2 shrink-0 flex items-center justify-center z-10"
                    style={{
                      background: "var(--background)",
                      borderColor: "var(--accent)",
                    }}
                  >
                    <div className="w-2 h-2 rounded-full" style={{ background: "var(--accent)" }} />
                  </div>
                  <div className="pb-2">
                    <div className="flex items-center gap-2 mb-0.5">
                      <div
                        className="text-xs px-1.5 py-0.5 rounded font-mono"
                        style={{
                          background: "color-mix(in srgb, var(--accent) 10%, transparent)",
                          color: "var(--accent)",
                        }}
                      >
                        {item.date}
                      </div>
                      <div className="text-sm font-medium">{item.title}</div>
                    </div>
                    <p className="text-xs text-[var(--muted)] leading-relaxed">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div
        className="p-6 rounded-xl mb-8"
        style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
      >
        <div className="section-label mb-3">Limits</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
          {[
            "n = 14 WRs in the 2025 holdout. Intervals are wide (±0.3+ on r).",
            "Game speed = 95th percentile. Players with < 100 tracked plays are excluded.",
            "Weight slopes from 2023–24. Extreme weights in 2025 could be extrapolation.",
            "All findings are associational. Scheme, injuries, and usage are not modeled.",
            "DB and TE angles were underpowered. Results for those positions are not reported.",
            "The go-route finding uses all 3 classes for Combine data, which informed the choice.",
          ].map(limit => (
            <div key={limit} className="flex gap-2 text-xs text-[var(--muted)]">
              <span className="text-[var(--accent2)] shrink-0">·</span>
              {limit}
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Link href="/insight" className="btn-primary text-center">
          Interactive findings →
        </Link>
        <Link
          href="/predict"
          className="px-6 py-3 rounded-lg text-sm font-semibold text-center"
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            color: "var(--foreground)",
          }}
        >
          Prospect predictor
        </Link>
        <a
          href="https://github.com/DxubleBTW/combineiq"
          target="_blank"
          rel="noopener noreferrer"
          className="px-6 py-3 rounded-lg text-sm font-semibold text-center"
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            color: "var(--muted)",
          }}
        >
          GitHub →
        </a>
      </div>
    </div>
  );
}
