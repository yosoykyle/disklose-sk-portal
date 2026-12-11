"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  FileText,
  Lock,
  MessageSquareHeart,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import {
  BentoCard,
  RecessedProgressBar,
  TactileTile,
  WidgetRing,
} from "@/components/ui";
import { SweepButton } from "@/components/ui/SweepButton";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import {
  DISKLOS_GLASS_SURFACE,
  DISKLOS_SECONDARY_BTN_CLASS,
  runWithSweep,
} from "@/lib/disklose-glass";
import { useCurrentFiscalYear } from "@/lib/use-fiscal-year";
import {
  calcPercent,
  fetchBudget,
  fetchDisclosures,
  fetchFeedback,
  fetchPrograms,
  fetchProjects,
  formatDate,
  formatPHP,
  type PublicBudgetSummary,
  type PublicDisclosure,
  type PublicFeedbackItem,
  type PublicProgram,
  type PublicProject,
} from "@/components/public/api";

interface LandingData {
  budget: PublicBudgetSummary | null;
  disclosures: PublicDisclosure[];
  projects: PublicProject[];
  programs: PublicProgram[];
  feedback: PublicFeedbackItem[];
}

function parseMonthDay(dateStr?: string | null): { month: string; day: string } {
  if (!dateStr) return { month: "TBA", day: "--" };
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return { month: "TBA", day: "--" };
  const month = new Intl.DateTimeFormat("en-US", { month: "short" })
    .format(d)
    .toUpperCase();
  const day = String(d.getDate()).padStart(2, "0");
  return { month, day };
}

