import { FINDINGS } from "@/lib/data";
import FindingCard from "@/components/FindingCard";
import FieldReplayWrapper from "@/components/FieldReplayWrapper";
import SpeedLeaderboard from "@/components/SpeedLeaderboard";
import Scene3DWrapper from "@/components/Scene3DWrapper";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Insights · CombineIQ",
  description: "Research findings from the NFL Big Data Bowl 2027 study.",
};

export default function InsightPage() {
  return (
    <div className="max-w-5xl mx-auto px-6 md:px-10 py-16">
      <div className="section-label mb-3">Research findings</div>
      <h1 className="text-4xl font-bold mb-4">What transfers.</h1>
      <p className="text-[var(--muted)] max-w-2xl mb-4 leading-relaxed">
        We tracked 183 prospects across three draft classes (2023, 2024, 2025). We fixed our definitions
        in advance, held out 2025, and tested only what the pre-spec said. Here is what survived.
      </p>
      <div
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs mb-12"
        style={{
          background: "color-mix(in srgb, var(--accent2) 10%, transparent)",
          border: "1px solid color-mix(in srgb, var(--accent2) 20%, transparent)",
          color: "var(--accent2)",
        }}
      >
        ⚠ Findings are directional. n ≈ 14 (2025 holdout). Wide intervals. Treat as scouts&apos; prior,
        not a ranking.
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-16">
        <div className="lg:col-span-2 flex flex-col gap-8">
          {FINDINGS.map((f, i) => (
            <FindingCard key={f.id} finding={f} index={i} />
          ))}
        </div>
        <div className="flex flex-col gap-6">
          <FieldReplayWrapper />
          <Scene3DWrapper />
          <SpeedLeaderboard />
        </div>
      </div>

      <div
        className="mt-8 p-6 rounded-xl"
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
        }}
      >
        <div className="section-label mb-3">What we did not find</div>
        <ul className="text-sm text-[var(--muted)] space-y-3">
          <li>
            <strong className="text-[var(--foreground)]">WR drills don&apos;t predict the 40.</strong>{" "}
            R² ≈ 0 regardless of which drills or combinations we tried. The 40 is the only measure
            that carries for receivers.
          </li>
          <li>
            <strong className="text-[var(--foreground)]">Route mix doesn&apos;t explain WR game speed.</strong>{" "}
            Controlling for deep route share, slot usage, or mean route depth doesn&apos;t change the
            WR 40 correlation. Faster receivers don&apos;t just run deeper routes.
          </li>
          <li>
            <strong className="text-[var(--foreground)]">DB and TE angles were underpowered.</strong>{" "}
            Sample sizes were too small to draw conclusions. DL weight + drills explained some
            variance, but the per-class R² was inconsistent.
          </li>
          <li>
            <strong className="text-[var(--foreground)]">Single fastest play doesn&apos;t transfer.</strong>{" "}
            Using a player&apos;s single maximum-speed play rather than their 95th percentile weakens the
            correlation, consistent with the interpretation that the 40 predicts ceiling, not anomaly.
          </li>
        </ul>
      </div>

      <div className="mt-8 p-6 rounded-xl" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
        <div className="section-label mb-3">Methodology</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-[var(--muted)]">
          <div>
            <div className="font-semibold text-[var(--foreground)] mb-1">Speed measurement</div>
            <p className="leading-relaxed">
              All speeds were rebuilt from x/y tracking coordinates using backward differences and
              a 5-frame rolling mean, eliminating sensor noise. The Combine tracked 40 peak is the
              best-attempt peak across all 40 attempts. Game speed is the 95th percentile of
              play-maximum speed in regular season games with 100+ tracked plays.
            </p>
          </div>
          <div>
            <div className="font-semibold text-[var(--foreground)] mb-1">Testing procedure</div>
            <p className="leading-relaxed">
              Definitions were fixed in DECISION_RULE.md before any outcome modeling. The 2025 draft
              class was held out entirely. The primary result (WR 40 → game speed) used one-sided
              permutation test (α = 0.05, 20,000 shuffles). Items 3a–3c were robustness checks, not
              primary outcomes.
            </p>
          </div>
          <div>
            <div className="font-semibold text-[var(--foreground)] mb-1">Drill score construction</div>
            <p className="leading-relaxed">
              For each drill, speeds were z-scored within position group and Combine year. Per-player
              drill scores are the mean z-score across drills with 25+ players, requiring 3+ drill
              attempts. Missing drills are not imputed.
            </p>
          </div>
          <div>
            <div className="font-semibold text-[var(--foreground)] mb-1">Limitations</div>
            <p className="leading-relaxed">
              n ≈ 14 WRs in the 2025 holdout gives wide confidence intervals (±0.3+ on r). The fitted
              slopes are from classes 2023–24, so extrapolation to extreme body weights may be
              unreliable. All findings are associational.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
