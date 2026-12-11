"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  LayoutDashboard,
  FileText,
  PieChart,
  FolderKanban,
  CalendarDays,
  MessageSquareHeart,
  ExternalLink,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { ScallopLogo } from "@/components/brand/ScallopLogo";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { GlassLens } from "@/components/liquid-glass/glass-lens";
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
} from "@/components/liquid-glass/glass-button-group";
import {
  DISKLOS_GLASS_SURFACE,
  navigateWithSweep,
} from "@/lib/disklose-glass";

export type AdminTabId =
  | "overview"
  | "disclosures"
  | "budget"
  | "projects"
  | "programs"
  | "feedback";

export interface AdminNavCounts {
  disclosures: number;
  budget: number;
  projects: number;
  programs: number;
  pendingFeedback: number;
}

export interface AdminSessionUser {
  id: number | string;
  name: string;
  email: string;
  role: string;
}

interface AdminNavRailProps {
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  counts: AdminNavCounts;
  adminUser: AdminSessionUser | null;
  onSignOut: () => void;
  isSigningOut?: boolean;
}

const NAV_ITEMS: Array<{
  id: AdminTabId;
  label: string;
  shortLabel: string;
  icon: typeof LayoutDashboard;
  countKey?: keyof AdminNavCounts;
}> = [
  {
    id: "overview",
    label: "Dashboard Overview",
    shortLabel: "Overview",
    icon: LayoutDashboard,
  },
  {
    id: "disclosures",
    label: "Public Documents",
    shortLabel: "Docs",
    icon: FileText,
    countKey: "disclosures",
  },
  {
    id: "budget",
    label: "Budget & ABYIP",
    shortLabel: "Budget",
    icon: PieChart,
    countKey: "budget",
  },
  {
    id: "projects",
    label: "Projects & Reports",
    shortLabel: "Projects",
    icon: FolderKanban,
    countKey: "projects",
  },
  {
    id: "programs",
    label: "Programs & Notices",
    shortLabel: "Events",
    icon: CalendarDays,
    countKey: "programs",
  },
  {
    id: "feedback",
    label: "Feedback Queue",
    shortLabel: "Feedback",
    icon: MessageSquareHeart,
    countKey: "pendingFeedback",
  },
];

