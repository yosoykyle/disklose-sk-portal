"use client";

import { Suspense, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { ShieldCheck } from "lucide-react";
import { ScallopLogo } from "@/components/brand/ScallopLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { SweepButton } from "@/components/ui/SweepButton";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { GlassLens } from "@/components/liquid-glass/glass-lens";
import {
  DISKLOS_GLASS_SURFACE,
  navigateWithSweep,
} from "@/lib/disklose-glass";

const NAV_ITEMS = [
  { href: "/", label: "Overview" },
  { href: "/transparency", label: "Board" },
  { href: "/budget", label: "Budget" },
  { href: "/projects", label: "Projects" },
  { href: "/programs", label: "Events" },
  { href: "/feedback", label: "Feedback" },
] as const;

function DesktopNavLinks() {
  const pathname = usePathname();

  const activeItem =
    NAV_ITEMS.find((item) =>
      item.href === "/"
        ? pathname === "/"
        : pathname === item.href || pathname.startsWith(`${item.href}/`)
    ) ?? NAV_ITEMS[0];

  return (
    <div
      role="tablist"
      aria-label="Primary navigation"
      data-glass-host=""
      className="relative isolate flex items-center gap-0.5 select-none"
    >
      <GlassLens value={activeItem.href} orientation="horizontal" />

      {NAV_ITEMS.map((item) => {
        const isActive = activeItem.href === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            role="tab"
            aria-selected={isActive}
            aria-current={isActive ? "page" : undefined}
            draggable={false}
            className={`relative whitespace-nowrap rounded-full px-2.5 py-1.5 font-mono text-[11px] font-bold tracking-wider uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink lg:px-3.5 ${
              isActive
                ? "text-white [[data-glass-traveling]_&]:text-on-surface-variant"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {isActive && (
              <span
                data-glass-highlight=""
                className="pointer-events-none absolute inset-0 rounded-full bg-[#FF4D94] [[data-glass-moving]_&]:opacity-0"
              />
            )}
            <span className="relative z-20">{item.label}</span>
          </Link>
        );
      })}
    </div>
  );
}

function DesktopNavFallback() {
  return (
    <div className="relative flex items-center gap-0.5">
      {NAV_ITEMS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="relative whitespace-nowrap rounded-full px-2.5 py-1.5 font-mono text-[11px] font-bold tracking-wider uppercase text-on-surface-variant lg:px-3.5"
        >
          {item.label}
        </Link>
      ))}
    </div>
  );
}

export function PortalHeader() {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const handleBrandClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    navigateWithSweep(router, "/", e.currentTarget, "center");
  };

  return (
    <header className="sticky top-3 z-40 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
      <GlassCard
        {...DISKLOS_GLASS_SURFACE}
        className="relative flex min-h-[60px] w-full items-center justify-between gap-3 rounded-[28px] px-3.5 py-2 sm:px-5"
      >
        {/* Brand */}
        <Link
          href="/"
          onClick={handleBrandClick}
          className="group flex min-w-0 items-center gap-2.5 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink"
        >
          <motion.div
            whileHover={
              prefersReducedMotion ? undefined : { rotate: 12, scale: 1.06 }
            }
            transition={{ type: "spring", stiffness: 360, damping: 20 }}
            className="shrink-0"
          >
            <ScallopLogo size={38} />
          </motion.div>
          <div className="min-w-0">
            <span
              translate="no"
              className="block font-display text-lg font-extrabold leading-none tracking-tight text-on-surface sm:text-xl"
            >
              di<span className="text-primary-pink">SK</span>lose
            </span>
            <span className="hidden font-mono text-[9px] font-bold tracking-[0.14em] text-on-surface-variant uppercase lg:block">
              SK Transparency Portal
            </span>
          </div>
        </Link>

        {/* Desktop Whisper-Glass Nav Track with Real WebGL2 Grabbable Liquid Glass Lens */}
        <nav
          aria-label="Primary navigation"
          className="hidden min-w-0 shrink items-center rounded-full border border-white/10 bg-black/25 p-1 md:flex [[data-theme=light]_&]:border-black/[0.06] [[data-theme=light]_&]:bg-black/[0.04]"
        >
          <Suspense fallback={<DesktopNavFallback />}>
            <DesktopNavLinks />
          </Suspense>
        </nav>

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <div className="hidden lg:inline-flex">
            <SweepButton
              href="/admin/login"
              size="sm"
              material="tinted"
              ariaLabel="SK Admin Sign In"
              icon={
                <ShieldCheck
                  className="h-3.5 w-3.5 text-primary-pink"
                  aria-hidden="true"
                />
              }
              iconPosition="start"
              className="border border-primary-pink/30 bg-[#261521] font-mono text-[11px] font-bold tracking-wider text-on-surface uppercase [[data-theme=light]_&]:border-primary-pink/20 [[data-theme=light]_&]:bg-[#F8ECF2]"
            >
              SK Admin Sign In
            </SweepButton>
          </div>
        </div>
      </GlassCard>
    </header>
  );
}
