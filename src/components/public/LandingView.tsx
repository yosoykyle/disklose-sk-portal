"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import {
  BentoCard,
  PillButton,
  RecessedProgressBar,
  TactileTile,
  WidgetRing,
} from "@/components/ui";
import {
  calcPercent,
  fetchBudget,
  fetchDisclosures,
  fetchFeedback,
  fetchPrograms,
  fetchProjects,
  formatPHP,
  type PublicBudgetSummary,
  type PublicDisclosure,
  type PublicProgram,
  type PublicProject,
} from "@/components/public/api";

interface LandingData {
  budget: PublicBudgetSummary | null;
  disclosures: PublicDisclosure[];
  projects: PublicProject[];
  programs: PublicProgram[];
  feedbackCount: number;
}

export function LandingView() {
  const [data, setData] = useState<LandingData>({
    budget: null,
    disclosures: [],
    projects: [],
    programs: [],
    feedbackCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    Promise.allSettled([
      fetchBudget(),
      fetchDisclosures(),
      fetchProjects(),
      fetchPrograms(),
      fetchFeedback(),
    ]).then(([budgetRes, discRes, projRes, progRes, fbRes]) => {
      if (!mounted) return;
      setData({
        budget: budgetRes.status === "fulfilled" ? budgetRes.value : null,
        disclosures: discRes.status === "fulfilled" ? discRes.value : [],
        projects: projRes.status === "fulfilled" ? projRes.value : [],
        programs: progRes.status === "fulfilled" ? progRes.value : [],
        feedbackCount: fbRes.status === "fulfilled" ? fbRes.value.length : 0,
      });
      setLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const totalBudget = data.budget?.totalAllocated || 1250000;
  const utilRate = data.budget?.utilizationRate ?? 68;
  const categories =
    data.budget && data.budget.categories.length > 0
      ? data.budget.categories.slice(0, 4)
      : [
          { id: "edu", name: "Education", allocated: 437500, utilized: 320000 },
          { id: "spt", name: "Sports & Youth", allocated: 312500, utilized: 215000 },
          { id: "hlt", name: "Health", allocated: 275000, utilized: 185000 },
          { id: "eco", name: "Environment", allocated: 225000, utilized: 130000 },
        ];

  const featuredDisclosure = data.disclosures[0] ?? null;
  const featuredProgram = data.programs[0] ?? null;
  const topProjects = data.projects.slice(0, 2);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* TOP HERO BENTO (Matches 00 Portal Landing Desktop 1280x844) */}
      <section className="grid gap-4 lg:grid-cols-12">
        {/* Hero Left — 7 cols */}
        <BentoCard padding="lg" className="flex flex-col justify-between gap-6 lg:col-span-7">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="surface-recessed rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-[0.14em] text-primary-pink uppercase">
                BRGY. SAN LORENZO RUIZ • SAN PEDRO
              </span>
              <span className="pill-tactile-3d rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-[0.14em] text-on-surface uppercase">
                PUBLIC PORTAL
              </span>
            </div>

            <h1 className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-balance text-on-surface sm:text-5xl">
              Clear SK Records for{" "}
              <span className="text-primary-pink">Every San Lorenzo Youth.</span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-on-surface-variant sm:text-[15px]">
              Explore verified CBYDP, ABYIP, and SOBA filings, plain-language 10% SK budget
              breakdowns, community project progress, and youth feedback in one mobile-first
              web portal.
            </p>
          </div>

          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <PillButton href="/transparency" variant="pink" size="lg">
                <span>Open Transparency Board</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </PillButton>
              <PillButton href="/feedback" variant="recessed" size="lg">
                <span>Submit Youth Feedback</span>
              </PillButton>
            </div>

            {/* 3 Hero Trust Metric Wells (Recessed per Penpot 00 Landing) */}
            <div className="grid grid-cols-3 gap-3">
              <TactileTile variant="recessed" padding="sm">
                <p className="font-mono text-[9px] font-bold tracking-[0.12em] text-on-surface-variant uppercase">
                  LOGIN REQUIRED
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-on-surface tabular-nums">
                  0
                </p>
                <p className="mt-0.5 text-[11px] text-on-surface-variant">
                  Instant public access
                </p>
              </TactileTile>

              <TactileTile variant="recessed" padding="sm">
                <p className="font-mono text-[9px] font-bold tracking-[0.12em] text-on-surface-variant uppercase">
                  SK FUND VIA ABYIP
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-primary-pink tabular-nums">
                  10%
                </p>
                <p className="mt-0.5 text-[11px] text-on-surface-variant">
                  RA 10742 / RA 11768
                </p>
              </TactileTile>

              <TactileTile variant="recessed" padding="sm">
                <p className="font-mono text-[9px] font-bold tracking-[0.12em] text-on-surface-variant uppercase">
                  BILINGUAL PORTAL
                </p>
                <p className="mt-1 font-display text-2xl font-extrabold text-on-surface">
                  EN / FIL
                </p>
                <p className="mt-0.5 text-[11px] text-on-surface-variant">
                  Plain-language view
                </p>
              </TactileTile>
            </div>
          </div>
        </BentoCard>

        {/* Hero Right — 5 cols */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          {/* 2026 SK FUND UTILIZATION — Apple HIG Widget */}
          <BentoCard padding="md" className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-primary-pink uppercase">
                2026 SK FUND UTILIZATION
              </p>
              <span className="surface-recessed rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-wider text-on-surface-variant uppercase">
                LIVE DATA
              </span>
            </div>

            <div className="flex items-center gap-5">
              <WidgetRing
                percentage={loading ? 0 : utilRate}
                size={104}
                strokeWidth={9}
                label={loading ? "…" : `${utilRate}%`}
                sublabel="UTILIZED"
                ariaLabel={`${utilRate}% of 2026 SK Fund utilized`}
              />

              <div className="min-w-0 flex-1 space-y-2.5">
                <div>
                  <p className="font-mono text-[9px] font-bold tracking-[0.14em] text-on-surface-variant uppercase">
                    ANNUAL 10% ALLOCATION
                  </p>
                  <p className="mt-0.5 font-display text-2xl font-extrabold tracking-tight text-on-surface tabular-nums">
                    {loading ? "Loading…" : formatPHP(totalBudget)}
                  </p>
                </div>
                <div className="space-y-1.5 border-t border-white/10 pt-2">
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
              </div>
            </div>
          </BentoCard>

          {/* 2 Side-by-Side Featured Cards: ABYIP 2026 + KK ASSEMBLY */}
          <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
            <Link
              href={
                featuredDisclosure
                  ? `/transparency/${featuredDisclosure.id}`
                  : "/transparency"
              }
              className="group block rounded-[28px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink"
            >
              <BentoCard
                interactive
                padding="md"
                className="flex h-full flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <span className="pill-pink-3d inline-block rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-wider uppercase">
                    ABYIP 2026
                  </span>
                  <h2 className="font-display text-lg font-extrabold leading-tight text-on-surface group-hover:text-primary-pink">
                    Youth Investment
                  </h2>
                  <div className="surface-recessed space-y-1 rounded-[14px] p-2.5">
                    <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-on-surface">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-primary-pink" aria-hidden="true" />
                      CYDO &amp; DILG Verified
                    </p>
                    <p className="text-[10px] text-on-surface-variant">
                      Plain-language EN/FIL summary
                    </p>
                  </div>
                </div>
                <span className="font-mono text-[10px] font-bold text-primary-pink uppercase">
                  Tap to open full disclosure →
                </span>
              </BentoCard>
            </Link>

            <Link
              href="/programs"
              className="group block rounded-[28px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink"
            >
              <BentoCard
                interactive
                variant="tonal"
                padding="md"
                className="flex h-full flex-col justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className="surface-recessed flex h-14 w-13 shrink-0 flex-col overflow-hidden rounded-[16px] text-center">
                    <span className="pill-pink-3d py-0.5 font-mono text-[8px] font-bold tracking-widest uppercase leading-tight">
                      DEC
                    </span>
                    <span className="flex flex-1 items-center justify-center font-display text-xl font-extrabold leading-none text-on-surface tabular-nums">
                      14
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono text-[9px] font-bold tracking-wider text-primary-pink uppercase">
                      KK ASSEMBLY
                    </p>
                    <h2 className="mt-0.5 font-display text-base font-extrabold leading-tight text-on-surface line-clamp-2 group-hover:text-primary-pink">
                      {featuredProgram?.title ?? "Q4 Youth Forum"}
                    </h2>
                  </div>
                </div>
                <div className="space-y-1 text-[11px] text-on-surface-variant">
                  <p className="truncate">
                    {featuredProgram?.location ?? "Brgy. Covered Court"} •{" "}
                    {featuredProgram?.timeLabel ?? "2:00 PM"}
                  </p>
                  <p className="font-mono text-[10px] font-bold text-primary-pink uppercase">
                    Open to Ages 15-30
                  </p>
                </div>
              </BentoCard>
            </Link>
          </div>
        </div>
      </section>

      {/* PUBLIC PORTAL MODULES (5-Column Bento Row matching Penpot 00 Landing) */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <p className="font-mono text-[11px] font-bold tracking-[0.14em] text-on-surface-variant uppercase">
            PUBLIC PORTAL MODULES (NO ACCOUNT REQUIRED)
          </p>
          <span className="surface-recessed rounded-full px-3 py-1 font-mono text-[9px] font-bold tracking-wider text-primary-pink uppercase">
            PORTAL MODULES
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {/* 01 Transparency Board */}
          <Link href="/transparency" className="group block rounded-[28px]">
            <BentoCard interactive padding="sm" className="flex h-full flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold text-primary-pink">01</span>
                  <span className="surface-recessed rounded-full px-2 py-0.5 font-mono text-[8px] font-bold uppercase text-on-surface-variant">
                    PUBLIC
                  </span>
                </div>
                <h3 className="font-display text-base font-extrabold leading-snug text-on-surface group-hover:text-primary-pink">
                  SK Transparency Board
                </h3>
                <div className="space-y-2">
                  <div className="surface-recessed rounded-xl px-2.5 py-2">
                    <p className="truncate text-[11px] font-bold text-on-surface">CBYDP 2024-2026</p>
                    <p className="truncate font-mono text-[9px] text-on-surface-variant">DILG MC 2023-068 • Posted</p>
                  </div>
                  <div className="surface-recessed rounded-xl px-2.5 py-2">
                    <p className="truncate text-[11px] font-bold text-on-surface">ABYIP 2026 Plan</p>
                    <p className="truncate font-mono text-[9px] text-on-surface-variant">10% SK Fund • Active</p>
                  </div>
                </div>
              </div>
              <span className="font-mono text-[10px] font-bold text-primary-pink uppercase">
                Explore Board →
              </span>
            </BentoCard>
          </Link>

          {/* 02 Budget Insights */}
          <Link href="/budget" className="group block rounded-[28px]">
            <BentoCard interactive padding="sm" className="flex h-full flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold text-primary-pink">02</span>
                  <span className="surface-recessed rounded-full px-2 py-0.5 font-mono text-[8px] font-bold uppercase text-on-surface-variant">
                    EN / FIL
                  </span>
                </div>
                <h3 className="font-display text-base font-extrabold leading-snug text-on-surface group-hover:text-primary-pink">
                  Simplified Budget Insights
                </h3>
                <div className="surface-recessed flex h-24 items-end justify-between gap-2 rounded-2xl px-3 pb-2.5 pt-3">
                  {[
                    { code: "EDU", pct: 35, h: "h-12" },
                    { code: "SPT", pct: 25, h: "h-9" },
                    { code: "HLT", pct: 22, h: "h-8" },
                    { code: "ECO", pct: 18, h: "h-6" },
                  ].map((bar) => (
                    <div key={bar.code} className="flex flex-1 flex-col items-center gap-1">
                      <span className="font-mono text-[8px] font-bold text-on-surface-variant tabular-nums">
                        {bar.pct}%
                      </span>
                      <div className={`pill-pink-3d w-full rounded-full ${bar.h}`} />
                      <span className="font-mono text-[8px] font-bold text-on-surface">
                        {bar.code}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <span className="font-mono text-[10px] font-bold text-primary-pink uppercase">
                View Budget →
              </span>
            </BentoCard>
          </Link>

          {/* 03 Projects */}
          <Link href="/projects" className="group block rounded-[28px]">
            <BentoCard interactive padding="sm" className="flex h-full flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold text-primary-pink">03</span>
                  <span className="surface-recessed rounded-full px-2 py-0.5 font-mono text-[8px] font-bold uppercase text-on-surface-variant tabular-nums">
                    {data.projects.length || 12} ITEMS
                  </span>
                </div>
                <h3 className="font-display text-base font-extrabold leading-snug text-on-surface group-hover:text-primary-pink">
                  Projects &amp; Accomplishments
                </h3>
                <div className="space-y-2.5">
                  <div className="surface-recessed rounded-xl px-2.5 py-2">
                    <p className="truncate text-[11px] font-bold text-on-surface">
                      {topProjects[0]?.title ?? "Study Hub Wi-Fi"} ({topProjects[0]?.progress ?? 80}%)
                    </p>
                    <RecessedProgressBar percentage={topProjects[0]?.progress ?? 80} size="sm" className="mt-1.5" />
                  </div>
                  <div className="surface-recessed rounded-xl px-2.5 py-2">
                    <p className="truncate text-[11px] font-bold text-on-surface">
                      {topProjects[1]?.title ?? "Solar Streetlights"} ({topProjects[1]?.progress ?? 100}%)
                    </p>
                    <RecessedProgressBar percentage={topProjects[1]?.progress ?? 100} size="sm" className="mt-1.5" />
                  </div>
                </div>
              </div>
              <span className="font-mono text-[10px] font-bold text-primary-pink uppercase">
                View Projects →
              </span>
            </BentoCard>
          </Link>

          {/* 04 Programs & Announcements */}
          <Link href="/programs" className="group block rounded-[28px]">
            <BentoCard interactive padding="sm" className="flex h-full flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold text-primary-pink">04</span>
                  <span className="surface-recessed rounded-full px-2 py-0.5 font-mono text-[8px] font-bold uppercase text-on-surface-variant">
                    CALENDAR
                  </span>
                </div>
                <h3 className="font-display text-base font-extrabold leading-snug text-on-surface group-hover:text-primary-pink">
                  Programs &amp; Announcements
                </h3>
                <div className="space-y-2">
                  <div className="surface-recessed flex items-center gap-2 rounded-xl px-2.5 py-2">
                    <span className="pill-pink-3d shrink-0 rounded-full px-2 py-0.5 font-mono text-[8px] font-bold uppercase">
                      DEC 14
                    </span>
                    <span className="truncate text-[11px] font-bold text-on-surface">
                      Q4 KK Assembly
                    </span>
                  </div>
                  <div className="surface-recessed flex items-center gap-2 rounded-xl px-2.5 py-2">
                    <span className="pill-tactile-3d shrink-0 rounded-full px-2 py-0.5 font-mono text-[8px] font-bold uppercase">
                      DEC 18
                    </span>
                    <span className="truncate text-[11px] font-bold text-on-surface">
                      Digital Skills Lab
                    </span>
                  </div>
                </div>
              </div>
              <span className="font-mono text-[10px] font-bold text-primary-pink uppercase">
                See Calendar →
              </span>
            </BentoCard>
          </Link>

          {/* 05 Youth Feedback */}
          <Link href="/feedback" className="group block rounded-[28px]">
            <BentoCard interactive padding="sm" className="flex h-full flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold text-primary-pink">05</span>
                  <span className="surface-recessed rounded-full px-2 py-0.5 font-mono text-[8px] font-bold uppercase text-on-surface-variant">
                    RA 10173
                  </span>
                </div>
                <h3 className="font-display text-base font-extrabold leading-snug text-on-surface group-hover:text-primary-pink">
                  Youth Feedback &amp; Suggestions
                </h3>
                <div className="surface-recessed rounded-xl px-2.5 py-2.5">
                  <p className="text-[11px] italic leading-snug text-on-surface-variant">
                    “Extend Study Hub hours on Saturdays…”
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 font-mono text-[9px] font-bold text-primary-pink uppercase">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  ANONYMOUS MODE: ON
                </div>
              </div>
              <span className="font-mono text-[10px] font-bold text-primary-pink uppercase">
                Send Feedback →
              </span>
            </BentoCard>
          </Link>
        </div>
      </section>
    </div>
  );
}
