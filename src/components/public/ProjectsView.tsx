"use client";

import { useEffect, useMemo, useState } from "react";
import { Archive, ArrowRight, ChevronDown, ChevronUp, MapPin } from "lucide-react";
import {
  BentoCard,
  PillButton,
  RecessedProgressBar,
  TactileTile,
  WidgetRing,
} from "@/components/ui";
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
  const [projects, setProjects] = useState<PublicProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<ProjectFilter>("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchProjects()
      .then((items) => {
        if (mounted) {
          setProjects(items);
          setLoading(false);
        }
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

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

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div>
        <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-primary-pink uppercase sm:text-[11px]">
          Projects &amp; Accomplishments
        </p>
        <h1 className="mt-0.5 font-display text-2xl font-extrabold tracking-tight text-on-surface sm:text-3xl lg:text-4xl">
          Community Projects
        </h1>
      </div>

      {/* Filter Pills */}
      <div
        className="flex flex-wrap items-center gap-1.5 sm:gap-2"
        role="group"
        aria-label="Filter projects by status"
      >
        <PillButton
          size="sm"
          variant="tactile"
          active={filter === "ALL"}
          onClick={() => setFilter("ALL")}
          className="!px-3 !py-1.5 !text-[10px]"
        >
          All ({counts.all})
        </PillButton>
        <PillButton
          size="sm"
          variant="tactile"
          active={filter === "ONGOING"}
          onClick={() => setFilter("ONGOING")}
          className="!px-3 !py-1.5 !text-[10px]"
        >
          Ongoing ({counts.ongoing})
        </PillButton>
        <PillButton
          size="sm"
          variant="tactile"
          active={filter === "COMPLETED"}
          onClick={() => setFilter("COMPLETED")}
          className="!px-3 !py-1.5 !text-[10px]"
        >
          Done ({counts.completed})
        </PillButton>
        <PillButton
          size="sm"
          variant="tactile"
          active={filter === "PLANNED"}
          onClick={() => setFilter("PLANNED")}
          className="!px-3 !py-1.5 !text-[10px]"
        >
          Planned ({counts.planned})
        </PillButton>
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
            FY 2026
          </span>
        </TactileTile>

        <TactileTile padding="md" className="flex min-w-0 items-center justify-between gap-2 sm:gap-4">
          <div className="min-w-0">
            <p className="font-mono text-[9px] font-bold tracking-[0.12em] text-on-surface-variant uppercase sm:text-[10px]">
              AVG. COMPLETION
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-primary-pink tabular-nums sm:text-4xl">
              {loading ? "…" : `${avgCompletion}%`}
            </p>
            <span className="pill-pink-3d mt-1 inline-block rounded-full px-2 py-0.5 font-mono text-[8px] font-bold tracking-wider uppercase sm:px-2.5 sm:text-[9px]">
              ON TRACK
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
      ) : filtered.length === 0 ? (
        <BentoCard padding="lg" className="text-center">
          <p className="font-display text-lg font-bold text-on-surface">
            No projects in this status
          </p>
          <p className="mt-1 text-sm text-on-surface-variant">
            Select another filter pill above to browse SK initiatives.
          </p>
        </BentoCard>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((proj) => {
            const norm = normalizeStatus(proj.status);
            const isExpanded = expandedId === proj.id;

            return (
              <BentoCard key={proj.id} padding="md" className="flex flex-col justify-between gap-4">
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
              </BentoCard>
            );
          })}
        </div>
      )}

      {/* 2025 Turnover & Archive Card (Matches Penpot 03 Projects) */}
      <BentoCard
        shape="asymmetric"
        variant="tonal"
        padding="lg"
        className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div className="flex items-start gap-3.5">
          <div className="surface-recessed flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-primary-pink">
            <Archive className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-lg font-extrabold text-on-surface">
              2025 Turnover &amp; Archive
            </h2>
            <p className="mt-0.5 max-w-xl text-xs leading-relaxed text-on-surface-variant sm:text-sm">
              Browse past SK accomplishments, COA liquidation summaries, and DILG MC
              2023-047 turnover records.
            </p>
          </div>
        </div>

        <PillButton href="/transparency" variant="pink" size="md">
          <span>OPEN ARCHIVE</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </PillButton>
      </BentoCard>
    </div>
  );
}
