"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { Loader2, RefreshCw, Upload } from "lucide-react";
import type {
  AdminUserDTO,
  BudgetSummaryDTO,
  DisclosureCategory,
  DisclosureDTO,
  ProgramDTO,
  ProjectDTO,
  YouthFeedbackDTO,
} from "@/lib/types";
import { AmbientBackdrop } from "@/components/brand/AmbientBackdrop";
import { ScallopLogo } from "@/components/brand/ScallopLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import {
  AdminNavRail,
  type AdminTabId,
} from "@/components/admin/AdminNavRail";
import { OverviewPanel } from "@/components/admin/panels/OverviewPanel";
import { DisclosuresPanel } from "@/components/admin/panels/DisclosuresPanel";
import { BudgetPanel } from "@/components/admin/panels/BudgetPanel";
import { ProjectsPanel } from "@/components/admin/panels/ProjectsPanel";
import { ProgramsPanel } from "@/components/admin/panels/ProgramsPanel";
import { FeedbackPanel } from "@/components/admin/panels/FeedbackPanel";

const VALID_TABS: AdminTabId[] = [
  "overview",
  "disclosures",
  "budget",
  "projects",
  "programs",
  "feedback",
];

const TAB_TITLES: Record<AdminTabId, string> = {
  overview: "SK Admin Dashboard",
  disclosures: "Public Documents & Disclosures",
  budget: "Budget & ABYIP Utilization",
  projects: "Projects & Accomplishments",
  programs: "Programs & Youth Calendar",
  feedback: "Youth Feedback Queue",
};

function formatRoleLabel(role: string): string {
  return role
    .split("_")
    .map((part) =>
      part.toUpperCase() === "SK"
        ? "SK"
        : part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()
    )
    .join(" ");
}

