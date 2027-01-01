"use client";

import { useEffect, useRef, useState } from "react";

const STATS = [
  { label: "WR 40→game speed", value: "r = 0.54", sub: "2025 holdout confirmed" },
  { label: "DL drills R²", value: "0.78", sub: "weight + drills vs tracked 40" },
  { label: "Prospects analyzed", value: "183", sub: "classes 2023–2025" },
  { label: "Go route R²", value: "0.20", sub: "best of 13 routes tested" },
  { label: "WR split-half", value: "r = 0.92", sub: "repeat reliability" },
  { label: "DL skipped 40", value: "25 / 89", sub: "can now be estimated" },
];

export default function StatTicker() {
  const [current, setCurrent] = useState(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    timeoutRef.current = setTimeout(() => {
      setCurrent(c => (c + 1) % STATS.length);
    }, 3200);
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [current]);

  const stat = STATS[current];

  return (
    <div
      className="flex items-center gap-6 px-6 py-4 rounded-xl"
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border)",
      }}
    >
      <div
        className="flex items-center justify-center w-12 h-12 rounded-lg shrink-0 font-mono font-bold text-lg"
        style={{
          background: "color-mix(in srgb, var(--accent) 12%, transparent)",
          color: "var(--accent)",
        }}
      >
        {stat.value}
      </div>
      <div className="min-w-0">
        <div className="text-sm font-medium text-[var(--foreground)]">{stat.label}</div>
        <div className="text-xs text-[var(--muted)] mt-0.5">{stat.sub}</div>
      </div>
      <div className="ml-auto flex gap-1 shrink-0">
        {STATS.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className="w-1.5 h-1.5 rounded-full transition-all duration-300"
            style={{
              background: i === current ? "var(--accent)" : "var(--border)",
            }}
            aria-label={`Stat ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
