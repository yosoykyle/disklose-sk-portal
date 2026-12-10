"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Receipt,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import {
  BentoCard,
  LanguageToggle,
  RecessedProgressBar,
  TactileTile,
  WidgetRing,
  type PortalLanguage,
} from "@/components/ui";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import {
  DISKLOS_GLASS_SURFACE,
  runWithSweep,
} from "@/lib/disklose-glass";
import { useCurrentFiscalYear } from "@/lib/use-fiscal-year";
import {
  calcPercent,
  fetchBudget,
  fetchDisclosures,
  formatDate,
  formatPHP,
  type PublicBudgetCategory,
  type PublicBudgetSummary,
  type PublicDisclosure,
} from "@/components/public/api";

const SEGMENT_OPACITIES = ["opacity-100", "opacity-85", "opacity-70", "opacity-55"];

export function BudgetInsightsView() {
  const [budget, setBudget] = useState<PublicBudgetSummary | null>(null);
  const [auditDoc, setAuditDoc] = useState<PublicDisclosure | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [lang, setLang] = useState<PortalLanguage>("en");

  const loadBudget = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const [res, docsRes] = await Promise.allSettled([
        fetchBudget(),
        fetchDisclosures({ status: "PUBLISHED" }),
      ]);
      if (res.status === "fulfilled") {
        setBudget(res.value);
        if (res.value.categories.length > 0) {
          setSelectedId((prev) => prev ?? res.value.categories[0].id);
        }
      } else {
        setLoadError(true);
      }
      if (docsRes.status === "fulfilled") {
        const verifiedFiling =
          docsRes.value.find(
            (d) =>
              d.category.toUpperCase() === "AUDIT" ||
              d.category.toUpperCase() === "ABYIP"
          ) ?? null;
        setAuditDoc(verifiedFiling);
      } else {
        setAuditDoc(null);
      }
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBudget();
  }, [loadBudget]);

  const currentFY = useCurrentFiscalYear();
  const activeFY = budget?.fiscalYear ?? currentFY;
  const isFil = lang === "fil";
  const categories = budget?.categories ?? [];
  const transactions = budget?.transactions ?? [];
  const totalAllocated = budget?.totalAllocated ?? 0;
  const totalUtilized = budget?.totalUtilized ?? 0;
  const remainingBalance = Math.max(0, totalAllocated - totalUtilized);
  const utilRate = budget?.utilizationRate ?? calcPercent(totalUtilized, totalAllocated);

  const selectedCategory: PublicBudgetCategory | null =
    categories.find((c) => c.id === selectedId) ?? categories[0] ?? null;

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Unified Page Header */}
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-primary-pink uppercase sm:text-[11px]">
            {isFil ? "ULAT SA BADYET NG SK" : "SK FINANCIAL TRANSPARENCY"}
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold leading-tight tracking-tight text-balance text-on-surface sm:text-3xl lg:text-4xl">
            {isFil
              ? `Badyet ng SK ${activeFY}`
              : `${activeFY} SK Budget Breakdown`}
          </h1>
        </div>
        <LanguageToggle value={lang} onChange={setLang} />
      </div>

      {/* Honest Error Notice (instead of silently displaying ₱0) */}
      {loadError ? (
        <GlassCard
          {...DISKLOS_GLASS_SURFACE}
          className="relative flex flex-col items-start justify-between gap-4 rounded-[28px] p-4 sm:flex-row sm:items-center sm:p-6"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-primary-pink"
              aria-hidden="true"
            />
            <div>
              <h2 className="font-display text-lg font-extrabold tracking-tight text-on-surface">
                {isFil
                  ? "Hindi ma-load ang ulat ng badyet"
                  : `Unable to load FY ${activeFY} budget records`}
              </h2>
              <p className="mt-0.5 text-sm text-on-surface-variant">
                {isFil
                  ? "Hindi maabot ang database sa ngayon. Pakisubukan muli."
                  : "The budget records service is temporarily unreachable. Please retry."}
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
            onClick={(e) => void runWithSweep(e.currentTarget, loadBudget)}
            className="shrink-0 bg-[#FF4D94] font-mono text-[10px] font-bold tracking-wider text-white uppercase"
          >
            {isFil ? "Subukan Muli" : "Retry"}
          </GlassButton>
        </GlassCard>
      ) : null}

      {/* Row 1: Hero Total Allocation Liquid Glass Card */}
      <GlassCard
        {...DISKLOS_GLASS_SURFACE}
        className="relative space-y-5 rounded-[28px] p-4 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="space-y-2">
            <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-primary-pink uppercase">
              {isFil
                ? "KABUUANG 10% PONDO NG SK"
                : "TOTAL 10% SK FUND ALLOCATION"}
            </p>
            <p className="font-display text-4xl font-extrabold tracking-tight text-on-surface tabular-nums sm:text-5xl">
              {loading ? "Loading…" : loadError ? "—" : formatPHP(totalAllocated)}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-xs font-medium text-on-surface-variant tabular-nums">
              <span>
                {isFil ? "Nagamit:" : "Utilized:"}{" "}
                <strong className="font-bold text-on-surface">
                  {loadError ? "—" : formatPHP(totalUtilized)}
                </strong>
              </span>
              <span aria-hidden="true">•</span>
              <span>
                {isFil ? "Natitira:" : "Remaining:"}{" "}
                <strong className="font-bold text-on-surface">
                  {loadError ? "—" : formatPHP(remainingBalance)}
                </strong>
              </span>
            </div>
          </div>

          <WidgetRing
            percentage={loading || loadError ? 0 : utilRate}
            size={112}
            strokeWidth={10}
            label={loading ? "…" : loadError ? "—" : `${utilRate}%`}
            sublabel="UTILIZED"
            ariaLabel={`${utilRate}% of total SK budget utilized`}
          />
        </div>

        {/* Segmented Allocation Track */}
        {categories.length > 0 ? (
          <div className="space-y-2">
            <div className="surface-recessed flex h-7 w-full gap-1 overflow-hidden rounded-full p-1">
              {categories.map((cat, idx) => {
                const share = calcPercent(cat.allocated, totalAllocated);
                const isSelected = selectedCategory?.id === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedId(cat.id)}
                    aria-pressed={isSelected}
                    style={{ width: `${Math.max(share, 8)}%` }}
                    aria-label={`${cat.name}: ${share}% of budget`}
                    className={`pill-pink-3d flex h-full cursor-pointer items-center justify-center rounded-full font-mono text-[10px] font-bold text-white transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-primary-pink ${
                      SEGMENT_OPACITIES[idx % SEGMENT_OPACITIES.length]
                    } ${isSelected ? "ring-2 ring-white" : "hover:opacity-100"}`}
                  >
                    <span className="tabular-nums">{share}%</span>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-on-surface-variant">
              {isFil
                ? "Pumili ng sektor sa ibaba para makita ang detalye ng alokasyon at paggamit."
                : "Select a sector below to inspect allocation and utilization."}
            </p>
          </div>
        ) : null}
      </GlassCard>

      {/* Row 2: Balanced 12-Col Sector Explorer & Spotlight */}
      {loading ? (
        <div className="grid gap-4 lg:grid-cols-12">
          <BentoCard className="h-64 animate-pulse lg:col-span-5">
            <span className="sr-only">Loading budget sectors…</span>
          </BentoCard>
          <BentoCard className="h-64 animate-pulse lg:col-span-7">
            <span className="sr-only">Loading sector details…</span>
          </BentoCard>
        </div>
      ) : categories.length > 0 && selectedCategory ? (
        <section className="grid gap-4 lg:grid-cols-12 lg:items-stretch">
          {/* Left: Interactive Sector Selector List (5 cols) */}
          <GlassCard
            {...DISKLOS_GLASS_SURFACE}
            className="relative space-y-2.5 rounded-[28px] p-4 sm:p-5 lg:col-span-5"
          >
            <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-primary-pink uppercase">
              {isFil ? "MGA SEKTOR NG PONDO" : "FUND SECTORS"}
            </p>
            <div className="space-y-2">
              {categories.map((cat) => {
                const share = calcPercent(cat.allocated, totalAllocated);
                const isSelected = selectedCategory.id === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedId(cat.id)}
                    aria-pressed={isSelected}
                    className={`block w-full cursor-pointer rounded-[18px] p-3 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-primary-pink ${
                      isSelected
                        ? "surface-recessed ring-1 ring-primary-pink/60"
                        : "surface-recessed hover:ring-1 hover:ring-primary-pink/30"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-display text-sm font-extrabold text-on-surface">
                        {cat.name}
                      </span>
                      <span className="shrink-0 font-mono text-xs font-bold text-primary-pink tabular-nums">
                        {share}%
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-on-surface-variant tabular-nums">
                      <span>{formatPHP(cat.allocated)}</span>
                      <span className="font-mono text-[10px] font-bold uppercase">
                        {calcPercent(cat.utilized, cat.allocated)}%{" "}
                        {isFil ? "NAGAMIT" : "USED"}
                      </span>
                    </div>
                    <RecessedProgressBar
                      percentage={calcPercent(cat.utilized, cat.allocated)}
                      size="sm"
                      className="mt-2"
                    />
                  </button>
                );
              })}
            </div>
          </GlassCard>

          {/* Right: Selected Sector Spotlight (7 cols) */}
          <GlassCard
            {...DISKLOS_GLASS_SURFACE}
            className="relative flex flex-col justify-between gap-5 rounded-[28px] p-4 sm:p-6 lg:col-span-7"
          >
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-primary-pink uppercase">
                    {isFil ? "NAPILING SEKTOR" : "SELECTED SECTOR"}
                  </p>
                  <h2 className="mt-1 font-display text-xl font-extrabold tracking-tight text-on-surface sm:text-2xl">
                    {selectedCategory.name}
                  </h2>
                </div>
                <div className="text-left sm:text-right">
                  <p className="font-mono text-[10px] font-bold tracking-[0.12em] text-on-surface-variant uppercase">
                    {isFil ? "NAGAMIT / ALOKASYON" : "UTILIZED / ALLOCATED"}
                  </p>
                  <p className="mt-0.5 font-display text-lg font-extrabold text-on-surface tabular-nums">
                    {formatPHP(selectedCategory.utilized)}{" "}
                    <span className="text-sm font-medium text-on-surface-variant">
                      / {formatPHP(selectedCategory.allocated)}
                    </span>
                  </p>
                </div>
              </div>

              <RecessedProgressBar
                percentage={calcPercent(
                  selectedCategory.utilized,
                  selectedCategory.allocated
                )}
                label={isFil ? "Antas ng Paggamit ng Pondo" : "Sector Fund Utilization"}
                valueText={`${calcPercent(
                  selectedCategory.utilized,
                  selectedCategory.allocated
                )}%`}
                size="lg"
              />

              <p className="text-sm leading-relaxed text-on-surface-variant">
                {selectedCategory.description ||
                  (isFil
                    ? `Inilaan para sa mga proyekto, kagamitan, at programang pangkabataan ng Barangay San Lorenzo Ruiz alinsunod sa ABYIP ${activeFY}.`
                    : `Allocated to youth initiatives, equipment, and community services in Brgy. San Lorenzo Ruiz under the approved ABYIP ${activeFY}.`)}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-4 [[data-theme=light]_&]:border-black/10">
              <TactileTile variant="recessed" padding="sm">
                <p className="font-mono text-[10px] font-bold tracking-[0.12em] text-on-surface-variant uppercase">
                  {isFil ? "BAHAGI SA PONDO" : "FUND SHARE"}
                </p>
                <p className="mt-1 font-display text-xl font-extrabold text-primary-pink tabular-nums">
                  {calcPercent(selectedCategory.allocated, totalAllocated)}%
                </p>
              </TactileTile>
              <TactileTile variant="recessed" padding="sm">
                <p className="font-mono text-[10px] font-bold tracking-[0.12em] text-on-surface-variant uppercase">
                  {isFil ? "NATITIRANG BALANSE" : "REMAINING BALANCE"}
                </p>
                <p className="mt-1 font-display text-xl font-extrabold text-on-surface tabular-nums">
                  {formatPHP(
                    Math.max(0, selectedCategory.allocated - selectedCategory.utilized)
                  )}
                </p>
              </TactileTile>
            </div>
          </GlassCard>
        </section>
      ) : null}

      {/* Row 3: Always-Balanced 12-Col Statutory Reference & Disbursements Ledger */}
      <div className="grid gap-4 lg:grid-cols-12 lg:items-start lg:gap-5">
        {/* Left: Statutory Explainer + Audit Status (5 cols) */}
        <BentoCard
          variant="tonal"
          padding="lg"
          className="space-y-4 lg:sticky lg:top-24 lg:col-span-5"
        >
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <HelpCircle
                className="h-5 w-5 shrink-0 text-primary-pink"
                aria-hidden="true"
              />
              <h2 className="font-display text-lg font-extrabold tracking-tight text-on-surface sm:text-xl">
                {isFil
                  ? "Saan nagmumula ang pondo ng SK?"
                  : "Where Does the SK Fund Come From?"}
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-on-surface-variant">
              {isFil
                ? "Sa ilalim ng RA 10742 (na inamyendahan ng RA 11768), 10% ng pangkalahatang pondo ng Barangay San Lorenzo Ruiz ay inilalaan para sa mga programang pangkabataan sa pamamagitan ng ABYIP."
                : "Under RA 10742 (amended by RA 11768), 10% of Barangay San Lorenzo Ruiz’s general fund is allocated to youth programs via the approved ABYIP."}
            </p>
          </div>

          <TactileTile
            variant="recessed"
            padding="sm"
            className="flex flex-col items-start justify-between gap-3 rounded-[16px]"
          >
            {auditDoc ? (
              <>
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.12em] text-primary-pink uppercase">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>AUDIT STATUS: VERIFIED</span>
                  </div>
                  <p className="font-display text-sm font-extrabold text-on-surface">
                    Reviewed by {auditDoc.verifiedBy}
                  </p>
                </div>
                <Link
                  href={`/transparency/${auditDoc.id}`}
                  className="pill-pink-3d inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-[0.12em] uppercase"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{auditDoc.referenceCode}</span>
                </Link>
              </>
            ) : (
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.12em] text-on-surface-variant uppercase">
                  <ShieldCheck className="h-3.5 w-3.5 text-primary-pink" aria-hidden="true" />
                  <span>
                    {loadError
                      ? "AUDIT STATUS: UNAVAILABLE"
                      : "AUDIT STATUS: PENDING FILING"}
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant">
                  {loadError
                    ? "Connect to the live database to inspect verified ABYIP and audit filings."
                    : "Published ABYIP or COA audit records will link here automatically."}
                </p>
              </div>
            )}
          </TactileTile>
        </BentoCard>

        {/* Right: Recent Verified Disbursements — Always Rendered for Grid Balance (7 cols) */}
        <GlassCard
          {...DISKLOS_GLASS_SURFACE}
          className="relative space-y-4 rounded-[28px] p-4 sm:p-6 lg:col-span-7"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Receipt className="h-4 w-4 text-primary-pink" aria-hidden="true" />
              <h2 className="font-mono text-[10px] font-bold tracking-[0.14em] text-primary-pink uppercase sm:text-[11px]">
                {isFil ? "MGA KAMAKAILANG GASTUSIN" : "RECENT VERIFIED DISBURSEMENTS"}
              </h2>
            </div>
            <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-on-surface-variant uppercase tabular-nums">
              {transactions.length} {isFil ? "REKORD" : "RECORDS"}
            </span>
          </div>

          {transactions.length > 0 ? (
            <div className="grid grid-cols-1 gap-2.5">
              {transactions.map((tx) => (
                <TactileTile
                  key={tx.id}
                  variant="recessed"
                  padding="sm"
                  className="flex w-full min-w-0 items-center justify-between gap-3 overflow-hidden rounded-[16px]"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm font-bold text-on-surface">
                      {tx.title}
                    </p>
                    <p className="truncate font-mono text-[10px] text-on-surface-variant tabular-nums">
                      {tx.category} • {formatDate(tx.date)}
                      {tx.referenceNo ? ` • ${tx.referenceNo}` : ""}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-sm font-bold text-primary-pink tabular-nums">
                    {formatPHP(tx.amount)}
                  </span>
                </TactileTile>
              ))}
            </div>
          ) : (
            <TactileTile variant="recessed" padding="lg" className="text-center">
              <p className="font-display text-base font-bold text-on-surface">
                {loadError
                  ? isFil
                    ? "Hindi ma-load ang talaan ng gastusin"
                    : "Disbursement ledger unavailable"
                  : isFil
                    ? `Wala pang naitalang gastusin para sa FY ${activeFY}`
                    : `No disbursements recorded yet for FY ${activeFY}`}
              </p>
              <p className="mt-1 text-xs text-on-surface-variant">
                {loadError
                  ? isFil
                    ? "Pindutin ang Retry sa itaas upang subukan muli."
                    : "Use the Retry button above to reload the ledger."
                  : isFil
                    ? "Lalabas dito ang bawat beripikadong gastos ng SK Council."
                    : "Verified SK Council disbursements appear here as soon as they are posted."}
              </p>
            </TactileTile>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
