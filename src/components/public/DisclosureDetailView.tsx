"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  FileText,
  MessageSquareHeart,
  ShieldCheck,
} from "lucide-react";
import {
  BentoCard,
  LanguageToggle,
  PillButton,
  TactileTile,
  type PortalLanguage,
} from "@/components/ui";
import {
  fetchDisclosureById,
  formatDate,
  type PublicDisclosure,
} from "@/components/public/api";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { toast } from "@/components/liquid-glass/glass-toast";
import {
  DISKLOS_GLASS_SURFACE,
  navigateWithSweep,
} from "@/lib/disklose-glass";
import { useCurrentFiscalYear } from "@/lib/use-fiscal-year";

export function DisclosureDetailView({ id }: { id: string }) {
  const router = useRouter();
  const currentFY = useCurrentFiscalYear();
  const [doc, setDoc] = useState<PublicDisclosure | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [lang, setLang] = useState<PortalLanguage>("en");

  useEffect(() => {
    let mounted = true;
    fetchDisclosureById(id)
      .then((item) => {
        if (!mounted) return;
        if (!item) {
          setNotFound(true);
        } else {
          setDoc(item);
        }
        setLoading(false);
      })
      .catch(() => {
        if (mounted) {
          setNotFound(true);
          setLoading(false);
        }
      });
    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <BentoCard className="h-44 animate-pulse">
          <span className="sr-only">Loading disclosure…</span>
        </BentoCard>
        <BentoCard className="h-64 animate-pulse">
          <span className="sr-only">Loading content…</span>
        </BentoCard>
      </div>
    );
  }

  if (notFound || !doc) {
    return (
      <div className="mx-auto max-w-2xl">
        <GlassCard
          {...DISKLOS_GLASS_SURFACE}
          className="relative space-y-4 rounded-[28px] p-4 text-center sm:p-6"
        >
          <p className="font-mono text-xs font-bold tracking-widest text-primary-pink uppercase">
            404 // NOT FOUND
          </p>
          <h1 className="font-display text-2xl font-extrabold text-on-surface">
            Disclosure record not found
          </h1>
          <p className="text-sm text-on-surface-variant">
            This filing may have been archived or the document ID is invalid.
          </p>
          <div className="pt-2">
            <PillButton href="/transparency" variant="pink">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Transparency Board</span>
            </PillButton>
          </div>
        </GlassCard>
      </div>
    );
  }

  const isFil = lang === "fil";
  const title = isFil ? doc.titleFil : doc.titleEn;
  const summary = isFil ? doc.summaryFil : doc.summaryEn;
  const body = isFil ? doc.bodyFil : doc.bodyEn;
  const paragraphs = body
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {/* Top Bar: Back + Language Toggle (Matches 01B Disclosure Detail) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/transparency"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              navigateWithSweep(router, "/transparency", e.currentTarget, "center");
            }}
            aria-label="Back to Transparency Board"
            className="pill-tactile-3d flex h-10 w-10 items-center justify-center rounded-full text-on-surface transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
          <div>
            <p className="font-display text-base font-extrabold leading-tight text-on-surface">
              {isFil ? "Detalye ng Ulat" : "Disclosure Detail"}
            </p>
            <p className="font-mono text-[10px] font-bold tracking-wider text-primary-pink uppercase">
              {isFil ? "Toggled to Filipino (FIL)" : "Viewing in English (EN)"}
            </p>
          </div>
        </div>

        <LanguageToggle value={lang} onChange={setLang} />
      </div>

      {/* Document Header Liquid Glass Card */}
      <GlassCard
        {...DISKLOS_GLASS_SURFACE}
        className="relative space-y-4 rounded-[28px] p-4 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="pill-pink-3d rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-wider uppercase tabular-nums">
            {doc.category} • {doc.fiscalYear ?? currentFY}
          </span>
          <span className="surface-recessed rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-wider text-on-surface-variant uppercase tabular-nums">
            {doc.referenceCode}
          </span>
        </div>

        <div>
          <h1 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-on-surface sm:text-3xl">
            {title}
          </h1>
          <p className="mt-1.5 text-xs font-medium text-on-surface-variant tabular-nums sm:text-sm">
            Brgy. San Lorenzo Ruiz • {formatDate(doc.publishedAt)}
          </p>
        </div>

        <div className="surface-recessed inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-wider text-primary-pink uppercase">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{doc.verifiedBy}</span>
        </div>
      </GlassCard>

      {/* 2-Column Desktop: Summary Left + Sticky Document Copy & Feedback Sidebar Right */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Plain-Language Summary Card */}
        <GlassCard
          {...DISKLOS_GLASS_SURFACE}
          className="relative space-y-4 rounded-[28px] p-4 sm:p-6 lg:col-span-7"
        >
          <div>
            <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-primary-pink uppercase">
              {isFil ? "BUOD SA SIMPLENG SALITA" : "PLAIN-LANGUAGE SUMMARY"}
            </p>
            <h2 className="mt-1 font-display text-xl font-extrabold text-on-surface">
              {isFil
                ? "Ano ang nilalaman ng ulat na ito?"
                : "What is inside this report?"}
            </h2>
          </div>

          <p className="text-sm leading-relaxed text-on-surface-variant sm:text-[15px]">
            {summary}
          </p>

          {paragraphs.length > 0 && (
            <div className="space-y-2.5 pt-1">
              {paragraphs.map((line, idx) => {
                const colonIndex = line.indexOf(":");
                const hasLabel = colonIndex > 0 && colonIndex < 36;
                return (
                  <TactileTile key={idx} variant="recessed" padding="sm">
                    {hasLabel ? (
                      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-3">
                        <span className="shrink-0 font-mono text-xs font-bold text-primary-pink">
                          {line.slice(0, colonIndex)}
                        </span>
                        <span className="text-xs leading-relaxed text-on-surface sm:text-sm">
                          {line.slice(colonIndex + 1).trim()}
                        </span>
                      </div>
                    ) : (
                      <p className="text-xs leading-relaxed text-on-surface sm:text-sm">
                        {line}
                      </p>
                    )}
                  </TactileTile>
                );
              })}
            </div>
          )}
        </GlassCard>

        {/* Sticky Sidebar: Official Document Copy + Youth Feedback Callout */}
        <div className="space-y-4 lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
          {/* Official Document Copy Card — Tonal Pink per Penpot 01B */}
          <BentoCard variant="tonal" padding="lg" className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="surface-recessed flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-primary-pink">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-base font-extrabold text-on-surface sm:text-lg">
                  {isFil ? "Opisyal na Kopya ng Dokumento" : "Official Document Copy"}
                </h2>
                <p className="text-xs text-on-surface-variant">
                  {isFil
                    ? "Naka-log sa diSKlose database • Verified SK Record"
                    : "Logged in diSKlose database • Verified SK Record"}
                </p>
              </div>
            </div>

            <TactileTile
              variant="recessed"
              padding="sm"
              className="flex w-full min-w-0 items-center justify-between gap-3 overflow-hidden rounded-[14px]"
            >
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <FileText className="h-4 w-4 shrink-0 text-primary-pink" aria-hidden="true" />
                <span className="truncate font-mono text-xs font-bold text-on-surface">
                  {doc.fileName ?? `${doc.referenceCode.replace(/\s+/g, "_")}_SanLorenzo.pdf`}
                </span>
              </div>
              <span className="shrink-0 font-mono text-[11px] font-bold text-on-surface-variant tabular-nums">
                {doc.fileSize ?? "PDF"}
              </span>
            </TactileTile>

            <GlassButton
              asChild
              size="lg"
              material="tinted"
              icon={<Download className="h-4 w-4" aria-hidden="true" />}
              iconPosition="start"
              className="w-full bg-[#FF4D94] font-mono text-xs font-bold tracking-wider text-white uppercase sm:text-sm"
            >
              <a
                href={`/api/disclosures/${encodeURIComponent(doc.id)}/pdf?lang=${lang}`}
                download={`${doc.referenceCode.replace(/\s+/g, "_")}-${lang}.pdf`}
                onClick={() =>
                  toast.info(
                    isFil
                      ? "Dina-download ang opisyal na PDF…"
                      : "Downloading official PDF…",
                    { description: doc.referenceCode }
                  )
                }
              >
                {isFil ? "I-download ang PDF" : "Download Official PDF"}
              </a>
            </GlassButton>
          </BentoCard>

          {/* Youth Feedback Callout — Liquid Glass Card */}
          <GlassCard
            {...DISKLOS_GLASS_SURFACE}
            className="relative flex flex-col items-start justify-between gap-4 rounded-[28px] p-4 sm:flex-row sm:items-center sm:p-5 lg:flex-col lg:items-start"
          >
            <div className="flex items-start gap-3">
              <MessageSquareHeart className="mt-0.5 h-5 w-5 shrink-0 text-primary-pink" aria-hidden="true" />
              <div>
                <p className="font-display text-base font-extrabold text-on-surface">
                  {isFil
                    ? "May tanong tungkol sa ulat na ito?"
                    : "Have a question about this report?"}
                </p>
                <p className="text-xs text-on-surface-variant">
                  {isFil
                    ? "Magpadala ng tanong o mungkahi nang direkta sa SK Council."
                    : "Send a question or comment directly to the SK Council."}
                </p>
              </div>
            </div>

            <Link
              href="/feedback"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                navigateWithSweep(router, "/feedback", e.currentTarget, "center");
              }}
              className="inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-bold tracking-wider text-primary-pink uppercase hover:underline"
            >
              <span>{isFil ? "Pumunta sa Youth Feedback" : "Go to Youth Feedback"}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
