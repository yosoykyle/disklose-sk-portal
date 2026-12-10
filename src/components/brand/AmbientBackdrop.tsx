"use client";

import { useEffect, useRef } from "react";

const DOT_SPACING = 24;
const BASE_RADIUS = 1.15;
const MAX_RADIUS = 2.85;
const INFLUENCE_RADIUS = 172;

export function AmbientBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const orbitalRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    let reduced = prefersReducedMotion.matches;

    let isDark =
      document.documentElement.getAttribute("data-theme") !== "light";

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointer = {
      targetX: -9999,
      targetY: -9999,
      x: -9999,
      y: -9999,
      active: false,
      strength: 0,
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      // Subtle radial hot-pink cursor spotlight
      if (pointer.strength > 0.01 && !reduced) {
        const spotAlpha = (isDark ? 0.14 : 0.095) * pointer.strength;
        const grad = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          INFLUENCE_RADIUS * 1.15
        );
        grad.addColorStop(0, `rgba(255, 77, 148, ${spotAlpha.toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(255, 77, 148, ${(spotAlpha * 0.35).toFixed(3)})`);
        grad.addColorStop(1, "rgba(255, 77, 148, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(
          pointer.x - INFLUENCE_RADIUS * 1.2,
          pointer.y - INFLUENCE_RADIUS * 1.2,
          INFLUENCE_RADIUS * 2.4,
          INFLUENCE_RADIUS * 2.4
        );
      }

      const baseR = isDark ? 255 : 20;
      const baseG = isDark ? 255 : 20;
      const baseB = isDark ? 255 : 24;
      const baseAlpha = isDark ? 0.135 : 0.12;
      const baseFill = `rgba(${baseR}, ${baseG}, ${baseB}, ${baseAlpha})`;

      const infSq = INFLUENCE_RADIUS * INFLUENCE_RADIUS;
      const useCursor = pointer.strength > 0.01 && !reduced;

      // Batch all non-influenced dots in a single path for 60fps performance
      ctx.beginPath();
      ctx.fillStyle = baseFill;

      const hotDots: Array<{ x: number; y: number; r: number; t: number }> = [];

      for (let y = DOT_SPACING / 2; y < height; y += DOT_SPACING) {
        for (let x = DOT_SPACING / 2; x < width; x += DOT_SPACING) {
          if (useCursor) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const dSq = dx * dx + dy * dy;
            if (dSq < infSq) {
              const dist = Math.sqrt(dSq);
              const raw = 1 - dist / INFLUENCE_RADIUS;
              // Smoothstep falloff
              const t = raw * raw * (3 - 2 * raw) * pointer.strength;
              hotDots.push({
                x,
                y,
                r: BASE_RADIUS + (MAX_RADIUS - BASE_RADIUS) * t,
                t,
              });
              continue;
            }
          }
          ctx.moveTo(x + BASE_RADIUS, y);
          ctx.arc(x, y, BASE_RADIUS, 0, Math.PI * 2);
        }
      }
      ctx.fill();

      // Render glowing hot-pink dots near cursor
      for (let i = 0; i < hotDots.length; i++) {
        const d = hotDots[i];
        const r = Math.round(baseR + (255 - baseR) * d.t);
        const g = Math.round(baseG + (77 - baseG) * d.t);
        const b = Math.round(baseB + (148 - baseB) * d.t);
        const a = baseAlpha + ((isDark ? 0.88 : 0.82) - baseAlpha) * d.t;
        ctx.beginPath();
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    let rafId: number | null = null;
    let parallaxX = 0;
    let parallaxY = 0;

    const tick = () => {
      if (document.hidden || reduced) {
        rafId = null;
        return;
      }

      if (pointer.active) {
        if (pointer.x < -9000) {
          pointer.x = pointer.targetX;
          pointer.y = pointer.targetY;
        } else {
          pointer.x += (pointer.targetX - pointer.x) * 0.14;
          pointer.y += (pointer.targetY - pointer.y) * 0.14;
        }
        pointer.strength += (1 - pointer.strength) * 0.12;
      } else {
        pointer.strength += (0 - pointer.strength) * 0.08;
      }

      // Subtle damped pointer parallax on top-right orbital dial rings
      const orb = orbitalRef.current;
      if (orb && width > 0 && height > 0) {
        const normX = pointer.active ? (pointer.x / width - 0.5) * 2 : 0;
        const normY = pointer.active ? (pointer.y / height - 0.5) * 2 : 0;
        const targetPx = -normX * 14;
        const targetPy = -normY * 14;
        parallaxX += (targetPx - parallaxX) * 0.08;
        parallaxY += (targetPy - parallaxY) * 0.08;
        orb.style.transform = `translate3d(${parallaxX.toFixed(2)}px, ${parallaxY.toFixed(2)}px, 0)`;
      }

      drawFrame();
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (reduced || document.hidden) {
        drawFrame();
        return;
      }
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      pointer.targetX = e.clientX;
      pointer.targetY = e.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      pointer.targetX = touch.clientX;
      pointer.targetY = touch.clientY;
      pointer.active = true;
    };

    const onTouchEnd = () => {
      pointer.active = false;
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const onReducedMotionChange = (e: MediaQueryListEvent) => {
      reduced = e.matches;
      if (reduced) {
        stopLoop();
        pointer.strength = 0;
        if (orbitalRef.current) {
          orbitalRef.current.style.transform = "translate3d(0, 0, 0)";
        }
        drawFrame();
      } else {
        startLoop();
      }
    };

    const observer = new MutationObserver(() => {
      isDark = document.documentElement.getAttribute("data-theme") !== "light";
      drawFrame();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    resize();
    startLoop();

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    prefersReducedMotion.addEventListener("change", onReducedMotionChange);

    return () => {
      stopLoop();
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      prefersReducedMotion.removeEventListener("change", onReducedMotionChange);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Drifting Multi-Point Ambient Aura Mesh (Pure CSS radial-gradient — zero filter:blur so WebGL2/ViewTransition snapshots stay silky) */}
      <div
        className="animate-aura-a absolute -right-40 -top-40 h-[760px] w-[760px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, var(--aura-pink-top) 0%, transparent 68%)",
        }}
      />
      <div
        className="animate-aura-b absolute -left-36 top-10 h-[680px] w-[680px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, var(--aura-violet-left) 0%, transparent 68%)",
        }}
      />
      <div
        className="animate-aura-c absolute -bottom-48 left-1/3 h-[720px] w-[720px] rounded-full"
        style={{
          background:
            "radial-gradient(circle, var(--aura-pink-bottom) 0%, transparent 68%)",
        }}
      />

      {/* Crisp 64px Architectural Grid Lines */}
      <div className="bg-dorfic-arch-grid absolute inset-0 opacity-80" />

      {/* 60fps Interactive DORFic Halftone Dot Matrix Canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 h-full w-full"
      />

      {/* Live Counter-Rotating Concentric Orbital Dial Rings (Top-Right Accent) */}
      <div
        ref={orbitalRef}
        className="absolute -right-24 top-12 h-[420px] w-[420px] will-change-transform"
      >
        <svg
          className="h-full w-full opacity-65"
          viewBox="0 0 420 420"
          fill="none"
        >
          <g className="animate-orbit-cw">
            <circle
              cx="210"
              cy="210"
              r="90"
              stroke="var(--orbital-stroke)"
              strokeWidth="1.2"
              strokeDasharray="4 6"
            />
          </g>
          <circle
            cx="210"
            cy="210"
            r="145"
            stroke="var(--orbital-stroke)"
            strokeWidth="1"
          />
          <g className="animate-orbit-ccw">
            <circle
              cx="210"
              cy="210"
              r="198"
              stroke="var(--orbital-stroke)"
              strokeWidth="1.2"
              strokeDasharray="8 8"
            />
          </g>
        </svg>
      </div>

      {/* DORFic Hexagon Honeycomb Margin Cluster (Bottom-Left) */}
      <svg
        className="absolute bottom-8 left-6 h-44 w-44 opacity-25"
        viewBox="0 0 180 180"
        fill="none"
      >
        <g stroke="var(--primary-pink)" strokeWidth="1.2">
          <polygon points="36,12 56,24 56,48 36,60 16,48 16,24" />
          <polygon points="78,12 98,24 98,48 78,60 58,48 58,24" />
          <polygon points="57,49 77,61 77,85 57,97 37,85 37,61" />
          <polygon points="99,49 119,61 119,85 99,97 79,85 79,61" />
          <polygon points="36,86 56,98 56,122 36,134 16,122 16,98" />
        </g>
      </svg>
    </div>
  );
}
