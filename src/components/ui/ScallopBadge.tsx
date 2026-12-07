"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

export interface ScallopBadgeProps {
  children: ReactNode;
  size?: number;
  className?: string;
  ariaLabel?: string;
}

/**
 * 9-Lobe Scallop highlight pop badge matching the Penpot M3E shape grammar.
 */
export function ScallopBadge({
  children,
  size = 64,
  className = "",
  ariaLabel,
}: ScallopBadgeProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      whileHover={prefersReducedMotion ? undefined : { rotate: 8, scale: 1.05 }}
      transition={{ type: "spring", stiffness: 360, damping: 20 }}
      aria-label={ariaLabel}
      className={`relative inline-flex shrink-0 items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 168 168"
        fill="none"
        aria-hidden="true"
        className="absolute inset-0 drop-shadow-[0_6px_14px_rgba(255,77,148,0.28)]"
      >
        <defs>
          <linearGradient id="scallop-pink-3d" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FF78B0" />
            <stop offset="100%" stopColor="#D81B68" />
          </linearGradient>
        </defs>
        <path
          d="M84,6.72C95.76,6.72,102.48,18.48,114.24,16.8C126,15.12,136.08,26.88,139.44,38.64C142.8,50.4,156.24,57.12,157.92,68.88C159.6,80.64,151.2,90.72,152.88,102.48C154.56,114.24,144.48,126,134.4,131.04C124.32,136.08,119.28,149.52,107.52,152.88C95.76,156.24,87.36,147.84,75.6,151.2C63.84,154.56,52.08,147.84,43.68,137.76C35.28,127.68,21.84,124.32,16.8,112.56C11.76,100.8,18.48,89.04,13.44,77.28C8.4,65.52,15.12,52.08,25.2,45.36C35.28,38.64,38.64,23.52,50.4,18.48C62.16,13.44,72.24,6.72,84,6.72Z"
          fill="url(#scallop-pink-3d)"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="2.5"
        />
      </svg>
      <div className="relative z-10 flex flex-col items-center justify-center text-center font-display font-extrabold leading-none text-white">
        {children}
      </div>
    </motion.div>
  );
}
