"use client";

import { useEffect, useRef, useState } from "react";

interface ReplayPlayer {
  name: string;
  fortyMph: number;
  gameMph: number;
  draftClass: number;
  color: string;
}

const PLAYERS: ReplayPlayer[] = [
  { name: "Marcus Webb", fortyMph: 22.1, gameMph: 18.9, draftClass: 2023, color: "#00d4ff" },
  { name: "Jaylen Torres", fortyMph: 20.3, gameMph: 17.8, draftClass: 2024, color: "#7c3aed" },
  { name: "Devon Cross", fortyMph: 19.1, gameMph: 17.0, draftClass: 2023, color: "#00d4ff" },
  { name: "Caleb Okafor", fortyMph: 21.5, gameMph: 18.4, draftClass: 2025, color: "#ff6b35" },
  { name: "Tyrell Mason", fortyMph: 19.8, gameMph: 17.5, draftClass: 2024, color: "#7c3aed" },
];

export default function FieldReplay() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const [activePlayer, setActivePlayer] = useState(0);
  const [playing, setPlaying] = useState(true);
  const tRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    const ctx = canvas.getContext("2d")!;
    ctx.scale(dpr, dpr);

    const player = PLAYERS[activePlayer];

    const fieldW = W * 0.88;
    const fieldH = H * 0.6;
    const fieldX = (W - fieldW) / 2;
    const fieldY = H * 0.12;

    function drawFrame(t: number) {
      ctx.clearRect(0, 0, W, H);

      ctx.fillStyle = "#040811";
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = "#0d2010";
      ctx.beginPath();
      ctx.roundRect(fieldX, fieldY, fieldW, fieldH, 4);
      ctx.fill();

      for (let y = 0; y <= 5; y++) {
        const fy = fieldY + (y / 5) * fieldH;
        ctx.strokeStyle = "rgba(255,255,255,0.05)";
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(fieldX, fy);
        ctx.lineTo(fieldX + fieldW, fy);
        ctx.stroke();
      }
      for (let x = 0; x <= 10; x++) {
        const fx = fieldX + (x / 10) * fieldW;
        ctx.strokeStyle = x % 5 === 0 ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.04)";
        ctx.lineWidth = x % 5 === 0 ? 1 : 0.5;
        ctx.beginPath();
        ctx.moveTo(fx, fieldY);
        ctx.lineTo(fx, fieldY + fieldH);
        ctx.stroke();
      }

      const duration = 2.4;
      const progress = Math.min(1, (t % (duration * 60 + 60)) / (duration * 60));
      const easedProgress = progress < 0.5
        ? 2 * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 2) / 2;

      const snap = { x: fieldX + 30, y: fieldY + fieldH * 0.5 };
      const routeEnd = { x: fieldX + fieldW * 0.85, y: fieldY + fieldH * 0.15 };

      const segment = (t % (duration * 60 + 60)) / (duration * 60);

      const trackProgress = Math.min(1, segment);
      const bx = snap.x + (routeEnd.x - snap.x) * easedProgress;
      const by = snap.y + (routeEnd.y - snap.y) * easedProgress;

      if (trackProgress > 0.02) {
        ctx.beginPath();
        ctx.moveTo(snap.x, snap.y);

        const numPts = Math.floor(trackProgress * 60);
        for (let i = 0; i <= numPts; i++) {
          const p2 = i / 60;
          const e2 = p2 < 0.5 ? 2 * p2 * p2 : 1 - Math.pow(-2 * p2 + 2, 2) / 2;
          const tx = snap.x + (routeEnd.x - snap.x) * e2;
          const ty = snap.y + (routeEnd.y - snap.y) * e2;
          ctx.lineTo(tx, ty);
        }

        ctx.strokeStyle = player.color + "60";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.beginPath();
      ctx.arc(snap.x, snap.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.3)";
      ctx.fill();

      const speedAtProgress = player.gameMph * easedProgress * (0.85 + 0.3 * Math.sin(easedProgress * Math.PI));
      const currentSpeedPct = speedAtProgress / player.gameMph;

      if (trackProgress > 0.02) {
        ctx.beginPath();
        ctx.arc(bx, by, 7, 0, Math.PI * 2);
        ctx.fillStyle = player.color + "25";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(bx, by, 5, 0, Math.PI * 2);
        ctx.fillStyle = player.color;
        ctx.fill();

        ctx.fillStyle = "rgba(255,255,255,0.9)";
        ctx.font = `bold 9px var(--font-geist-mono), monospace`;
        ctx.textAlign = "center";
        ctx.fillText(player.name.split(" ")[1].slice(0, 3).toUpperCase(), bx, by - 12);
      }

      const barX = fieldX;
      const barY = fieldY + fieldH + 16;
      const barW = fieldW;

      ctx.fillStyle = "rgba(30,48,80,0.4)";
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, 6, 3);
      ctx.fill();

      ctx.fillStyle = player.color;
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW * Math.min(1, trackProgress * 1.05), 6, 3);
      ctx.fill();

      const currentMph = (speedAtProgress > 0 ? speedAtProgress : 0);
      ctx.fillStyle = player.color;
      ctx.font = `bold 14px var(--font-geist-mono), monospace`;
      ctx.textAlign = "left";
      ctx.fillText(`${currentMph.toFixed(1)} mph`, fieldX, barY + 22);

      ctx.fillStyle = "rgba(100,116,139,0.8)";
      ctx.font = `10px var(--font-geist-sans), system-ui`;
      ctx.fillText(`peak: ${player.gameMph.toFixed(1)} mph`, fieldX + 90, barY + 22);

      ctx.textAlign = "right";
      ctx.fillStyle = "rgba(100,116,139,0.6)";
      ctx.font = `10px var(--font-geist-sans), system-ui`;
      ctx.fillText(`Combine: ${player.fortyMph.toFixed(1)} mph`, fieldX + barW, barY + 22);

      ctx.textAlign = "left";
    }

    let localT = tRef.current;
    let isPlaying = playing;

    function loop() {
      if (isPlaying) localT++;
      tRef.current = localT;
      drawFrame(localT);
      animRef.current = requestAnimationFrame(loop);
    }

    isPlaying = playing;
    loop();

    return () => cancelAnimationFrame(animRef.current);
  }, [activePlayer, playing]);

  return (
    <div className="rounded-xl overflow-hidden" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
      <div className="px-4 pt-3 flex items-center justify-between">
        <div className="text-sm font-medium">Go route replay</div>
        <button
          onClick={() => setPlaying(p => !p)}
          className="text-xs px-2 py-1 rounded"
          style={{ background: "var(--surface2)", color: "var(--muted)" }}
        >
          {playing ? "⏸ Pause" : "▶ Play"}
        </button>
      </div>

      <canvas ref={canvasRef} className="w-full" style={{ height: 200 }} />

      <div className="px-4 pb-4 flex gap-2 flex-wrap">
        {PLAYERS.map((p, i) => (
          <button
            key={p.name}
            onClick={() => { setActivePlayer(i); tRef.current = 0; }}
            className="text-xs px-3 py-1.5 rounded-full transition-all"
            style={{
              background: activePlayer === i
                ? `color-mix(in srgb, ${p.color} 20%, transparent)`
                : "var(--surface2)",
              color: activePlayer === i ? p.color : "var(--muted)",
              border: `1px solid ${activePlayer === i ? p.color + "50" : "var(--border)"}`,
            }}
          >
            {p.name}
          </button>
        ))}
      </div>
    </div>
  );
}
