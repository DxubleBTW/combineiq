"use client";

import { useEffect, useRef, useState } from "react";

interface Point {
  x: number;
  y: number;
  label: string;
  draftClass: number;
  highlighted?: boolean;
}

interface Props {
  points: Point[];
  xLabel: string;
  yLabel: string;
  showRegression?: boolean;
  colorByClass?: boolean;
  rValue?: number;
  height?: number;
}

const CLASS_COLORS: Record<number, string> = {
  2023: "#00d4ff",
  2024: "#7c3aed",
  2025: "#ff6b35",
};

function linearRegression(xs: number[], ys: number[]) {
  const n = xs.length;
  if (n < 2) return null;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  const num = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0);
  const den = xs.reduce((s, x) => s + (x - mx) ** 2, 0);
  if (den === 0) return null;
  const slope = num / den;
  const intercept = my - slope * mx;
  return { slope, intercept };
}

export default function ScatterPlot({
  points,
  xLabel,
  yLabel,
  showRegression = true,
  colorByClass = true,
  rValue,
  height = 340,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [tooltip, setTooltip] = useState<{ x: number; y: number; text: string } | null>(null);

  const PAD = { top: 20, right: 24, bottom: 52, left: 56 };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || points.length === 0) return;

    const dpr = window.devicePixelRatio || 1;
    const W = container.clientWidth;
    const H = height;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    const ctx = canvas.getContext("2d")!;
    ctx.scale(dpr, dpr);

    const xs = points.map(p => p.x);
    const ys = points.map(p => p.y);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);
    const padX = (maxX - minX) * 0.07;
    const padY = (maxY - minY) * 0.10;

    const plotW = W - PAD.left - PAD.right;
    const plotH = H - PAD.top - PAD.bottom;

    const toCanvas = (x: number, y: number) => ({
      cx: PAD.left + ((x - (minX - padX)) / ((maxX + padX) - (minX - padX))) * plotW,
      cy: PAD.top + plotH - ((y - (minY - padY)) / ((maxY + padY) - (minY - padY))) * plotH,
    });

    ctx.fillStyle = "var(--surface)";
    ctx.strokeStyle = "var(--border)";

    ctx.fillStyle = "#0d1526";
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "#1e3050";
    ctx.lineWidth = 0.5;
    const ticks = 5;
    for (let i = 0; i <= ticks; i++) {
      const fx = i / ticks;
      const cx = PAD.left + fx * plotW;
      ctx.beginPath();
      ctx.moveTo(cx, PAD.top);
      ctx.lineTo(cx, PAD.top + plotH);
      ctx.stroke();

      const fy = i / ticks;
      const cy = PAD.top + (1 - fy) * plotH;
      ctx.beginPath();
      ctx.moveTo(PAD.left, cy);
      ctx.lineTo(PAD.left + plotW, cy);
      ctx.stroke();

      const xVal = (minX - padX) + fx * ((maxX + padX) - (minX - padX));
      ctx.fillStyle = "rgba(100,116,139,0.6)";
      ctx.font = "10px var(--font-geist-mono), monospace";
      ctx.textAlign = "center";
      ctx.fillText(xVal.toFixed(1), cx, PAD.top + plotH + 16);

      const yVal = (minY - padY) + fy * ((maxY + padY) - (minY - padY));
      ctx.textAlign = "right";
      ctx.fillText(yVal.toFixed(1), PAD.left - 6, PAD.top + (1 - fy) * plotH + 3.5);
    }

    ctx.fillStyle = "rgba(100,116,139,0.8)";
    ctx.font = "11px var(--font-geist-sans), system-ui";
    ctx.textAlign = "center";
    ctx.fillText(xLabel, PAD.left + plotW / 2, H - 8);

    ctx.save();
    ctx.translate(14, PAD.top + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = "center";
    ctx.fillText(yLabel, 0, 0);
    ctx.restore();

    if (showRegression) {
      const reg = linearRegression(xs, ys);
      if (reg) {
        const x0 = minX - padX, x1 = maxX + padX;
        const { cx: cx0, cy: cy0 } = toCanvas(x0, reg.slope * x0 + reg.intercept);
        const { cx: cx1, cy: cy1 } = toCanvas(x1, reg.slope * x1 + reg.intercept);
        ctx.beginPath();
        ctx.moveTo(cx0, cy0);
        ctx.lineTo(cx1, cy1);
        ctx.strokeStyle = "rgba(0, 212, 255, 0.5)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    points.forEach(pt => {
      const { cx, cy } = toCanvas(pt.x, pt.y);
      const color = colorByClass ? CLASS_COLORS[pt.draftClass] ?? "#00d4ff" : "#00d4ff";

      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fillStyle = color + "33";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = color + "cc";
      ctx.fill();
    });

    if (rValue !== undefined) {
      ctx.fillStyle = "rgba(0,212,255,0.8)";
      ctx.font = "bold 12px var(--font-geist-mono), monospace";
      ctx.textAlign = "right";
      ctx.fillText(`r = ${rValue.toFixed(2)}`, W - PAD.right, PAD.top + 14);
    }
  }, [points, xLabel, yLabel, showRegression, colorByClass, rValue, height]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || points.length === 0) return;

    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    const W = container.clientWidth;
    const H = height;
    const xs = points.map(p => p.x);
    const ys = points.map(p => p.y);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);
    const padX = (maxX - minX) * 0.07;
    const padY = (maxY - minY) * 0.10;
    const plotW = W - PAD.left - PAD.right;
    const plotH = H - PAD.top - PAD.bottom;

    const toCanvas = (x: number, y: number) => ({
      cx: PAD.left + ((x - (minX - padX)) / ((maxX + padX) - (minX - padX))) * plotW,
      cy: PAD.top + plotH - ((y - (minY - padY)) / ((maxY + padY) - (minY - padY))) * plotH,
    });

    type Closest = { dist: number; pt: Point; cx: number; cy: number };
    let closest: Closest | null = null;
    points.forEach(pt => {
      const { cx, cy } = toCanvas(pt.x, pt.y);
      const dist = Math.hypot(mx - cx, my - cy);
      if (!closest || dist < closest.dist) closest = { dist, pt, cx, cy };
    });
    const c2 = closest as Closest | null;

    if (c2 && c2.dist < 18) {
      setTooltip({
        x: c2.cx,
        y: c2.cy,
        text: `${c2.pt.label} · ${xLabel}: ${c2.pt.x.toFixed(2)} · ${yLabel}: ${c2.pt.y.toFixed(2)}`,
      });
    } else {
      setTooltip(null);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full" style={{ height }}>
      <canvas
        ref={canvasRef}
        className="w-full"
        style={{ height }}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTooltip(null)}
      />
      {tooltip && (
        <div
          className="absolute pointer-events-none text-xs px-2 py-1 rounded-md whitespace-nowrap z-10"
          style={{
            left: tooltip.x + 10,
            top: tooltip.y - 28,
            background: "var(--surface2)",
            border: "1px solid var(--border)",
            color: "var(--foreground)",
          }}
        >
          {tooltip.text}
        </div>
      )}
      {colorByClass && (
        <div className="absolute top-2 left-14 flex gap-3">
          {Object.entries(CLASS_COLORS).map(([cls, color]) => (
            <div key={cls} className="flex items-center gap-1 text-xs" style={{ color: "var(--muted)" }}>
              <div className="w-2 h-2 rounded-full" style={{ background: color }} />
              {cls}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
