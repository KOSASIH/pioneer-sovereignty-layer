import { useEffect, useRef, useState } from 'react';
import { GLOBE_CITIES } from '../data/seedData';
import { GlobeCity } from '../types';

interface SovereignGlobeProps {
  selectedCityId: string;
  onSelectCity: (city: GlobeCity) => void;
  pulseCity?: { cityId: string; ts: number } | null;
}

const ARCS: [string, string][] = [
  ['luragung', 'kuningan'],
  ['kuningan', 'cirebon'],
  ['cirebon', 'jakarta'],
  ['jakarta', 'kuala-lumpur'],
  ['jakarta', 'manila'],
  ['kuala-lumpur', 'manila'],
  ['jakarta', 'lagos'],
  ['luragung', 'kuala-lumpur'],
  ['luragung', 'lagos'],
];

function latLonToVec3(lat: number, lon: number, radius: number) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;
  return {
    x: -radius * Math.sin(phi) * Math.cos(theta),
    y: radius * Math.cos(phi),
    z: radius * Math.sin(phi) * Math.sin(theta),
  };
}

function rotatePoint(
  p: { x: number; y: number; z: number },
  rotY: number,
  rotX: number
) {
  // Rotate around Y
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const x1 = p.x * cosY - p.z * sinY;
  const z1 = p.x * sinY + p.z * cosY;
  const y1 = p.y;

  // Rotate around X
  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const y2 = y1 * cosX - z1 * sinX;
  const z2 = y1 * sinX + z1 * cosX;

  return { x: x1, y: y2, z: z2 };
}

