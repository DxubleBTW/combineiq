"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import {
  predictGameSpeed,
  WR_WITH_40_AND_GAME,
  DL_WITH_40_AND_GAME,
  type Position,
  type PredictionResult,
} from "@/lib/data";

const DistributionChart = dynamic(() => import("@/components/DistributionChart"), { ssr: false });

type PosChoice = "WR" | "DL";

const PRESETS: Record<PosChoice, { label: string; weight: number; forty: number | null; drill: number | null }[]> = {
  WR: [
    { label: "Elite speed (DK Metcalf type)", weight: 229, forty: 4.33, drill: null },
    { label: "Good route runner (Stefon Diggs type)", weight: 191, forty: 4.49, drill: null },
    { label: "Slot (Tyreek Hill type)", weight: 185, forty: 4.29, drill: null },
    { label: "Average prospect", weight: 200, forty: 4.52, drill: null },
  ],
  DL: [
    { label: "Pass rusher (Myles Garrett type)", weight: 272, forty: 4.64, drill: 1.8 },
    { label: "Nose tackle (Aaron Donald type)", weight: 280, forty: 4.68, drill: 1.5 },
    { label: "Run stuffer", weight: 320, forty: 4.95, drill: -0.3 },
    { label: "Skipped the 40", weight: 295, forty: null, drill: 1.2 },
  ],
};

function ConfidenceBadge({ confidence }: { confidence: PredictionResult["confidence"] }) {
  const map = {
    high: { label: "High confidence", color: "#00d4ff" },
    medium: { label: "Medium confidence", color: "#7c3aed" },
    low: { label: "Low confidence", color: "#ff6b35" },
  };
  const { label, color } = map[confidence];
  return (
    <span
      className="text-xs px-2 py-0.5 rounded-full font-medium"
      style={{
        background: `color-mix(in srgb, ${color} 15%, transparent)`,
        color,
        border: `1px solid color-mix(in srgb, ${color} 25%, transparent)`,
      }}
    >
      {label}
    </span>
  );
}

function Speedometer({ value, percentile, position }: { value: number; percentile: number; position: PosChoice }) {
  const maxSpeed = position === "WR" ? 21 : 17;
  const minSpeed = position === "WR" ? 15 : 10;
  const fraction = Math.max(0, Math.min(1, (value - minSpeed) / (maxSpeed - minSpeed)));
  const circumference = 2 * Math.PI * 52;
  const arcLen = fraction * (circumference * 0.75);
  const hue = fraction < 0.4 ? 15 : fraction < 0.7 ? 45 : 165;

  return (
    <div className="flex flex-col items-center gap-3">
      <svg width="140" height="100" viewBox="0 0 140 100" aria-label={`${value} mph, ${percentile}th percentile`}>
        <circle cx="70" cy="80" r="52" fill="none" stroke="#1e3050" strokeWidth="8"
          strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
          strokeDashoffset={circumference * 0.125} strokeLinecap="round" />
        <circle cx="70" cy="80" r="52" fill="none"
          stroke={`hsl(${hue}, 80%, 60%)`} strokeWidth="8"
          strokeDasharray={`${arcLen} ${circumference - arcLen}`}
          strokeDashoffset={circumference * 0.125} strokeLinecap="round"
          style={{ transition: "stroke-dasharray 0.6s cubic-bezier(0.4,0,0.2,1)" }} />
        <text x="70" y="74" textAnchor="middle" fill={`hsl(${hue}, 80%, 65%)`}
          fontSize="22" fontFamily="var(--font-geist-mono), monospace" fontWeight="bold">
          {value}
        </text>
        <text x="70" y="90" textAnchor="middle" fill="rgba(100,116,139,0.8)" fontSize="10"
          fontFamily="var(--font-geist-sans), system-ui">
          mph
        </text>
      </svg>
      <div className="text-sm text-[var(--muted)]">
        <strong className="text-[var(--foreground)]">{percentile}th</strong> percentile
      </div>
    </div>
  );
}

