"use client";

import { useState, useMemo } from "react";
import { ALL_PLAYERS, type Position, type Player } from "@/lib/data";
import ScatterPlot from "@/components/ScatterPlot";
import PlayerCompare from "@/components/PlayerCompare";

type Axis = "fortyTracked" | "fortyTime" | "gameSpeed" | "drillScore" | "weight" | "goRouteSpeed";

const AXES: { value: Axis; label: string; unit: string }[] = [
  { value: "fortyTracked", label: "Tracked 40 peak", unit: "mph" },
  { value: "fortyTime", label: "Official 40 time", unit: "s" },
  { value: "gameSpeed", label: "NFL game speed", unit: "mph" },
  { value: "drillScore", label: "Drill score", unit: "z" },
  { value: "weight", label: "Weight", unit: "lbs" },
  { value: "goRouteSpeed", label: "Go route speed", unit: "mph" },
];

const POSITIONS: Position[] = ["WR", "DL", "DB", "TE", "OL"];

export default function ScoutClient() {
  const [xAxis, setXAxis] = useState<Axis>("fortyTracked");
  const [yAxis, setYAxis] = useState<Axis>("gameSpeed");
  const [positions, setPositions] = useState<Position[]>(["WR"]);
  const [classes, setClasses] = useState<number[]>([2023, 2024]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Player | null>(null);
  const [compareA, setCompareA] = useState<Player | null>(null);
  const [compareB, setCompareB] = useState<Player | null>(null);
  const [comparing, setComparing] = useState(false);

  const togglePosition = (pos: Position) => {
    setPositions(prev =>
      prev.includes(pos) ? prev.filter(p => p !== pos) : [...prev, pos]
    );
  };

  const toggleClass = (cls: number) => {
    setClasses(prev =>
      prev.includes(cls) ? prev.filter(c => c !== cls) : [...prev, cls]
    );
  };

  const filteredPlayers = useMemo(() => {
    return ALL_PLAYERS.filter(p => {
      if (!positions.includes(p.position)) return false;
      if (!classes.includes(p.draftClass)) return false;
      const val = p[xAxis as keyof typeof p];
      const val2 = p[yAxis as keyof typeof p];
      if (val === null || val2 === null) return false;
      if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [positions, classes, xAxis, yAxis, search]);

  const points = useMemo(() => {
    return filteredPlayers.map(p => ({
      x: p[xAxis as keyof typeof p] as number,
      y: p[yAxis as keyof typeof p] as number,
      label: p.name,
      draftClass: p.draftClass,
    }));
  }, [filteredPlayers, xAxis, yAxis]);

  const xMeta = AXES.find(a => a.value === xAxis)!;
  const yMeta = AXES.find(a => a.value === yAxis)!;

  const pearsonR = useMemo(() => {
    if (points.length < 3) return null;
    const xs = points.map(p => p.x);
    const ys = points.map(p => p.y);
    const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
    const my = ys.reduce((a, b) => a + b, 0) / ys.length;
    const num = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0);
    const dx = Math.sqrt(xs.reduce((s, x) => s + (x - mx) ** 2, 0));
    const dy = Math.sqrt(ys.reduce((s, y) => s + (y - my) ** 2, 0));
    if (dx === 0 || dy === 0) return null;
    return num / (dx * dy);
  }, [points]);

  return (
    <div className="max-w-6xl mx-auto px-6 md:px-10 py-16">
      <div className="section-label mb-3">Interactive explorer</div>
      <h1 className="text-4xl font-bold mb-2">Scout mode.</h1>
      <p className="text-[var(--muted)] mb-10 text-sm">
        Pick two axes, filter by position and draft class, and explore the data yourself.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <aside className="lg:col-span-1 space-y-6">
          <div>
            <div className="section-label mb-2">X axis</div>
            <div className="flex flex-col gap-1">
              {AXES.map(a => (
                <button
                  key={a.value}
                  onClick={() => setXAxis(a.value)}
                  className="text-left px-3 py-2 rounded-lg text-sm transition-all"
                  style={{
                    background: xAxis === a.value ? "color-mix(in srgb, var(--accent) 12%, transparent)" : "transparent",
                    color: xAxis === a.value ? "var(--accent)" : "var(--muted)",
                    border: xAxis === a.value ? "1px solid color-mix(in srgb, var(--accent) 25%, transparent)" : "1px solid transparent",
                  }}
                >
                  {a.label} <span className="text-xs opacity-60">({a.unit})</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="section-label mb-2">Y axis</div>
            <div className="flex flex-col gap-1">
              {AXES.map(a => (
                <button
                  key={a.value}
                  onClick={() => setYAxis(a.value)}
                  className="text-left px-3 py-2 rounded-lg text-sm transition-all"
                  style={{
                    background: yAxis === a.value ? "color-mix(in srgb, var(--accent3) 12%, transparent)" : "transparent",
                    color: yAxis === a.value ? "var(--accent3)" : "var(--muted)",
                    border: yAxis === a.value ? "1px solid color-mix(in srgb, var(--accent3) 25%, transparent)" : "1px solid transparent",
                  }}
                >
                  {a.label} <span className="text-xs opacity-60">({a.unit})</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="section-label mb-2">Position</div>
            <div className="flex flex-wrap gap-2">
              {POSITIONS.map(pos => (
                <button
                  key={pos}
                  onClick={() => togglePosition(pos)}
                  className="px-3 py-1 rounded-full text-xs font-medium transition-all"
                  style={{
                    background: positions.includes(pos)
                      ? "color-mix(in srgb, var(--accent2) 20%, transparent)"
                      : "var(--surface)",
                    color: positions.includes(pos) ? "var(--accent2)" : "var(--muted)",
                    border: `1px solid ${positions.includes(pos) ? "color-mix(in srgb, var(--accent2) 35%, transparent)" : "var(--border)"}`,
                  }}
                >
                  {pos}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="section-label mb-2">Draft class</div>
            <div className="flex gap-2">
              {[2023, 2024, 2025].map(cls => (
                <button
                  key={cls}
                  onClick={() => toggleClass(cls)}
                  className="px-3 py-1 rounded-full text-xs font-medium transition-all"
                  style={{
                    background: classes.includes(cls)
                      ? "color-mix(in srgb, var(--accent) 12%, transparent)"
                      : "var(--surface)",
                    color: classes.includes(cls) ? "var(--accent)" : "var(--muted)",
                    border: `1px solid ${classes.includes(cls) ? "color-mix(in srgb, var(--accent) 25%, transparent)" : "var(--border)"}`,
                  }}
                >
                  {cls}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="section-label mb-2">Search player</div>
            <input
              type="text"
              className="input-field"
              placeholder="Name..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </aside>

        <div className="lg:col-span-3">
          <div
            className="rounded-xl overflow-hidden mb-4"
            style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
          >
            <div className="flex items-center justify-between px-4 pt-3 pb-0">
              <div className="text-sm font-medium">
                {yMeta.label} vs {xMeta.label}
                <span className="text-[var(--muted)] font-normal ml-2 text-xs">
                  {points.length} prospects
                </span>
              </div>
              {pearsonR !== null && (
                <div
                  className="text-xs font-mono px-2 py-1 rounded"
                  style={{
                    background: "color-mix(in srgb, var(--accent) 10%, transparent)",
                    color: "var(--accent)",
                  }}
                >
                  r = {pearsonR.toFixed(2)}
                </div>
              )}
            </div>
            {points.length > 0 ? (
              <ScatterPlot
                points={points}
                xLabel={`${xMeta.label} (${xMeta.unit})`}
                yLabel={`${yMeta.label} (${yMeta.unit})`}
                height={380}
              />
            ) : (
              <div
                className="flex items-center justify-center text-sm"
                style={{ height: 380, color: "var(--muted)" }}
              >
                No players match the current filters.
              </div>
            )}
          </div>

          <div className="overflow-auto" style={{ maxHeight: 260 }}>
            <table className="w-full text-sm">
              <thead>
                <tr
                  className="text-left text-xs uppercase tracking-wide"
                  style={{ color: "var(--muted)", borderBottom: "1px solid var(--border)" }}
                >
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Pos</th>
                  <th className="py-2 pr-4">Class</th>
                  <th className="py-2 pr-4">{xMeta.label}</th>
                  <th className="py-2">{yMeta.label}</th>
                </tr>
              </thead>
              <tbody>
                {filteredPlayers.slice(0, 60).map(p => (
                  <tr
                    key={p.id}
                    onClick={() => {
                      if (comparing) {
                        if (!compareA) { setCompareA(p); return; }
                        if (!compareB && p.id !== compareA.id) { setCompareB(p); return; }
                        setCompareA(p); setCompareB(null);
                      } else {
                        setSelected(p === selected ? null : p);
                      }
                    }}
                    className="cursor-pointer transition-colors"
                    style={{
                      borderBottom: "1px solid var(--border)",
                      background: (comparing ? compareA?.id === p.id || compareB?.id === p.id : selected?.id === p.id)
                        ? "color-mix(in srgb, var(--accent) 8%, transparent)"
                        : "transparent",
                    }}
                  >
                    <td className="py-2 pr-4 font-medium">{p.name}</td>
                    <td className="py-2 pr-4 text-[var(--muted)]">{p.position}</td>
                    <td className="py-2 pr-4 text-[var(--muted)]">{p.draftClass}</td>
                    <td className="py-2 pr-4 font-mono text-xs">
                      {(p[xAxis as keyof typeof p] as number | null)?.toFixed(2) ?? "—"}
                    </td>
                    <td className="py-2 font-mono text-xs">
                      {(p[yAxis as keyof typeof p] as number | null)?.toFixed(2) ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selected && !comparing && (
            <div
              className="mt-4 p-4 rounded-xl text-sm"
              style={{
                background: "var(--surface2)",
                border: "1px solid var(--border)",
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="font-semibold">{selected.name}</div>
                <button
                  onClick={() => { setComparing(true); setCompareA(selected); setCompareB(null); setSelected(null); }}
                  className="text-xs px-3 py-1 rounded-lg"
                  style={{
                    background: "color-mix(in srgb, var(--accent3) 12%, transparent)",
                    color: "var(--accent3)",
                    border: "1px solid color-mix(in srgb, var(--accent3) 25%, transparent)",
                  }}
                >
                  Compare →
                </button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: "Position", val: selected.position },
                  { label: "Class", val: String(selected.draftClass) },
                  { label: "Weight", val: selected.weight ? `${selected.weight} lbs` : "—" },
                  { label: "Draft pick", val: selected.draftPick ? `#${selected.draftPick}` : "UDFA" },
                  { label: "Official 40", val: selected.fortyTime?.toFixed(2) ?? "—" },
                  { label: "Tracked 40", val: selected.fortyTracked?.toFixed(2) ?? "—" },
                  { label: "Drill score", val: selected.drillScore?.toFixed(2) ?? "—" },
                  { label: "Game speed", val: selected.gameSpeed?.toFixed(2) ?? "—" },
                ].map(({ label, val }) => (
                  <div key={label}>
                    <div className="text-xs text-[var(--muted)]">{label}</div>
                    <div className="font-mono mt-0.5">{val}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {comparing && (
            <div className="mt-4 space-y-3">
              {(!compareA || !compareB) && (
                <div
                  className="px-4 py-3 rounded-lg text-sm"
                  style={{
                    background: "color-mix(in srgb, var(--accent3) 8%, transparent)",
                    border: "1px solid color-mix(in srgb, var(--accent3) 20%, transparent)",
                    color: "var(--accent3)",
                  }}
                >
                  {!compareA ? "Click a player to start comparing." : `Got ${compareA.name}. Click a second player to compare.`}
                </div>
              )}
              <PlayerCompare
                playerA={compareA}
                playerB={compareB}
                onClose={() => { setComparing(false); setCompareA(null); setCompareB(null); }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