export function SovereignGlobe({ selectedCityId, onSelectCity, pulseCity }: SovereignGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef({ dragging: false, lastX: 0, lastY: 0 });
  const rotRef = useRef({ y: 2.35, x: 0.24 });
  const pulseRef = useRef<{ cityId: string; ts: number } | null>(null);
  pulseRef.current = pulseCity ?? null;
  const projectedRef = useRef<{ city: GlobeCity; sx: number; sy: number; z: number }[]>([]);
  const [hoveredCity, setHoveredCity] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Precompute fibonacci lattice points for sphere shell
    const lattice: { x: number; y: number; z: number }[] = [];
    const totalPoints = 460;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < totalPoints; i++) {
      const y = 1 - (i / (totalPoints - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      lattice.push({ x: Math.cos(theta) * r, y, z: Math.sin(theta) * r });
    }

    let width = 440;
    let height = 400;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(260, Math.floor(rect.width));
      height = Math.max(280, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;

    const render = (time: number) => {
      if (!dragRef.current.dragging && !prefersReduced) {
        rotRef.current.y += 0.0028;
      }

      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * 0.36;
      const { y: rotY, x: rotX } = rotRef.current;

      ctx.clearRect(0, 0, width, height);

      // Ambient cosmic halo
      const halo = ctx.createRadialGradient(cx, cy, radius * 0.25, cx, cy, radius * 1.48);
      halo.addColorStop(0, 'rgba(139, 92, 246, 0.24)');
      halo.addColorStop(0.55, 'rgba(6, 182, 212, 0.10)');
      halo.addColorStop(1, 'rgba(4, 6, 12, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.48, 0, Math.PI * 2);
      ctx.fill();

      // Core dark sphere backdrop
      const bodyGrad = ctx.createRadialGradient(
        cx - radius * 0.28,
        cy - radius * 0.28,
        radius * 0.1,
        cx,
        cy,
        radius
      );
      bodyGrad.addColorStop(0, 'rgba(26, 22, 58, 0.92)');
      bodyGrad.addColorStop(0.65, 'rgba(10, 15, 32, 0.92)');
      bodyGrad.addColorStop(1, 'rgba(4, 6, 14, 0.95)');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      // Subtle atmospheric rim
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Outer tilted orbit ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.26);
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.22, radius * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Draw latitude/longitude wireframe rings
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.08)';
      ctx.lineWidth = 0.8;
      for (const lat of [-45, 0, 45]) {
        ctx.beginPath();
        let started = false;
        for (let lon = -180; lon <= 180; lon += 10) {
          const p = rotatePoint(latLonToVec3(lat, lon, radius), rotY, rotX);
          if (p.z > 0) {
            const sx = cx + p.x;
            const sy = cy - p.y;
            if (!started) {
              ctx.moveTo(sx, sy);
              started = true;
            } else {
              ctx.lineTo(sx, sy);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }

      // Draw lattice dots
      for (const pt of lattice) {
        const rp = rotatePoint(
          { x: pt.x * radius, y: pt.y * radius, z: pt.z * radius },
          rotY,
          rotX
        );
        const depth = (rp.z + radius) / (2 * radius);
        if (depth < 0.25) continue;
        const alpha = 0.08 + depth * 0.38;
        ctx.fillStyle =
          depth > 0.72
            ? `rgba(167, 139, 250, ${alpha.toFixed(2)})`
            : `rgba(56, 189, 248, ${(alpha * 0.7).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(cx + rp.x, cy - rp.y, 0.8 + depth * 0.75, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw great-circle arcs between Pioneer hubs
      const cityPosMap = new Map<string, { raw: { x: number; y: number; z: number }; rot: { x: number; y: number; z: number } }>();
      for (const city of GLOBE_CITIES) {
        const raw = latLonToVec3(city.lat, city.lon, radius);
        const rot = rotatePoint(raw, rotY, rotX);
        cityPosMap.set(city.id, { raw, rot });
      }

      for (let i = 0; i < ARCS.length; i++) {
        const [aId, bId] = ARCS[i];
        const a = cityPosMap.get(aId);
        const b = cityPosMap.get(bId);
        if (!a || !b) continue;

        const segments = 24;
        const arcPts: { sx: number; sy: number; z: number }[] = [];
        for (let s = 0; s <= segments; s++) {
          const t = s / segments;
          const ix = a.raw.x + (b.raw.x - a.raw.x) * t;
          const iy = a.raw.y + (b.raw.y - a.raw.y) * t;
          const iz = a.raw.z + (b.raw.z - a.raw.z) * t;
          const len = Math.sqrt(ix * ix + iy * iy + iz * iz) || 1;
          const lift = radius * (1 + Math.sin(t * Math.PI) * 0.22);
          const rp = rotatePoint(
            { x: (ix / len) * lift, y: (iy / len) * lift, z: (iz / len) * lift },
            rotY,
            rotX
          );
          arcPts.push({ sx: cx + rp.x, sy: cy - rp.y, z: rp.z });
        }

        const avgZ = arcPts.reduce((acc, p) => acc + p.z, 0) / arcPts.length;
        const isHighlighted = aId === selectedCityId || bId === selectedCityId;
        const baseAlpha = avgZ > -radius * 0.15 ? (isHighlighted ? 0.72 : 0.34) : 0.1;

        ctx.strokeStyle = isHighlighted
          ? `rgba(251, 191, 36, ${baseAlpha})`
          : `rgba(34, 211, 238, ${baseAlpha})`;
        ctx.lineWidth = isHighlighted ? 1.6 : 1.05;
        ctx.beginPath();
        arcPts.forEach((p, idx) => {
          if (idx === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        });
        ctx.stroke();

        // Moving trust pulse packet along arc
        if (!prefersReduced && avgZ > -radius * 0.1) {
          const pulseT = ((time * 0.00045 + i * 0.23) % 1);
          const pIdx = Math.min(segments, Math.floor(pulseT * segments));
          const pkt = arcPts[pIdx];
          ctx.fillStyle = isHighlighted ? '#FBBF24' : '#67E8F9';
          ctx.beginPath();
          ctx.arc(pkt.sx, pkt.sy, isHighlighted ? 2.8 : 2.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw city nodes
      const projected: { city: GlobeCity; sx: number; sy: number; z: number }[] = [];
      for (const city of GLOBE_CITIES) {
        const entry = cityPosMap.get(city.id);
        if (!entry) continue;
        const { x, y, z } = entry.rot;
        const sx = cx + x;
        const sy = cy - y;
        projected.push({ city, sx, sy, z });

        const visible = z > -radius * 0.22;
        const isSelected = city.id === selectedCityId;
        const isHovered = city.id === hoveredCity;

        if (!visible) continue;

        const pulse = prefersReduced ? 0.5 : 0.5 + 0.5 * Math.sin(time * 0.004 + city.lon);
        const eventPulse =
          pulseRef.current &&
          pulseRef.current.cityId === city.id &&
          Date.now() - pulseRef.current.ts < 3200;

        if (eventPulse && !prefersReduced) {
          const elapsed = (Date.now() - (pulseRef.current?.ts ?? 0)) / 3200;
          ctx.strokeStyle = `rgba(251, 191, 36, ${(1 - elapsed) * 0.9})`;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(sx, sy, 8 + elapsed * 26, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Pulse ring
        ctx.strokeStyle = isSelected || eventPulse
          ? `rgba(251, 191, 36, ${0.45 + pulse * 0.45})`
          : `rgba(34, 211, 238, ${0.28 + pulse * 0.35})`;
        ctx.lineWidth = isSelected || eventPulse ? 1.8 : 1;
        ctx.beginPath();
        ctx.arc(sx, sy, (isSelected || eventPulse ? 7 : 5) + pulse * 6, 0, Math.PI * 2);
        ctx.stroke();

        // Core dot
        ctx.fillStyle = isSelected ? '#FBBF24' : city.id === 'luragung' ? '#A78BFA' : '#22D3EE';
        ctx.beginPath();
        ctx.arc(sx, sy, isSelected || isHovered ? 4.6 : 3.4, 0, Math.PI * 2);
        ctx.fill();

        // Crisp label for front hemisphere cities
        if (z > radius * 0.08 || isSelected || isHovered) {
          ctx.font = `${isSelected ? '600' : '500'} 11px "JetBrains Mono", monospace`;
          ctx.textBaseline = 'middle';
          const offsetY = city.id === 'kuningan' ? -13 : city.id === 'cirebon' ? -18 : city.id === 'luragung' ? 14 : 0;
          const offsetX = city.id === 'luragung' ? 10 : 10;
          ctx.fillStyle = 'rgba(4, 6, 12, 0.78)';
          const textWidth = ctx.measureText(city.name).width;
          ctx.fillRect(sx + offsetX - 3, sy + offsetY - 7, textWidth + 6, 14);
          ctx.fillStyle = isSelected ? '#FDE68A' : '#E2E8F0';
          ctx.fillText(city.name, sx + offsetX, sy + offsetY);
        }
      }
      projectedRef.current = projected;

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
    };
  }, [selectedCityId, hoveredCity]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = { dragging: true, lastX: e.clientX, lastY: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    if (dragRef.current.dragging) {
      const dx = e.clientX - dragRef.current.lastX;
      const dy = e.clientY - dragRef.current.lastY;
      rotRef.current.y += dx * 0.008;
      rotRef.current.x = Math.max(-0.9, Math.min(0.9, rotRef.current.x + dy * 0.006));
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
      return;
    }

    const hit = projectedRef.current.find(
      (p) => p.z > -30 && Math.hypot(p.sx - mx, p.sy - my) < 16
    );
    setHoveredCity(hit ? hit.city.id : null);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current.dragging) {
      dragRef.current.dragging = false;
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const hit = projectedRef.current.find(
      (p) => p.z > -40 && Math.hypot(p.sx - mx, p.sy - my) < 20
    );
    if (hit) {
      onSelectCity(hit.city);
    }
  };

  return (
    <div ref={containerRef} className="relative h-[320px] w-full sm:h-[380px] lg:h-[420px]">
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          dragRef.current.dragging = false;
          setHoveredCity(null);
        }}
        onClick={handleClick}
        className="h-full w-full cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D Pioneer network globe connecting Luragung, Kuningan, Cirebon, Jakarta, Kuala Lumpur, Manila, and Lagos"
      />
      <div className="pointer-events-none absolute bottom-3 left-3 text-[11px] font-mono-tabular text-slate-400">
        Drag to rotate · Click any hub node
      </div>
    </div>
  );
}