export default function PredictClient() {
  const [position, setPosition] = useState<PosChoice>("WR");
  const [weight, setWeight] = useState("195");
  const [forty, setForty] = useState("4.45");
  const [drill, setDrill] = useState("0.5");
  const [noForty, setNoForty] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);

  const handlePreset = (p: typeof PRESETS["WR"][0]) => {
    setWeight(String(p.weight));
    if (p.forty === null) {
      setNoForty(true);
      setForty("");
    } else {
      setNoForty(false);
      setForty(String(p.forty));
    }
    setDrill(p.drill !== null ? String(p.drill) : "0");
    setResult(null);
  };

  const run = () => {
    const w = parseFloat(weight);
    const f = noForty ? null : parseFloat(forty);
    const d = parseFloat(drill);
    if (isNaN(w)) return;
    if (!noForty && (f === null || isNaN(f))) return;
    const r = predictGameSpeed(position as Position, w, f ?? null, isNaN(d) ? null : d);
    setResult(r);
  };

  const comparePlayers = position === "WR" ? WR_WITH_40_AND_GAME : DL_WITH_40_AND_GAME;
  const distributionValues = comparePlayers.map(p => p.gameSpeed!);

  const topN = result
    ? [...comparePlayers]
        .sort((a, b) => Math.abs((a.gameSpeed ?? 0) - result.predictedGameSpeed) - Math.abs((b.gameSpeed ?? 0) - result.predictedGameSpeed))
        .slice(0, 5)
    : [];

  return (
    <div className="max-w-4xl mx-auto px-6 md:px-10 py-16">
      <div className="section-label mb-3">Prospect projector</div>
      <h1 className="text-4xl font-bold mb-2">Predict game speed.</h1>
      <p className="text-[var(--muted)] mb-10 text-sm max-w-xl">
        Enter a prospect&apos;s measurables. The model uses the fitted relationship from
        2023–2024 draft classes, validated on the 2025 holdout.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-5">
          <div>
            <div className="section-label mb-2">Position</div>
            <div className="flex gap-2">
              {(["WR", "DL"] as PosChoice[]).map(pos => (
                <button
                  key={pos}
                  onClick={() => { setPosition(pos); setResult(null); }}
                  className="px-6 py-2 rounded-lg text-sm font-semibold transition-all"
                  style={{
                    background: position === pos ? "#00d4ff" : "var(--surface)",
                    color: position === pos ? "#040811" : "var(--muted)",
                    border: `1px solid ${position === pos ? "#00d4ff" : "var(--border)"}`,
                  }}
                >
                  {pos}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="section-label mb-2">Presets</div>
            <div className="flex flex-col gap-1.5">
              {PRESETS[position].map(p => (
                <button
                  key={p.label}
                  onClick={() => handlePreset(p)}
                  className="text-left px-3 py-2.5 rounded-lg text-sm transition-all"
                  style={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    color: "var(--muted)",
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="weight-input" className="section-label block mb-1">
              Weight (lbs)
            </label>
            <input
              id="weight-input"
              type="number"
              className="input-field"
              value={weight}
              onChange={e => setWeight(e.target.value)}
              placeholder="e.g. 200"
              min={140}
              max={380}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="forty-input" className="section-label">40-yard dash time (s)</label>
              <label className="flex items-center gap-2 text-xs text-[var(--muted)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={noForty}
                  onChange={e => { setNoForty(e.target.checked); setResult(null); }}
                />
                Did not run
              </label>
            </div>
            <input
              id="forty-input"
              type="number"
              className="input-field"
              value={noForty ? "" : forty}
              onChange={e => setForty(e.target.value)}
              placeholder="e.g. 4.45"
              disabled={noForty}
              step={0.01}
              min={4.0}
              max={5.5}
            />
            {noForty && position === "WR" && (
              <p className="text-xs text-[#ff6b35] mt-1.5">
                WR prediction requires the 40. WR drills don&apos;t substitute (R²&nbsp;≈&nbsp;0).
              </p>
            )}
          </div>

          {position === "DL" && (
            <div>
              <label htmlFor="drill-input" className="section-label block mb-1">
                Drill score (z)
              </label>
              <input
                id="drill-input"
                type="number"
                className="input-field"
                value={drill}
                onChange={e => setDrill(e.target.value)}
                placeholder="e.g. 0.5 (average = 0)"
                step={0.1}
                min={-3}
                max={3}
              />
              <p className="text-xs text-[var(--muted)] mt-1.5">
                0 = class average · +1 = one SD above · Range: −3 to +3
              </p>
            </div>
          )}

          <button onClick={run} className="btn-primary w-full">
            Project game speed →
          </button>
        </div>

        <div>
          {result ? (
            <div className="space-y-5">
              <div
                className="p-6 rounded-xl flex flex-col items-center gap-4"
                style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
              >
                <Speedometer
                  value={result.predictedGameSpeed}
                  percentile={result.percentile}
                  position={position}
                />
                <ConfidenceBadge confidence={result.confidence} />
                <p className="text-sm text-center text-[var(--muted)] leading-relaxed max-w-xs">
                  {result.interpretation}
                </p>
              </div>

              <div
                className="p-4 rounded-xl"
                style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
              >
                <DistributionChart
                  values={distributionValues}
                  highlight={result.predictedGameSpeed}
                  color="#00d4ff"
                  label={`${position} game speed`}
                  unit=" mph"
                />
              </div>

              {topN.length > 0 && (
                <div>
                  <div className="section-label mb-2">Comparable players</div>
                  <div className="space-y-2">
                    {topN.map(p => {
                      const diff = Math.abs((p.gameSpeed ?? 0) - result.predictedGameSpeed);
                      return (
                        <div
                          key={p.id}
                          className="flex items-center justify-between px-3 py-2.5 rounded-lg text-sm"
                          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
                        >
                          <div>
                            <div className="font-medium">{p.name}</div>
                            <div className="text-xs text-[var(--muted)]">{p.draftClass} · pick #{p.draftPick ?? "UDFA"}</div>
                          </div>
                          <div className="flex items-center gap-3 text-xs shrink-0">
                            <div
                              className="px-2 py-0.5 rounded font-mono"
                              style={{
                                background: "color-mix(in srgb, #00d4ff 10%, transparent)",
                                color: "#00d4ff",
                              }}
                            >
                              {p.gameSpeed?.toFixed(2)} mph
                            </div>
                            <div style={{ color: "var(--muted)" }}>
                              Δ {diff.toFixed(2)}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div
                className="p-4 rounded-lg text-xs text-[var(--muted)] leading-relaxed"
                style={{
                  background: "color-mix(in srgb, #ff6b35 6%, transparent)",
                  border: "1px solid color-mix(in srgb, #ff6b35 15%, transparent)",
                }}
              >
                <strong className="text-[var(--foreground)]">Caveats:</strong>{" "}
                Based on {position === "WR" ? "43 WRs" : "46 DLs"} from 2023–24. Confidence
                intervals are wide (±1–2 mph). This is a scout&apos;s prior, not a ranking.
                Scheme, injuries and usage matter more than any Combine measurement.
              </div>
            </div>
          ) : (
            <div
              className="h-full min-h-80 flex flex-col items-center justify-center rounded-xl text-center gap-4"
              style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
            >
              <div className="text-5xl">📊</div>
              <p className="text-sm text-[var(--muted)] max-w-xs leading-relaxed">
                Enter measurables and click{" "}
                <strong className="text-[var(--foreground)]">Project game speed</strong>{" "}
                to see a projected percentile and comparable players.
              </p>
              <div className="flex flex-col gap-2 w-full max-w-xs">
                <div className="text-xs text-[var(--muted)]">Quick start:</div>
                {PRESETS[position].slice(0, 2).map(p => (
                  <button
                    key={p.label}
                    onClick={() => handlePreset(p)}
                    className="text-xs px-3 py-2 rounded-lg text-left transition-all"
                    style={{
                      background: "var(--surface2)",
                      border: "1px solid var(--border)",
                      color: "var(--muted)",
                    }}
                  >
                    Try: {p.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
