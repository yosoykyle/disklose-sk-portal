"use client";

import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileUp,
  FolderKanban,
  MessageSquareHeart,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type {
  BudgetSummaryDTO,
  DisclosureCategory,
  DisclosureDTO,
  ProgramDTO,
  ProjectDTO,
  YouthFeedbackDTO,
} from "@/lib/types";
import { useCurrentFiscalYear } from "@/lib/use-fiscal-year";
import {
  DISKLOS_GLASS_SURFACE,
  DISKLOS_SECONDARY_BTN_CLASS,
} from "@/lib/disklose-glass";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { GlassSelect } from "@/components/liquid-glass/glass-select";
import { RecessedProgressBar } from "@/components/ui/RecessedProgressBar";
import type { AdminTabId } from "@/components/admin/AdminNavRail";
import { formatPHP, formatShortDate } from "@/components/admin/AdminFormFields";
import {
  AdminSectorBar,
  AdminWidgetRing,
} from "@/components/admin/AdminWidgetRing";

interface OverviewPanelProps {
  disclosures: DisclosureDTO[];
  budget: BudgetSummaryDTO | null;
  projects: ProjectDTO[];
  avgProjectProgress: number;
  programs: ProgramDTO[];
  feedback: YouthFeedbackDTO[];
  pendingFeedbackCount: number;
  onSelectTab: (tab: AdminTabId) => void;
  onOpenNewDisclosure: (presetCategory?: DisclosureCategory) => void;
  onQuickModerateFeedback: (
    item: YouthFeedbackDTO,
    nextStatus: "IN_REVIEW" | "RESOLVED"
  ) => Promise<void>;
  onOpenFeedbackModal: (item: YouthFeedbackDTO) => void;
}

