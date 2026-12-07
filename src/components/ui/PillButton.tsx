"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";

export interface PillButtonProps {
  children: ReactNode;
  variant?: "pink" | "tactile" | "recessed";
  size?: "sm" | "md" | "lg";
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  active?: boolean;
  className?: string;
  ariaLabel?: string;
  target?: string;
  rel?: string;
}

const SIZE_MAP = {
  sm: "px-3.5 py-1.5 text-[11px] gap-1.5",
  md: "px-5 py-2.5 text-xs gap-2",
  lg: "px-6 py-3 text-xs sm:text-sm gap-2.5",
};

export function PillButton({
  children,
  variant = "pink",
  size = "md",
  href,
  onClick,
  type = "button",
  disabled = false,
  active = false,
  className = "",
  ariaLabel,
  target,
  rel,
}: PillButtonProps) {
  const prefersReducedMotion = useReducedMotion();

  const resolvedVariant = active ? "pink" : variant;
  const variantClass =
    resolvedVariant === "pink"
      ? "pill-pink-3d text-white"
      : resolvedVariant === "recessed"
        ? "surface-recessed text-on-surface-variant hover:text-on-surface"
        : "pill-tactile-3d text-on-surface";

  const baseClass = `inline-flex items-center justify-center rounded-full font-mono font-bold tracking-wider uppercase select-none transition-[opacity,color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink touch-manipulation ${SIZE_MAP[size]} ${variantClass} ${
    disabled ? "opacity-55 cursor-not-allowed" : "cursor-pointer"
  } ${className}`;

  if (href && !disabled) {
    return (
      <motion.div
        whileHover={prefersReducedMotion ? undefined : { y: -1 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.96, y: 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className="inline-flex"
      >
        <Link
          href={href}
          aria-label={ariaLabel}
          target={target}
          rel={rel}
          className={baseClass}
        >
          {children}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      whileHover={disabled || prefersReducedMotion ? undefined : { y: -1 }}
      whileTap={disabled || prefersReducedMotion ? undefined : { scale: 0.96, y: 1 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className={baseClass}
    >
      {children}
    </motion.button>
  );
}
