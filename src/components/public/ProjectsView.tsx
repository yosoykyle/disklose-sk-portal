"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Archive,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  MapPin,
  RefreshCw,
} from "lucide-react";
import {
  BentoCard,
  RecessedProgressBar,
  TactileTile,
  WidgetRing,
} from "@/components/ui";
import { SweepButton } from "@/components/ui/SweepButton";
import {
  DISKLOS_GLASS_SURFACE,
  DISKLOS_SECONDARY_BTN_CLASS,
  runWithSweep,
} from "@/lib/disklose-glass";
import { useCurrentFiscalYear } from "@/lib/use-fiscal-year";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import {
  fetchProjects,
  formatDate,
  formatPHP,
  type PublicProject,
} from "@/components/public/api";

type ProjectFilter = "ALL" | "ONGOING" | "COMPLETED" | "PLANNED";

function normalizeStatus(status: string): ProjectFilter {
  const s = status.toUpperCase();
  if (s.includes("COMPLET") || s.includes("DONE")) return "COMPLETED";
  if (s.includes("PLAN")) return "PLANNED";
  return "ONGOING";
}

export function ProjectsView() {
  const currentFY = useCurrentFiscalYear();
  const [projects, setProjects] = useState<PublicProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [filter, setFilter] = useState<ProjectFilter>("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const items = await fetchProjects();
      setProjects(items);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const counts = useMemo(() => {
    const ongoing = projects.filter((p) => normalizeStatus(p.status) === "ONGOING").length;
    const completed = projects.filter((p) => normalizeStatus(p.status) === "COMPLETED").length;
    const planned = projects.filter((p) => normalizeStatus(p.status) === "PLANNED").length;
    return { all: projects.length, ongoing, completed, planned };
  }, [projects]);

  const avgCompletion = useMemo(() => {
    if (projects.length === 0) return 0;
    const sum = projects.reduce((acc, p) => acc + p.progress, 0);
    return Math.round(sum / projects.length);
  }, [projects]);

  const filtered = useMemo(() => {
    if (filter === "ALL") return projects;
    return projects.filter((p) => normalizeStatus(p.status) === filter);
  }, [projects, filter]);

  const hasDelayed = useMemo(
    () => projects.some((p) => p.status.toUpperCase().includes("DELAY")),
    [projects]
  );

  const completionBadge = useMemo(() => {
    if (loading) return { label: "LOADING…", isPink: false };
    if (loadError) return { label: "UNAVAILABLE", isPink: false };
    if (projects.length === 0) return { label: "NO RECORDS", isPink: false };
    if (hasDelayed) return { label: "ATTENTION NEEDED", isPink: false };
    if (avgCompletion >= 100) return { label: "ALL COMPLETED", isPink: true };
    if (avgCompletion >= 50) return { label: "ON TRACK", isPink: true };
    return { label: "IN PROGRESS", isPink: false };
  }, [loading, loadError, projects.length, hasDelayed, avgCompletion]);

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header + Inline Liquid Glass Status Switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-primary-pink uppercase sm:text-[11px]">
            PROJECTS &amp; ACCOMPLISHMENTS
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold leading-tight tracking-tight text-balance text-on-surface sm:text-3xl lg:text-4xl">
            Community Projects
          </h1>
        </div>

        <div className="w-fit max-w-full shrink-0">
          <GlassTabs
            aria-label="Filter projects by status"
            size="sm"
            value={filter}
            onValueChange={(v) => setFilter(v as ProjectFilter)}
            highlightClassName="bg-[#FF4D94] text-white"
            options={[
              { value: "ALL", label: `All (${counts.all})` },
              { value: "ONGOING", label: `Ongoing (${counts.ongoing})` },
              { value: "COMPLETED", label: `Done (${counts.completed})` },
              { value: "PLANNED", label: `Planned (${counts.planned})` },
            ]}
          />
        </div>
      </div>

      {/* KPI Row — Apple HIG Widgets */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <TactileTile padding="md" className="flex min-w-0 items-center justify-between gap-2 sm:gap-4">
          <div className="min-w-0">
            <p className="font-mono text-[9px] font-bold tracking-[0.12em] text-on-surface-variant uppercase sm:text-[10px]">
              ACTIVE PROJECTS
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-on-surface tabular-nums sm:text-4xl">
              {loading ? "…" : counts.all}
            </p>
            <p className="mt-1 font-mono text-[9px] font-bold text-on-surface-variant tabular-nums sm:text-[10px]">
              {counts.ongoing} On • {counts.completed} Done
            </p>
          </div>
          <span className="surface-recessed hidden shrink-0 rounded-full px-3 py-1 font-mono text-[9px] font-bold tracking-wider text-primary-pink uppercase tabular-nums sm:inline-block">
            FY {currentFY}
          </span>
        </TactileTile>

        <TactileTile padding="md" className="flex min-w-0 items-center justify-between gap-2 sm:gap-4">
          <div className="min-w-0">
            <p className="font-mono text-[9px] font-bold tracking-[0.12em] text-on-surface-variant uppercase sm:text-[10px]">
              AVG. COMPLETION
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-primary-pink tabular-nums sm:text-4xl">
              {loading ? "…" : loadError ? "—" : `${avgCompletion}%`}
            </p>
            <span
              className={`mt-1 inline-block rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-wider uppercase ${
                completionBadge.isPink
                  ? "pill-pink-3d"
                  : "surface-recessed text-on-surface-variant"
              }`}
            >
              {completionBadge.label}
            </span>
          </div>
          <WidgetRing
            percentage={loading ? 0 : avgCompletion}
            size={54}
            strokeWidth={5.5}
            label={loading ? "…" : `${avgCompletion}%`}
            ariaLabel={`${avgCompletion}% average project completion`}
            className="shrink-0"
          />
        </TactileTile>
      </div>

      {/* Project Cards List */}
      {loading ? (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2, 3].map((i) => (
            <BentoCard key={i} className="h-48 animate-pulse">
              <span className="sr-only">Loading projects…</span>
            </BentoCard>
          ))}
        </div>
      ) : loadError ? (
        <GlassCard
          {...DISKLOS_GLASS_SURFACE}
          className="relative flex flex-col items-center gap-3 rounded-[28px] p-5 text-center sm:p-6"
        >
          <AlertCircle className="h-5 w-5 text-primary-pink" aria-hidden="true" />
          <div>
            <p className="font-display text-lg font-bold text-on-surface">
              Unable to load community projects
            </p>
            <p className="mt-1 text-sm text-on-surface-variant">
              The project records service is temporarily unreachable. Please retry.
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
            onClick={(e) => void runWithSweep(e.currentTarget, loadProjects)}
            className="bg-[#FF4D94] font-mono text-[10px] font-bold tracking-wider text-white uppercase"
          >
            Retry
          </GlassButton>
        </GlassCard>
      ) : filtered.length === 0 ? (
        <GlassCard
          {...DISKLOS_GLASS_SURFACE}
          className="relative rounded-[28px] p-5 text-center sm:p-6"
        >
          <p className="font-display text-lg font-bold text-on-surface">
            No projects in this status
          </p>
          <p className="mt-1 text-sm text-on-surface-variant">
            Select another status above to view other projects.
          </p>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((proj) => {
            const norm = normalizeStatus(proj.status);
            const isExpanded = expandedId === proj.id;

            return (
              <GlassCard
                key={proj.id}
                {...DISKLOS_GLASS_SURFACE}
                className="relative flex flex-col justify-between gap-4 rounded-[28px] p-4 sm:p-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-3 py-1 font-mono text-[9px] font-bold tracking-wider uppercase ${
                        norm === "COMPLETED"
                          ? "pill-pink-3d"
                          : "surface-recessed text-primary-pink"
                      }`}
                    >
                      {norm}
                    </span>
                    <span className="surface-recessed rounded-full px-3 py-1 font-mono text-[10px] font-bold text-on-surface tabular-nums">
                      {formatPHP(proj.budget)}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-display text-xl font-extrabold leading-snug text-on-surface">
                        {proj.title}
                      </h2>
                      <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-on-surface-variant">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-primary-pink" aria-hidden="true" />
                        <span className="truncate">
                          {proj.location ?? "Brgy. San Lorenzo Ruiz"} • {proj.category}
                        </span>
                      </p>
                    </div>
                    <WidgetRing
                      percentage={proj.progress}
                      size={52}
                      strokeWidth={5}
                      label={`${proj.progress}%`}
                      ariaLabel={`${proj.title}: ${proj.progress}% complete`}
                    />
                  </div>

                  <RecessedProgressBar
                    percentage={proj.progress}
                    label={`Progress: ${proj.progress}%`}
                    valueText={`${proj.progress}%`}
                    size="md"
                  />
                </div>

                <div className="border-t border-white/10 pt-3">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : proj.id)}
                    aria-expanded={isExpanded}
                    className="flex w-full items-center justify-between font-mono text-[10px] font-bold tracking-wider text-primary-pink uppercase cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink"
                  >
                    <span>
                      {isExpanded
                        ? "Hide project summary"
                        : "Tap for scope & budget summary"}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="surface-recessed mt-3 space-y-2 rounded-2xl p-3.5 text-xs text-on-surface-variant">
                      <p className="leading-relaxed text-on-surface">
                        {proj.description || "Verified SK community project."}
                      </p>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10px] tabular-nums">
                        <span>Spent: {formatPHP(proj.spent)}</span>
                        {proj.targetDate && (
                          <span>Target: {formatDate(proj.targetDate)}</span>
                        )}
                        {proj.leadOfficial && <span>Lead: {proj.leadOfficial}</span>}
                      </div>
                    </div>
                  )}
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      {/* Grounded Archive Pointer (Links to Live Archived Filings on Transparency Board) */}
      <GlassCard
        {...DISKLOS_GLASS_SURFACE}
        className="relative flex flex-col items-start justify-between gap-3 rounded-[28px] p-4 sm:flex-row sm:items-center sm:p-5"
      >
        <div className="flex items-center gap-3">
          <div className="surface-recessed flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-primary-pink">
            <Archive className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="text-xs leading-relaxed text-on-surface-variant sm:text-sm">
            Looking for past liquidation reports or archived project filings? Browse the SK Transparency Board archive.
          </p>
        </div>

        <SweepButton
          href="/transparency?status=ARCHIVED"
          size="sm"
          material="tinted"
          icon={<ArrowRight className="h-3.5 w-3.5 text-primary-pink" aria-hidden="true" />}
          className={`${DISKLOS_SECONDARY_BTN_CLASS} shrink-0 font-mono text-[10px] font-bold tracking-wider uppercase`}
        >
          View Archive
        </SweepButton>
      </GlassCard>
    </div>
  );
}
