"use client";

import { Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { ShieldCheck } from "lucide-react";
import { ScallopLogo } from "@/components/brand/ScallopLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

const NAV_ITEMS = [
  { href: "/", label: "Overview" },
  { href: "/transparency", label: "Board" },
  { href: "/budget", label: "Budget" },
  { href: "/projects", label: "Projects" },
  { href: "/programs", label: "Events" },
  { href: "/feedback", label: "Feedback" },
] as const;

interface PillRect {
  left: number;
  width: number;
}

function DesktopNavLinks() {
  const pathname = usePathname();
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const trackRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  const activeIndex = Math.max(
    0,
    NAV_ITEMS.findIndex((item) =>
      item.href === "/"
        ? pathname === "/"
        : pathname === item.href || pathname.startsWith(`${item.href}/`)
    )
  );

  const [rects, setRects] = useState<PillRect[]>([]);
  const [dragging, setDragging] = useState(false);
  const [dragLeft, setDragLeft] = useState<number | null>(null);
  const [previewIndex, setPreviewIndex] = useState<number>(activeIndex);

  const dragStateRef = useRef<{
    pointerId: number;
    startClientX: number;
    originLeft: number;
    pillWidth: number;
    moved: boolean;
  } | null>(null);

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const trackRect = track.getBoundingClientRect();
    const nextRects: PillRect[] = NAV_ITEMS.map((_, idx) => {
      const el = itemRefs.current[idx];
      if (!el) return { left: 4, width: 64 };
      const r = el.getBoundingClientRect();
      return {
        left: r.left - trackRect.left,
        width: r.width,
      };
    });
    setRects(nextRects);
  }, []);

  useLayoutEffect(() => {
    measure();
  }, [measure, pathname]);

  useEffect(() => {
    setPreviewIndex(activeIndex);
  }, [activeIndex]);

  useEffect(() => {
    const handleResize = () => measure();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [measure]);

  const findNearestIndex = useCallback(
    (pillCenterX: number): number => {
      if (rects.length === 0) return activeIndex;
      let bestIdx = activeIndex;
      let bestDist = Infinity;
      rects.forEach((r, idx) => {
        const center = r.left + r.width / 2;
        const dist = Math.abs(pillCenterX - center);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      return bestIdx;
    },
    [rects, activeIndex]
  );

  const handlePillPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || rects.length === 0) return;
    const currentRect = rects[activeIndex];
    if (!currentRect) return;

    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);

    dragStateRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      originLeft: currentRect.left,
      pillWidth: currentRect.width,
      moved: false,
    };
    setDragging(true);
    setDragLeft(currentRect.left);
    setPreviewIndex(activeIndex);
  };

  const handlePillPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    const track = trackRef.current;
    if (!st || !track) return;

    const deltaX = e.clientX - st.startClientX;
    if (Math.abs(deltaX) > 3) {
      st.moved = true;
    }

    const minLeft = rects[0]?.left ?? 4;
    const lastRect = rects[rects.length - 1];
    const maxLeft = lastRect
      ? lastRect.left + lastRect.width - st.pillWidth
      : track.clientWidth - st.pillWidth - 4;

    const clampedLeft = Math.max(minLeft, Math.min(maxLeft, st.originLeft + deltaX));
    setDragLeft(clampedLeft);

    const nearest = findNearestIndex(clampedLeft + st.pillWidth / 2);
    setPreviewIndex(nearest);
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    const st = dragStateRef.current;
    if (!st) return;
    if (e.currentTarget.hasPointerCapture(st.pointerId)) {
      e.currentTarget.releasePointerCapture(st.pointerId);
    }

    const targetIdx = cancelled ? activeIndex : previewIndex;
    dragStateRef.current = null;
    setDragging(false);
    setDragLeft(null);

    if (!cancelled && targetIdx !== activeIndex) {
      router.push(NAV_ITEMS[targetIdx].href);
    }
  };

  const currentRect = rects[previewIndex] ?? rects[activeIndex];
  const pillLeft = dragging && dragLeft !== null ? dragLeft : (currentRect?.left ?? 4);
  const pillWidth = currentRect?.width ?? 0;

  return (
    <div
      ref={trackRef}
      className="relative flex items-center gap-1 select-none"
    >
      {/* Grabbable / Draggable 3D Hot Pink Active Pill */}
      {pillWidth > 0 && (
        <motion.div
          role="slider"
          aria-label="Drag active navigation pill"
          aria-valuemin={0}
          aria-valuemax={NAV_ITEMS.length - 1}
          aria-valuenow={previewIndex}
          aria-valuetext={NAV_ITEMS[previewIndex]?.label}
          onPointerDown={handlePillPointerDown}
          onPointerMove={handlePillPointerMove}
          onPointerUp={(e) => finishDrag(e, false)}
          onPointerCancel={(e) => finishDrag(e, true)}
          animate={{
            x: pillLeft,
            width: pillWidth,
            scale: dragging && !prefersReducedMotion ? 1.04 : 1,
          }}
          transition={
            dragging || prefersReducedMotion
              ? { type: "tween", duration: 0.04 }
              : { type: "spring", stiffness: 460, damping: 32 }
          }
          className="pill-pink-3d absolute inset-y-0 left-0 z-10 rounded-full cursor-grab active:cursor-grabbing touch-none"
          title="Drag across tabs to navigate"
        />
      )}

      {NAV_ITEMS.map((item, idx) => {
        const isHighlighted = dragging ? previewIndex === idx : activeIndex === idx;

        return (
          <Link
            key={item.href}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            href={item.href}
            aria-current={activeIndex === idx ? "page" : undefined}
            draggable={false}
            className={`relative z-20 rounded-full px-3.5 py-1.5 font-mono text-[11px] font-bold tracking-wider uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink ${
              isHighlighted
                ? "text-white pointer-events-none"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}

function DesktopNavFallback() {
  return (
    <div className="relative flex items-center gap-1">
      {NAV_ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="relative rounded-full px-3.5 py-1.5 font-mono text-[11px] font-bold tracking-wider uppercase text-on-surface-variant"
        >
          {item.label}
        </Link>
      ))}
    </div>
  );
}

export function PortalHeader() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <header className="sticky top-3 z-40 w-full px-3.5 sm:px-6 lg:px-8">
      <div className="surface-bento mx-auto flex min-h-[58px] max-w-7xl items-center justify-between gap-3 rounded-[20px] px-3.5 py-2 backdrop-blur-md sm:px-5">
        {/* Brand */}
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-2.5 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink"
        >
          <motion.div
            whileHover={prefersReducedMotion ? undefined : { rotate: 12, scale: 1.06 }}
            transition={{ type: "spring", stiffness: 360, damping: 20 }}
            className="shrink-0"
          >
            <ScallopLogo size={38} />
          </motion.div>
          <div className="min-w-0">
            <span className="block font-display text-lg font-extrabold leading-none tracking-tight text-on-surface sm:text-xl">
              di<span className="text-primary-pink">SK</span>lose
            </span>
            <span className="hidden font-mono text-[9px] font-bold tracking-[0.14em] text-on-surface-variant uppercase sm:block">
              SK Transparency Portal
            </span>
          </div>
        </Link>

        {/* Desktop Recessed Nav Well with Grabbable Active Pill */}
        <nav
          aria-label="Primary navigation"
          className="surface-recessed hidden items-center rounded-full p-1 md:flex"
        >
          <Suspense fallback={<DesktopNavFallback />}>
            <DesktopNavLinks />
          </Suspense>
        </nav>

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <Link
            href="/admin/login"
            aria-label="SK Admin Sign In"
            className="hidden items-center gap-1.5 rounded-full border border-primary-pink/35 bg-[#261521] px-3.5 py-1.5 font-mono text-[11px] font-bold tracking-wider text-on-surface uppercase transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink [[data-theme=light]_&]:bg-[#F9E8F0] lg:inline-flex"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-primary-pink" aria-hidden="true" />
            <span>SK Admin Sign In</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
