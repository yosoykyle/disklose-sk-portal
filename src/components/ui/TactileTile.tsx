"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion, type HTMLMotionProps } from "motion/react";

export interface TactileTileProps extends Omit<HTMLMotionProps<"div">, "children"> {
  children: ReactNode;
  variant?: "elevated" | "recessed" | "tonal";
  interactive?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
}

const PADDING_MAP = {
  none: "",
  sm: "p-3 sm:p-3.5",
  md: "p-3.5 sm:p-4",
  lg: "p-4 sm:p-5",
};

export function TactileTile({
  children,
  variant = "elevated",
  interactive = false,
  padding = "md",
  className = "",
  ...props
}: TactileTileProps) {
  const prefersReducedMotion = useReducedMotion();

  const surfaceClass =
    variant === "recessed"
      ? "surface-recessed"
      : variant === "tonal"
        ? "bg-primary-container border border-primary-pink/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.18)]"
        : "surface-tile";

  return (
    <motion.div
      whileHover={
        interactive && !prefersReducedMotion ? { y: -2 } : undefined
      }
      whileTap={
        interactive && !prefersReducedMotion ? { scale: 0.985, y: 1 } : undefined
      }
      transition={{ type: "spring", stiffness: 450, damping: 28 }}
      className={`min-w-0 max-w-full ${surfaceClass} rounded-[22px] ${PADDING_MAP[padding]} ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
}
