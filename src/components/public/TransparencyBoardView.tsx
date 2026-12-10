"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileText,
  RefreshCw,
  Search,
  Sparkles,
} from "lucide-react";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import {
  BentoCard,
  LanguageToggle,
  PillButton,
  TactileTile,
  type PortalLanguage,
} from "@/components/ui";
import {
  fetchDisclosures,
  formatDate,
  type PublicDisclosure,
} from "@/components/public/api";
import { GlassInput } from "@/components/liquid-glass/glass-input";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import {
  DISKLOS_GLASS_SURFACE,
  DISKLOS_INPUT_CLASS,
  DISKLOS_INPUT_OPTICS,
  runWithSweep,
} from "@/lib/disklose-glass";
import { GlassSelect } from "@/components/liquid-glass/glass-select";

const CATEGORY_FILTERS: { value: string; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "ABYIP", label: "ABYIP" },
  { value: "CBYDP", label: "CBYDP" },
  { value: "RESOLUTION", label: "Resolutions" },
  { value: "BUDGET", label: "Financial" },
  { value: "MEETING_MINUTES", label: "Minutes" },
  { value: "PROFILING", label: "Profiling" },
];

export function TransparencyBoardView() {
  const [disclosures, setDisclosures] = useState<PublicDisclosure[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [recordView, setRecordView] = useState<"PUBLISHED" | "ARCHIVED">("PUBLISHED");
  const [lang, setLang] = useState<PortalLanguage>("en");

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    if (sp.get("status")?.toUpperCase() === "ARCHIVED") {
      setRecordView("ARCHIVED");
    }
  }, []);

  const loadDisclosures = useCallback(async (status: "PUBLISHED" | "ARCHIVED") => {
    setLoading(true);
    setLoadError(false);
    try {
      const items = await fetchDisclosures({ status });
      setDisclosures(items);
    } catch {
      setDisclosures([]);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDisclosures(recordView);
  }, [loadDisclosures, recordView]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return disclosures.filter((d) => {
      const catMatch =
        category === "ALL" ||
        d.category.toLowerCase().includes(category.toLowerCase()) ||
        d.titleEn.toLowerCase().includes(category.toLowerCase());
      if (!catMatch) return false;
      if (!q) return true;
      return (
        d.titleEn.toLowerCase().includes(q) ||
        d.titleFil.toLowerCase().includes(q) ||
        d.summaryEn.toLowerCase().includes(q) ||
        d.summaryFil.toLowerCase().includes(q) ||
        d.referenceCode.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q)
      );
    });
  }, [disclosures, search, category]);

  const featured = useMemo(() => {
    return disclosures.find((d) => d.isFeatured) ?? disclosures[0] ?? null;
  }, [disclosures]);

  const secondaryPlans = useMemo(() => {
    if (!featured) return [];
    const others = disclosures.filter((d) => d.id !== featured.id);
    const cbydp = others.find((d) => d.category.toUpperCase() === "CBYDP");
    const abyip = others.find((d) => d.category.toUpperCase() === "ABYIP");
    const picked: PublicDisclosure[] = [];
    if (cbydp) picked.push(cbydp);
    if (abyip && abyip.id !== cbydp?.id) picked.push(abyip);
    for (const d of others) {
      if (picked.length >= 2) break;
      if (!picked.some((p) => p.id === d.id)) picked.push(d);
    }
    return picked;
  }, [disclosures, featured]);

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header Row — Published/Archive Toggle + Compact Inline LanguageToggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-primary-pink uppercase sm:text-[11px]">
            {recordView === "ARCHIVED"
              ? "SK ARCHIVED & TURNOVER RECORDS"
              : "SK TRANSPARENCY BOARD"}
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold leading-tight tracking-tight text-balance text-on-surface sm:text-3xl lg:text-4xl">
            Brgy. San Lorenzo Ruiz
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <GlassTabs
            aria-label="Filter disclosure archive status"
            size="sm"
            value={recordView}
            onValueChange={(v) => setRecordView(v as "PUBLISHED" | "ARCHIVED")}
            highlightClassName="bg-[#FF4D94] text-white"
            options={[
              { value: "PUBLISHED", label: lang === "fil" ? "Aktibo" : "Published" },
              { value: "ARCHIVED", label: lang === "fil" ? "Arkibo" : "Archive" },
            ]}
          />
          <LanguageToggle value={lang} onChange={setLang} />
        </div>
      </div>

      {/* Apple HIG 48px-Aligned Liquid Glass Search + Category Toolbar */}
      <search aria-label="Filter public disclosures">
        <GlassCard
          {...DISKLOS_GLASS_SURFACE}
          className="relative rounded-[28px] p-4 sm:p-5"
        >
          <div className="grid gap-3.5 sm:grid-cols-[minmax(0,1fr)_240px] sm:items-end">
          <div className="min-w-0">
            <label
              htmlFor="disclosure-search"
              className="mb-2 block font-mono text-[10px] font-bold tracking-[0.14em] text-on-surface-variant uppercase"
            >
              {lang === "fil" ? "MAGHANAP NG ULAT" : "SEARCH DISCLOSURES"}
            </label>
            <GlassInput
              id="disclosure-search"
              name="search"
              type="search"
              size="lg"
              material="tinted"
              optics={DISKLOS_INPUT_OPTICS}
              aria-label="Search disclosures"
              value={search}
              onValueChange={(v) => setSearch(v)}
              clearable
              clearLabel="Clear search"
              start={<Search className="h-4 w-4 text-primary-pink" aria-hidden="true" />}
              placeholder={
                lang === "fil"
                  ? "Maghanap ng CBYDP, ABYIP, SOBA, o resolusyon…"
                  : "Search CBYDP, ABYIP, SOBA, or resolutions…"
              }
              className={DISKLOS_INPUT_CLASS}
            />
          </div>

          <GlassSelect
            label={
              <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-on-surface-variant uppercase">
                {lang === "fil" ? "KATEGORYA" : "CATEGORY"}
              </span>
            }
            value={category}
            onValueChange={(v) => {
              if (v) setCategory(v);
            }}
            tempo="quick"
            className="w-full"
            options={CATEGORY_FILTERS.map((cat) => ({
              value: cat.value,
              label: cat.label,
            }))}
          />
          </div>
        </GlassCard>
      </search>

      {/* Featured Disclosure + Secondary Pinned Filings — 100% DB-Driven */}
      {loading ? (
        <div className="grid gap-3.5 sm:gap-4 lg:grid-cols-12">
          <BentoCard className="h-56 animate-pulse lg:col-span-7">
            <span className="sr-only">Loading featured disclosure…</span>
          </BentoCard>
          <div className="grid grid-cols-2 gap-4 lg:col-span-5">
            <TactileTile className="h-56 animate-pulse">
              <span className="sr-only">Loading filing…</span>
            </TactileTile>
            <TactileTile className="h-56 animate-pulse">
              <span className="sr-only">Loading filing…</span>
            </TactileTile>
          </div>
        </div>
      ) : featured ? (
        <div className="grid gap-3.5 sm:gap-4 lg:grid-cols-12">
          <BentoCard
            variant="tonal"
            padding="lg"
            className={`flex flex-col justify-between gap-5 ${
              secondaryPlans.length > 0 ? "lg:col-span-7" : "lg:col-span-12"
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-primary-pink uppercase">
                  {featured.isFeatured ? "FEATURED • " : ""}
                  {featured.category} • {featured.referenceCode}
                </span>
                <span className="pill-pink-3d rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-wider uppercase">
                  FY {featured.fiscalYear}
                </span>
              </div>

              <h2 className="font-display text-2xl font-extrabold tracking-tight text-on-surface sm:text-3xl">
                {lang === "fil" ? featured.titleFil : featured.titleEn}
              </h2>

              <p className="text-sm leading-relaxed text-on-surface-variant">
                {lang === "fil" ? featured.summaryFil : featured.summaryEn}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <PillButton
                href={`/transparency/${featured.id}`}
                variant="pink"
                size="md"
              >
                <span>{lang === "fil" ? "Buksan ang Ulat" : "Open Disclosure"}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </PillButton>
              <span className="font-mono text-[11px] font-bold text-on-surface-variant tabular-nums">
                Updated {formatDate(featured.publishedAt)}
              </span>
            </div>
          </BentoCard>

          {secondaryPlans.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-5">
              {secondaryPlans.map((doc, idx) => (
                <Link
                  key={doc.id}
                  href={`/transparency/${doc.id}`}
                  className="group block rounded-[28px]"
                >
                  <GlassCard
                    {...DISKLOS_GLASS_SURFACE}
                    className="relative flex h-full flex-col justify-between gap-4 rounded-[28px] p-4 transition-transform duration-200 hover:-translate-y-0.5 sm:p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      {idx === 0 ? (
                        <Sparkles
                          className="h-4 w-4 text-primary-pink"
                          aria-hidden="true"
                        />
                      ) : (
                        <CheckCircle2
                          className="h-4 w-4 text-primary-pink"
                          aria-hidden="true"
                        />
                      )}
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-wider uppercase ${
                          idx === 0
                            ? "surface-recessed text-primary-pink"
                            : "pill-pink-3d"
                        }`}
                      >
                        {doc.category}
                      </span>
                    </div>
                    <div>
                      <h3 className="line-clamp-2 font-display text-lg font-extrabold text-on-surface group-hover:text-primary-pink">
                        {lang === "fil" ? doc.titleFil : doc.titleEn}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-on-surface-variant">
                        {lang === "fil" ? doc.summaryFil : doc.summaryEn}
                      </p>
                    </div>
                    <p className="font-mono text-[10px] font-bold text-on-surface-variant uppercase tabular-nums">
                      {doc.referenceCode} • FY {doc.fiscalYear}
                    </p>
                  </GlassCard>
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* RECENT PUBLIC FILINGS — Liquid Glass Sheet with Recessed Rows */}
      <GlassCard
        {...DISKLOS_GLASS_SURFACE}
        className="relative space-y-3.5 rounded-[28px] p-4 sm:p-5"
      >
        <div className="flex min-w-0 items-center justify-between gap-2">
          <p className="truncate font-mono text-[11px] font-bold tracking-[0.14em] text-on-surface-variant uppercase tabular-nums">
            RECENT PUBLIC FILINGS ({filtered.length})
          </p>
          <span className="shrink-0 font-mono text-[9px] font-bold text-primary-pink uppercase sm:text-[10px]">
            EN / FIL
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2, 3].map((i) => (
              <TactileTile key={i} variant="recessed" className="h-20 animate-pulse">
                <span className="sr-only">Loading…</span>
              </TactileTile>
            ))}
          </div>
        ) : loadError ? (
          <TactileTile
            variant="recessed"
            padding="lg"
            className="flex flex-col items-center gap-3 text-center"
          >
            <AlertCircle className="h-5 w-5 text-primary-pink" aria-hidden="true" />
            <div>
              <p className="font-display text-lg font-bold text-on-surface">
                Unable to load public disclosures
              </p>
              <p className="mt-1 text-sm text-on-surface-variant">
                The transparency records service is temporarily unreachable. Please retry.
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
              onClick={(e) =>
                void runWithSweep(e.currentTarget, () =>
                  loadDisclosures(recordView)
                )
              }
              className="bg-[#FF4D94] font-mono text-[10px] font-bold tracking-wider text-white uppercase"
            >
              Retry
            </GlassButton>
          </TactileTile>
        ) : filtered.length === 0 ? (
          <TactileTile variant="recessed" padding="lg" className="text-center">
            <p className="font-display text-lg font-bold text-on-surface">
              {recordView === "ARCHIVED"
                ? "No archived disclosures yet"
                : "No matching public filings found"}
            </p>
            <p className="mt-1 text-sm text-on-surface-variant">
              {recordView === "ARCHIVED"
                ? "Past turnover and archived SK filings will appear here once archived by the SK Council."
                : "Try clearing your search term or selecting “All” categories."}
            </p>
          </TactileTile>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((doc) => (
              <Link
                key={doc.id}
                href={`/transparency/${doc.id}`}
                className="group block w-full min-w-0 max-w-full rounded-[16px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink"
              >
                <TactileTile
                  interactive
                  variant="recessed"
                  padding="sm"
                  className="flex w-full min-w-0 items-center justify-between gap-2.5 overflow-hidden rounded-[16px]"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2.5">
                    <div className="surface-tile flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-primary-pink sm:h-10 sm:w-10">
                      <FileText className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-[13px] font-extrabold leading-snug text-on-surface group-hover:text-primary-pink sm:text-sm">
                        {lang === "fil" ? doc.titleFil : doc.titleEn}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-on-surface-variant tabular-nums">
                        {doc.verifiedBy} • {formatDate(doc.publishedAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-0.5 text-right">
                    <span className="pill-tactile-3d rounded-full px-2 py-0.5 font-mono text-[8.5px] font-bold tracking-wider text-primary-pink uppercase tabular-nums">
                      {doc.fileSize ? `PDF ${doc.fileSize}` : doc.category}
                    </span>
                    <span className="font-mono text-[8.5px] font-bold text-on-surface-variant uppercase tabular-nums">
                      {doc.referenceCode}
                    </span>
                  </div>
                </TactileTile>
              </Link>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
