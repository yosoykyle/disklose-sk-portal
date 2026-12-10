"use client";

import { useState, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Building2,
  CalendarDays,
  FileCheck2,
  FolderKanban,
  GraduationCap,
  MessageSquareHeart,
  PieChart,
  ShieldCheck,
  Users,
} from "lucide-react";
import { ScallopLogo } from "@/components/brand/ScallopLogo";
import {
  BentoCard,
  TactileTile,
  WidgetRing,
} from "@/components/ui";
import { SweepButton } from "@/components/ui/SweepButton";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import {
  DISKLOS_GLASS_SURFACE,
  DISKLOS_SECONDARY_BTN_CLASS,
  navigateWithSweep,
} from "@/lib/disklose-glass";

const GROUP_4_MEMBERS = [
  { num: "01", name: "Baluyot, Kyle F." },
  { num: "02", name: "Cabrera, Jilwin Greg C." },
  { num: "03", name: "Consorte, Francisco L., Jr." },
  { num: "04", name: "Diaz, Warien M." },
  { num: "05", name: "Ebarsabal, Mary Joy" },
  { num: "06", name: "Gutay, Johnella Llana Muriel A." },
  { num: "07", name: "Lelis, Ariane Jasmine T." },
  { num: "08", name: "Miñoza, Leovie S." },
  { num: "09", name: "Obeda, Rachel B." },
  { num: "10", name: "Tizon, Kandy R." },
] as const;

type ProposalTab = "gap" | "pillars" | "legal";

const PROPOSAL_TABS: { id: ProposalTab; label: string }[] = [
  { id: "gap", label: "Research Gap" },
  { id: "pillars", label: "Solution Pillars" },
  { id: "legal", label: "Legal & Tech" },
];

const PORTAL_LAUNCHERS = [
  {
    href: "/transparency",
    code: "01",
    title: "Transparency Board",
    sub: "CBYDP, ABYIP & Resolutions",
    icon: FileCheck2,
  },
  {
    href: "/budget",
    code: "02",
    title: "Budget Breakdown",
    sub: "10% SK Fund Allocation & Ledger",
    icon: PieChart,
  },
  {
    href: "/projects",
    code: "03",
    title: "Community Projects",
    sub: "Live Progress & Spend",
    icon: FolderKanban,
  },
  {
    href: "/programs",
    code: "04",
    title: "Programs & Calendar",
    sub: "KK Assemblies & Events",
    icon: CalendarDays,
  },
  {
    href: "/feedback",
    code: "05",
    title: "Youth Feedback",
    sub: "Anonymous & Named Input",
    icon: MessageSquareHeart,
  },
  {
    href: "/admin/login",
    code: "06",
    title: "SK Admin Portal",
    sub: "Council Moderation & CRUD",
    icon: ShieldCheck,
  },
] as const;

