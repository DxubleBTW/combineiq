"use client";

import { useMemo } from "react";
import { WR_PLAYERS, DL_PLAYERS, type Player } from "@/lib/data";

function classStats(players: Player[], cls: number) {
  const group = players.filter(p => p.draftClass === cls);
  const withBoth = group.filter(p => p.fortyTracked !== null && p.gameSpeed !== null);
  const speeds = withBoth.map(p => p.gameSpeed!);
  const forties = withBoth.map(p => p.fortyTracked!);
  if (speeds.length === 0) return null;

  const meanSpeed = speeds.reduce((a, b) => a + b, 0) / speeds.length;
  const meanForty = forties.reduce((a, b) => a + b, 0) / forties.length;
  const maxSpeed = Math.max(...speeds);
  const minSpeed = Math.min(...speeds);
  const fastestPlayer = withBoth.find(p => p.gameSpeed === maxSpeed);
  const slowestPlayer = withBoth.find(p => p.gameSpeed === minSpeed);

  const noCombine = group.filter(p => !p.hasCombine).length;
  const noForty = group.filter(p => p.hasCombine && p.fortyTime === null).length;

  const mx = forties.reduce((a, b) => a + b, 0) / forties.length;
  const my = speeds.reduce((a, b) => a + b, 0) / speeds.length;
  const num = forties.reduce((s, x, i) => s + (x - mx) * (speeds[i] - my), 0);
  const dx = Math.sqrt(forties.reduce((s, x) => s + (x - mx) ** 2, 0));
  const dy = Math.sqrt(speeds.reduce((s, y) => s + (y - my) ** 2, 0));
  const r = dx === 0 || dy === 0 ? 0 : num / (dx * dy);

  const weights = withBoth.map(p => p.weight);
  const meanWeight = weights.reduce((a, b) => a + b, 0) / weights.length;

  const overperfomers = withBoth
    .map(p => {
      const wz = (p.weight - meanWeight) / 20;
      const fz = (p.fortyTracked! - meanForty) / 1.2;
      const expectedGame = meanSpeed + fz * 0.4 - wz * 0.11;
      return { ...p, overpct: ((p.gameSpeed! - expectedGame) / expectedGame) * 100 };
    })
    .sort((a, b) => b.overpct - a.overpct);

  return {
    n: group.length,
    nWithBoth: withBoth.length,
    noCombine,
    noForty,
    meanSpeed,
    maxSpeed,
    minSpeed,
    fastestPlayer,
    slowestPlayer,
    r,
    meanForty,
    overperformers: overperfomers.slice(0, 3),
    underperformers: [...overperfomers].reverse().slice(0, 3),
  };
}

const CLASS_COLORS: Record<number, string> = {
  2023: "#00d4ff",
  2024: "#7c3aed",
  2025: "#ff6b35",
};

function StatRow({ label, value, unit = "" }: { label: string; value: string | number; unit?: string }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-[var(--border)]">
      <div className="text-xs text-[var(--muted)]">{label}</div>
      <div className="text-sm font-mono">
        {typeof value === "number" ? value.toFixed(2) : value}
        {unit && <span className="text-xs text-[var(--muted)] ml-1">{unit}</span>}
      </div>
    </div>
  );
}

