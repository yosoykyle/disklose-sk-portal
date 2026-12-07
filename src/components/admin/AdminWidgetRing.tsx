"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";

interface AdminWidgetRingProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  valueLabel?: string;
  subLabel?: string;
  ariaLabel: string;
}

/**
 * Precision Apple HIG Widget-style circular progress ring
 * with carved recessed track and 3D hot-pink gradient arc.
 */
export function AdminWidgetRing({
  percentage,
  size = 64,
  strokeWidth = 7,
  valueLabel,
  subLabel,
  ariaLabel,
}: AdminWidgetRingProps) {
  const prefersReducedMotion = useReducedMotion();
  const gradId = useId();
  const clamped = Math.max(
    0,
    Math.min(100, Number.isFinite(percentage) ? percentage : 0)
  );

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      role="img"
      aria-label={`${ariaLabel}: ${Math.round(clamped)}%`}
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90 overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF85B8" />
            <stop offset="55%" stopColor="#FF4D94" />
            <stop offset="100%" stopColor="#D81B68" />
          </linearGradient>
        </defs>

        {/* Carved recessed outer ring track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--surface-recessed)"
          strokeWidth={strokeWidth}
        />
        {/* Subtle hairline inner rim */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--bento-border)"
          strokeWidth={1}
        />

        {/* Animated 3D Hot Pink arc */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={
            prefersReducedMotion
              ? { strokeDashoffset: targetOffset }
              : { strokeDashoffset: circumference }
          }
          animate={{ strokeDashoffset: targetOffset }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { type: "spring", stiffness: 110, damping: 20 }
          }
        />
      </svg>

      {valueLabel ? (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span
            className={`font-display font-extrabold leading-none text-on-surface tabular-nums ${
              size >= 96 ? "text-xl" : size >= 64 ? "text-[13px]" : "text-[11px]"
            }`}
          >
            {valueLabel}
          </span>
          {subLabel ? (
            <span className="mt-0.5 font-mono text-[8px] font-bold tracking-wider text-on-surface-variant uppercase">
              {subLabel}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export interface SectorSegment {
  id: number | string;
  label: string;
  amount: number;
  sharePercent: number;
}

interface AdminSectorBarProps {
  segments: SectorSegment[];
}

const SEGMENT_STYLES = [
  "linear-gradient(180deg, #FF7EB3 0%, #D81B68 100%)",
  "linear-gradient(180deg, #FF4D94 0%, #B81457 100%)",
  "linear-gradient(180deg, #A855F7 0%, #7C3AED 100%)",
  "linear-gradient(180deg, #FB7185 0%, #E11D48 100%)",
  "linear-gradient(180deg, #F472B6 0%, #DB2777 100%)",
];

/**
 * Apple HIG proportional segmented bar inside a carved recessed track.
 */
export function AdminSectorBar({ segments }: AdminSectorBarProps) {
  const prefersReducedMotion = useReducedMotion();
  if (segments.length === 0) return null;

  return (
    <div className="space-y-2.5">
      <div
        className="surface-recessed flex h-4 w-full gap-1 overflow-hidden rounded-full p-0.5"
        role="img"
        aria-label="Proportional SK budget sector allocation breakdown"
      >
        {segments.map((seg, idx) => (
          <motion.div
            key={seg.id}
            initial={
              prefersReducedMotion
                ? { width: `${seg.sharePercent}%` }
                : { width: "0%" }
            }
            animate={{ width: `${Math.max(4, seg.sharePercent)}%` }}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 120, damping: 20, delay: idx * 0.04 }
            }
            className="h-full rounded-full border border-white/20"
            style={{
              background: SEGMENT_STYLES[idx % SEGMENT_STYLES.length],
            }}
            title={`${seg.label}: ${seg.sharePercent}%`}
          />
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
        {segments.map((seg, idx) => (
          <div key={seg.id} className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{
                background: SEGMENT_STYLES[idx % SEGMENT_STYLES.length],
              }}
              aria-hidden="true"
            />
            <span className="text-[11px] font-semibold text-on-surface-variant">
              {seg.label}
            </span>
            <span className="font-mono text-[10px] font-bold text-on-surface tabular-nums">
              {seg.sharePercent}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
