"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, HelpCircle, Receipt, ShieldCheck } from "lucide-react";
import {
  BentoCard,
  LanguageToggle,
  RecessedProgressBar,
  TactileTile,
  WidgetRing,
  type PortalLanguage,
} from "@/components/ui";
import {
  calcPercent,
  fetchBudget,
  formatDate,
  formatPHP,
  type PublicBudgetCategory,
  type PublicBudgetSummary,
} from "@/components/public/api";

const SEGMENT_OPACITIES = ["opacity-100", "opacity-85", "opacity-70", "opacity-55"];

export function BudgetInsightsView() {
  const [budget, setBudget] = useState<PublicBudgetSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [lang, setLang] = useState<PortalLanguage>("en");

  useEffect(() => {
    let mounted = true;
    fetchBudget()
      .then((res) => {
        if (mounted) {
          setBudget(res);
          if (res.categories.length > 0) {
            setSelectedId(res.categories[0].id);
          }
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

  const isFil = lang === "fil";
  const categories = budget?.categories ?? [];
  const totalAllocated = budget?.totalAllocated ?? 0;
  const totalUtilized = budget?.totalUtilized ?? 0;
  const utilRate = budget?.utilizationRate ?? calcPercent(totalUtilized, totalAllocated);

  const selectedCategory: PublicBudgetCategory | null =
    categories.find((c) => c.id === selectedId) ?? categories[0] ?? null;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Page Header — Compact Inline LanguageToggle */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-primary-pink uppercase sm:text-[11px]">
            {isFil ? "Simpleng Gabay sa Badyet" : "Simplified Budget Insights"}
          </p>
          <h1 className="mt-0.5 font-display text-[20px] font-extrabold leading-tight tracking-tight text-on-surface sm:text-3xl lg:text-4xl">
            {isFil
              ? `Badyet ng SK ${budget?.fiscalYear ?? 2026}`
              : `${budget?.fiscalYear ?? 2026} SK Budget Breakdown`}
          </h1>
        </div>
        <LanguageToggle value={lang} onChange={setLang} />
      </div>

      {/* Hero Total Allocation Card — Apple HIG Widget */}
      <BentoCard padding="lg" className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="space-y-1.5">
            <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-primary-pink uppercase">
              {isFil
                ? "KABUUANG 10% ALOKASYON NG PONDO NG SK"
                : "TOTAL 10% SK FUND ALLOCATION"}
            </p>
            <p className="font-display text-4xl font-extrabold tracking-tight text-on-surface tabular-nums sm:text-5xl">
              {loading ? "Loading…" : formatPHP(totalAllocated)}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 font-mono text-[11px] font-bold text-on-surface-variant tabular-nums">
              <span>
                {isFil ? "Nagamit:" : "Utilized:"}{" "}
                <strong className="text-on-surface">{formatPHP(totalUtilized)}</strong>
              </span>
              <span aria-hidden="true">•</span>
              <span>
                {isFil ? "Natitira:" : "Remaining:"}{" "}
                <strong className="text-on-surface">
                  {formatPHP(Math.max(0, totalAllocated - totalUtilized))}
                </strong>
              </span>
            </div>
          </div>

          <WidgetRing
            percentage={loading ? 0 : utilRate}
            size={112}
            strokeWidth={10}
            label={loading ? "…" : `${utilRate}%`}
            sublabel="UTILIZED"
            ariaLabel={`${utilRate}% of total SK budget utilized`}
          />
        </div>

        {/* Segmented Recessed Track */}
        {categories.length > 0 && (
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
                    style={{ width: `${Math.max(share, 8)}%` }}
                    aria-label={`${cat.name}: ${share}% of budget`}
                    className={`pill-pink-3d flex h-full items-center justify-center rounded-full font-mono text-[10px] font-bold text-white cursor-pointer transition-transform ${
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
                ? "Pindutin ang anumang sektor sa ibaba para sa simpleng detalye ng pondo."
                : "Tap any category widget below for plain-language details."}
            </p>
          </div>
        )}
      </BentoCard>

      {/* Interactive Category Widgets Grid */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {loading
          ? [0, 1, 2, 3].map((i) => (
              <TactileTile key={i} className="h-36 animate-pulse">
                <span className="sr-only">Loading category…</span>
              </TactileTile>
            ))
          : categories.map((cat) => {
              const share = calcPercent(cat.allocated, totalAllocated);
              const catUtil = calcPercent(cat.utilized, cat.allocated);
              const isSelected = selectedCategory?.id === cat.id;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedId(cat.id)}
                  aria-pressed={isSelected}
                  className="text-left rounded-[22px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink cursor-pointer"
                >
                  <TactileTile
                    interactive
                    variant={isSelected ? "tonal" : "elevated"}
                    padding="md"
                    className={`flex h-full flex-col justify-between gap-3 ${
                      isSelected ? "ring-2 ring-primary-pink" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                          isSelected
                            ? "pill-pink-3d"
                            : "surface-recessed text-primary-pink"
                        }`}
                      >
                        {share}% SHARE
                      </span>
                      <WidgetRing
                        percentage={catUtil}
                        size={44}
                        strokeWidth={4.5}
                        label={`${catUtil}%`}
                        ariaLabel={`${cat.name}: ${catUtil}% utilized`}
                      />
                    </div>

                    <div>
                      <h2 className="font-display text-base font-extrabold text-on-surface sm:text-lg">
                        {cat.name}
                      </h2>
                      <p className="mt-0.5 font-mono text-xs font-bold text-primary-pink tabular-nums sm:text-sm">
                        {formatPHP(cat.allocated)}
                      </p>
                    </div>
                  </TactileTile>
                </button>
              );
            })}
      </section>

      {/* Selected Category Plain-Language Spotlight */}
      {selectedCategory && (
        <BentoCard padding="lg" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-primary-pink uppercase">
                {isFil ? "NAPILING SEKTOR" : "SELECTED SECTOR BREAKDOWN"}
              </p>
              <h2 className="mt-0.5 font-display text-2xl font-extrabold text-on-surface">
                {selectedCategory.name}
              </h2>
            </div>
            <div className="text-right">
              <p className="font-mono text-[10px] font-bold text-on-surface-variant uppercase">
                {isFil ? "NAGAMIT / ALOKASYON" : "UTILIZED / ALLOCATED"}
              </p>
              <p className="font-display text-lg font-extrabold text-on-surface tabular-nums">
                {formatPHP(selectedCategory.utilized)}{" "}
                <span className="text-sm font-medium text-on-surface-variant">
                  / {formatPHP(selectedCategory.allocated)}
                </span>
              </p>
            </div>
          </div>

          <RecessedProgressBar
            percentage={calcPercent(selectedCategory.utilized, selectedCategory.allocated)}
            label={isFil ? "Antas ng Paggamit ng Pondo" : "Sector Fund Utilization"}
            valueText={`${calcPercent(selectedCategory.utilized, selectedCategory.allocated)}%`}
            size="lg"
          />

          <p className="text-sm leading-relaxed text-on-surface-variant">
            {selectedCategory.description ||
              (isFil
                ? "Inilaan para sa mga proyekto, kagamitan, at programang pangkabataan ng Barangay San Lorenzo Ruiz alinsunod sa ABYIP 2026."
                : "Allocated to verified youth initiatives, equipment, and community services in Brgy. San Lorenzo Ruiz under the approved ABYIP 2026.")}
          </p>
        </BentoCard>
      )}

      {/* 2-Column Desktop (Sticky Source/Audit Sidebar + Disbursements Ledger) */}
      <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
        {/* Explainer + Audit Status Combined Tonal Card (1:1 Penpot 02 Budget Insights) */}
        <BentoCard
          variant="tonal"
          padding="lg"
          className="space-y-4 lg:sticky lg:top-24 lg:col-span-5 lg:self-start"
        >
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <HelpCircle className="h-5 w-5 shrink-0 text-primary-pink" aria-hidden="true" />
              <h2 className="font-display text-lg font-extrabold text-on-surface">
                {isFil
                  ? "Saan nagmumula ang pondo ng SK?"
                  : "Where does the SK fund come from?"}
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-on-surface-variant">
              {isFil
                ? "Sa ilalim ng RA 10742 (na inamyendahan ng RA 11768), 10% ng pangkalahatang pondo ng Barangay San Lorenzo Ruiz ay inilalaan para sa mga programang pangkabataan sa pamamagitan ng ABYIP."
                : "Under RA 10742 (amended by RA 11768), 10% of Barangay San Lorenzo Ruiz’s general fund is allocated to youth programs via the ABYIP. Use the top-bar EN/FIL toggle to read this in Filipino."}
            </p>
          </div>

          <TactileTile
            variant="recessed"
            padding="sm"
            className="flex flex-col items-start justify-between gap-3 rounded-[14px] sm:flex-row sm:items-center lg:flex-col lg:items-start"
          >
            <div className="space-y-0.5">
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-[0.14em] text-primary-pink uppercase">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Q3 AUDIT STATUS: VERIFIED
              </div>
              <p className="font-display text-sm font-extrabold text-on-surface">
                Reviewed by San Pedro Accounting &amp; DILG
              </p>
            </div>
            <span className="pill-pink-3d inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-wider uppercase">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              ABYIP 2026 VERIFIED
            </span>
          </TactileTile>
        </BentoCard>

        {/* Recent Disbursements (if present) */}
        {budget && budget.transactions.length > 0 && (
          <BentoCard padding="lg" className="space-y-4 lg:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Receipt className="h-4 w-4 text-primary-pink" aria-hidden="true" />
                <h2 className="font-mono text-xs font-bold tracking-[0.14em] text-primary-pink uppercase">
                  RECENT VERIFIED DISBURSEMENTS
                </h2>
              </div>
              <span className="font-mono text-[10px] font-bold text-on-surface-variant uppercase tabular-nums">
                {budget.transactions.length} RECORDS
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {budget.transactions.map((tx) => (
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
          </BentoCard>
        )}
      </div>
    </div>
  );
}
