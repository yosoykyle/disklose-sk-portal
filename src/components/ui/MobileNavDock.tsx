"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  FileCheck2,
  FolderKanban,
  Home,
  MessageSquareHeart,
  PieChart,
} from "lucide-react";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { GlassLens } from "@/components/liquid-glass/glass-lens";
import { DISKLOS_GLASS_SURFACE } from "@/lib/disklose-glass";

const DOCK_ITEMS = [
  { href: "/", label: "Overview", icon: Home },
  { href: "/transparency", label: "Board", icon: FileCheck2 },
  { href: "/budget", label: "Budget", icon: PieChart },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/programs", label: "Events", icon: CalendarDays },
  { href: "/feedback", label: "Feedback", icon: MessageSquareHeart },
] as const;

function MobileDockLinks() {
  const pathname = usePathname();

  const activeItem =
    DOCK_ITEMS.find((item) =>
      item.href === "/"
        ? pathname === "/" || pathname === ""
        : pathname === item.href || pathname.startsWith(`${item.href}/`)
    ) ?? null;

  return (
    <div
      role="tablist"
      aria-label="Mobile navigation"
      data-glass-host=""
      className="relative isolate flex w-full items-center justify-between gap-0.5 select-none"
    >
      <GlassLens value={activeItem?.href ?? null} orientation="horizontal" />

      {DOCK_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activeItem?.href === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            role="tab"
            aria-selected={isActive}
            aria-current={isActive ? "page" : undefined}
            draggable={false}
            className={`relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-0.5 py-2 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink touch-manipulation ${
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
            <Icon className="relative z-20 h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="relative z-20 w-full truncate font-mono text-[8.5px] font-bold tracking-[0.03em] uppercase">
              {item.label}
            </span>
          </Link>
        );
      })}
    </div>
  );
}

function MobileDockFallback() {
  return (
    <div className="relative flex w-full items-center justify-between gap-0.5">
      {DOCK_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className="relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-0.5 py-2 text-center text-on-surface-variant"
          >
            <Icon
              className="relative z-10 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span className="relative z-10 w-full truncate font-mono text-[8.5px] font-bold tracking-[0.03em] uppercase">
              {item.label}
            </span>
          </Link>
        );
      })}
    </div>
  );
}

export function MobileNavDock() {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 px-2.5 md:hidden"
    >
      <GlassCard
        {...DISKLOS_GLASS_SURFACE}
        className="mx-auto flex max-w-md items-center rounded-full p-1"
      >
        <Suspense fallback={<MobileDockFallback />}>
          <MobileDockLinks />
        </Suspense>
      </GlassCard>
    </nav>
  );
}
