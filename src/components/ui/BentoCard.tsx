"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion, type HTMLMotionProps } from "motion/react";

export interface BentoCardProps extends Omit<HTMLMotionProps<"div">, "children"> {
  children: ReactNode;
  variant?: "raised" | "tonal" | "recessed";
  shape?: "squircle" | "asymmetric";
  interactive?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
}

const PADDING_MAP = {
  none: "",
  sm: "p-3.5 sm:p-4",
  md: "p-4 sm:p-5",
  lg: "p-4 sm:p-6",
};

export function BentoCard({
  children,
  variant = "raised",
  shape = "squircle",
  interactive = false,
  padding = "md",
  className = "",
  ...props
}: BentoCardProps) {
  const prefersReducedMotion = useReducedMotion();

  const surfaceClass =
    variant === "tonal"
      ? "bg-[#261521] [[data-theme=light]_&]:bg-[#F9E8F0] border border-primary-pink/35 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.16),0_10px_22px_rgba(0,0,0,0.32)] [[data-theme=light]_&]:shadow-[inset_0_2px_1px_rgba(255,255,255,0.9),0_8px_18px_rgba(20,20,24,0.08)]"
      : variant === "recessed"
        ? "surface-recessed"
        : "surface-bento";

  const shapeClass =
    shape === "asymmetric" ? "shape-asymmetric" : "rounded-[28px]";

  return (
    <motion.div
      whileHover={
        interactive && !prefersReducedMotion ? { y: -2 } : undefined
      }
      whileTap={
        interactive && !prefersReducedMotion ? { scale: 0.99, y: 0 } : undefined
      }
      transition={{ type: "spring", stiffness: 420, damping: 28 }}
      className={`min-w-0 max-w-full ${surfaceClass} ${shapeClass} ${PADDING_MAP[padding]} ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
}
