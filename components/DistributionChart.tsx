"use client";

import { useEffect, useRef } from "react";

interface Props {
  values: number[];
  highlight: number;
  color?: string;
  label?: string;
  unit?: string;
}

export default function DistributionChart({
  values,
  highlight,
  color = "#00d4ff",
  label = "Value",
  unit = "",
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || values.length === 0) return;

    const dpr = window.devicePixelRatio || 1;
    const W = container.clientWidth;
    const H = 80;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    const ctx = canvas.getContext("2d")!;
    ctx.scale(dpr, dpr);

    ctx.fillStyle = "transparent";
    ctx.fillRect(0, 0, W, H);

    const sorted = [...values].sort((a, b) => a - b);
    const min = sorted[0];
    const max = sorted[sorted.length - 1];
    const range = max - min;
    if (range === 0) return;

    const BINS = Math.min(20, Math.ceil(Math.sqrt(values.length)));
    const binSize = range / BINS;
    const bins = new Array(BINS).fill(0);
    sorted.forEach(v => {
      const i = Math.min(BINS - 1, Math.floor((v - min) / binSize));
      bins[i]++;
    });
    const maxBin = Math.max(...bins);

    const PAD = { top: 4, right: 8, bottom: 20, left: 8 };
    const plotW = W - PAD.left - PAD.right;
    const plotH = H - PAD.top - PAD.bottom;
    const barW = plotW / BINS;

    bins.forEach((count, i) => {
      const barH = (count / maxBin) * plotH;
      const x = PAD.left + i * barW;
      const y = PAD.top + plotH - barH;

      const binCenter = min + (i + 0.5) * binSize;
      const isHighlighted = Math.abs(binCenter - highlight) < binSize;

      ctx.fillStyle = isHighlighted
        ? color
        : `color-mix(in srgb, ${color} 25%, var(--surface2, #162035))`;
      ctx.beginPath();
      ctx.roundRect(x + 1, y, barW - 2, barH, 2);
      ctx.fill();
    });

    const hx = PAD.left + ((highlight - min) / range) * plotW;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(Math.max(PAD.left, Math.min(W - PAD.right, hx)), PAD.top);
    ctx.lineTo(Math.max(PAD.left, Math.min(W - PAD.right, hx)), PAD.top + plotH);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "rgba(100,116,139,0.6)";
    ctx.font = "9px var(--font-geist-mono), monospace";
    ctx.textAlign = "left";
    ctx.fillText(`${min.toFixed(1)}${unit}`, PAD.left, H - 4);
    ctx.textAlign = "right";
    ctx.fillText(`${max.toFixed(1)}${unit}`, W - PAD.right, H - 4);
    ctx.textAlign = "center";
    ctx.fillStyle = color;
    ctx.fillText(`${highlight.toFixed(2)}${unit}`, Math.max(PAD.left + 20, Math.min(W - PAD.right - 20, hx)), H - 4);
  }, [values, highlight, color, unit]);

  return (
    <div ref={containerRef} className="w-full">
      <div className="text-xs text-[var(--muted)] mb-1">{label} distribution</div>
      <canvas ref={canvasRef} className="w-full" style={{ height: 80 }} />
    </div>
  );
}