export function AdminDashboardClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialTabParam = searchParams.get("tab") as AdminTabId | null;
  const [activeTab, setActiveTab] = useState<AdminTabId>(
    initialTabParam && VALID_TABS.includes(initialTabParam)
      ? initialTabParam
      : "overview"
  );

  const [adminUser, setAdminUser] = useState<AdminUserDTO | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [disclosures, setDisclosures] = useState<DisclosureDTO[]>([]);
  const [budget, setBudget] = useState<BudgetSummaryDTO | null>(null);
  const [projects, setProjects] = useState<ProjectDTO[]>([]);
  const [avgProjectProgress, setAvgProjectProgress] = useState(0);
  const [programs, setPrograms] = useState<ProgramDTO[]>([]);
  const [feedback, setFeedback] = useState<YouthFeedbackDTO[]>([]);
  const [pendingFeedbackCount, setPendingFeedbackCount] = useState(0);

  const [disclosureTrigger, setDisclosureTrigger] = useState<{
    open: boolean;
    category?: DisclosureCategory;
  }>({ open: false });
  const [selectedFeedback, setSelectedFeedback] =
    useState<YouthFeedbackDTO | null>(null);

  const fetchAllData = useCallback(async () => {
    setIsLoadingData(true);
    try {
      const [discRes, budgetRes, projRes, progRes, fbRes] = await Promise.all([
        fetch("/api/disclosures?status=ALL", { credentials: "include" }),
        fetch("/api/budget?fiscalYear=2026", { credentials: "include" }),
        fetch("/api/projects", { credentials: "include" }),
        fetch("/api/programs", { credentials: "include" }),
        fetch("/api/feedback", { credentials: "include" }),
      ]);

      if (discRes.ok) {
        const data = await discRes.json();
        setDisclosures(Array.isArray(data.items) ? data.items : []);
      }
      if (budgetRes.ok) {
        const data = await budgetRes.json();
        setBudget(data);
      }
      if (projRes.ok) {
        const data = await projRes.json();
        setProjects(Array.isArray(data.items) ? data.items : []);
        setAvgProjectProgress(
          typeof data.avgProgress === "number" ? data.avgProgress : 0
        );
      }
      if (progRes.ok) {
        const data = await progRes.json();
        setPrograms(Array.isArray(data.items) ? data.items : []);
      }
      if (fbRes.ok) {
        const data = await fbRes.json();
        setFeedback(Array.isArray(data.items) ? data.items : []);
        setPendingFeedbackCount(
          typeof data.pendingCount === "number" ? data.pendingCount : 0
        );
      }
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  // Verify admin session via /api/auth/me; redirect to /admin/login if unauthenticated
  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { credentials: "include" })
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          router.replace("/admin/login");
          return;
        }
        const data = await res.json();
        if (!data?.user) {
          router.replace("/admin/login");
          return;
        }
        setAdminUser(data.user);
        setAuthChecking(false);
        await fetchAllData();
      })
      .catch(() => {
        if (active) router.replace("/admin/login");
      });

    return () => {
      active = false;
    };
  }, [router, fetchAllData]);

  const handleSelectTab = (tab: AdminTabId) => {
    setActiveTab(tab);
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", tab);
    router.replace(`/admin?${params.toString()}`, { scroll: false });
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  };

  const handleOpenNewDisclosure = (presetCategory?: DisclosureCategory) => {
    handleSelectTab("disclosures");
    setDisclosureTrigger({ open: true, category: presetCategory });
  };

  const handleQuickModerateFeedback = async (
    item: YouthFeedbackDTO,
    nextStatus: "IN_REVIEW" | "RESOLVED"
  ) => {
    const res = await fetch(`/api/feedback/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setStatusMessage(`Marked #${item.trackingCode} as ${nextStatus.toLowerCase()}.`);
      await fetchAllData();
    }
  };

  const handleOpenFeedbackModal = (item: YouthFeedbackDTO) => {
    handleSelectTab("feedback");
    setSelectedFeedback(item);
  };

  if (authChecking) {
    return (
      <main className="relative flex min-h-screen items-center justify-center px-6">
        <AmbientBackdrop />
        <div className="surface-bento flex flex-col items-center gap-4 rounded-[32px] px-10 py-9 text-center">
          <ScallopLogo size={54} />
          <div className="flex items-center gap-2 font-mono text-xs font-bold tracking-wider text-primary-pink uppercase">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Verifying SK Admin Session…</span>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-x-clip px-3.5 py-4 sm:px-6 lg:px-8 lg:py-5">
      <AmbientBackdrop />

      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-4 lg:flex-row lg:items-start lg:gap-5">
        {/* Left Tactile Nav Rail */}
        <AdminNavRail
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          counts={{
            disclosures: disclosures.length,
            budget: budget?.categories.length ?? 0,
            projects: projects.length,
            programs: programs.length,
            pendingFeedback: pendingFeedbackCount,
          }}
          adminUser={
            adminUser
              ? {
                  id: adminUser.id,
                  name: adminUser.name,
                  email: adminUser.email,
                  role: formatRoleLabel(adminUser.role),
                }
              : null
          }
          onSignOut={handleSignOut}
          isSigningOut={isSigningOut}
        />

        {/* Right Main Console Area */}
        <div className="min-w-0 flex-1 space-y-4 sm:space-y-5">
          {/* Sticky Top Status Bar (Apple HIG compact density) */}
          <header className="surface-bento sticky top-3 z-30 flex flex-col gap-3 rounded-[24px] px-4 py-3.5 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:rounded-[26px] sm:px-5 sm:py-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-xl font-extrabold tracking-tight text-on-surface sm:text-2xl">
                  {TAB_TITLES[activeTab]}
                </h1>
                <span className="surface-recessed inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-wider text-primary-pink uppercase">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-primary-pink"
                    aria-hidden="true"
                  />
                  LIVE MYSQL
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs font-medium text-on-surface-variant">
                Brgy. San Lorenzo Ruiz, City of San Pedro, Laguna
              </p>
            </div>

            <div className="flex w-fit shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={fetchAllData}
                disabled={isLoadingData}
                aria-label="Refresh live database records"
                className="pill-tactile-3d inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-on-surface-variant transition-transform hover:text-primary-pink active:translate-y-0.5 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-primary-pink"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isLoadingData ? "animate-spin text-primary-pink" : ""}`}
                  aria-hidden="true"
                />
              </button>

              <ThemeToggle />

              <motion.button
                type="button"
                whileTap={{ scale: 0.96, y: 1 }}
                onClick={() => handleOpenNewDisclosure("ABYIP")}
                className="pill-pink-3d inline-flex w-fit shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 py-2 font-display text-xs font-bold tracking-wide focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink"
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Upload Document</span>
              </motion.button>
            </div>
          </header>

          {/* Live Status Toast */}
          {statusMessage ? (
            <div
              role="status"
              aria-live="polite"
              className="surface-tile flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs font-semibold text-on-surface"
            >
              <span>{statusMessage}</span>
              <button
                type="button"
                onClick={() => setStatusMessage(null)}
                className="cursor-pointer font-mono text-[10px] font-bold text-primary-pink uppercase"
              >
                Dismiss
              </button>
            </div>
          ) : null}

          {/* Active Management Panel */}
          {activeTab === "overview" ? (
            <OverviewPanel
              disclosures={disclosures}
              budget={budget}
              projects={projects}
              avgProjectProgress={avgProjectProgress}
              programs={programs}
              feedback={feedback}
              pendingFeedbackCount={pendingFeedbackCount}
              onSelectTab={handleSelectTab}
              onOpenNewDisclosure={handleOpenNewDisclosure}
              onQuickModerateFeedback={handleQuickModerateFeedback}
              onOpenFeedbackModal={handleOpenFeedbackModal}
            />
          ) : null}

          {activeTab === "disclosures" ? (
            <DisclosuresPanel
              items={disclosures}
              onRefresh={fetchAllData}
              externalCreateTrigger={disclosureTrigger}
              onConsumeCreateTrigger={() => setDisclosureTrigger({ open: false })}
            />
          ) : null}

          {activeTab === "budget" ? (
            <BudgetPanel budget={budget} onRefresh={fetchAllData} />
          ) : null}

          {activeTab === "projects" ? (
            <ProjectsPanel
              items={projects}
              avgProgress={avgProjectProgress}
              onRefresh={fetchAllData}
            />
          ) : null}

          {activeTab === "programs" ? (
            <ProgramsPanel items={programs} onRefresh={fetchAllData} />
          ) : null}

          {activeTab === "feedback" ? (
            <FeedbackPanel
              items={feedback}
              onRefresh={fetchAllData}
              externalSelected={selectedFeedback}
              onConsumeExternalSelected={() => setSelectedFeedback(null)}
            />
          ) : null}
        </div>
      </div>
    </main>
  );
}
