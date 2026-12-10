"use client";

import type { MouseEvent, ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  GlassButton,
  type GlassButtonProps,
} from "@/components/liquid-glass/glass-button";
import type { SweepFrom } from "@/components/liquid-glass/glass-sweep";
import { navigateWithSweep } from "@/lib/disklose-glass";

export interface SweepButtonProps
  extends Omit<GlassButtonProps, "asChild" | "children"> {
  href: string;
  children: ReactNode;
  sweepFrom?: SweepFrom;
  ariaLabel?: string;
  target?: string;
  rel?: string;
}

export function SweepButton({
  href,
  children,
  sweepFrom = "center",
  ariaLabel,
  target,
  rel,
  ...glassProps
}: SweepButtonProps) {
  const router = useRouter();
  const isExternal = target === "_blank" || /^https?:\/\//i.test(href);

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (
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
    navigateWithSweep(router, href, e.currentTarget, sweepFrom);
  };

  return (
    <GlassButton asChild {...glassProps}>
      <Link
        href={href}
        onClick={handleClick}
        aria-label={ariaLabel}
        target={target}
        rel={rel}
        className="inline-flex items-center justify-center gap-1.5"
      >
        {children}
      </Link>
    </GlassButton>
  );
}
