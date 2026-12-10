"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { AlertCircle, CalendarDays, Clock, MapPin, RefreshCw, UserPlus, Users } from "lucide-react";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { GlassInput } from "@/components/liquid-glass/glass-input";
import { toast } from "@/components/liquid-glass/glass-toast";
import {
  DISKLOS_GLASS_SURFACE,
  DISKLOS_INPUT_CLASS,
  DISKLOS_INPUT_OPTICS,
  runWithSweep,
} from "@/lib/disklose-glass";
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from "@/components/liquid-glass/glass-dialog";
import { GlassSelect } from "@/components/liquid-glass/glass-select";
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
  registerForProgram,
  type PublicProgram,
} from "@/components/public/api";

const CATEGORIES = ["ALL", "CIVIC", "EDUCATION", "HEALTH", "ENVIRONMENT", "AID", "SPORTS"];

function parseMonthDay(dateStr?: string | null): { month: string; day: string } {
  if (!dateStr) return { month: "TBA", day: "--" };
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
  const [loadError, setLoadError] = useState(false);
  const [category, setCategory] = useState("ALL");
  const [selected, setSelected] = useState<PublicProgram | null>(null);
  const [regName, setRegName] = useState("");
  const [regAge, setRegAge] = useState("");
  const [regPurok, setRegPurok] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);

  const openSlotsSummary = useMemo(() => {
    const active = programs.filter(
      (p) => p.status === "UPCOMING" || p.status === "ONGOING"
    );
    const capped = active.filter((p) => p.slots != null && p.slots > 0);
    if (capped.length === 0) {
      return active.length > 0 ? "Open" : "0";
    }
    const remaining = capped.reduce(
      (acc, p) => acc + Math.max(0, (p.slots ?? 0) - (p.registered ?? 0)),
      0
    );
    return `${remaining} Slots`;
  }, [programs]);

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setIsRegistering(true);
    try {
      const res = await registerForProgram(selected.id, {
        fullName: regName.trim(),
        age: Number(regAge),
        purok: regPurok.trim(),
        contactEmail: regEmail.trim() || undefined,
      });
      setPrograms((prev) =>
        prev.map((p) =>
          p.id === selected.id ? { ...p, registered: res.registeredCount } : p
        )
      );
      setSelected((prev) =>
        prev ? { ...prev, registered: res.registeredCount } : null
      );
      setRegName("");
      setRegAge("");
      setRegPurok("");
      setRegEmail("");
      toast.success("Registration confirmed", {
        description: `You are registered for ${selected.title}.`,
      });
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Unable to complete registration.";
      toast.dismiss();
      toast.error(msg);
    } finally {
      setIsRegistering(false);
    }
  };

  const loadPrograms = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const items = await fetchPrograms();
      setPrograms(items);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPrograms();
  }, [loadPrograms]);

  const featured = programs.find((p) => p.isFeatured) ?? programs[0] ?? null;
  const featuredDate = parseMonthDay(featured?.eventDate);

  const filtered = useMemo(() => {
    if (category === "ALL") return programs;
    return programs.filter((p) =>
      p.category.toUpperCase().includes(category)
    );
  }, [programs, category]);

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <div>
        <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-primary-pink uppercase sm:text-[11px]">
          PROGRAMS &amp; ANNOUNCEMENTS
        </p>
        <h1 className="mt-1 font-display text-2xl font-extrabold leading-tight tracking-tight text-balance text-on-surface sm:text-3xl lg:text-4xl">
          Youth Calendar
        </h1>
      </div>

      {/* 2-Column Desktop (Sticky Calendar/Controls Left + Programs List Right) */}
      <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
        <div className="space-y-4 lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
          {/* Featured Event or Honest Empty/Error State */}
          {loading ? (
            <BentoCard variant="tonal" padding="lg" className="h-44 animate-pulse">
              <span className="sr-only">Loading featured event…</span>
            </BentoCard>
          ) : loadError ? (
            <BentoCard variant="tonal" padding="lg" className="space-y-4">
              <div className="flex items-start gap-3">
                <AlertCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-primary-pink"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="font-display text-lg font-extrabold text-on-surface">
                    Unable to load calendar events
                  </h2>
                  <p className="mt-1 text-xs text-on-surface-variant">
                    The SK programs calendar is temporarily unreachable. Please retry.
                  </p>
                </div>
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
                onClick={(e) => void runWithSweep(e.currentTarget, loadPrograms)}
                className="bg-[#FF4D94] font-mono text-[10px] font-bold tracking-wider text-white uppercase"
              >
                Retry
              </GlassButton>
            </BentoCard>
          ) : featured ? (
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
                    FEATURED • {featured.category}
                  </span>
                  <h2 className="font-display text-xl font-extrabold leading-tight text-on-surface sm:text-2xl">
                    {featured.title}
                  </h2>
                  <p className="inline-flex items-center gap-1.5 text-xs text-on-surface-variant sm:text-sm">
                    <MapPin className="h-3.5 w-3.5 text-primary-pink" aria-hidden="true" />
                    <span>
                      {featured.location} • {featured.timeLabel}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <PillButton
                  variant="pink"
                  size="md"
                  onClick={() => setSelected(featured)}
                >
                  View Details
                </PillButton>
                <span className="surface-recessed rounded-full px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-wider text-primary-pink uppercase">
                  OPEN REG.
                </span>
              </div>
            </BentoCard>
          ) : (
            <BentoCard variant="tonal" padding="lg" className="space-y-2">
              <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-primary-pink uppercase">
                UPCOMING SCHEDULE
              </p>
              <h2 className="font-display text-lg font-extrabold text-on-surface">
                No scheduled events yet
              </h2>
              <p className="text-xs leading-relaxed text-on-surface-variant">
                Upcoming Katipunan ng Kabataan assemblies and youth workshops will appear here once posted by the SK Council.
              </p>
            </BentoCard>
          )}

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
                OPEN SLOTS
              </div>
              <div>
                <p className="font-display text-2xl font-extrabold text-on-surface tabular-nums sm:text-3xl">
                  {loading ? "…" : loadError ? "—" : openSlotsSummary}
                </p>
                <p className="mt-0.5 text-xs text-on-surface-variant">
                  Katipunan ng Kabataan (15–30)
                </p>
              </div>
            </TactileTile>
          </div>

          {/* Category Filter — Liquid Glass Morphing Select */}
          <GlassCard
            {...DISKLOS_GLASS_SURFACE}
            className="relative rounded-[28px] p-4 sm:p-5"
          >
            <GlassSelect
              label={
                <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-on-surface-variant uppercase">
                  FILTER BY CATEGORY
                </span>
              }
              value={category}
              onValueChange={(v) => {
                if (v) setCategory(v);
              }}
              tempo="quick"
              className="w-full"
              options={CATEGORIES.map((cat) => ({ value: cat, label: cat }))}
            />
          </GlassCard>
        </div>

        {/* Announcements & Programs — Liquid Glass Sheet with Recessed Rows */}
        <GlassCard
          {...DISKLOS_GLASS_SURFACE}
          className="relative space-y-3.5 rounded-[28px] p-4 sm:p-5 lg:col-span-7"
        >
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
        </GlassCard>
      </div>

      {/* Program Details Liquid Glass Dialog */}
      <GlassDialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <GlassDialogContent>
          {selected && (
            <>
              <div className="flex items-center gap-2">
                <span className="pill-pink-3d rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-wider uppercase">
                  {selected.category}
                </span>
              </div>

              <GlassDialogTitle className="font-display text-2xl font-extrabold text-on-surface">
                {selected.title}
              </GlassDialogTitle>
              <GlassDialogDescription className="text-sm leading-relaxed text-on-surface-variant">
                {selected.description}
              </GlassDialogDescription>

              <div className="min-h-0 flex-1 space-y-3 overflow-y-auto">
                <TactileTile variant="recessed" padding="sm" className="space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-on-surface-variant uppercase">Date</span>
                    <span className="font-bold text-on-surface">
                      {formatDate(selected.eventDate)}
                      {selected.timeLabel ? ` • ${selected.timeLabel}` : ""}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-on-surface-variant uppercase">Venue</span>
                    <span className="font-bold text-on-surface">{selected.location}</span>
                  </div>
                  {selected.organizer && (
                    <div className="flex items-center justify-between gap-2">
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

                {(selected.status === "UPCOMING" || selected.status === "ONGOING") &&
                  (selected.slots == null ||
                    (selected.registered ?? 0) < selected.slots) && (
                    <form
                      onSubmit={handleRegister}
                      className="surface-recessed space-y-3 rounded-[18px] p-3.5"
                    >
                      <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.14em] text-primary-pink uppercase">
                        <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>REGISTER FOR THIS EVENT (AGES 15–30)</span>
                      </p>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        <GlassInput
                          id="reg-name"
                          name="fullName"
                          size="sm"
                          material="tinted"
                          optics={DISKLOS_INPUT_OPTICS}
                          required
                          clearable={false}
                          value={regName}
                          onValueChange={setRegName}
                          placeholder="Full name…"
                          aria-label="Full name"
                          className={DISKLOS_INPUT_CLASS}
                        />
                        <GlassInput
                          id="reg-age"
                          name="age"
                          type="number"
                          inputMode="numeric"
                          min={15}
                          max={30}
                          size="sm"
                          material="tinted"
                          optics={DISKLOS_INPUT_OPTICS}
                          required
                          clearable={false}
                          value={regAge}
                          onValueChange={setRegAge}
                          placeholder="Age (15–30)…"
                          aria-label="Age"
                          className={DISKLOS_INPUT_CLASS}
                        />
                      </div>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        <GlassInput
                          id="reg-purok"
                          name="purok"
                          size="sm"
                          material="tinted"
                          optics={DISKLOS_INPUT_OPTICS}
                          required
                          clearable={false}
                          value={regPurok}
                          onValueChange={setRegPurok}
                          placeholder="Purok / Zone…"
                          aria-label="Purok or zone"
                          className={DISKLOS_INPUT_CLASS}
                        />
                        <GlassInput
                          id="reg-email"
                          name="contactEmail"
                          type="email"
                          size="sm"
                          material="tinted"
                          optics={DISKLOS_INPUT_OPTICS}
                          clearable={false}
                          value={regEmail}
                          onValueChange={setRegEmail}
                          placeholder="Email (optional)…"
                          aria-label="Email (optional)"
                          className={DISKLOS_INPUT_CLASS}
                        />
                      </div>
                      <div className="flex justify-end">
                        <GlassButton
                          type="submit"
                          size="sm"
                          material="tinted"
                          disabled={isRegistering}
                          className="bg-[#FF4D94] font-mono text-[10px] font-bold tracking-wider text-white uppercase"
                        >
                          {isRegistering ? "Registering…" : "Confirm Registration"}
                        </GlassButton>
                      </div>
                    </form>
                  )}
              </div>

              <GlassDialogFooter>
                <GlassDialogClose
                  variant="solid"
                  className="!bg-[#FF4D94] !text-white"
                >
                  Got It
                </GlassDialogClose>
              </GlassDialogFooter>
            </>
          )}
        </GlassDialogContent>
      </GlassDialog>
    </div>
  );
}
