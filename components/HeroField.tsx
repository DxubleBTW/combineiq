"use client";

import { useEffect, useRef } from "react";

export default function HeroField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d")!;

    let width = canvas.clientWidth;
    let height = canvas.clientHeight;
    canvas.width = width * window.devicePixelRatio;
    canvas.height = height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    const onResize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * window.devicePixelRatio;
      canvas.height = height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    window.addEventListener("resize", onResize);

    interface Dot {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      alpha: number;
      speed: number;
      hue: number;
    }

    const dots: Dot[] = [];
    const N = 180;
    for (let i = 0; i < N; i++) {
      const s = Math.random();
      dots.push({
        x: Math.random() * 1200,
        y: Math.random() * 700,
        vx: (Math.random() - 0.5) * 0.6,
        vy: (Math.random() - 0.5) * 0.6,
        r: 1.2 + Math.random() * 2.4,
        alpha: 0.2 + Math.random() * 0.5,
        speed: 0.18 + s * 0.7,
        hue: s < 0.5 ? 195 : s < 0.8 ? 260 : 22,
      });
    }

    interface TrailPt {
      x: number;
      y: number;
      alpha: number;
      hue: number;
    }

    interface Runner {
      x: number;
      y: number;
      vx: number;
      vy: number;
      trail: TrailPt[];
      hue: number;
      size: number;
      life: number;
      maxLife: number;
    }

    const runners: Runner[] = [];

    function spawnRunner() {
      const hue = [195, 260, 22][Math.floor(Math.random() * 3)];
      const startEdge = Math.random() < 0.5 ? 0 : width;
      const angle = startEdge === 0
        ? -0.4 + Math.random() * 0.8
        : Math.PI - 0.4 + Math.random() * 0.8;
      const speed = 2.5 + Math.random() * 2.5;
      runners.push({
        x: startEdge,
        y: height * 0.2 + Math.random() * height * 0.6,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        trail: [],
        hue,
        size: 3 + Math.random() * 3,
        life: 0,
        maxLife: 90 + Math.random() * 90,
      });
    }

    for (let i = 0; i < 4; i++) spawnRunner();

    let t = 0;

    function drawField() {
      ctx.clearRect(0, 0, width, height);

      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, "#040811");
      grad.addColorStop(1, "#0a1528");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      for (let yard = 0; yard <= 100; yard += 10) {
        const x = (yard / 100) * width;
        ctx.strokeStyle = `rgba(30, 48, 80, ${yard % 50 === 0 ? 0.6 : 0.3})`;
        ctx.lineWidth = yard % 50 === 0 ? 1.5 : 0.5;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();

        if (yard > 0 && yard < 100) {
          ctx.fillStyle = "rgba(100, 116, 139, 0.3)";
          ctx.font = "11px var(--font-geist-mono), monospace";
          ctx.textAlign = "center";
          ctx.fillText(String(yard), x, height - 12);
        }
      }

      for (let i = 1; i < 4; i++) {
        const y = (i / 4) * height;
        ctx.strokeStyle = "rgba(30, 48, 80, 0.2)";
        ctx.lineWidth = 0.5;
        ctx.setLineDash([4, 8]);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      dots.forEach(d => {
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < 0 || d.x > width) d.vx *= -1;
        if (d.y < 0 || d.y > height) d.vy *= -1;

        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${d.hue}, 80%, 65%, ${d.alpha * 0.7})`;
        ctx.fill();
      });

      const connectDist = 100;
      for (let i = 0; i < dots.length; i++) {
        for (let j = i + 1; j < dots.length; j++) {
          const dx = dots[i].x - dots[j].x;
          const dy = dots[i].y - dots[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < connectDist) {
            const alpha = (1 - dist / connectDist) * 0.12;
            ctx.beginPath();
            ctx.moveTo(dots[i].x, dots[i].y);
            ctx.lineTo(dots[j].x, dots[j].y);
            ctx.strokeStyle = `rgba(0,212,255,${alpha})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      runners.forEach((r, idx) => {
        r.x += r.vx;
        r.y += r.vy;
        r.vy += Math.sin(t * 0.02 + idx) * 0.03;
        r.vx *= 0.998;
        r.life++;

        r.trail.push({ x: r.x, y: r.y, alpha: 0.8, hue: r.hue });
        if (r.trail.length > 30) r.trail.shift();

        for (let k = 0; k < r.trail.length; k++) {
          const pt = r.trail[k];
          const progress = k / r.trail.length;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, r.size * progress * 0.6, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${r.hue}, 90%, 65%, ${progress * 0.4})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(r.x, r.y, r.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${r.hue}, 95%, 70%, 0.9)`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(r.x, r.y, r.size * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${r.hue}, 90%, 65%, 0.15)`;
        ctx.fill();

        if (
          r.life > r.maxLife ||
          r.x < -50 || r.x > width + 50 ||
          r.y < -50 || r.y > height + 50
        ) {
          runners.splice(idx, 1);
          spawnRunner();
        }
      });

      t++;
    }

    function loop() {
      drawField();
      animRef.current = requestAnimationFrame(loop);
    }
    loop();

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ display: "block" }}
      aria-hidden="true"
    />
  );
}
