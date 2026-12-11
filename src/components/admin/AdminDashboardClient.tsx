"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ExternalLink, Loader2, LogOut, RefreshCw, Upload } from "lucide-react";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
} from "@/components/liquid-glass/glass-button-group";
import { toast } from "@/components/liquid-glass/glass-toast";
import {
  DISKLOS_GLASS_SURFACE,
  navigateWithSweep,
  runWithSweep,
} from "@/lib/disklose-glass";
import { useCurrentFiscalYear } from "@/lib/use-fiscal-year";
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
  const currentFY = useCurrentFiscalYear();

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
        fetch("/api/budget", { credentials: "include" }),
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
    setIsSigningOut(false);
    fetch("/api/auth/me", { credentials: "include", cache: "no-store" })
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
        setIsSigningOut(false);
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
      setIsSigningOut(false);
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
      toast.success(`Updated #${item.trackingCode}`, {
        description: `Status changed to ${nextStatus.replace("_", " ").toLowerCase()}.`,
      });
      await fetchAllData();
    } else {
      toast.error(`Could not update #${item.trackingCode}`);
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

      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 lg:flex-row lg:items-start lg:gap-5">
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
        <div className="min-w-0 flex-1 space-y-4 sm:space-y-5 lg:flex lg:h-[calc(100dvh-1.5rem)] lg:flex-col lg:gap-4 lg:space-y-0">
          {/* Pinned Liquid Glass Command Bar (Unified 40px `md` Control Row) */}
          <header className="w-full shrink-0">
            <GlassCard
              {...DISKLOS_GLASS_SURFACE}
              className="relative flex flex-col gap-3 rounded-[28px] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5"
            >
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <h1 className="truncate font-display text-lg font-extrabold tracking-tight text-on-surface sm:text-xl xl:text-2xl">
                  {TAB_TITLES[activeTab]}
                </h1>
                <span className="surface-recessed inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[9.5px] font-bold tracking-wider text-primary-pink uppercase">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-primary-pink"
                    aria-hidden="true"
                  />
                  FY {budget?.fiscalYear ?? currentFY}
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs font-medium text-on-surface-variant">
                Brgy. San Lorenzo Ruiz, City of San Pedro, Laguna
              </p>
            </div>

            <div className="flex w-full shrink-0 items-center justify-between gap-2.5 sm:w-auto sm:justify-end">
              <GlassButtonGroup
                size="md"
                aria-label="Admin dashboard controls"
                className="border border-white/12 bg-surface-high text-on-surface [[data-theme=light]_&]:border-black/10"
              >
                <GlassButtonGroupItem
                  reveal="Refresh"
                  onClick={(e) => {
                    void runWithSweep(e.currentTarget, () =>
                      fetchAllData().then(() =>
                        toast.info("Records refreshed", {
                          description: "Synced with live transparency database.",
                        })
                      )
                    );
                  }}
                  disabled={isLoadingData}
                >
                  <RefreshCw
                    className={`h-4 w-4 ${isLoadingData ? "animate-spin text-primary-pink" : ""}`}
                    aria-hidden="true"
                  />
                </GlassButtonGroupItem>
                <GlassButtonGroupSeparator />
                <GlassButtonGroupItem asChild>
                  <Link
                    href="/"
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      navigateWithSweep(router, "/", e.currentTarget, "center");
                    }}
                    aria-label="Open Public Portal"
                  >
                    <ExternalLink className="h-4 w-4 text-primary-pink" aria-hidden="true" />
                  </Link>
                </GlassButtonGroupItem>
                <GlassButtonGroupSeparator className="lg:hidden" />
                <GlassButtonGroupItem
                  reveal="Sign Out"
                  aria-label="Sign Out"
                  onClick={handleSignOut}
                  disabled={isSigningOut}
                  className="lg:hidden"
                >
                  <LogOut className="h-4 w-4 text-primary-pink" aria-hidden="true" />
                </GlassButtonGroupItem>
              </GlassButtonGroup>

              <div className="flex items-center gap-2.5">
                <ThemeToggle />

                <GlassButton
                  size="md"
                  material="tinted"
                  icon={<Upload className="h-4 w-4" aria-hidden="true" />}
                  iconPosition="start"
                  onClick={() => handleOpenNewDisclosure("ABYIP")}
                  className="bg-[#FF4D94] font-display text-xs font-bold tracking-wide text-white"
                >
                  <span className="xl:hidden">Upload</span>
                  <span className="hidden xl:inline">Upload Document</span>
                </GlassButton>
              </div>
            </div>
            </GlassCard>
          </header>

          {/* Active Management Panel (Dedicated Scroll Pane Below Command Bar on Desktop) */}
          <div className="min-h-0 flex-1 overflow-x-hidden lg:overflow-y-auto lg:pr-1 lg:pb-6">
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
      </div>
    </main>
  );
}
