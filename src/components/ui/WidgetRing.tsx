"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";

export interface WidgetRingProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  className?: string;
  ariaLabel?: string;
}

/**
 * Apple HIG-inspired precision SVG circular gauge styled with
 * diSKlose 2.5D recessed track and 3D Hot Pink gradient arc.
 */
export function WidgetRing({
  percentage,
  size = 88,
  strokeWidth = 8,
  label,
  sublabel,
  className = "",
  ariaLabel,
}: WidgetRingProps) {
  const prefersReducedMotion = useReducedMotion();
  const gradId = useId();
  const clamped = Math.max(
    0,
    Math.min(100, Number.isFinite(percentage) ? percentage : 0)
  );

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference * (1 - clamped / 100);

  return (
    <div
      role="img"
      aria-label={ariaLabel ?? `${Math.round(clamped)}%`}
      className={`relative inline-flex shrink-0 items-center justify-center select-none ${className}`}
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
            <stop offset="0%" stopColor="#FF78B0" />
            <stop offset="55%" stopColor="#FF4D94" />
            <stop offset="100%" stopColor="#D81B68" />
          </linearGradient>
        </defs>

        {/* Recessed Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--surface-recessed)"
          strokeWidth={strokeWidth}
        />
        {/* Subtle Track Rim Highlight */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--bento-border)"
          strokeWidth={1}
        />

        {/* Animated 3D Hot Pink Arc */}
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
          style={{
            filter: "drop-shadow(0 2px 6px rgba(255, 77, 148, 0.35))",
          }}
        />
      </svg>

      {(label || sublabel) && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center leading-none">
          {label && (
            <span
              className="font-display font-extrabold tracking-tight text-on-surface tabular-nums"
              style={{
                fontSize: size >= 100 ? "1.35rem" : size >= 70 ? "1.05rem" : "0.75rem",
              }}
            >
              {label}
            </span>
          )}
          {sublabel && (
            <span className="mt-0.5 font-mono text-[8px] font-bold tracking-[0.14em] text-on-surface-variant uppercase">
              {sublabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
