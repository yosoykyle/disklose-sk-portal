"use client";

import { motion, useReducedMotion } from "motion/react";

export interface RecessedProgressBarProps {
  percentage: number;
  label?: string;
  valueText?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const HEIGHT_MAP = {
  sm: "h-3.5",
  md: "h-5",
  lg: "h-6",
};

export function RecessedProgressBar({
  percentage,
  label,
  valueText,
  size = "md",
  className = "",
}: RecessedProgressBarProps) {
  const prefersReducedMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, Number.isFinite(percentage) ? percentage : 0));

  return (
    <div className={`w-full ${className}`}>
      {(label || valueText) && (
        <div className="mb-2 flex items-center justify-between gap-3">
          {label ? (
            <span className="min-w-0 truncate text-xs font-semibold text-on-surface sm:text-sm">
              {label}
            </span>
          ) : (
            <span />
          )}
          {valueText && (
            <span className="shrink-0 font-mono text-[11px] font-bold tracking-wider text-primary-pink uppercase tabular-nums">
              {valueText}
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Progress"}
        className={`surface-recessed w-full overflow-hidden rounded-full p-0.5 ${HEIGHT_MAP[size]}`}
      >
        <motion.div
          initial={prefersReducedMotion ? { width: `${clamped}%` } : { width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { type: "spring", stiffness: 120, damping: 20 }
          }
          className="pill-pink-3d h-full rounded-full"
          style={{ minWidth: clamped > 0 ? "14px" : "0px" }}
        />
      </div>
    </div>
  );
}
