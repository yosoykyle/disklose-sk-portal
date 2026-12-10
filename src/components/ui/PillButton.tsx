"use client";

import type { MouseEvent, ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import {
  DISKLOS_SECONDARY_BTN_CLASS,
  navigateWithSweep,
} from "@/lib/disklose-glass";

export interface PillButtonProps {
  children: ReactNode;
  variant?: "pink" | "tactile" | "recessed";
  size?: "sm" | "md" | "lg";
  material?: "clear" | "tinted";
  href?: string;
  sweep?: boolean;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  active?: boolean;
  className?: string;
  ariaLabel?: string;
  target?: string;
  rel?: string;
}

export function PillButton({
  children,
  variant = "pink",
  size = "md",
  material,
  href,
  sweep = true,
  onClick,
  type = "button",
  disabled = false,
  active = false,
  className = "",
  ariaLabel,
  target,
  rel,
}: PillButtonProps) {
  const router = useRouter();
  const resolvedVariant = active ? "pink" : variant;
  const resolvedMaterial =
    material ?? (resolvedVariant === "recessed" ? "clear" : "tinted");

  const variantClass =
    resolvedVariant === "pink"
      ? "bg-[#FF4D94] text-white"
      : resolvedVariant === "recessed"
        ? "text-on-surface"
        : DISKLOS_SECONDARY_BTN_CLASS;

  const combinedClass = `font-mono font-bold tracking-wider uppercase select-none touch-manipulation ${variantClass} ${className}`.trim();

  if (href && !disabled) {
    const isExternal = target === "_blank" || /^https?:\/\//i.test(href);
    const handleLinkClick = (e: MouseEvent<HTMLAnchorElement>) => {
      if (
        !sweep ||
        isExternal ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        e.button !== 0
      ) {
        return;
      }
      e.preventDefault();
      navigateWithSweep(router, href, e.currentTarget, "center");
    };

    return (
      <GlassButton
        asChild
        size={size}
        material={resolvedMaterial}
        className={combinedClass}
      >
        <Link
          href={href}
          onClick={handleLinkClick}
          aria-label={ariaLabel}
          target={target}
          rel={rel}
          className="inline-flex items-center justify-center gap-2"
        >
          {children}
        </Link>
      </GlassButton>
    );
  }

  return (
    <GlassButton
      type={type}
      size={size}
      material={resolvedMaterial}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      className={combinedClass}
    >
      <span className="inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </GlassButton>
  );
}
