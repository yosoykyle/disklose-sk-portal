"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Search,
  Sparkles,
} from "lucide-react";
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
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [lang, setLang] = useState<PortalLanguage>("en");

  useEffect(() => {
    let mounted = true;
    fetchDisclosures()
      .then((items) => {
        if (mounted) {
          setDisclosures(items);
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
    return (
      disclosures.find(
        (d) =>
          d.category.toUpperCase().includes("ABYIP") ||
          d.titleEn.toLowerCase().includes("investment")
      ) ?? disclosures[0] ?? null
    );
  }, [disclosures]);

  const cbydpDoc = useMemo(
    () =>
      disclosures.find(
        (d) =>
          d.category.toUpperCase().includes("CBYDP") ||
          d.titleEn.toUpperCase().includes("CBYDP")
      ) ?? null,
    [disclosures]
  );

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header Row — Compact Inline LanguageToggle */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-primary-pink uppercase sm:text-[11px]">
            SK Transparency Board
          </p>
          <h1 className="mt-0.5 font-display text-[20px] font-extrabold leading-tight tracking-tight text-on-surface sm:text-3xl lg:text-4xl">
            Brgy. San Lorenzo Ruiz
          </h1>
        </div>
        <LanguageToggle value={lang} onChange={setLang} />
      </div>

      {/* Recessed Search Bar + Category Filter Pills */}
      <BentoCard padding="sm" className="space-y-3.5">
        <div className="surface-recessed flex items-center gap-3 rounded-full px-4 py-2.5 focus-within:ring-2 focus-within:ring-primary-pink">
          <Search className="h-4 w-4 shrink-0 text-primary-pink" aria-hidden="true" />
          <label htmlFor="disclosure-search" className="sr-only">
            Search disclosures
          </label>
          <input
            id="disclosure-search"
            name="search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              lang === "fil"
                ? "Maghanap ng CBYDP, ABYIP, SOBA, o resolusyon…"
                : "Search CBYDP, ABYIP, SOBA, or resolutions…"
            }
            className="w-full bg-transparent text-base text-on-surface placeholder:text-on-surface-variant focus:outline-none sm:text-sm"
          />
        </div>

        <div
          className="flex flex-wrap items-center gap-1.5 sm:gap-2"
          role="group"
          aria-label="Filter by category"
        >
          {CATEGORY_FILTERS.map((cat) => (
            <PillButton
              key={cat.value}
              size="sm"
              variant="tactile"
              active={category === cat.value}
              onClick={() => setCategory(cat.value)}
              className="!px-3 !py-1.5 !text-[10px]"
            >
              {cat.label}
            </PillButton>
          ))}
        </div>
      </BentoCard>

      {/* Featured ABYIP 2026 Disclosure + Statutory Plans (Desktop 12-col / Mobile stacked) */}
      <div className="grid gap-3.5 sm:gap-4 lg:grid-cols-12">
        <BentoCard
          variant="tonal"
          padding="lg"
          className="flex flex-col justify-between gap-5 lg:col-span-7"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-primary-pink uppercase">
                ABYIP 2026 • DISCLOSURE
              </span>
              <span className="pill-pink-3d rounded-full px-3 py-0.5 font-mono text-[9px] font-bold tracking-wider uppercase">
                PUBLIC
              </span>
            </div>

            <h2 className="font-display text-2xl font-extrabold tracking-tight text-on-surface sm:text-3xl">
              {featured
                ? lang === "fil"
                  ? featured.titleFil
                  : featured.titleEn
                : lang === "fil"
                  ? "Taunang Plano at Badyet ng SK 2026"
                  : "2026 Youth Investment Plan"}
            </h2>

            <p className="text-sm leading-relaxed text-on-surface-variant">
              {featured
                ? lang === "fil"
                  ? featured.summaryFil
                  : featured.summaryEn
                : "Reviewed by CYDO, Accounting & DILG. Tap to read plain-language highlights."}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <PillButton
              href={featured ? `/transparency/${featured.id}` : "/transparency"}
              variant="pink"
              size="md"
            >
              <span>{lang === "fil" ? "Buksan ang Ulat" : "Open Disclosure"}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </PillButton>
            <span className="font-mono text-[11px] font-bold text-on-surface-variant tabular-nums">
              Updated {featured ? formatDate(featured.publishedAt) : "Nov 2026"}
            </span>
          </div>
        </BentoCard>

        {/* Pinned Statutory Plans: CBYDP & ABYIP 2026 */}
        <div className="grid grid-cols-2 gap-4 lg:col-span-5">
          <Link
            href={cbydpDoc ? `/transparency/${cbydpDoc.id}` : "/transparency"}
            className="group block rounded-[22px]"
          >
            <TactileTile interactive padding="md" className="flex h-full flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <Sparkles className="h-4 w-4 text-primary-pink" aria-hidden="true" />
                <span className="surface-recessed rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-wider text-primary-pink uppercase">
                  POSTED
                </span>
              </div>
              <div>
                <h3 className="font-display text-xl font-extrabold text-on-surface group-hover:text-primary-pink">
                  CBYDP
                </h3>
                <p className="mt-1 text-xs text-on-surface-variant">
                  2024-2026 3-Yr Youth Plan
                </p>
              </div>
              <p className="font-mono text-[10px] font-bold text-on-surface-variant uppercase">
                DILG MC 2023-068
              </p>
            </TactileTile>
          </Link>

          <Link
            href={featured ? `/transparency/${featured.id}` : "/transparency"}
            className="group block rounded-[22px]"
          >
            <TactileTile interactive padding="md" className="flex h-full flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary-pink" aria-hidden="true" />
                <span className="pill-pink-3d rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-wider uppercase">
                  ACTIVE
                </span>
              </div>
              <div>
                <h3 className="font-display text-xl font-extrabold text-on-surface group-hover:text-primary-pink">
                  ABYIP 2026
                </h3>
                <p className="mt-1 text-xs text-on-surface-variant">
                  Annual 10% SK Fund Plan
                </p>
              </div>
              <p className="font-mono text-[10px] font-bold text-on-surface-variant uppercase">
                RA 11768 Aligned
              </p>
            </TactileTile>
          </Link>
        </div>
      </div>

      {/* RECENT PUBLIC FILINGS — Wrapped in Raised BentoCard with Recessed Rows (1:1 Penpot 01 Board) */}
      <BentoCard padding="md" className="space-y-3.5 overflow-hidden">
        <div className="flex min-w-0 items-center justify-between gap-2">
          <p className="truncate font-mono text-[11px] font-bold tracking-[0.14em] text-on-surface-variant uppercase tabular-nums">
            RECENT PUBLIC FILINGS ({filtered.length})
          </p>
          <span className="shrink-0 font-mono text-[9px] font-bold text-primary-pink uppercase sm:text-[10px]">
            TAP FOR EN/FIL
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
        ) : filtered.length === 0 ? (
          <TactileTile variant="recessed" padding="lg" className="text-center">
            <p className="font-display text-lg font-bold text-on-surface">
              No matching public filings found
            </p>
            <p className="mt-1 text-sm text-on-surface-variant">
              Try clearing your search term or selecting “All” categories.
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
      </BentoCard>
    </div>
  );
}