export function LandingView() {
  const [data, setData] = useState<LandingData>({
    budget: null,
    disclosures: [],
    projects: [],
    programs: [],
    feedback: [],
  });
  const [loading, setLoading] = useState(true);
  const [fetchFailed, setFetchFailed] = useState(false);
  const [boardLang, setBoardLang] = useState<"en" | "fil">("en");
  const [activeSectorIdx, setActiveSectorIdx] = useState(0);

  const loadLandingData = useCallback(async () => {
    setLoading(true);
    const [budgetRes, discRes, projRes, progRes, fbRes] =
      await Promise.allSettled([
        fetchBudget(),
        fetchDisclosures(),
        fetchProjects(),
        fetchPrograms(),
        fetchFeedback(),
      ]);
    const allRejected = [budgetRes, discRes, projRes, progRes, fbRes].every(
      (r) => r.status === "rejected"
    );
    setFetchFailed(allRejected);
    setData({
      budget: budgetRes.status === "fulfilled" ? budgetRes.value : null,
      disclosures: discRes.status === "fulfilled" ? discRes.value : [],
      projects: projRes.status === "fulfilled" ? projRes.value : [],
      programs: progRes.status === "fulfilled" ? progRes.value : [],
      feedback: fbRes.status === "fulfilled" ? fbRes.value : [],
    });
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadLandingData();
  }, [loadLandingData]);

  const currentFY = useCurrentFiscalYear();
  const activeFY = data.budget?.fiscalYear ?? currentFY;
  const totalBudget = data.budget?.totalAllocated ?? 0;
  const utilRate = data.budget?.utilizationRate ?? 0;
  const categories = data.budget?.categories.slice(0, 4) ?? [];

  const featuredDisclosure =
    data.disclosures.find((d) => d.isFeatured) ?? data.disclosures[0] ?? null;
  const featuredProgram =
    data.programs.find((p) => p.isFeatured) ?? data.programs[0] ?? null;
  const featuredProgramDate = parseMonthDay(featuredProgram?.eventDate);
  const topDisclosures = data.disclosures.slice(0, 2);
  const topProjects = data.projects.slice(0, 2);
  const topPrograms = data.programs.slice(0, 2);
  const latestFeedback = data.feedback[0] ?? null;

  const avgProgress =
    data.projects.length > 0
      ? Math.round(
          data.projects.reduce((acc, item) => acc + item.progress, 0) /
            data.projects.length
        )
      : 0;

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* TOP HERO BENTO */}
      <section className="grid gap-4 lg:grid-cols-12 lg:items-stretch">
        {/* Hero Left — 7 cols */}
        <GlassCard
          {...DISKLOS_GLASS_SURFACE}
          className="relative flex min-w-0 flex-col justify-between gap-6 overflow-hidden rounded-[28px] p-4 sm:p-6 lg:col-span-7"
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="surface-recessed rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-[0.14em] text-primary-pink uppercase">
                SANGGUNIANG KABATAAN • BRGY. SAN LORENZO RUIZ, SAN PEDRO
              </span>
            </div>

            <h1 className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-balance text-on-surface sm:text-5xl">
              Public Records &amp;{" "}
              <span className="text-primary-pink">Youth Governance.</span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-on-surface-variant sm:text-[15px]">
              Official CBYDP and ABYIP disclosures, FY {activeFY} 10% SK Fund utilization,
              ongoing barangay youth projects, and Katipunan ng Kabataan announcements.
            </p>
          </div>

          <div className="space-y-5">
            <div className="flex flex-nowrap items-center gap-2 sm:flex-wrap sm:gap-3">
              <SweepButton
                href="/transparency"
                size="md"
                material="tinted"
                ariaLabel="Open Transparency Board"
                icon={<ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />}
                className="h-11 shrink-0 whitespace-nowrap bg-[#FF4D94] px-3.5 font-mono text-[11px] font-bold tracking-wider text-white uppercase sm:h-11 sm:px-5 sm:text-xs xl:h-12 xl:px-6 xl:text-sm"
              >
                <span className="sm:hidden">Open Board</span>
                <span className="hidden sm:inline">Open Transparency Board</span>
              </SweepButton>

              <SweepButton
                href="/feedback"
                size="md"
                material="tinted"
                ariaLabel="Submit Youth Feedback"
                icon={
                  <MessageSquareHeart
                    className="h-3.5 w-3.5 text-primary-pink sm:h-4 sm:w-4"
                    aria-hidden="true"
                  />
                }
                iconPosition="start"
                className={`${DISKLOS_SECONDARY_BTN_CLASS} h-11 shrink-0 whitespace-nowrap px-3.5 font-mono text-[11px] font-bold tracking-wider uppercase sm:h-11 sm:px-5 sm:text-xs xl:h-12 xl:px-6 xl:text-sm`}
              >
                <span className="sm:hidden">Youth Feedback</span>
                <span className="hidden sm:inline">Submit Youth Feedback</span>
              </SweepButton>
            </div>

            {/* 3 Live System Counters */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              <TactileTile variant="recessed" padding="sm">
                <p className="font-mono text-[10px] font-bold tracking-[0.12em] text-on-surface-variant uppercase">
                  PUBLIC FILINGS
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-on-surface tabular-nums">
                  {loading ? "…" : fetchFailed ? "—" : data.disclosures.length}
                </p>
                <p className="mt-0.5 text-[11px] text-on-surface-variant">
                  CBYDP, ABYIP &amp; Resolutions
                </p>
              </TactileTile>

              <TactileTile variant="recessed" padding="sm">
                <p className="font-mono text-[10px] font-bold tracking-[0.12em] text-on-surface-variant uppercase">
                  ACTIVE PROJECTS
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-primary-pink tabular-nums">
                  {loading ? "…" : fetchFailed ? "—" : data.projects.length}
                </p>
                <p className="mt-0.5 text-[11px] text-on-surface-variant">
                  FY {activeFY} Barangay Works
                </p>
              </TactileTile>

              <TactileTile variant="recessed" padding="sm">
                <p className="font-mono text-[10px] font-bold tracking-[0.12em] text-on-surface-variant uppercase">
                  UPCOMING EVENTS
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-on-surface tabular-nums">
                  {loading ? "…" : fetchFailed ? "—" : data.programs.length}
                </p>
                <p className="mt-0.5 text-[11px] text-on-surface-variant">
                  KK Assemblies &amp; Programs
                </p>
              </TactileTile>
            </div>
          </div>
        </GlassCard>

        {/* Hero Right — 5 cols */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {/* SK FUND UTILIZATION */}
          <GlassCard
            {...DISKLOS_GLASS_SURFACE}
            className="relative space-y-4 rounded-[28px] p-4 sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-primary-pink uppercase">
                {activeFY} SK FUND UTILIZATION
              </p>
              <span className="surface-recessed rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-on-surface-variant uppercase">
                FY {activeFY}
              </span>
            </div>

            <div className="flex items-center gap-5">
              <WidgetRing
                percentage={loading || !data.budget ? 0 : utilRate}
                size={104}
                strokeWidth={9}
                label={loading ? "…" : !data.budget ? "—" : `${utilRate}%`}
                sublabel="UTILIZED"
                ariaLabel={`${utilRate}% of ${activeFY} SK Fund utilized`}
              />

              <div className="min-w-0 flex-1 space-y-2.5">
                <div>
                  <p className="font-mono text-[10px] font-bold tracking-[0.12em] text-on-surface-variant uppercase">
                    ANNUAL 10% ALLOCATION
                  </p>
                  <p className="mt-0.5 font-display text-2xl font-extrabold tracking-tight text-on-surface tabular-nums">
                    {loading
                      ? "Loading…"
                      : !data.budget
                        ? "—"
                        : formatPHP(totalBudget)}
                  </p>
                </div>

                {categories.length > 0 ? (
                  <div className="space-y-1.5 border-t border-white/10 pt-2 [[data-theme=light]_&]:border-black/10">
                    {categories.map((cat) => {
                      const share = calcPercent(cat.allocated, totalBudget);
                      return (
                        <div key={cat.id} className="space-y-0.5">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="truncate font-medium text-on-surface-variant">
                              {cat.name}
                            </span>
                            <span className="font-mono font-bold text-on-surface tabular-nums">
                              {share}%
                            </span>
                          </div>
                          <RecessedProgressBar percentage={share} size="sm" />
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="border-t border-white/10 pt-2 text-xs text-on-surface-variant [[data-theme=light]_&]:border-black/10">
                    {loading
                      ? "Loading sector allocations…"
                      : fetchFailed
                        ? "Budget service temporarily unavailable."
                        : `No FY ${activeFY} budget allocations posted yet.`}
                  </p>
                )}
              </div>
            </div>
          </GlassCard>

          {/* 2 Side-by-Side Featured Cards — 100% Admin/DB Controlled */}
          <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
            <Link
              href={
                featuredDisclosure
                  ? `/transparency/${featuredDisclosure.id}`
                  : "/transparency"
              }
              className="group block min-w-0 rounded-[28px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink"
            >
              <GlassCard
                {...DISKLOS_GLASS_SURFACE}
                className="relative flex h-full min-w-0 flex-col justify-between gap-3 overflow-hidden rounded-[28px] p-4 transition-transform duration-200 hover:-translate-y-0.5 sm:p-5"
              >
                {featuredDisclosure ? (
                  <>
                    <div className="min-w-0 space-y-2">
                      <span className="pill-pink-3d inline-block rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-wider uppercase">
                        {featuredDisclosure.isFeatured
                          ? `FEATURED • ${featuredDisclosure.category}`
                          : featuredDisclosure.category}
                      </span>
                      <h2 className="line-clamp-2 font-display text-lg font-extrabold leading-tight text-on-surface group-hover:text-primary-pink">
                        {featuredDisclosure.titleEn}
                      </h2>
                      <div className="surface-recessed min-w-0 space-y-1 overflow-hidden rounded-[14px] p-2.5">
                        <p className="flex w-full min-w-0 items-center gap-1 text-[11px] font-semibold text-on-surface">
                          <CheckCircle2
                            className="h-3.5 w-3.5 shrink-0 text-primary-pink"
                            aria-hidden="true"
                          />
                          <span className="min-w-0 truncate">
                            {featuredDisclosure.verifiedBy}
                          </span>
                        </p>
                        <p className="truncate font-mono text-[10px] text-on-surface-variant">
                          {featuredDisclosure.referenceCode} •{" "}
                          {formatDate(featuredDisclosure.publishedAt)}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-[10px] font-bold text-primary-pink uppercase">
                      Open disclosure →
                    </span>
                  </>
                ) : (
                  <div className="flex h-full flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <span className="surface-recessed inline-block rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-wider text-on-surface-variant uppercase">
                        FEATURED FILING
                      </span>
                      <p className="font-display text-base font-extrabold text-on-surface">
                        {loading
                          ? "Loading…"
                          : fetchFailed
                            ? "Disclosures unavailable"
                            : "No featured disclosure"}
                      </p>
                      <p className="text-xs text-on-surface-variant">
                        {fetchFailed
                          ? "Reconnect the database to load published SK filings."
                          : "SK officials can pin a featured filing from the Admin console."}
                      </p>
                    </div>
                    <span className="font-mono text-[10px] font-bold text-primary-pink uppercase">
                      Go to board →
                    </span>
                  </div>
                )}
              </GlassCard>
            </Link>

            <Link
              href="/programs"
              className="group block min-w-0 rounded-[28px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink"
            >
              <BentoCard
                interactive
                variant="tonal"
                padding="md"
                className="flex h-full min-w-0 flex-col justify-between gap-3 overflow-hidden"
              >
                {featuredProgram ? (
                  <>
                    <div className="flex items-start gap-3">
                      <div className="surface-recessed flex h-14 w-13 shrink-0 flex-col overflow-hidden rounded-[16px] text-center">
                        <span className="pill-pink-3d py-0.5 font-mono text-[8px] font-bold tracking-widest uppercase leading-tight">
                          {featuredProgramDate.month}
                        </span>
                        <span className="flex flex-1 items-center justify-center font-display text-xl font-extrabold leading-none text-on-surface tabular-nums">
                          {featuredProgramDate.day}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="font-mono text-[9px] font-bold tracking-wider text-primary-pink uppercase">
                          {featuredProgram.isFeatured
                            ? `FEATURED • ${featuredProgram.category}`
                            : featuredProgram.category}
                        </p>
                        <h2 className="mt-0.5 line-clamp-2 font-display text-base font-extrabold leading-tight text-on-surface group-hover:text-primary-pink">
                          {featuredProgram.title}
                        </h2>
                      </div>
                    </div>
                    <div className="min-w-0 space-y-1 text-[11px] text-on-surface-variant">
                      <p className="truncate">
                        {featuredProgram.location} • {featuredProgram.timeLabel}
                      </p>
                      <p className="font-mono text-[10px] font-bold text-primary-pink uppercase">
                        View calendar →
                      </p>
                    </div>
                  </>
                ) : (
                  <div className="flex h-full flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <span className="surface-recessed inline-block rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-wider text-on-surface-variant uppercase">
                        UPCOMING EVENT
                      </span>
                      <p className="font-display text-base font-extrabold text-on-surface">
                        {loading
                          ? "Loading…"
                          : fetchFailed
                            ? "Calendar unavailable"
                            : "No upcoming events"}
                      </p>
                      <p className="text-xs text-on-surface-variant">
                        {fetchFailed
                          ? "Reconnect the database to load scheduled SK programs."
                          : "Scheduled assemblies and youth workshops will appear here."}
                      </p>
                    </div>
                    <span className="font-mono text-[10px] font-bold text-primary-pink uppercase">
                      See calendar →
                    </span>
                  </div>
                )}
              </BentoCard>
            </Link>
          </div>
        </div>
      </section>

      {!loading && fetchFailed ? (
        <TactileTile
          variant="recessed"
          padding="sm"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] px-4 py-3"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <AlertCircle
              className="h-4 w-4 shrink-0 text-primary-pink"
              aria-hidden="true"
            />
            <p className="text-xs font-medium text-on-surface-variant">
              Live transparency records are temporarily unreachable.
            </p>
          </div>
          <GlassButton
            type="button"
            size="sm"
            material="tinted"
            disabled={loading}
            icon={
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
            }
            iconPosition="start"
            onClick={(e) => void runWithSweep(e.currentTarget, loadLandingData)}
            className="shrink-0 bg-[#FF4D94] font-mono text-[10px] font-bold tracking-wider text-white uppercase"
          >
            Retry
          </GlassButton>
        </TactileTile>
      ) : null}

      {/* PORTAL DIRECTORY — 100% Live Database Records */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <p className="font-mono text-[11px] font-bold tracking-[0.14em] text-on-surface-variant uppercase">
            PORTAL DIRECTORY
          </p>
          <span className="surface-recessed rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-wider text-primary-pink uppercase">
            FY {activeFY}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
          {/* 01 SK Transparency Board (7 cols) */}
          <GlassCard
            {...DISKLOS_GLASS_SURFACE}
            className="relative flex flex-col justify-between gap-5 rounded-[28px] p-4 sm:col-span-2 sm:p-6 lg:col-span-7"
          >
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-bold text-primary-pink">
                      01
                    </span>
                    <span className="surface-recessed rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-on-surface-variant uppercase">
                      DILG / SK
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-extrabold tracking-tight text-on-surface sm:text-2xl">
                    SK Transparency Board
                  </h3>
                  <p className="text-xs text-on-surface-variant">
                    {boardLang === "fil"
                      ? "Mga opisyal na ulat ng CBYDP, ABYIP, resolusyon, at ulat-pinansyal."
                      : "Official CBYDP, ABYIP, resolutions, and financial statements."}
                  </p>
                </div>

                <div className="w-fit shrink-0">
                  <GlassTabs
                    aria-label="Preview board language"
                    size="sm"
                    value={boardLang}
                    onValueChange={(v) => setBoardLang(v as "en" | "fil")}
                    highlightClassName="bg-[#FF4D94] text-white"
                    options={[
                      { value: "en", label: "EN" },
                      { value: "fil", label: "FIL" },
                    ]}
                  />
                </div>
              </div>

              {topDisclosures.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {topDisclosures.map((doc, idx) => (
                    <Link
                      key={doc.id}
                      href={`/transparency/${doc.id}`}
                      className="surface-recessed group flex flex-col justify-between gap-3 rounded-[18px] p-3.5 transition-colors hover:ring-1 hover:ring-primary-pink/40"
                    >
                      <div className="flex items-center justify-between gap-2">
                        {idx === 0 ? (
                          <Sparkles
                            className="h-4 w-4 text-primary-pink"
                            aria-hidden="true"
                          />
                        ) : (
                          <FileText
                            className="h-4 w-4 text-primary-pink"
                            aria-hidden="true"
                          />
                        )}
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-wider uppercase ${
                            doc.isFeatured ? "pill-pink-3d" : "pill-tactile-3d"
                          }`}
                        >
                          {doc.isFeatured ? "FEATURED" : doc.category}
                        </span>
                      </div>
                      <div>
                        <p className="line-clamp-1 font-display text-sm font-extrabold text-on-surface group-hover:text-primary-pink">
                          {boardLang === "fil" ? doc.titleFil : doc.titleEn}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-on-surface-variant">
                          {boardLang === "fil" ? doc.summaryFil : doc.summaryEn}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="surface-recessed rounded-[18px] p-4 text-xs text-on-surface-variant">
                  {loading
                    ? "Loading published disclosures…"
                    : fetchFailed
                      ? "Disclosures could not be loaded. Check the database connection."
                      : "No public disclosures have been published yet."}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3.5 [[data-theme=light]_&]:border-black/10">
              <span className="font-mono text-[10px] font-bold text-on-surface-variant uppercase tabular-nums">
                {loading
                  ? "LOADING…"
                  : fetchFailed
                    ? "DISCLOSURES UNAVAILABLE"
                    : `${data.disclosures.length} PUBLISHED FILINGS`}
              </span>
              <SweepButton
                href="/transparency"
                size="sm"
                material="tinted"
                icon={<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
                className="bg-[#FF4D94] font-mono text-[10px] font-bold tracking-wider text-white uppercase"
              >
                Explore Board
              </SweepButton>
            </div>
          </GlassCard>

          {/* 02 Budget Breakdown (5 cols) */}
          {(() => {
            const safeIdx = Math.min(
              activeSectorIdx,
              Math.max(0, categories.length - 1)
            );
            const activeSector = categories[safeIdx] ?? null;
            const activeUtil = activeSector
              ? calcPercent(activeSector.utilized, activeSector.allocated)
              : 0;
            const codes = ["EDU", "SPT", "HLT", "ECO"];
            return (
              <GlassCard
                {...DISKLOS_GLASS_SURFACE}
                className="relative flex flex-col justify-between gap-5 rounded-[28px] p-4 sm:col-span-2 sm:p-6 lg:col-span-5"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-bold text-primary-pink">
                        02
                      </span>
                      <span className="surface-recessed rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-on-surface-variant uppercase">
                        FY {activeFY} BUDGET
                      </span>
                    </div>
                    <span className="font-mono text-[10px] font-bold text-primary-pink tabular-nums">
                      {loading || !data.budget ? "—" : formatPHP(totalBudget)}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-extrabold tracking-tight text-on-surface">
                    Budget Breakdown
                  </h3>

                  {categories.length > 0 && activeSector ? (
                    <>
                      <div className="surface-recessed space-y-2 rounded-[18px] p-3">
                        {categories.map((cat, idx) => {
                          const share = calcPercent(cat.allocated, totalBudget);
                          const isActive = idx === safeIdx;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => setActiveSectorIdx(idx)}
                              aria-pressed={isActive}
                              className={`group/bar block w-full cursor-pointer rounded-xl px-2.5 py-2 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-primary-pink ${
                                isActive
                                  ? "bg-primary-pink/12 ring-1 ring-primary-pink/40"
                                  : "hover:bg-white/[0.04] [[data-theme=light]_&]:hover:bg-black/[0.03]"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 text-xs">
                                <div className="flex min-w-0 items-center gap-2">
                                  <span
                                    className={`font-mono text-[10px] font-bold tracking-wider uppercase ${
                                      isActive
                                        ? "text-primary-pink"
                                        : "text-on-surface-variant"
                                    }`}
                                  >
                                    {codes[idx] ??
                                      cat.name.slice(0, 3).toUpperCase()}
                                  </span>
                                  <span className="truncate font-semibold text-on-surface">
                                    {cat.name}
                                  </span>
                                </div>
                                <span className="shrink-0 font-mono text-[11px] font-bold text-on-surface tabular-nums">
                                  {share}%
                                </span>
                              </div>
                              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/10 [[data-theme=light]_&]:bg-black/10">
                                <div
                                  style={{ width: `${Math.max(8, share)}%` }}
                                  className={`h-full rounded-full transition-[width,background-color] duration-200 ${
                                    isActive
                                      ? "pill-pink-3d"
                                      : "bg-primary-pink/40 group-hover/bar:bg-primary-pink/65"
                                  }`}
                                />
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <div className="surface-recessed flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5">
                        <div className="min-w-0">
                          <p className="truncate font-display text-xs font-extrabold text-on-surface">
                            {activeSector.name}
                          </p>
                          <p className="font-mono text-[10px] text-on-surface-variant tabular-nums">
                            {activeUtil}% utilized (
                            {formatPHP(activeSector.utilized)})
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-xs font-bold text-primary-pink tabular-nums">
                          {formatPHP(activeSector.allocated)}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="surface-recessed rounded-[18px] p-4 text-xs text-on-surface-variant">
                      {loading
                        ? "Loading budget sectors…"
                        : fetchFailed
                          ? "Budget allocation data is temporarily unavailable."
                          : "No sector allocations have been posted yet."}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-3.5 [[data-theme=light]_&]:border-black/10">
                  <span className="font-mono text-[10px] font-bold text-on-surface-variant uppercase">
                    10% BARANGAY SK FUND
                  </span>
                  <SweepButton
                    href="/budget"
                    size="sm"
                    material="tinted"
                    icon={
                      <ArrowRight
                        className="h-3.5 w-3.5 text-primary-pink"
                        aria-hidden="true"
                      />
                    }
                    className={`${DISKLOS_SECONDARY_BTN_CLASS} font-mono text-[10px] font-bold tracking-wider uppercase`}
                  >
                    View Budget
                  </SweepButton>
                </div>
              </GlassCard>
            );
          })()}

          {/* 03 Projects & Accomplishments (5 cols) */}
          <GlassCard
            {...DISKLOS_GLASS_SURFACE}
            className="relative flex flex-col justify-between gap-4 rounded-[28px] p-4 sm:col-span-2 sm:p-5 lg:col-span-5"
          >
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-bold text-primary-pink">
                  03
                </span>
                <span className="surface-recessed rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-on-surface-variant tabular-nums">
                  {loading
                    ? "…"
                    : fetchFailed
                      ? "UNAVAILABLE"
                      : `${data.projects.length} ITEMS`}
                </span>
              </div>

              <h3 className="font-display text-lg font-extrabold tracking-tight text-on-surface">
                Projects &amp; Accomplishments
              </h3>

              {topProjects.length > 0 ? (
                <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center">
                  <div className="surface-recessed flex shrink-0 items-center justify-center rounded-[20px] p-3">
                    <WidgetRing
                      percentage={avgProgress}
                      size={86}
                      strokeWidth={9}
                      label={`${avgProgress}%`}
                      sublabel="AVG DONE"
                    />
                  </div>

                  <div className="min-w-0 flex-1 space-y-2.5">
                    {topProjects.map((proj) => (
                      <div
                        key={proj.id}
                        className="surface-recessed rounded-2xl px-3 py-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-xs font-bold text-on-surface">
                            {proj.title}
                          </p>
                          <span className="font-mono text-[10px] font-bold text-primary-pink tabular-nums">
                            {proj.progress}%
                          </span>
                        </div>
                        <RecessedProgressBar
                          percentage={proj.progress}
                          size="sm"
                          className="mt-1.5"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="surface-recessed rounded-2xl p-4 text-xs text-on-surface-variant">
                  {loading
                    ? "Loading community projects…"
                    : fetchFailed
                      ? "Project tracking data is temporarily unavailable."
                      : "No barangay youth projects have been logged yet."}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-3 [[data-theme=light]_&]:border-black/10">
              <span className="font-mono text-[10px] font-bold text-on-surface-variant uppercase">
                IMPLEMENTATION STATUS
              </span>
              <SweepButton
                href="/projects"
                size="sm"
                material="tinted"
                icon={
                  <ArrowRight
                    className="h-3.5 w-3.5 text-primary-pink"
                    aria-hidden="true"
                  />
                }
                className={`${DISKLOS_SECONDARY_BTN_CLASS} font-mono text-[10px] font-bold tracking-wider uppercase`}
              >
                View Projects
              </SweepButton>
            </div>
          </GlassCard>

          {/* 04 Programs & Announcements (4 cols) */}
          <GlassCard
            {...DISKLOS_GLASS_SURFACE}
            className="relative flex flex-col justify-between gap-4 rounded-[28px] p-4 sm:col-span-1 sm:p-5 lg:col-span-4"
          >
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-bold text-primary-pink">
                  04
                </span>
                <span className="surface-recessed inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-on-surface-variant">
                  <CalendarDays
                    className="h-3 w-3 text-primary-pink"
                    aria-hidden="true"
                  />
                  CALENDAR
                </span>
              </div>

              <h3 className="font-display text-lg font-extrabold tracking-tight text-on-surface">
                Programs &amp; Announcements
              </h3>

              {topPrograms.length > 0 ? (
                <div className="space-y-2.5">
                  {topPrograms.map((prog, idx) => {
                    const md = parseMonthDay(prog.eventDate);
                    return (
                      <div
                        key={prog.id}
                        className="surface-recessed flex items-center gap-3 rounded-2xl px-3 py-2.5"
                      >
                        <span
                          className={`shrink-0 rounded-xl px-2.5 py-1.5 text-center font-mono text-[9px] font-bold leading-none uppercase ${
                            idx === 0 ? "pill-pink-3d" : "pill-tactile-3d"
                          }`}
                        >
                          {md.month} {md.day}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-on-surface">
                            {prog.title}
                          </p>
                          <p className="truncate font-mono text-[10px] text-on-surface-variant">
                            {prog.location}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="surface-recessed rounded-2xl p-4 text-xs text-on-surface-variant">
                  {loading
                    ? "Loading upcoming events…"
                    : fetchFailed
                      ? "Programs calendar is temporarily unavailable."
                      : "No upcoming SK assemblies or workshops scheduled yet."}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end border-t border-white/10 pt-3 [[data-theme=light]_&]:border-black/10">
              <SweepButton
                href="/programs"
                size="sm"
                material="tinted"
                icon={
                  <ArrowRight
                    className="h-3.5 w-3.5 text-primary-pink"
                    aria-hidden="true"
                  />
                }
                className={`${DISKLOS_SECONDARY_BTN_CLASS} font-mono text-[10px] font-bold tracking-wider uppercase`}
              >
                See Calendar
              </SweepButton>
            </div>
          </GlassCard>

          {/* 05 Youth Feedback (3 cols) */}
          <BentoCard
            variant="tonal"
            padding="md"
            className="flex flex-col justify-between gap-4 sm:col-span-1 lg:col-span-3"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-bold text-primary-pink">
                  05
                </span>
                <span className="surface-recessed rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-primary-pink">
                  CITIZEN DESK
                </span>
              </div>

              <h3 className="font-display text-lg font-extrabold tracking-tight text-on-surface">
                Youth Feedback
              </h3>

              <div className="surface-recessed rounded-2xl px-3 py-3">
                {latestFeedback ? (
                  <p className="line-clamp-3 text-xs italic leading-relaxed text-on-surface-variant">
                    “{latestFeedback.subject}”
                  </p>
                ) : (
                  <p className="text-xs leading-relaxed text-on-surface-variant">
                    {loading
                      ? "Loading recent submissions…"
                      : "Submit suggestions or inquiries directly to the SK Council."}
                  </p>
                )}
              </div>

              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold text-primary-pink uppercase">
                <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                Anonymous option available
              </div>
            </div>

            <div className="flex items-center justify-end border-t border-primary-pink/20 pt-3">
              <SweepButton
                href="/feedback"
                size="sm"
                material="tinted"
                icon={<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
                className="bg-[#FF4D94] font-mono text-[10px] font-bold tracking-wider text-white uppercase"
              >
                Send Feedback
              </SweepButton>
            </div>
          </BentoCard>
        </div>
      </section>
    </div>
  );
}
