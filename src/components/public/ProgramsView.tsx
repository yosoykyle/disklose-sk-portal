"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Clock, MapPin, Users, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  BentoCard,
  PillButton,
  RecessedProgressBar,
  TactileTile,
  WidgetRing,
} from "@/components/ui";
import {
  calcPercent,
  fetchPrograms,
  formatDate,
  type PublicProgram,
} from "@/components/public/api";

const CATEGORIES = ["ALL", "CIVIC", "EDUCATION", "HEALTH", "ENVIRONMENT", "AID", "SPORTS"];

function parseMonthDay(dateStr: string): { month: string; day: string } {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) {
    return { month: "DEC", day: "14" };
  }
  const month = new Intl.DateTimeFormat("en-US", { month: "short" })
    .format(d)
    .toUpperCase();
  const day = String(d.getDate()).padStart(2, "0");
  return { month, day };
}

export function ProgramsView() {
  const [programs, setPrograms] = useState<PublicProgram[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("ALL");
  const [selected, setSelected] = useState<PublicProgram | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchPrograms()
      .then((items) => {
        if (mounted) {
          setPrograms(items);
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

  const featured = programs.find((p) => p.isFeatured) ?? programs[0] ?? null;
  const featuredDate = parseMonthDay(featured?.eventDate ?? "2026-12-14");

  const filtered = useMemo(() => {
    if (category === "ALL") return programs;
    return programs.filter((p) =>
      p.category.toUpperCase().includes(category)
    );
  }, [programs, category]);

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div>
        <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-primary-pink uppercase sm:text-[11px]">
          Programs &amp; Announcements
        </p>
        <h1 className="mt-0.5 font-display text-2xl font-extrabold tracking-tight text-on-surface sm:text-3xl lg:text-4xl">
          Youth Calendar
        </h1>
      </div>

      {/* 2-Column Desktop (Sticky Calendar/Controls Left + Programs List Right) */}
      <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
        <div className="space-y-4 lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
          {/* Featured Event */}
          <BentoCard
            variant="tonal"
            padding="lg"
            className="flex flex-col justify-between gap-5"
          >
            <div className="flex items-start gap-4">
              <div className="surface-recessed flex h-20 w-17 shrink-0 flex-col overflow-hidden rounded-[20px] text-center">
                <span className="pill-pink-3d py-1 font-mono text-[10px] font-bold tracking-widest uppercase leading-none">
                  {featuredDate.month}
                </span>
                <span className="flex flex-1 items-center justify-center font-display text-3xl font-extrabold leading-none text-on-surface tabular-nums">
                  {featuredDate.day}
                </span>
              </div>

              <div className="min-w-0 space-y-1.5">
                <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-primary-pink uppercase">
                  FEATURED • {featured?.category ?? "KK ASSEMBLY"}
                </span>
                <h2 className="font-display text-2xl font-extrabold leading-tight text-on-surface">
                  {featured?.title ?? "Q4 Youth Forum & Budget Consultation"}
                </h2>
                <p className="inline-flex items-center gap-1.5 text-xs text-on-surface-variant sm:text-sm">
                  <MapPin className="h-3.5 w-3.5 text-primary-pink" aria-hidden="true" />
                  <span>
                    {featured?.location ?? "Brgy. Covered Court"} •{" "}
                    {featured?.timeLabel ?? "2:00 PM"}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <PillButton
                variant="pink"
                size="md"
                onClick={() => featured && setSelected(featured)}
                disabled={!featured}
              >
                View Details
              </PillButton>
              <span className="surface-recessed rounded-full px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-wider text-primary-pink uppercase">
                OPEN REG.
              </span>
            </div>
          </BentoCard>

          {/* Summary KPIs */}
          <div className="grid grid-cols-2 gap-3.5">
            <TactileTile padding="md" className="flex flex-col justify-between gap-3">
              <div className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.14em] text-primary-pink uppercase">
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
                UPCOMING
              </div>
              <div>
                <p className="font-display text-2xl font-extrabold text-on-surface tabular-nums sm:text-3xl">
                  {loading ? "…" : `${programs.length} Events`}
                </p>
                <p className="mt-0.5 text-xs text-on-surface-variant">
                  Scheduled SK activities
                </p>
              </div>
            </TactileTile>

            <TactileTile padding="md" className="flex flex-col justify-between gap-3">
              <div className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.14em] text-primary-pink uppercase">
                <Users className="h-4 w-4" aria-hidden="true" />
                OPEN REG.
              </div>
              <div>
                <p className="font-display text-2xl font-extrabold text-on-surface sm:text-3xl">
                  Ages 15-30
                </p>
                <p className="mt-0.5 text-xs text-on-surface-variant">
                  Katipunan ng Kabataan
                </p>
              </div>
            </TactileTile>
          </div>

          {/* Category Filter Pills */}
          <div
            className="flex flex-wrap items-center gap-1.5 sm:gap-2"
            role="group"
            aria-label="Filter programs by category"
          >
            {CATEGORIES.map((cat) => (
              <PillButton
                key={cat}
                size="sm"
                variant="tactile"
                active={category === cat}
                onClick={() => setCategory(cat)}
                className="!px-3 !py-1.5 !text-[10px]"
              >
                {cat}
              </PillButton>
            ))}
          </div>
        </div>

        {/* Announcements & Programs — Wrapped in Raised BentoCard with Recessed Rows (1:1 Penpot 04) */}
        <BentoCard padding="md" className="space-y-3.5 overflow-hidden lg:col-span-7">
          <p className="font-mono text-[11px] font-bold tracking-[0.14em] text-on-surface-variant uppercase tabular-nums">
            ANNOUNCEMENTS &amp; PROGRAMS ({filtered.length})
          </p>

          {loading ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {[0, 1, 2, 3].map((i) => (
                <TactileTile key={i} variant="recessed" className="h-28 animate-pulse">
                  <span className="sr-only">Loading programs…</span>
                </TactileTile>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <TactileTile variant="recessed" padding="lg" className="text-center">
              <p className="font-display text-lg font-bold text-on-surface">
                No programs found in this category
              </p>
              <p className="mt-1 text-sm text-on-surface-variant">
                Select “ALL” above to see all upcoming barangay youth events.
              </p>
            </TactileTile>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {filtered.map((prog) => {
                const md = parseMonthDay(prog.eventDate);
                return (
                  <button
                    key={prog.id}
                    type="button"
                    onClick={() => setSelected(prog)}
                    className="w-full min-w-0 max-w-full text-left rounded-[16px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink cursor-pointer"
                  >
                    <TactileTile
                      interactive
                      variant="recessed"
                      padding="md"
                      className="flex h-full w-full min-w-0 flex-col justify-between gap-2.5 overflow-hidden rounded-[16px]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="pill-pink-3d rounded-full px-3 py-0.5 font-mono text-[9px] font-bold tracking-wider uppercase tabular-nums">
                          {md.month} {md.day}
                        </span>
                        <span className="pill-tactile-3d rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-wider text-primary-pink uppercase">
                          {prog.category}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-display text-base font-extrabold text-on-surface sm:text-lg">
                          {prog.title}
                        </h3>
                        <p className="mt-1 text-xs text-on-surface-variant line-clamp-2">
                          {prog.description}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] font-bold text-on-surface-variant">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-primary-pink" aria-hidden="true" />
                          {prog.location}
                        </span>
                        {prog.timeLabel && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3 text-primary-pink" aria-hidden="true" />
                            {prog.timeLabel}
                          </span>
                        )}
                      </div>
                    </TactileTile>
                  </button>
                );
              })}
            </div>
          )}
        </BentoCard>
      </div>

      {/* Program Details Radix Dialog */}
      <Dialog.Root
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs" />
          <Dialog.Content className="surface-bento fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-[28px] p-6 focus:outline-none">
            {selected && (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <span className="pill-pink-3d rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-wider uppercase">
                    {selected.category}
                  </span>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Close program details"
                      className="pill-tactile-3d flex h-8 w-8 items-center justify-center rounded-full text-on-surface cursor-pointer focus-visible:outline-2 focus-visible:outline-primary-pink"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </Dialog.Close>
                </div>

                <div>
                  <Dialog.Title className="font-display text-2xl font-extrabold text-on-surface">
                    {selected.title}
                  </Dialog.Title>
                  <Dialog.Description className="mt-2 text-sm leading-relaxed text-on-surface-variant">
                    {selected.description}
                  </Dialog.Description>
                </div>

                <TactileTile variant="recessed" padding="sm" className="space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-on-surface-variant uppercase">Date</span>
                    <span className="font-bold text-on-surface">
                      {formatDate(selected.eventDate)}
                      {selected.timeLabel ? ` • ${selected.timeLabel}` : ""}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-on-surface-variant uppercase">Venue</span>
                    <span className="font-bold text-on-surface">{selected.location}</span>
                  </div>
                  {selected.organizer && (
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-on-surface-variant uppercase">Organizer</span>
                      <span className="font-bold text-on-surface">{selected.organizer}</span>
                    </div>
                  )}
                </TactileTile>

                {selected.slots != null && selected.slots > 0 && (
                  <TactileTile variant="recessed" padding="sm" className="flex items-center gap-4">
                    <WidgetRing
                      percentage={calcPercent(selected.registered ?? 0, selected.slots)}
                      size={56}
                      strokeWidth={5.5}
                      label={`${calcPercent(selected.registered ?? 0, selected.slots)}%`}
                      ariaLabel="Participant capacity filled"
                    />
                    <div className="min-w-0 flex-1">
                      <RecessedProgressBar
                        percentage={calcPercent(selected.registered ?? 0, selected.slots)}
                        label="Participant Capacity"
                        valueText={`${selected.registered ?? 0} / ${selected.slots} SLOTS`}
                        size="md"
                      />
                    </div>
                  </TactileTile>
                )}

                <div className="flex justify-end pt-1">
                  <Dialog.Close asChild>
                    <PillButton variant="pink" size="md">
                      Got It
                    </PillButton>
                  </Dialog.Close>
                </div>
              </div>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
