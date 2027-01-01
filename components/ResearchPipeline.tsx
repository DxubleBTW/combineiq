"use client";

import { useState } from "react";

const STEPS = [
  {
    id: 1,
    icon: "📐",
    title: "Pre-registration",
    detail: "Before opening any outcome data, all definitions were fixed in DECISION_RULE.md: one metric per angle, one outcome, one model. The 2025 class was sealed.",
    color: "var(--accent3)",
  },
  {
    id: 2,
    icon: "📡",
    title: "Speed reconstruction",
    detail: "All speeds rebuilt from x/y tracking (backward differences, 5-frame mean). This removes sensor noise and gives consistent speed estimates across Combine and game data.",
    color: "var(--accent)",
  },
  {
    id: 3,
    icon: "🔁",
    title: "Reliability gating",
    detail: "Each metric had to repeat before entering a model. WR 40 split-half r = 0.92. Any metric below ~0.4 across attempts was dropped.",
    color: "var(--accent2)",
  },
  {
    id: 4,
    icon: "🧮",
    title: "Partial correlation",
    detail: "Weight was removed from both 40 and game speed before computing r. This tests the 40's independent contribution, not the obvious weight → speed link.",
    color: "var(--accent3)",
  },
  {
    id: 5,
    icon: "🔒",
    title: "2025 holdout test",
    detail: "The slopes from 2023–24 were frozen. The 2025 WR class (n=14) was run once: r = 0.54, p = 0.025, one-sided permutation test, 20,000 shuffles.",
    color: "var(--accent)",
  },
  {
    id: 6,
    icon: "📋",
    title: "Independent audit",
    detail: "A separate agent reproduced every number in the notebook without reading the research session's scripts. Every result matched within resampling noise.",
    color: "var(--accent2)",
  },
];

export default function ResearchPipeline() {
  const [active, setActive] = useState<number | null>(null);

  return (
    <div>
      <div className="section-label mb-2">How we did it</div>
      <h2 className="text-2xl font-bold mb-6">The research pipeline.</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {STEPS.map(step => (
          <button
            key={step.id}
            onClick={() => setActive(active === step.id ? null : step.id)}
            className="text-left p-4 rounded-xl transition-all"
            style={{
              background: active === step.id
                ? `color-mix(in srgb, ${step.color} 12%, var(--surface))`
                : "var(--surface)",
              border: `1px solid ${active === step.id ? `color-mix(in srgb, ${step.color} 35%, transparent)` : "var(--border)"}`,
              transform: active === step.id ? "scale(1.02)" : "scale(1)",
            }}
          >
            <div className="text-xl mb-2">{step.icon}</div>
            <div
              className="text-xs font-medium mb-1"
              style={{ color: step.color }}
            >
              Step {step.id}
            </div>
            <div className="text-sm font-semibold">{step.title}</div>
            {active === step.id && (
              <p className="text-xs text-[var(--muted)] mt-2 leading-relaxed">
                {step.detail}
              </p>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
