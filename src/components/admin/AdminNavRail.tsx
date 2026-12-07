"use client";

import Link from "next/link";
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
    shortLabel: "Programs",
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
  return (
    <>
      {/* Desktop Tactile Nav Rail (1:1 Penpot 06 SK Admin Dashboard: w=232, r=22) */}
      <aside
        aria-label="SK Admin Navigation"
        className="surface-bento hidden lg:flex lg:w-[232px] lg:shrink-0 lg:flex-col lg:justify-between lg:rounded-[22px] lg:p-3.5 lg:sticky lg:top-24 lg:self-start lg:max-h-[calc(100vh-7rem)]"
      >
        <div className="space-y-5">
          {/* Brand Header (1:1 Penpot: 30px scallop + diSKlose + ADMIN PORTAL) */}
          <div className="flex items-center gap-2.5 px-1 pt-0.5">
            <motion.div
              whileHover={{ rotate: 12, scale: 1.05 }}
              transition={{ type: "spring", stiffness: 360, damping: 22 }}
              className="shrink-0"
            >
              <ScallopLogo size={32} />
            </motion.div>
            <div className="min-w-0">
              <p
                translate="no"
                className="font-display text-lg font-extrabold leading-tight tracking-tight text-on-surface"
              >
                diSKlose
              </p>
              <p className="truncate font-mono text-[9px] font-bold tracking-[0.14em] text-primary-pink uppercase">
                ADMIN PORTAL
              </p>
            </div>
          </div>

          {/* Nav Items (1:1 Penpot: r=13 active squircle pill) */}
          <nav className="space-y-1">
            <ul className="space-y-1" role="tablist" aria-orientation="vertical">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                const badgeCount = item.countKey ? counts[item.countKey] : undefined;

                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => onSelectTab(item.id)}
                      className={`relative flex w-full cursor-pointer items-center justify-between gap-2 rounded-[13px] px-3 py-2.5 text-left text-[12.5px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink ${
                        isActive
                          ? "text-white"
                          : "text-on-surface-variant hover:text-on-surface"
                      }`}
                    >
                      {isActive ? (
                        <motion.span
                          layoutId="admin-nav-active-pill"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          className="pill-pink-3d absolute inset-0 rounded-[13px]"
                          aria-hidden="true"
                        />
                      ) : null}

                      <span className="relative z-10 flex min-w-0 items-center gap-2.5">
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="truncate">{item.label}</span>
                      </span>

                      {badgeCount !== undefined ? (
                        <span
                          className={`relative z-10 rounded-full px-1.5 py-0.5 font-mono text-[9.5px] font-bold tabular-nums ${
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
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        {/* Role-Based Access Recessed Card (1:1 Penpot: r=16 recessed well) */}
        <div className="space-y-2.5 pt-4">
          <div className="surface-recessed rounded-[16px] p-3.5">
            <div className="flex items-center gap-1.5 text-primary-pink">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="font-mono text-[8.5px] font-bold tracking-[0.14em] uppercase">
                ROLE-BASED ACCESS
              </span>
            </div>
            <p className="mt-2 truncate font-display text-[13px] font-bold text-on-surface">
              {adminUser?.name ?? "Danielle Garcia"}
            </p>
            <p className="truncate text-[11px] font-medium text-on-surface-variant">
              {adminUser?.role ?? "SK Chairperson"}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/"
              className="pill-tactile-3d inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2 font-mono text-[10px] font-bold tracking-wider uppercase transition-transform hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink"
            >
              <ExternalLink className="h-3.5 w-3.5 text-primary-pink" aria-hidden="true" />
              <span>Portal</span>
            </Link>

            <button
              type="button"
              onClick={onSignOut}
              disabled={isSigningOut}
              className="pill-tactile-3d inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 py-2 font-mono text-[10px] font-bold tracking-wider uppercase transition-transform hover:-translate-y-0.5 active:translate-y-0.5 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink"
            >
              <LogOut className="h-3.5 w-3.5 text-primary-pink" aria-hidden="true" />
              <span>{isSigningOut ? "…" : "Sign Out"}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile / Tablet Compact Tactile Nav Dock */}
      <nav
        aria-label="SK Admin Mobile Navigation"
        className="surface-bento lg:hidden rounded-[22px] p-1.5"
      >
        <div className="surface-recessed flex gap-1 overflow-x-auto rounded-[16px] p-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`inline-flex w-fit shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 font-mono text-[10px] font-bold tracking-wider uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink ${
                  isActive
                    ? "pill-pink-3d text-white"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
