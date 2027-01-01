"use client";

import { useState } from "react";
import type { ResearchFinding } from "@/lib/data";
import ScatterPlot from "./ScatterPlot";
import { WR_WITH_40_AND_GAME, DL_WITH_40_AND_GAME, DL_DRILL_GAME } from "@/lib/data";

interface Props {
  finding: ResearchFinding;
  index: number;
}

export default function FindingCard({ finding, index }: Props) {
  const [expanded, setExpanded] = useState(false);

  const colors = ["var(--accent)", "var(--accent3)", "var(--muted)", "var(--accent2)"];
  const color = colors[index % colors.length];

  function getPoints() {
    if (finding.id === "wr-40-game") {
      return WR_WITH_40_AND_GAME.map(p => ({
        x: p.fortyTracked!,
        y: p.gameSpeed!,
        label: p.name,
        draftClass: p.draftClass,
      }));
    }
    if (finding.id === "dl-drills-40") {
      return DL_WITH_40_AND_GAME.filter(p => p.drillScore !== null).map(p => ({
        x: p.drillScore!,
        y: p.fortyTracked!,
        label: p.name,
        draftClass: p.draftClass,
      }));
    }
    if (finding.id === "go-route") {
      return WR_WITH_40_AND_GAME.filter(p => p.goRouteSpeed !== null).map(p => ({
        x: p.fortyTracked!,
        y: p.goRouteSpeed!,
        label: p.name,
        draftClass: p.draftClass,
      }));
    }
    return [];
  }

  const pts = getPoints();
  const hasChart = pts.length > 0;

  const xLabels: Record<string, string> = {
    "wr-40-game": "Combine tracked 40 (mph)",
    "dl-drills-40": "Drill score (z)",
    "go-route": "Combine tracked 40 (mph)",
  };
  const yLabels: Record<string, string> = {
    "wr-40-game": "Game speed (mph)",
    "dl-drills-40": "Tracked 40 peak (mph)",
    "go-route": "Go route peak (mph)",
  };

  return (
    <div
      id={finding.id}
      className="stat-card"
      style={{
        borderLeft: `3px solid ${color}`,
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div
            className="section-label mb-2"
            style={{ color }}
          >
            Finding {index + 1} · {finding.positions.join(", ")}
          </div>
          <h3 className="text-xl font-bold mb-1">{finding.title}</h3>
          <p className="text-sm text-[var(--muted)] mb-4">{finding.subtitle}</p>

          <div className="flex items-center gap-4 mb-4">
            <div
              className="text-3xl font-bold font-mono"
              style={{ color }}
            >
              {finding.stat}
            </div>
            <div className="text-xs text-[var(--muted)] leading-snug max-w-xs">
              {finding.context}
            </div>
          </div>
        </div>
      </div>

      {hasChart && expanded && (
        <div className="mt-4 mb-4">
          <ScatterPlot
            points={pts}
            xLabel={xLabels[finding.id] ?? "x"}
            yLabel={yLabels[finding.id] ?? "y"}
            rValue={finding.id === "wr-40-game" ? 0.54 : finding.id === "dl-drills-40" ? 0.81 : 0.46}
            height={300}
          />
        </div>
      )}

      <button
        onClick={() => setExpanded(!expanded)}
        className="text-xs mb-4"
        style={{ color }}
      >
        {expanded ? "Hide chart ↑" : "Show scatter plot ↓"}
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[var(--border)]">
        <div>
          <div className="section-label mb-1">Evidence</div>
          <p className="text-sm text-[var(--muted)] leading-relaxed">{finding.evidence}</p>
        </div>
        <div>
          <div className="section-label mb-1">Implication</div>
          <p className="text-sm text-[var(--muted)] leading-relaxed">{finding.implication}</p>
        </div>
      </div>
    </div>
  );
}
