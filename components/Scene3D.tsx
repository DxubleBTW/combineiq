"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { WR_WITH_40_AND_GAME } from "@/lib/data";

export default function Scene3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const frameRef = useRef<number>(0);
  const isDragging = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });
  const rotation = useRef({ x: 0.3, y: 0.5 });
  const autoRotate = useRef(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const W = container.clientWidth;
    const H = 420;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0d1526);
    scene.fog = new THREE.FogExp2(0x0d1526, 0.06);

    const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 100);
    camera.position.set(0, 0, 14);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const pts = WR_WITH_40_AND_GAME.filter(p => p.draftClass !== 2025);
    const xs = pts.map(p => p.fortyTracked!);
    const ys = pts.map(p => p.gameSpeed!);
    const zs = pts.map(p => p.weight);

    const normalize = (val: number, arr: number[], range: [number, number]) => {
      const min = Math.min(...arr), max = Math.max(...arr);
      return range[0] + ((val - min) / (max - min)) * (range[1] - range[0]);
    };

    const group = new THREE.Group();
    scene.add(group);

    const classColors: Record<number, number> = {
      2023: 0x00d4ff,
      2024: 0x7c3aed,
    };

    pts.forEach((pt, i) => {
      const x = normalize(xs[i], xs, [-6, 6]);
      const y = normalize(ys[i], ys, [-4, 4]);
      const z = normalize(zs[i], zs, [-4, 4]);

      const geo = new THREE.SphereGeometry(0.12, 8, 8);
      const col = classColors[pt.draftClass] ?? 0x00d4ff;
      const mat = new THREE.MeshPhongMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.3,
        transparent: true,
        opacity: 0.85,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      group.add(mesh);

      const glowGeo = new THREE.SphereGeometry(0.22, 8, 8);
      const glowMat = new THREE.MeshPhongMaterial({
        color: col,
        transparent: true,
        opacity: 0.12,
      });
      const glow = new THREE.Mesh(glowGeo, glowMat);
      glow.position.set(x, y, z);
      group.add(glow);
    });

    const gridHelper = new THREE.GridHelper(14, 14, 0x1e3050, 0x1e3050);
    gridHelper.position.y = -4;
    scene.add(gridHelper);

    const axesGeo = new THREE.BufferGeometry();
    const axisVerts = new Float32Array([
      -7, -4, 0, 7, -4, 0,
      -7, -4, -5, -7, 5, -5,
      -7, -4, -5, -7, -4, 5,
    ]);
    axesGeo.setAttribute("position", new THREE.BufferAttribute(axisVerts, 3));
    const axesMat = new THREE.LineBasicMaterial({ color: 0x1e3050 });
    scene.add(new THREE.LineSegments(axesGeo, axesMat));

    const ambient = new THREE.AmbientLight(0x404060, 1.5);
    scene.add(ambient);
    const point1 = new THREE.PointLight(0x00d4ff, 0.8, 30);
    point1.position.set(5, 5, 5);
    scene.add(point1);
    const point2 = new THREE.PointLight(0x7c3aed, 0.6, 30);
    point2.position.set(-5, -3, -5);
    scene.add(point2);

    function animate() {
      frameRef.current = requestAnimationFrame(animate);
      if (autoRotate.current) rotation.current.y += 0.005;
      group.rotation.y = rotation.current.y;
      group.rotation.x = rotation.current.x;
      renderer.render(scene, camera);
    }
    animate();

    const onMouseDown = (e: MouseEvent) => {
      isDragging.current = true;
      autoRotate.current = false;
      lastMouse.current = { x: e.clientX, y: e.clientY };
    };
    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging.current) return;
      const dx = e.clientX - lastMouse.current.x;
      const dy = e.clientY - lastMouse.current.y;
      rotation.current.y += dx * 0.01;
      rotation.current.x += dy * 0.01;
      lastMouse.current = { x: e.clientX, y: e.clientY };
    };
    const onMouseUp = () => { isDragging.current = false; };

    const onTouchStart = (e: TouchEvent) => {
      isDragging.current = true;
      autoRotate.current = false;
      lastMouse.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!isDragging.current) return;
      const dx = e.touches[0].clientX - lastMouse.current.x;
      const dy = e.touches[0].clientY - lastMouse.current.y;
      rotation.current.y += dx * 0.01;
      rotation.current.x += dy * 0.01;
      lastMouse.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };

    renderer.domElement.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    renderer.domElement.addEventListener("touchstart", onTouchStart, { passive: true });
    renderer.domElement.addEventListener("touchmove", onTouchMove, { passive: true });
    renderer.domElement.addEventListener("touchend", onMouseUp);

    return () => {
      cancelAnimationFrame(frameRef.current);
      renderer.domElement.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="rounded-xl overflow-hidden" style={{ border: "1px solid var(--border)" }}>
      <div className="px-4 py-3 flex items-center justify-between border-b border-[var(--border)]" style={{ background: "var(--surface)" }}>
        <div className="text-sm font-medium">3D: Combine speed × Game speed × Weight</div>
        <div className="flex gap-3 text-xs text-[var(--muted)]">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ background: "#00d4ff" }} /> 2023
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ background: "#7c3aed" }} /> 2024
          </div>
        </div>
      </div>
      <div ref={containerRef} className="w-full cursor-grab active:cursor-grabbing" style={{ height: 420 }} />
      <div className="px-4 py-2 text-xs text-[var(--muted)]" style={{ background: "var(--surface)" }}>
        Drag to rotate · X: Combine tracked 40 · Y: Game speed · Z: Weight
      </div>
    </div>
  );
}
