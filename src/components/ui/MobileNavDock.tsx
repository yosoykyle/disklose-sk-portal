"use client";

import { Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
  CalendarDays,
  FileCheck2,
  FolderKanban,
  Home,
  MessageSquareHeart,
  PieChart,
} from "lucide-react";

const DOCK_ITEMS = [
  { href: "/", label: "Overview", icon: Home },
  { href: "/transparency", label: "Board", icon: FileCheck2 },
  { href: "/budget", label: "Budget", icon: PieChart },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/programs", label: "Events", icon: CalendarDays },
  { href: "/feedback", label: "Feedback", icon: MessageSquareHeart },
] as const;

interface DockRect {
  left: number;
  width: number;
}

function MobileDockLinks() {
  const pathname = usePathname();
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const trackRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  const activeIndex = DOCK_ITEMS.findIndex((item) =>
    item.href === "/"
      ? pathname === "/" || pathname === ""
      : pathname === item.href || pathname.startsWith(`${item.href}/`)
  );

  const [rects, setRects] = useState<DockRect[]>([]);
  const [dragging, setDragging] = useState(false);
  const [dragLeft, setDragLeft] = useState<number | null>(null);
  const [previewIndex, setPreviewIndex] = useState<number>(activeIndex);

  const dragStateRef = useRef<{
    pointerId: number;
    startClientX: number;
    originLeft: number;
    pillWidth: number;
  } | null>(null);

  const measure = useCallback((): DockRect[] => {
    const track = trackRef.current;
    if (!track) return [];
    const trackRect = track.getBoundingClientRect();
    if (trackRect.width <= 0) return [];
    const nextRects: DockRect[] = DOCK_ITEMS.map((_, idx) => {
      const el = itemRefs.current[idx];
      if (!el) {
        const w = trackRect.width / DOCK_ITEMS.length;
        return { left: idx * w, width: w };
      }
      const r = el.getBoundingClientRect();
      return {
        left: r.left - trackRect.left,
        width: r.width,
      };
    });
    setRects(nextRects);
    return nextRects;
  }, []);

  useLayoutEffect(() => {
    measure();
  }, [measure, pathname]);

  useEffect(() => {
    setPreviewIndex(activeIndex);
  }, [activeIndex]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const ro = new ResizeObserver(() => {
      measure();
    });
    ro.observe(track);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  const findNearestIndex = useCallback(
    (pillCenterX: number, list: DockRect[]): number => {
      if (list.length === 0) return Math.max(0, activeIndex);
      let bestIdx = Math.max(0, activeIndex);
      let bestDist = Infinity;
      list.forEach((r, idx) => {
        const center = r.left + r.width / 2;
        const dist = Math.abs(pillCenterX - center);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });
      return bestIdx;
    },
    [activeIndex]
  );

  const handlePillPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activeIndex < 0) return;
    const currentRects = rects.length > 0 && rects[activeIndex]?.width > 0 ? rects : measure();
    const currentRect = currentRects[activeIndex];
    if (!currentRect || currentRect.width <= 0) return;

    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);

    dragStateRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      originLeft: currentRect.left,
      pillWidth: currentRect.width,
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
    const minLeft = rects[0]?.left ?? 0;
    const lastRect = rects[rects.length - 1];
    const maxLeft = lastRect
      ? lastRect.left + lastRect.width - st.pillWidth
      : track.clientWidth - st.pillWidth;

    const clampedLeft = Math.max(minLeft, Math.min(maxLeft, st.originLeft + deltaX));
    setDragLeft(clampedLeft);

    const nearest = findNearestIndex(clampedLeft + st.pillWidth / 2, rects);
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

    if (!cancelled && targetIdx >= 0 && targetIdx !== activeIndex) {
      router.push(DOCK_ITEMS[targetIdx].href);
    }
  };

  const displayIndex = previewIndex >= 0 ? previewIndex : activeIndex;
  const measuredRect = displayIndex >= 0 ? rects[displayIndex] : undefined;
  const hasMeasured = Boolean(measuredRect && measuredRect.width > 0);
  const pillLeft = dragging && dragLeft !== null ? dragLeft : (measuredRect?.left ?? 0);
  const pillWidth = measuredRect?.width ?? 0;

  return (
    <div
      ref={trackRef}
      className="relative flex w-full items-center justify-between gap-0.5 select-none"
    >
      {/* Grabbable / Draggable 3D Hot Pink Active Pill */}
      {displayIndex >= 0 && (
        <motion.div
          role="slider"
          aria-label="Drag active mobile navigation pill"
          aria-valuemin={0}
          aria-valuemax={DOCK_ITEMS.length - 1}
          aria-valuenow={displayIndex}
          aria-valuetext={DOCK_ITEMS[displayIndex]?.label}
          onPointerDown={handlePillPointerDown}
          onPointerMove={handlePillPointerMove}
          onPointerUp={(e) => finishDrag(e, false)}
          onPointerCancel={(e) => finishDrag(e, true)}
          style={
            hasMeasured
              ? undefined
              : {
                  left: `${(displayIndex / DOCK_ITEMS.length) * 100}%`,
                  width: `${100 / DOCK_ITEMS.length}%`,
                }
          }
          animate={
            hasMeasured
              ? {
                  x: pillLeft,
                  width: pillWidth,
                  scale: dragging && !prefersReducedMotion ? 1.04 : 1,
                }
              : {
                  scale: 1,
                }
          }
          transition={
            dragging || prefersReducedMotion
              ? { type: "tween", duration: 0.04 }
              : { type: "spring", stiffness: 460, damping: 32 }
          }
          className="pill-pink-3d absolute inset-y-0 left-0 z-10 rounded-[18px] cursor-grab active:cursor-grabbing touch-none"
          title="Drag across tabs to navigate"
        />
      )}

      {DOCK_ITEMS.map((item, idx) => {
        const Icon = item.icon;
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
            className={`relative z-20 flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-[18px] px-0.5 py-2 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink touch-manipulation ${
              isHighlighted
                ? "text-white pointer-events-none"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="w-full truncate font-mono text-[8.5px] font-bold tracking-[0.03em] uppercase">
              {item.label}
            </span>
          </Link>
        );
      })}
    </div>
  );
}

function MobileDockFallback() {
  return (
    <div className="relative flex w-full items-center justify-between gap-0.5">
      {DOCK_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className="relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-[18px] px-0.5 py-2 text-center text-on-surface-variant"
          >
            <Icon className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="relative z-10 w-full truncate font-mono text-[8.5px] font-bold tracking-[0.03em] uppercase">
              {item.label}
            </span>
          </Link>
        );
      })}
    </div>
  );
}

export function MobileNavDock() {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 px-2.5 md:hidden"
    >
      <div className="surface-bento mx-auto flex max-w-md items-center rounded-[26px] p-1 backdrop-blur-md">
        <Suspense fallback={<MobileDockFallback />}>
          <MobileDockLinks />
        </Suspense>
      </div>
    </nav>
  );
}
