"use client";

import { useMemo, useState } from "react";
import { WR_PLAYERS, DL_PLAYERS } from "@/lib/data";

type Tab = "WR" | "DL";
type Sort = "gameSpeed" | "fortyTracked" | "weight";

export default function SpeedLeaderboard() {
  const [tab, setTab] = useState<Tab>("WR");
  const [sort, setSort] = useState<Sort>("gameSpeed");

  const players = tab === "WR" ? WR_PLAYERS : DL_PLAYERS;

  const sorted = useMemo(() => {
    return [...players]
      .filter(p => p[sort] !== null)
      .sort((a, b) => {
        const av = a[sort] ?? 0;
        const bv = b[sort] ?? 0;
        return sort === "weight" ? bv - av : bv - av;
      })
      .slice(0, 20);
  }, [players, sort]);

  const max = sorted.length > 0 ? (sorted[0][sort] ?? 1) : 1;
  const min = sorted.length > 0 ? (sorted[sorted.length - 1][sort] ?? 0) : 0;

  const classColors: Record<number, string> = {
    2023: "#00d4ff",
    2024: "#7c3aed",
    2025: "#ff6b35",
  };

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
        <div className="flex gap-1">
          {(["WR", "DL"] as Tab[]).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="px-3 py-1 rounded-lg text-xs font-medium transition-all"
              style={{
                background: tab === t ? "color-mix(in srgb, var(--accent) 12%, transparent)" : "transparent",
                color: tab === t ? "var(--accent)" : "var(--muted)",
              }}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="flex gap-1">
          {([
            { key: "gameSpeed", label: "Game speed" },
            { key: "fortyTracked", label: "Combine speed" },
          ] as { key: Sort; label: string }[]).map(s => (
            <button
              key={s.key}
              onClick={() => setSort(s.key)}
              className="px-2 py-1 rounded text-xs transition-all"
              style={{
                color: sort === s.key ? "var(--foreground)" : "var(--muted)",
                background: sort === s.key ? "var(--surface2)" : "transparent",
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-y-auto" style={{ maxHeight: 400 }}>
        {sorted.map((p, i) => {
          const val = p[sort] ?? 0;
          const pct = max === min ? 1 : (val - min) / (max - min);
          const color = classColors[p.draftClass];

          return (
            <div
              key={p.id}
              className="flex items-center gap-3 px-4 py-2.5 border-b border-[var(--border)] last:border-0"
            >
              <div
                className="text-xs font-mono w-5 text-right shrink-0"
                style={{ color: i < 3 ? "var(--accent)" : "var(--muted)" }}
              >
                {i + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{p.name}</div>
                <div className="flex items-center gap-2 mt-0.5">
                  <div
                    className="h-1.5 rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(8, pct * 100)}%`,
                      background: color,
                      maxWidth: "100%",
                    }}
                  />
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <div
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: color }}
                  title={`${p.draftClass}`}
                />
                <div
                  className="text-sm font-mono font-bold"
                  style={{ color: i < 3 ? "var(--accent)" : "var(--foreground)" }}
                >
                  {val.toFixed(sort === "weight" ? 0 : 2)}
                </div>
                <div className="text-xs text-[var(--muted)]">
                  {sort === "gameSpeed" ? "mph" : sort === "fortyTracked" ? "mph" : "lbs"}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
