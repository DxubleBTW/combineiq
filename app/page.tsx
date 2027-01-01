"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import StatTicker from "@/components/StatTicker";
import ResearchPipeline from "@/components/ResearchPipeline";

const HeroField = dynamic(() => import("@/components/HeroField"), { ssr: false });
const AnimatedCorrelation = dynamic(() => import("@/components/AnimatedCorrelation"), { ssr: false });

export default function Home() {
  return (
    <>
      <section
        className="relative overflow-hidden flex flex-col items-center justify-center text-center px-6"
        style={{ minHeight: "92vh" }}
      >
        <HeroField />

        <div className="relative z-10 max-w-3xl mx-auto">
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium mb-8"
            style={{
              background: "color-mix(in srgb, var(--accent3) 15%, transparent)",
              border: "1px solid color-mix(in srgb, var(--accent3) 30%, transparent)",
              color: "var(--accent3)",
            }}
          >
            NFL Big Data Bowl 2027 · UNIVERSITY Track
          </div>

          <h1
            className="font-bold leading-tight mb-6"
            style={{ fontSize: "clamp(2.5rem, 6vw, 5rem)" }}
          >
            <span className="gradient-text">What the Combine</span>
            <br />
            <span style={{ color: "var(--foreground)" }}>actually predicts.</span>
          </h1>

          <p
            className="text-lg leading-relaxed mx-auto mb-10"
            style={{ color: "var(--muted)", maxWidth: "520px" }}
          >
            A receiver&apos;s tracked 40 predicts their NFL top speed better than anything else
            (r&nbsp;=&nbsp;0.54). For defensive linemen, drills can replace a missing 40. We tested it on
            a held-out draft class. Here&apos;s what we found.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-16">
            <Link href="/insight" className="btn-primary">
              See the findings →
            </Link>
            <Link
              href="/predict"
              className="px-8 py-3 rounded-lg text-sm font-semibold transition-all duration-200 hover:scale-105"
              style={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                color: "var(--foreground)",
              }}
            >
              Predict a prospect
            </Link>
          </div>

          <div className="max-w-sm mx-auto">
            <StatTicker />
          </div>
        </div>

        <div
          className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
          style={{
            background: "linear-gradient(to bottom, transparent, var(--background))",
          }}
        />
      </section>

      <section className="px-6 md:px-16 py-24 max-w-6xl mx-auto" aria-labelledby="overview-heading">
        <div className="section-label mb-3" id="overview-heading">The project</div>
        <h2 className="text-3xl font-bold mb-4">
          Does the NFL Combine transfer to the field?
        </h2>
        <p className="text-[var(--muted)] max-w-2xl mb-16 leading-relaxed">
          Every year, 300+ prospects run, jump and drill at the Combine. Scouts pay close attention.
          But which measurements actually carry over to NFL performance, and for whom?
          We tracked 183 prospects across three draft classes to find out.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              emoji: "⚡",
              title: "WRs: the 40 is real",
              body: "A wide receiver's tracked Combine top speed predicts their NFL game speed, with r = 0.54 after removing weight. The 2025 holdout class confirmed it with p = 0.025.",
              href: "/insight#wr-40-game",
              color: "var(--accent)",
            },
            {
              emoji: "🔧",
              title: "DL: drills fill the gap",
              body: "25 of 89 defensive linemen skip the 40 every year. Their drill scores predict Combine top speed at R² = 0.78 — enough to estimate what scouts never see.",
              href: "/insight#dl-drills-40",
              color: "var(--accent3)",
            },
            {
              emoji: "🏃",
              title: "Go routes = field 40s",
              body: "On NFL go routes, a receiver's top speed predicts their Combine 40 better than any other route. The best drills add nothing once the 40 is in the model.",
              href: "/insight#go-route",
              color: "var(--accent2)",
            },
          ].map(card => (
            <Link
              key={card.title}
              href={card.href}
              className="stat-card block group"
            >
              <div
                className="text-2xl mb-4 w-12 h-12 flex items-center justify-center rounded-xl"
                style={{
                  background: `color-mix(in srgb, ${card.color} 12%, transparent)`,
                }}
              >
                {card.emoji}
              </div>
              <h3 className="font-semibold mb-2">{card.title}</h3>
              <p className="text-sm text-[var(--muted)] leading-relaxed">{card.body}</p>
              <div
                className="mt-4 text-xs font-medium"
                style={{ color: card.color }}
              >
                Read more →
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="px-6 md:px-16 py-16 border-t border-[var(--border)]">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          <div>
            <div className="section-label mb-3">The core finding</div>
            <h2 className="text-2xl font-bold mb-4">Watch the correlation build.</h2>
            <p className="text-[var(--muted)] text-sm mb-6 leading-relaxed">
              Each point is a WR from the 2023–24 draft classes. X is their tracked Combine 40 peak speed.
              Y is their 95th-percentile game speed in regular season games. Weight has been removed from both.
              The line and r value appear once all points are plotted.
            </p>
            <AnimatedCorrelation />
          </div>

          <div>
            <ResearchPipeline />
          </div>
        </div>
      </section>

      <section
        className="px-6 md:px-16 py-16 border-t border-[var(--border)] mb-8"
        aria-labelledby="cta-heading"
      >
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <h2 className="text-2xl font-bold mb-2" id="cta-heading">
              Enter a prospect&apos;s measurables.
            </h2>
            <p className="text-[var(--muted)] text-sm">
              Get a projected NFL game speed and percentile in seconds.
            </p>
          </div>
          <div className="flex gap-3 flex-wrap">
            <Link href="/scout" className="btn-primary shrink-0">
              Explore all players →
            </Link>
            <Link
              href="/predict"
              className="px-6 py-3 rounded-lg text-sm font-semibold shrink-0"
              style={{
                background: "var(--surface)",
                border: "1px solid var(--border)",
                color: "var(--foreground)",
              }}
            >
              Open the predictor
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
