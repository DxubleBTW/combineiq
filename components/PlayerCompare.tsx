"use client";

import { type Player } from "@/lib/data";

interface Props {
  playerA: Player | null;
  playerB: Player | null;
  onClose: () => void;
}

const METRICS: { key: keyof Player; label: string; unit: string; higherIsBetter: boolean; format: (v: unknown) => string }[] = [
  { key: "weight", label: "Weight", unit: "lbs", higherIsBetter: false, format: v => `${v} lbs` },
  { key: "fortyTime", label: "Official 40", unit: "s", higherIsBetter: false, format: v => v !== null ? `${(v as number).toFixed(2)}s` : "—" },
  { key: "fortyTracked", label: "Tracked 40", unit: "mph", higherIsBetter: true, format: v => v !== null ? `${(v as number).toFixed(2)} mph` : "—" },
  { key: "drillScore", label: "Drill score", unit: "z", higherIsBetter: true, format: v => v !== null ? `${(v as number).toFixed(2)}z` : "—" },
  { key: "gameSpeed", label: "Game speed", unit: "mph", higherIsBetter: true, format: v => v !== null ? `${(v as number).toFixed(2)} mph` : "—" },
  { key: "goRouteSpeed", label: "Go route speed", unit: "mph", higherIsBetter: true, format: v => v !== null ? `${(v as number).toFixed(2)} mph` : "—" },
  { key: "draftPick", label: "Draft pick", unit: "", higherIsBetter: false, format: v => v !== null ? `#${v}` : "UDFA" },
];

export default function PlayerCompare({ playerA, playerB, onClose }: Props) {
  if (!playerA && !playerB) return null;

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
        <div className="text-sm font-medium">Compare</div>
        <button
          onClick={onClose}
          className="text-xs px-2 py-1 rounded"
          style={{ color: "var(--muted)", background: "var(--surface2)" }}
        >
          ✕ Close
        </button>
      </div>

      <div className="p-4">
        <div className="grid grid-cols-3 gap-2 mb-4">
          <div />
          <div
            className="text-sm font-semibold text-center p-2 rounded-lg"
            style={{
              background: "color-mix(in srgb, var(--accent) 12%, transparent)",
              color: "var(--accent)",
            }}
          >
            {playerA?.name ?? "—"}
            {playerA && (
              <div className="text-xs font-normal mt-0.5 text-[var(--muted)]">
                {playerA.position} · {playerA.draftClass}
              </div>
            )}
          </div>
          <div
            className="text-sm font-semibold text-center p-2 rounded-lg"
            style={{
              background: "color-mix(in srgb, var(--accent3) 12%, transparent)",
              color: "var(--accent3)",
            }}
          >
            {playerB?.name ?? "—"}
            {playerB && (
              <div className="text-xs font-normal mt-0.5 text-[var(--muted)]">
                {playerB.position} · {playerB.draftClass}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-2">
          {METRICS.map(m => {
            const va = playerA ? (playerA[m.key] as number | null) : null;
            const vb = playerB ? (playerB[m.key] as number | null) : null;
            const aWins = va !== null && vb !== null && (m.higherIsBetter ? va > vb : va < vb);
            const bWins = va !== null && vb !== null && (m.higherIsBetter ? vb > va : vb < va);

            return (
              <div key={m.key} className="grid grid-cols-3 gap-2 items-center">
                <div className="text-xs text-[var(--muted)] text-right">{m.label}</div>
                <div
                  className="text-xs font-mono text-center px-2 py-1.5 rounded"
                  style={{
                    background: aWins
                      ? "color-mix(in srgb, var(--accent) 12%, transparent)"
                      : "var(--surface2)",
                    color: aWins ? "var(--accent)" : "var(--foreground)",
                    fontWeight: aWins ? 700 : 400,
                  }}
                >
                  {playerA ? m.format(playerA[m.key]) : "—"}
                </div>
                <div
                  className="text-xs font-mono text-center px-2 py-1.5 rounded"
                  style={{
                    background: bWins
                      ? "color-mix(in srgb, var(--accent3) 12%, transparent)"
                      : "var(--surface2)",
                    color: bWins ? "var(--accent3)" : "var(--foreground)",
                    fontWeight: bWins ? 700 : 400,
                  }}
                >
                  {playerB ? m.format(playerB[m.key]) : "—"}
                </div>
              </div>
            );
          })}
        </div>

        {playerA && playerB && (
          <div className="mt-4 pt-4 border-t border-[var(--border)] text-xs text-[var(--muted)]">
            {playerA.gameSpeed !== null && playerB.gameSpeed !== null && (
              <div>
                Game speed difference:{" "}
                <strong className="text-[var(--foreground)]">
                  {Math.abs(playerA.gameSpeed - playerB.gameSpeed).toFixed(2)} mph
                </strong>{" "}
                in favor of{" "}
                <strong style={{ color: playerA.gameSpeed > playerB.gameSpeed ? "var(--accent)" : "var(--accent3)" }}>
                  {playerA.gameSpeed > playerB.gameSpeed ? playerA.name : playerB.name}
                </strong>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