export function OverviewPanel({
  disclosures,
  budget,
  projects,
  avgProjectProgress,
  programs,
  feedback,
  pendingFeedbackCount,
  onSelectTab,
  onOpenNewDisclosure,
  onQuickModerateFeedback,
  onOpenFeedbackModal,
}: OverviewPanelProps) {
  const currentFY = useCurrentFiscalYear();
  const activeFY = budget?.fiscalYear ?? currentFY;
  const [quickCategory, setQuickCategory] = useState<DisclosureCategory>("ABYIP");
  const [moderatingId, setModeratingId] = useState<number | null>(null);

  const publishedDocsCount = disclosures.filter((d) => d.status === "PUBLISHED").length;
  const publishedRatio =
    disclosures.length > 0
      ? Math.round((publishedDocsCount / disclosures.length) * 100)
      : 0;
  const resolvedFeedbackCount = feedback.filter(
    (f) => f.status === "RESOLVED" || f.status === "RESPONDED"
  ).length;
  const resolvedRatio =
    feedback.length > 0
      ? Math.round((resolvedFeedbackCount / feedback.length) * 100)
      : 100;

  const activeProjectsCount = projects.length;
  const pendingQueue = feedback
    .filter((f) => f.status === "PENDING" || f.status === "IN_REVIEW")
    .slice(0, 3);

  const budgetSegments = (budget?.categories ?? []).map((cat) => ({
    id: cat.id,
    label: cat.category,
    amount: cat.allocatedAmount,
    sharePercent:
      budget && budget.totalAllocated > 0
        ? Math.round((cat.allocatedAmount / budget.totalAllocated) * 100)
        : 0,
  }));

  const auditEntries = [
    ...disclosures.slice(0, 2).map((d) => ({
      id: `doc-${d.id}`,
      title: `Published ${d.titleEn}`,
      meta: `${d.verifiedBy ?? "SK Council"} • ${formatShortDate(d.publishedAt)}`,
      badge: d.status === "PUBLISHED" ? "LIVE" : d.status,
      isPink: d.status === "PUBLISHED",
    })),
    ...projects.slice(0, 1).map((p) => ({
      id: `proj-${p.id}`,
      title: `Updated ${p.title} (${p.progress}%)`,
      meta: `${p.leadOfficial} • ${formatShortDate(p.updatedAt)}`,
      badge: "LOGGED",
      isPink: false,
    })),
    ...feedback
      .filter((f) => f.status === "RESOLVED" || f.status === "RESPONDED")
      .slice(0, 1)
      .map((f) => ({
        id: `fb-${f.id}`,
        title: `Responded to Youth Feedback #${f.trackingCode}`,
        meta: `${f.respondedBy ?? "SK Council"} • ${formatShortDate(f.respondedAt ?? f.updatedAt)}`,
        badge: f.status,
        isPink: false,
      })),
  ].slice(0, 4);

  const handleQuickAction = async (
    item: YouthFeedbackDTO,
    nextStatus: "IN_REVIEW" | "RESOLVED"
  ) => {
    setModeratingId(item.id);
    try {
      await onQuickModerateFeedback(item, nextStatus);
    } finally {
      setModeratingId(null);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Row 1: 4 Apple HIG KPI Bento Widgets (Concentric radii + SVG Rings + tabular-nums) */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <button
          type="button"
          onClick={() => onSelectTab("disclosures")}
          className="group block min-w-0 cursor-pointer rounded-[28px] text-left transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink"
        >
          <GlassCard
            {...DISKLOS_GLASS_SURFACE}
            className="relative flex h-full min-w-0 flex-col justify-between rounded-[28px] p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-on-surface-variant uppercase">
                PUBLISHED DOCS
              </span>
              <span className="surface-recessed rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold text-primary-pink uppercase">
                FY {activeFY}
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-display text-4xl font-extrabold leading-none tracking-tight text-on-surface tabular-nums">
                  {publishedDocsCount}
                </p>
                <p className="mt-1.5 font-mono text-[10px] font-semibold text-on-surface-variant tabular-nums">
                  of {disclosures.length} filings
                </p>
              </div>
              <AdminWidgetRing
                percentage={publishedRatio}
                size={54}
                strokeWidth={6}
                valueLabel={`${publishedRatio}%`}
                ariaLabel="Published disclosures ratio"
              />
            </div>

            <div className="mt-4 border-t border-on-surface/10 pt-2.5">
              <p className="truncate text-[11px] font-medium text-on-surface-variant">
                CBYDP, ABYIP, SOBA &amp; Resolutions
              </p>
            </div>
          </GlassCard>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab("feedback")}
          className="group block min-w-0 cursor-pointer rounded-[28px] text-left transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink"
        >
          <GlassCard
            {...DISKLOS_GLASS_SURFACE}
            className="relative flex h-full min-w-0 flex-col justify-between rounded-[28px] p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-on-surface-variant uppercase">
                PENDING FEEDBACK
              </span>
              <span className="pill-pink-3d rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase">
                QUEUE
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-display text-4xl font-extrabold leading-none tracking-tight text-on-surface tabular-nums">
                  {pendingFeedbackCount}
                </p>
                <p className="mt-1.5 font-mono text-[10px] font-semibold text-on-surface-variant tabular-nums">
                  {feedback.length} total items
                </p>
              </div>
              <AdminWidgetRing
                percentage={resolvedRatio}
                size={54}
                strokeWidth={6}
                valueLabel={`${resolvedRatio}%`}
                ariaLabel="Youth feedback response rate"
              />
            </div>

            <div className="mt-4 border-t border-on-surface/10 pt-2.5">
              <p className="truncate text-[11px] font-medium text-on-surface-variant tabular-nums">
                {resolvedFeedbackCount} responded • RA 10173 protected
              </p>
            </div>
          </GlassCard>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab("projects")}
          className="group block min-w-0 cursor-pointer rounded-[28px] text-left transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink"
        >
          <GlassCard
            {...DISKLOS_GLASS_SURFACE}
            className="relative flex h-full min-w-0 flex-col justify-between rounded-[28px] p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-on-surface-variant uppercase">
                ACTIVE PROJECTS
              </span>
              <span className="surface-recessed rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold text-primary-pink uppercase">
                ON TRACK
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-display text-4xl font-extrabold leading-none tracking-tight text-on-surface tabular-nums">
                  {activeProjectsCount}
                </p>
                <p className="mt-1.5 font-mono text-[10px] font-semibold text-on-surface-variant tabular-nums">
                  avg. completion
                </p>
              </div>
              <AdminWidgetRing
                percentage={avgProjectProgress}
                size={54}
                strokeWidth={6}
                valueLabel={`${avgProjectProgress}%`}
                ariaLabel="Average project completion"
              />
            </div>

            <div className="mt-4 border-t border-on-surface/10 pt-2.5">
              <p className="truncate text-[11px] font-medium text-on-surface-variant tabular-nums">
                {projects.filter((p) => p.status === "COMPLETED").length} completed •{" "}
                {projects.filter((p) => p.status === "ONGOING").length} ongoing
              </p>
            </div>
          </GlassCard>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab("budget")}
          className="group block min-w-0 cursor-pointer rounded-[28px] text-left transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink"
        >
          <GlassCard
            {...DISKLOS_GLASS_SURFACE}
            className="relative flex h-full min-w-0 flex-col justify-between rounded-[28px] p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-on-surface-variant uppercase">
                10% SK FUND
              </span>
              <span className="surface-recessed rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold text-primary-pink uppercase tabular-nums">
                FY {activeFY}
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-display text-4xl font-extrabold leading-none tracking-tight text-on-surface tabular-nums">
                  {budget ? `${budget.utilizationRate}%` : "—"}
                </p>
                <p className="mt-1.5 font-mono text-[10px] font-semibold text-on-surface-variant uppercase">
                  utilized
                </p>
              </div>
              <AdminWidgetRing
                percentage={budget?.utilizationRate ?? 0}
                size={54}
                strokeWidth={6}
                valueLabel={`${budget?.utilizationRate ?? 0}%`}
                ariaLabel="10% SK fund utilization"
              />
            </div>

            <div className="mt-4 border-t border-on-surface/10 pt-2.5">
              <p className="truncate text-[11px] font-medium text-on-surface-variant tabular-nums">
                {budget
                  ? `${formatPHP(budget.totalUtilized)} / ${formatPHP(budget.totalAllocated)}`
                  : `${programs.length} active programs`}
              </p>
            </div>
          </GlassCard>
        </button>
      </div>

      {/* Row 2: Exact 1:1 Penpot 568:402 Main Bento Grid (Quick Upload + Audit Trail | Feedback Queue) */}
      <div className="grid grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-[minmax(0,568fr)_minmax(0,402fr)]">
        {/* Left Column (568fr): Quick Document Publish + Database Change Log */}
        <div className="min-w-0 space-y-4 sm:space-y-5">
          {/* Quick Document Upload & Publish Card (1:1 Penpot: r=24) */}
          <GlassCard
            {...DISKLOS_GLASS_SURFACE}
            className="relative min-w-0 rounded-[24px] p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-primary-pink uppercase">
                QUICK DOCUMENT UPLOAD &amp; PUBLISH
              </p>
              <span className="surface-recessed inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[9px] font-bold tracking-wider text-on-surface-variant uppercase">
                <ShieldCheck className="h-3 w-3 text-primary-pink" aria-hidden="true" />
                <span>VERIFIED ADMIN ONLY</span>
              </span>
            </div>

            {/* Concentric inner dropzone (1:1 Penpot: r=20 recessed well) */}
            <button
              type="button"
              onClick={() => onOpenNewDisclosure(quickCategory)}
              className="surface-recessed group mt-4 flex w-full cursor-pointer flex-col items-center justify-center rounded-[20px] border border-dashed border-primary-pink/35 px-6 py-7 text-center transition-colors hover:border-primary-pink/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink"
            >
              <span className="pill-tactile-3d inline-flex h-11 w-11 items-center justify-center rounded-2xl text-primary-pink transition-transform group-hover:scale-105">
                <FileUp className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-3 font-display text-sm font-bold text-on-surface sm:text-[15px]">
                Drop CBYDP, ABYIP, SOBA, or Resolution PDF here
              </p>
              <p className="mt-1 text-xs text-on-surface-variant">
                Attach plain-language EN/FIL summary for youth readers
              </p>
            </button>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-on-surface/10 pt-3.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <GlassSelect
                  label={<span className="sr-only">Disclosure Category</span>}
                  value={quickCategory}
                  onValueChange={(val) => {
                    if (val) setQuickCategory(val as DisclosureCategory);
                  }}
                  tempo="quick"
                  className="w-full sm:w-56"
                  options={[
                    { value: "ABYIP", label: `Category: ABYIP ${activeFY}` },
                    { value: "CBYDP", label: "Category: CBYDP" },
                    { value: "RESOLUTION", label: "Category: Resolution" },
                    { value: "BUDGET", label: "Category: Financial Report" },
                    { value: "MEETING_MINUTES", label: "Category: KK Minutes" },
                    { value: "AUDIT", label: "Category: Audit / SOBA" },
                  ]}
                />
                <span className="surface-recessed rounded-full px-3 py-1.5 font-mono text-[10px] font-semibold text-on-surface-variant">
                  Status: Ready to Publish
                </span>
              </div>

              <GlassButton
                size="md"
                material="tinted"
                icon={<Sparkles className="h-3.5 w-3.5" aria-hidden="true" />}
                iconPosition="start"
                onClick={() => onOpenNewDisclosure(quickCategory)}
                className="bg-[#FF4D94] font-mono text-[11px] font-bold tracking-wider text-white uppercase"
              >
                Publish Now
              </GlassButton>
            </div>
          </GlassCard>

          {/* Database Change Log (Audit Trail — 1:1 Penpot directly below Quick Upload, r=24) */}
          <GlassCard
            {...DISKLOS_GLASS_SURFACE}
            className="relative min-w-0 rounded-[24px] p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-primary-pink uppercase">
                DATABASE CHANGE LOG (AUDIT TRAIL)
              </p>
              <span className="surface-recessed rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold text-on-surface-variant uppercase">
                POSTGRES SYNCED
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {auditEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="surface-recessed flex min-w-0 items-center justify-between gap-3 overflow-hidden rounded-[15px] px-4 py-3"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className="surface-tile inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-primary-pink">
                      {entry.isPink ? (
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Clock className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-on-surface">
                        {entry.title}
                      </p>
                      <p className="truncate font-mono text-[10px] text-on-surface-variant tabular-nums">
                        {entry.meta}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-[9px] font-bold tracking-wider uppercase ${
                      entry.isPink
                        ? "pill-pink-3d"
                        : "surface-tile text-on-surface-variant"
                    }`}
                  >
                    {entry.badge}
                  </span>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Right Column (402fr): Youth Feedback Review Queue (1:1 Penpot: r=24) */}
        <GlassCard
          {...DISKLOS_GLASS_SURFACE}
          className="relative flex h-full min-w-0 flex-col justify-between rounded-[24px] p-5"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-primary-pink uppercase">
                YOUTH FEEDBACK REVIEW QUEUE
              </p>
              <span className="pill-pink-3d rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-wider uppercase tabular-nums">
                {pendingFeedbackCount} PENDING
              </span>
            </div>

            {pendingQueue.length === 0 ? (
              <div className="surface-recessed mt-4 rounded-[20px] p-6 text-center">
                <MessageSquareHeart
                  className="mx-auto h-7 w-7 text-primary-pink"
                  aria-hidden="true"
                />
                <p className="mt-2 font-display text-sm font-bold text-on-surface">
                  All Youth Feedback Reviewed
                </p>
                <p className="mt-1 text-xs text-on-surface-variant">
                  New community submissions will appear here automatically.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3.5">
                {pendingQueue.map((item) => (
                  <article
                    key={item.id}
                    className="surface-recessed rounded-[20px] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[9px] font-bold tracking-[0.12em] text-primary-pink uppercase tabular-nums">
                        #{item.trackingCode} • {item.category}
                      </span>
                      <span className="surface-tile rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold text-on-surface-variant uppercase">
                        {item.authorName === "Anonymous"
                          ? "ANONYMOUS"
                          : item.authorName}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-sm font-bold text-on-surface">
                      {item.subject}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-on-surface-variant">
                      {item.message}
                    </p>

                    <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-on-surface/10 pt-3">
                      <GlassButton
                        size="sm"
                        material="tinted"
                        disabled={moderatingId === item.id}
                        onClick={() => handleQuickAction(item, "RESOLVED")}
                        className="bg-[#FF4D94] font-mono text-[10px] font-bold tracking-wider text-white uppercase"
                      >
                        {moderatingId === item.id ? "Saving…" : "Mark Reviewed"}
                      </GlassButton>
                      <GlassButton
                        size="sm"
                        material="tinted"
                        onClick={() => onOpenFeedbackModal(item)}
                        className={`${DISKLOS_SECONDARY_BTN_CLASS} font-mono text-[10px] font-bold tracking-wider uppercase`}
                      >
                        Reply / Moderate
                      </GlassButton>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-on-surface/10 pt-3.5">
            <div className="flex items-center gap-2 text-xs text-on-surface-variant tabular-nums">
              <FolderKanban className="h-4 w-4 text-primary-pink" aria-hidden="true" />
              <span>{programs.length} scheduled youth programs</span>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab("feedback")}
              className="cursor-pointer font-mono text-[10px] font-bold tracking-wider text-primary-pink uppercase hover:underline focus-visible:outline-2 focus-visible:outline-primary-pink"
            >
              Open Full Queue →
            </button>
          </div>
        </GlassCard>
      </div>

      {/* Row 3: Full-Width Apple HIG 10% SK Fund Utilization Widget */}
      {budget && budget.categories.length > 0 ? (
        <GlassCard
          {...DISKLOS_GLASS_SURFACE}
          className="relative min-w-0 rounded-[24px] p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[10.5px] font-bold tracking-[0.14em] text-primary-pink uppercase">
                10% SK FUND UTILIZATION WIDGET
              </p>
              <p className="mt-0.5 text-xs text-on-surface-variant">
                FY {budget.fiscalYear} ABYIP live sector breakdown
              </p>
            </div>
            <GlassButton
              size="sm"
              material="tinted"
              icon={<ArrowRight className="h-3 w-3 text-primary-pink" aria-hidden="true" />}
              iconPosition="end"
              onClick={() => onSelectTab("budget")}
              className={`${DISKLOS_SECONDARY_BTN_CLASS} shrink-0 font-mono text-[10px] font-bold tracking-wider uppercase`}
            >
              Manage Budget
            </GlassButton>
          </div>

          <div className="surface-tile mt-4 flex flex-col gap-5 rounded-[18px] p-4 sm:flex-row sm:items-center sm:p-5">
            <div className="flex items-center justify-center sm:shrink-0">
              <AdminWidgetRing
                percentage={budget.utilizationRate}
                size={96}
                strokeWidth={9}
                valueLabel={`${budget.utilizationRate}%`}
                subLabel="UTILIZED"
                ariaLabel="Overall SK fund utilization"
              />
            </div>

            <div className="min-w-0 flex-1 space-y-3.5">
              <div className="grid grid-cols-3 gap-3 divide-x divide-on-surface/10">
                <div className="min-w-0">
                  <p className="font-mono text-[9px] font-bold tracking-wider text-on-surface-variant uppercase">
                    ALLOCATED
                  </p>
                  <p className="mt-1 truncate font-display text-base font-extrabold text-on-surface sm:text-lg tabular-nums">
                    {formatPHP(budget.totalAllocated)}
                  </p>
                </div>
                <div className="min-w-0 pl-3">
                  <p className="font-mono text-[9px] font-bold tracking-wider text-primary-pink uppercase">
                    DISBURSED
                  </p>
                  <p className="mt-1 truncate font-display text-base font-extrabold text-on-surface sm:text-lg tabular-nums">
                    {formatPHP(budget.totalUtilized)}
                  </p>
                </div>
                <div className="min-w-0 pl-3">
                  <p className="font-mono text-[9px] font-bold tracking-wider text-on-surface-variant uppercase">
                    REMAINING
                  </p>
                  <p className="mt-1 truncate font-display text-base font-extrabold text-on-surface sm:text-lg tabular-nums">
                    {formatPHP(budget.remainingBalance)}
                  </p>
                </div>
              </div>

              <AdminSectorBar segments={budgetSegments} />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {budget.categories.map((cat) => (
              <div key={cat.id} className="surface-tile min-w-0 rounded-[18px] p-3.5">
                <RecessedProgressBar
                  label={cat.category}
                  valueText={`${cat.utilizationRate}%`}
                  percentage={cat.utilizationRate}
                  size="sm"
                />
                <div className="mt-2 flex items-center justify-between border-t border-on-surface/10 pt-2 font-mono text-[10px] text-on-surface-variant tabular-nums">
                  <span>Spent {formatPHP(cat.utilizedAmount)}</span>
                  <span>Cap {formatPHP(cat.allocatedAmount)}</span>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      ) : null}
    </div>
  );
}
