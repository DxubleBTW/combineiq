"use client";

import { useEffect, useRef, useState } from "react";
import { WR_WITH_40_AND_GAME } from "@/lib/data";

export default function AnimatedCorrelation() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef(0);
  const animRef = useRef<number>(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const dpr = window.devicePixelRatio || 1;
    const W = container.clientWidth;
    const H = 260;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    const ctx = canvas.getContext("2d")!;
    ctx.scale(dpr, dpr);

    const pts = WR_WITH_40_AND_GAME.filter(p => p.draftClass !== 2025);
    const xs = pts.map(p => p.fortyTracked!);
    const ys = pts.map(p => p.gameSpeed!);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);
    const pX = (maxX - minX) * 0.07, pY = (maxY - minY) * 0.10;
    const PAD = { top: 16, right: 20, bottom: 36, left: 44 };
    const plotW = W - PAD.left - PAD.right;
    const plotH = H - PAD.top - PAD.bottom;

    const toC = (x: number, y: number) => ({
      cx: PAD.left + ((x - (minX - pX)) / ((maxX + pX) - (minX - pX))) * plotW,
      cy: PAD.top + plotH - ((y - (minY - pY)) / ((maxY + pY) - (minY - pY))) * plotH,
    });

    const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
    const my = ys.reduce((a, b) => a + b, 0) / ys.length;
    const num = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0);
    const den = Math.sqrt(xs.reduce((s, x) => s + (x - mx) ** 2, 0));
    const denY = Math.sqrt(ys.reduce((s, y) => s + (y - my) ** 2, 0));
    const r = num / (den * denY);
    const slope = num / (den * den);
    const intercept = my - slope * mx;

    function draw(frame: number) {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#0d1526";
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = "rgba(30,48,80,0.4)";
      ctx.lineWidth = 0.5;
      for (let i = 0; i <= 4; i++) {
        const cx = PAD.left + (i / 4) * plotW;
        ctx.beginPath(); ctx.moveTo(cx, PAD.top); ctx.lineTo(cx, PAD.top + plotH); ctx.stroke();
        const cy = PAD.top + (i / 4) * plotH;
        ctx.beginPath(); ctx.moveTo(PAD.left, cy); ctx.lineTo(PAD.left + plotW, cy); ctx.stroke();
      }

      ctx.fillStyle = "rgba(100,116,139,0.6)";
      ctx.font = "9px var(--font-geist-sans), system-ui";
      ctx.textAlign = "center";
      ctx.fillText("Combine tracked 40 (mph)", PAD.left + plotW / 2, H - 4);
      ctx.save();
      ctx.translate(10, PAD.top + plotH / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText("Game speed (mph)", 0, 0);
      ctx.restore();

      const numToShow = Math.min(pts.length, Math.floor(frame / 1.5));

      pts.slice(0, numToShow).forEach((pt, i) => {
        const { cx, cy } = toC(pt.fortyTracked!, pt.gameSpeed!);
        const classColors: Record<number, string> = { 2023: "#00d4ff", 2024: "#7c3aed" };
        const color = classColors[pt.draftClass] ?? "#00d4ff";

        ctx.beginPath();
        ctx.arc(cx, cy, 4, 0, Math.PI * 2);
        ctx.fillStyle = color + "40";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx, cy, 3, 0, Math.PI * 2);
        ctx.fillStyle = color + "bb";
        ctx.fill();
      });

      if (numToShow >= pts.length && frame > pts.length * 1.5 + 15) {
        const lineProgress = Math.min(1, (frame - pts.length * 1.5 - 15) / 30);
        const x0 = minX - pX, x1 = minX - pX + (maxX + pX - (minX - pX)) * lineProgress;
        const { cx: cx0, cy: cy0 } = toC(x0, slope * x0 + intercept);
        const { cx: cx1, cy: cy1 } = toC(x1, slope * x1 + intercept);
        ctx.beginPath();
        ctx.moveTo(cx0, cy0);
        ctx.lineTo(cx1, cy1);
        ctx.strokeStyle = "rgba(0,212,255,0.5)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 3]);
        ctx.stroke();
        ctx.setLineDash([]);

        if (lineProgress >= 1) {
          const rAlpha = Math.min(1, (frame - pts.length * 1.5 - 45) / 20);
          ctx.fillStyle = `rgba(0,212,255,${rAlpha * 0.9})`;
          ctx.font = "bold 11px var(--font-geist-mono), monospace";
          ctx.textAlign = "right";
          ctx.fillText(`r = ${r.toFixed(2)}`, W - PAD.right, PAD.top + 12);
        }
      }
    }

    if (started) {
      frameRef.current = 0;
      function loop() {
        frameRef.current++;
        draw(frameRef.current);
        if (frameRef.current < pts.length * 1.5 + 90) {
          animRef.current = requestAnimationFrame(loop);
        } else {
          draw(9999);
        }
      }
      loop();
    } else {
      ctx.fillStyle = "#0d1526";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "rgba(100,116,139,0.4)";
      ctx.font = "12px var(--font-geist-sans), system-ui";
      ctx.textAlign = "center";
      ctx.fillText("Click to animate", W / 2, H / 2);
    }

    return () => cancelAnimationFrame(animRef.current);
  }, [started]);

  return (
    <div ref={containerRef} className="relative w-full cursor-pointer" onClick={() => setStarted(true)}>
      <canvas ref={canvasRef} className="w-full rounded-lg" style={{ height: 260 }} />
      {!started && (
        <div className="absolute inset-0 flex items-center justify-center">
          <button className="btn-primary text-sm">
            ▶ Animate the correlation
          </button>
        </div>
      )}
    </div>
  );
}