export function AdminNavRail({
  activeTab,
  onSelectTab,
  counts,
  adminUser,
  onSignOut,
  isSigningOut = false,
}: AdminNavRailProps) {
  const router = useRouter();
  return (
    <>
      {/* Desktop Full-Height Sticky Control Sidebar with Real Vertical GlassLens */}
      <aside
        aria-label="SK Admin Navigation"
        className="hidden lg:sticky lg:top-3 lg:block lg:h-[calc(100dvh-1.5rem)] lg:w-[256px] lg:shrink-0"
      >
        <GlassCard
          {...DISKLOS_GLASS_SURFACE}
          className="relative flex h-full w-full flex-col justify-between rounded-[26px] p-4"
        >
        <div className="flex min-h-0 flex-1 flex-col gap-5">
          {/* Brand Header */}
          <div className="flex items-center gap-2.5 px-1 pt-0.5">
            <motion.div
              whileHover={{ rotate: 12, scale: 1.05 }}
              transition={{ type: "spring", stiffness: 360, damping: 22 }}
              className="shrink-0"
            >
              <ScallopLogo size={34} />
            </motion.div>
            <div className="min-w-0">
              <p
                translate="no"
                className="font-display text-lg font-extrabold leading-tight tracking-tight text-on-surface"
              >
                di<span className="text-primary-pink">SK</span>lose
              </p>
              <p className="truncate font-mono text-[9px] font-bold tracking-[0.14em] text-primary-pink uppercase">
                SK CONTROL CENTER
              </p>
            </div>
          </div>

          {/* Vertical Grabbable Liquid Glass Lens Nav */}
          <nav className="min-h-0 flex-1 overflow-visible py-0.5">
            <div
              role="tablist"
              aria-orientation="vertical"
              aria-label="Admin sections"
              data-glass-host=""
              className="relative isolate flex flex-col gap-1 select-none"
            >
              <GlassLens value={activeTab} orientation="vertical" />

              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                const badgeCount = item.countKey
                  ? counts[item.countKey]
                  : undefined;

                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSelectTab(item.id)}
                    className={`relative flex w-full cursor-pointer items-center justify-between gap-2 rounded-[14px] px-3 py-2.5 text-left text-[13px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink ${
                      isActive
                        ? "text-white [[data-glass-traveling]_&]:text-on-surface-variant"
                        : "text-on-surface-variant hover:text-on-surface"
                    }`}
                  >
                    {isActive && (
                      <span
                        data-glass-highlight=""
                        className="pointer-events-none absolute inset-0 rounded-[14px] bg-[#FF4D94] [[data-glass-moving]_&]:opacity-0"
                        aria-hidden="true"
                      />
                    )}

                    <span className="relative z-20 flex min-w-0 items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </span>

                    {badgeCount !== undefined ? (
                      <span
                        className={`relative z-20 rounded-full px-1.5 py-0.5 font-mono text-[9.5px] font-bold tabular-nums ${
                          isActive
                            ? "bg-white/20 text-white"
                            : item.id === "feedback" && badgeCount > 0
                              ? "bg-primary-pink/20 text-primary-pink"
                              : "bg-surface-recessed text-on-surface-variant"
                        }`}
                      >
                        {badgeCount}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </nav>
        </div>

        {/* Role-Based Access Recessed Card + Unified GlassButtonGroup */}
        <div className="space-y-3 border-t border-white/10 pt-3.5 [[data-theme=light]_&]:border-black/10">
          <div className="surface-recessed rounded-[16px] p-3">
            <div className="flex items-center gap-1.5 text-primary-pink">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="font-mono text-[8.5px] font-bold tracking-[0.14em] uppercase">
                ROLE-BASED ACCESS
              </span>
            </div>
            <p className="mt-1.5 truncate font-display text-[13px] font-bold text-on-surface">
              {adminUser?.name ?? "Danielle Garcia"}
            </p>
            <p className="truncate text-[11px] font-medium text-on-surface-variant">
              {adminUser?.role ?? "SK Chairperson"}
            </p>
          </div>

          <div className="flex justify-center">
            <GlassButtonGroup
              size="sm"
              aria-label="Admin session actions"
              className="border border-white/12 bg-surface-high text-on-surface [[data-theme=light]_&]:border-black/10"
            >
              <GlassButtonGroupItem asChild>
                <Link
                  href="/"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    navigateWithSweep(router, "/", e.currentTarget, "center");
                  }}
                  className="inline-flex items-center gap-1.5"
                >
                  <ExternalLink
                    className="h-3.5 w-3.5 text-primary-pink"
                    aria-hidden="true"
                  />
                  <span>Portal</span>
                </Link>
              </GlassButtonGroupItem>
              <GlassButtonGroupSeparator />
              <GlassButtonGroupItem
                onClick={onSignOut}
                disabled={isSigningOut}
                reveal="Sign Out"
              >
                <LogOut
                  className="h-3.5 w-3.5 text-primary-pink"
                  aria-hidden="true"
                />
              </GlassButtonGroupItem>
            </GlassButtonGroup>
          </div>
        </div>
        </GlassCard>
      </aside>

      {/* Mobile / Tablet Floating Bottom Liquid Glass Dock — matches Public MobileNavDock */}
      <nav
        aria-label="SK Admin Mobile Navigation"
        className="fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 px-2.5 lg:hidden"
      >
        <GlassCard
          {...DISKLOS_GLASS_SURFACE}
          className="mx-auto flex max-w-lg items-center rounded-full p-1"
        >
          <div
            role="tablist"
            aria-label="Admin sections"
            data-glass-host=""
            className="relative isolate flex w-full items-center justify-between gap-0.5 select-none"
          >
            <GlassLens value={activeTab} orientation="horizontal" />
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectTab(item.id)}
                  className={`relative flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full px-0.5 py-2 text-center touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink ${
                    isActive
                      ? "text-white [[data-glass-traveling]_&]:text-on-surface-variant"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {isActive && (
                    <span
                      data-glass-highlight=""
                      className="pointer-events-none absolute inset-0 rounded-full bg-[#FF4D94] [[data-glass-moving]_&]:opacity-0"
                      aria-hidden="true"
                    />
                  )}
                  <Icon className="relative z-20 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="relative z-20 w-full truncate font-mono text-[8.5px] font-bold tracking-[0.03em] uppercase">
                    {item.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </GlassCard>
      </nav>
    </>
  );
}