export function AboutProjectView() {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const [logoSpins, setLogoSpins] = useState(0);
  const [activeTab, setActiveTab] = useState<ProposalTab>("gap");

  const handleLauncherSweep = (
    e: MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    navigateWithSweep(router, href, e.currentTarget, "center");
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Liquid Glass Academic Hero Showcase */}
      <GlassCard
        {...DISKLOS_GLASS_SURFACE}
        className="relative space-y-5 rounded-[28px] p-6 sm:p-8"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3.5 sm:gap-4">
            <motion.button
              type="button"
              onClick={() => setLogoSpins((s) => s + 1)}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.08 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
              animate={
                prefersReducedMotion
                  ? undefined
                  : { rotate: logoSpins * 360 }
              }
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              aria-label="Spin diSKlose Scallop Logo"
              title="Tap to spin the diSKlose Scallop Logo"
              className="shrink-0 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-pink"
            >
              <ScallopLogo size={62} />
            </motion.button>

            <div className="min-w-0 space-y-1.5">
              <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.14em] text-primary-pink uppercase sm:text-[11px]">
                <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Polytechnic University of the Philippines – San Pedro Campus</span>
              </p>
              <h1
                translate="no"
                className="font-display text-2xl font-extrabold leading-tight tracking-tight text-balance text-on-surface sm:text-3xl lg:text-4xl"
              >
                di<span className="text-primary-pink">SK</span>lose: SK Transparency Portal
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-on-surface-variant sm:text-[15px]">
                A Community-Based IT Solution Proposal for the Sangguniang Kabataan of
                Barangay San Lorenzo Ruiz, City of San Pedro, Laguna
              </p>
            </div>
          </div>
        </div>

        {/* Tonal Pink Academic Badge */}
        <BentoCard
          variant="tonal"
          shape="asymmetric"
          padding="sm"
          className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-4 w-4 shrink-0 text-primary-pink" aria-hidden="true" />
            <p className="font-mono text-[10px] font-bold tracking-wider text-on-surface uppercase sm:text-[11px]">
              In partial fulfillment of the requirements in Science, Technology, and Society • BSIT 4-1
            </p>
          </div>
          <span className="pill-pink-3d shrink-0 rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-widest uppercase tabular-nums">
            GROUP 4 • AY 2026
          </span>
        </BentoCard>
      </GlassCard>

      {/* Interactive STS Proposal Overview + Live WidgetRing Gauges */}
      <GlassCard
        {...DISKLOS_GLASS_SURFACE}
        className="relative space-y-5 rounded-[28px] p-6 sm:p-8"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-primary-pink uppercase">
              STS PROPOSAL OVERVIEW
            </p>
            <h2 className="mt-0.5 font-display text-xl font-extrabold text-on-surface sm:text-2xl">
              Civic Impact &amp; System Architecture
            </h2>
          </div>

          <div className="w-fit max-w-full shrink-0">
            <GlassTabs
              aria-label="STS Proposal Overview tabs"
              size="sm"
              value={activeTab}
              onValueChange={(v) => setActiveTab(v as ProposalTab)}
              highlightClassName="bg-[#FF4D94] text-white"
              options={PROPOSAL_TABS.map((t) => ({
                value: t.id,
                label: t.label,
              }))}
            />
          </div>
        </div>

        {/* 3 Live Apple HIG WidgetRing Gauges */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <TactileTile variant="recessed" padding="md" className="flex items-center gap-3.5 rounded-[20px]">
            <WidgetRing
              percentage={33}
              size={64}
              strokeWidth={6}
              label="33%"
              ariaLabel="33% Youth Awareness Gap"
            />
            <div className="min-w-0">
              <p className="font-mono text-[9px] font-bold tracking-wider text-primary-pink uppercase">
                AWARENESS GAP
              </p>
              <p className="font-display text-sm font-extrabold text-on-surface">
                Baseline Visibility
              </p>
              <p className="text-[11px] text-on-surface-variant">
                Youth knew where SK posts reports
              </p>
            </div>
          </TactileTile>

          <TactileTile variant="recessed" padding="md" className="flex items-center gap-3.5 rounded-[20px]">
            <WidgetRing
              percentage={10}
              size={64}
              strokeWidth={6}
              label="10%"
              ariaLabel="10% Barangay General Fund for SK"
            />
            <div className="min-w-0">
              <p className="font-mono text-[9px] font-bold tracking-wider text-primary-pink uppercase">
                STATUTORY SHARE
              </p>
              <p className="font-display text-sm font-extrabold text-on-surface">
                10% SK Fund
              </p>
              <p className="text-[11px] text-on-surface-variant">
                Mandated via RA 10742 &amp; ABYIP
              </p>
            </div>
          </TactileTile>

          <TactileTile variant="recessed" padding="md" className="flex items-center gap-3.5 rounded-[20px]">
            <WidgetRing
              percentage={100}
              size={64}
              strokeWidth={6}
              label="100%"
              ariaLabel="100% EN/FIL Bilingual Parity"
            />
            <div className="min-w-0">
              <p className="font-mono text-[9px] font-bold tracking-wider text-primary-pink uppercase">
                ACCESSIBILITY
              </p>
              <p className="font-display text-sm font-extrabold text-on-surface">
                EN / FIL Parity
              </p>
              <p className="text-[11px] text-on-surface-variant">
                Open plain-language public access
              </p>
            </div>
          </TactileTile>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {activeTab === "gap" && (
            <motion.div
              key="gap"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="surface-recessed rounded-[18px] p-4 text-sm leading-relaxed text-on-surface-variant"
            >
              <p className="font-display text-base font-extrabold text-on-surface">
                Bridging the Barangay Youth Information Divide
              </p>
              <p className="mt-1">
                Barangay bulletin boards and scattered social posts make CBYDP, ABYIP, and SOBA
                documents hard to inspect or verify. diSKlose centralizes official SK filings
                into one accessible, searchable civic transparency portal.
              </p>
            </motion.div>
          )}
          {activeTab === "pillars" && (
            <motion.div
              key="pillars"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="grid gap-3 sm:grid-cols-3"
            >
              <TactileTile variant="recessed" padding="sm" className="rounded-[16px]">
                <p className="font-mono text-[10px] font-bold text-primary-pink uppercase">01 • OPEN RECORDS</p>
                <p className="mt-1 text-xs text-on-surface-variant">
                  Bilingual EN/FIL disclosures with verified reference codes &amp; downloadable PDFs.
                </p>
              </TactileTile>
              <TactileTile variant="recessed" padding="sm" className="rounded-[16px]">
                <p className="font-mono text-[10px] font-bold text-primary-pink uppercase">02 • LIVE BUDGETS</p>
                <p className="mt-1 text-xs text-on-surface-variant">
                  Plain-language sector breakdowns and real-time disbursement tracking.
                </p>
              </TactileTile>
              <TactileTile variant="recessed" padding="sm" className="rounded-[16px]">
                <p className="font-mono text-[10px] font-bold text-primary-pink uppercase">03 • YOUTH VOICE</p>
                <p className="mt-1 text-xs text-on-surface-variant">
                  RA 10173-compliant feedback queue with anonymous mode and official SK replies.
                </p>
              </TactileTile>
            </motion.div>
          )}
          {activeTab === "legal" && (
            <motion.div
              key="legal"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="grid gap-3 sm:grid-cols-2"
            >
              <TactileTile variant="recessed" padding="sm" className="rounded-[16px]">
                <p className="font-mono text-[10px] font-bold text-primary-pink uppercase">STATUTORY ALIGNMENT</p>
                <p className="mt-1 text-xs text-on-surface-variant">
                  RA 10742 (SK Reform Act) • RA 11768 • DILG MC 2023-068 • RA 10173 (Data Privacy) • DICT MC 2017-004
                </p>
              </TactileTile>
              <TactileTile variant="recessed" padding="sm" className="rounded-[16px]">
                <p className="font-mono text-[10px] font-bold text-primary-pink uppercase">TECH STACK</p>
                <p className="mt-1 text-xs text-on-surface-variant">
                  Next.js 16.5 App Router • React 19 • TypeScript • Tailwind CSS v4 • Prisma 7 • PostgreSQL (Netlify DB) • Liquid Glass WebGL2 • pdf-lib • Motion
                </p>
              </TactileTile>
            </motion.div>
          )}
        </AnimatePresence>
      </GlassCard>

      {/* Submitted To + Partner Community — Refractive Liquid Glass Cards */}
      <div className="grid gap-4 sm:grid-cols-12">
        <GlassCard
          {...DISKLOS_GLASS_SURFACE}
          className="relative flex items-center justify-between gap-4 rounded-[26px] p-5 sm:col-span-7"
        >
          <div className="flex items-center gap-3.5">
            <div className="surface-recessed flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-primary-pink">
              <GraduationCap className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-primary-pink uppercase">
                SUBMITTED TO
              </p>
              <h2 className="mt-0.5 font-display text-xl font-extrabold text-on-surface sm:text-2xl">
                Prof. Cyd Villarreal
              </h2>
              <p className="text-xs text-on-surface-variant">
                Science, Technology, and Society
              </p>
            </div>
          </div>

          <span className="surface-recessed hidden shrink-0 rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-wider text-primary-pink uppercase sm:inline-flex">
            FACULTY
          </span>
        </GlassCard>

        <GlassCard
          {...DISKLOS_GLASS_SURFACE}
          className="relative flex items-center justify-between gap-4 rounded-[26px] p-5 sm:col-span-5"
        >
          <div className="flex items-center gap-3.5">
            <div className="surface-recessed flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-primary-pink">
              <Award className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-primary-pink uppercase">
                PARTNER COMMUNITY
              </p>
              <h2 className="mt-0.5 font-display text-lg font-extrabold text-on-surface">
                Brgy. San Lorenzo Ruiz
              </h2>
              <p className="text-xs text-on-surface-variant">
                City of San Pedro, Laguna
              </p>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Clean Static Members — Group 4 Section */}
      <GlassCard
        {...DISKLOS_GLASS_SURFACE}
        className="relative space-y-4 rounded-[28px] p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Users className="h-5 w-5 text-primary-pink" aria-hidden="true" />
            <div>
              <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-primary-pink uppercase">
                BSIT 4-1 • PUP SAN PEDRO
              </p>
              <h2 className="font-display text-xl font-extrabold text-on-surface sm:text-2xl">
                Members — Group 4
              </h2>
            </div>
          </div>

          <span className="surface-recessed rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-wider text-primary-pink uppercase tabular-nums">
            10 MEMBERS
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {GROUP_4_MEMBERS.map((member) => (
            <TactileTile
              key={member.num}
              variant="recessed"
              padding="sm"
              className="flex items-center gap-3 rounded-[16px]"
            >
              <span className="pill-pink-3d flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-mono text-[11px] font-bold tabular-nums">
                {member.num}
              </span>
              <span className="min-w-0 truncate font-display text-sm font-extrabold text-on-surface sm:text-[15px]">
                {member.name}
              </span>
            </TactileTile>
          ))}
        </div>
      </GlassCard>

      {/* Portal Module Launcher */}
      <GlassCard
        {...DISKLOS_GLASS_SURFACE}
        className="relative space-y-4 rounded-[28px] p-6 sm:p-8"
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-primary-pink uppercase">
              PORTAL MODULES
            </p>
            <h2 className="font-display text-xl font-extrabold text-on-surface">
              Explore System Modules
            </h2>
          </div>
          <span className="surface-recessed rounded-full px-3 py-1 font-mono text-[10px] font-bold text-primary-pink uppercase tabular-nums">
            6 MODULES
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {PORTAL_LAUNCHERS.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.href}
                href={mod.href}
                onClick={(e) => handleLauncherSweep(e, mod.href)}
                className="group block rounded-[16px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink"
              >
                <TactileTile
                  interactive
                  variant="recessed"
                  padding="sm"
                  className="flex items-center justify-between gap-3 rounded-[16px]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="surface-tile flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-primary-pink">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-extrabold text-on-surface group-hover:text-primary-pink">
                        {mod.code} • {mod.title}
                      </p>
                      <p className="truncate text-[11px] text-on-surface-variant">
                        {mod.sub}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-primary-pink transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </TactileTile>
              </Link>
            );
          })}
        </div>
      </GlassCard>

      {/* Back / Explore Liquid Glass Sweep CTAs */}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        <SweepButton
          href="/"
          size="lg"
          material="tinted"
          icon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
          className="bg-[#FF4D94] font-mono text-xs font-bold tracking-wider text-white uppercase sm:text-sm"
        >
          Explore Portal
        </SweepButton>
        <SweepButton
          href="/transparency"
          size="lg"
          material="tinted"
          icon={<ArrowRight className="h-4 w-4 text-primary-pink" aria-hidden="true" />}
          className={`${DISKLOS_SECONDARY_BTN_CLASS} font-mono text-xs font-bold tracking-wider uppercase sm:text-sm`}
        >
          Transparency Board
        </SweepButton>
      </div>
    </div>
  );
}