export default function ReportClient() {
  const wrStats = useMemo(() => ({
    2023: classStats(WR_PLAYERS, 2023),
    2024: classStats(WR_PLAYERS, 2024),
    2025: classStats(WR_PLAYERS, 2025),
  }), []);

  const dlStats = useMemo(() => ({
    2023: classStats(DL_PLAYERS, 2023),
    2024: classStats(DL_PLAYERS, 2024),
    2025: classStats(DL_PLAYERS, 2025),
  }), []);

  return (
    <div className="max-w-6xl mx-auto px-6 md:px-10 py-16">
      <div className="section-label mb-3">Class analysis</div>
      <h1 className="text-4xl font-bold mb-2">Draft class report.</h1>
      <p className="text-[var(--muted)] mb-12 text-sm max-w-xl">
        Per-class breakdowns for WRs and DLs. Overperformers ran faster in games than their Combine
        numbers predicted; underperformers ran slower.
      </p>

      {(["WR", "DL"] as const).map(pos => {
        const stats = pos === "WR" ? wrStats : dlStats;

        return (
          <div key={pos} className="mb-16">
            <div className="flex items-center gap-3 mb-6">
              <h2 className="text-2xl font-bold">{pos}</h2>
              <div
                className="text-xs px-2 py-0.5 rounded-full"
                style={{
                  background: "color-mix(in srgb, var(--accent) 12%, transparent)",
                  color: "var(--accent)",
                }}
              >
                Wide Receivers
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {([2023, 2024, 2025] as const).map(cls => {
                const s = stats[cls];
                if (!s) return null;
                const color = CLASS_COLORS[cls];

                return (
                  <div
                    key={cls}
                    className="rounded-xl overflow-hidden"
                    style={{
                      background: "var(--surface)",
                      border: `1px solid ${color}30`,
                    }}
                  >
                    <div
                      className="px-4 py-3 flex items-center justify-between"
                      style={{
                        background: `color-mix(in srgb, ${color} 8%, transparent)`,
                        borderBottom: `1px solid ${color}25`,
                      }}
                    >
                      <div className="font-bold text-lg" style={{ color }}>
                        {cls}
                      </div>
                      <div className="text-xs text-[var(--muted)]">{s.n} prospects</div>
                    </div>

                    <div className="px-4 py-2">
                      <StatRow label="Mean game speed" value={s.meanSpeed} unit="mph" />
                      <StatRow label="Max game speed" value={s.maxSpeed} unit="mph" />
                      <StatRow label="Mean tracked 40" value={s.meanForty} unit="mph" />
                      <StatRow label="Within-class r" value={s.r} />
                      <StatRow label="No 40 time" value={s.noForty} />
                      <StatRow label="No Combine data" value={s.noCombine} />
                    </div>

                    <div className="px-4 pb-2">
                      <div className="section-label mt-3 mb-2">Overperformers</div>
                      {s.overperformers.map((p, i) => (
                        <div key={p.id} className="flex items-center justify-between py-1.5 text-xs">
                          <span className="font-medium">{p.name}</span>
                          <span
                            className="font-mono"
                            style={{ color: "#4ade80" }}
                          >
                            +{Math.abs(p.overpct).toFixed(1)}%
                          </span>
                        </div>
                      ))}

                      <div className="section-label mt-3 mb-2">Underperformers</div>
                      {s.underperformers.map((p, i) => (
                        <div key={p.id} className="flex items-center justify-between py-1.5 text-xs">
                          <span className="font-medium">{p.name}</span>
                          <span
                            className="font-mono"
                            style={{ color: "#f87171" }}
                          >
                            −{Math.abs(p.overpct).toFixed(1)}%
                          </span>
                        </div>
                      ))}
                    </div>

                    {s.fastestPlayer && (
                      <div className="px-4 pb-4">
                        <div className="section-label mt-3 mb-2">Fastest in class</div>
                        <div
                          className="px-3 py-2 rounded-lg flex items-center justify-between"
                          style={{
                            background: `color-mix(in srgb, ${color} 10%, transparent)`,
                          }}
                        >
                          <span className="text-xs font-medium">{s.fastestPlayer.name}</span>
                          <span className="text-xs font-mono" style={{ color }}>
                            {s.maxSpeed.toFixed(2)} mph
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      <div
        className="p-6 rounded-xl"
        style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
      >
        <div className="section-label mb-3">What this tells you</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-[var(--muted)] leading-relaxed">
          <p>
            Overperformers are receivers who ran faster in games than their Combine speed predicted,
            after removing weight. This could mean: scheme advantage, they peaked late, their Combine
            40 was a bad day, or they developed after the draft. The model&apos;s miss here is a scouting
            signal worth investigating.
          </p>
          <p>
            Underperformers ran slower than projected. This is typically injury-related or scheme-related
            (WRs who never got a deep route). A high 40 at the Combine isn&apos;t wasted if the scheme
            keeps the receiver in the slot. The game speed measure only captures what they were asked to do.
          </p>
        </div>
      </div>
    </div>
  );
}
