"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  CheckCircle2,
  Lock,
  MessageSquareHeart,
  Send,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import {
  BentoCard,
  PillButton,
  TactileTile,
} from "@/components/ui";
import type { FeedbackCategory } from "@/lib/types";
import {
  fetchFeedback,
  formatDate,
  submitFeedback,
  type PublicFeedbackItem,
} from "@/components/public/api";

const TOPICS: { value: FeedbackCategory; label: string }[] = [
  { value: "PROJECTS", label: "Projects" },
  { value: "BUDGET", label: "Budget" },
  { value: "PROGRAMS", label: "Programs" },
  { value: "OTHER", label: "Other" },
];

export function FeedbackView() {
  const prefersReducedMotion = useReducedMotion();
  const [items, setItems] = useState<PublicFeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [category, setCategory] = useState<FeedbackCategory>("PROJECTS");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [purok, setPurok] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [consentAgreed, setConsentAgreed] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchFeedback()
      .then((list) => {
        if (mounted) {
          setItems(list);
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

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!subject.trim()) {
      setError("Please enter a subject or title for your feedback.");
      return;
    }
    if (message.trim().length < 8) {
      setError("Please write a brief suggestion or concern (at least 8 characters).");
      return;
    }
    if (!consentAgreed) {
      setError("Please confirm privacy consent under RA 10173 before submitting.");
      return;
    }

    const effectiveAnonymous = isAnonymous || !authorName.trim();

    setSubmitting(true);
    try {
      const created = await submitFeedback({
        category,
        subject: subject.trim(),
        message: message.trim(),
        authorName: effectiveAnonymous ? "Anonymous Youth" : authorName.trim(),
        purok: effectiveAnonymous ? undefined : purok.trim() || undefined,
        authorEmail: effectiveAnonymous ? undefined : authorEmail.trim() || undefined,
        isAnonymous: effectiveAnonymous,
      });
      setItems((prev) => [created, ...prev]);
      setSubject("");
      setMessage("");
      setAuthorName("");
      setPurok("");
      setAuthorEmail("");
      setSuccessMsg("Thank you! Your feedback has been sent directly to the SK Council queue.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit feedback right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-primary-pink uppercase sm:text-[11px]">
            Youth Feedback &amp; Suggestions
          </p>
          <h1 className="mt-0.5 truncate font-display text-2xl font-extrabold tracking-tight text-on-surface sm:text-3xl lg:text-4xl">
            Share Your Voice
          </h1>
        </div>
        <span className="pill-pink-3d shrink-0 rounded-full px-3 py-1 font-mono text-[9px] font-bold tracking-wider uppercase sm:px-3.5 sm:py-1.5 sm:text-[10px]">
          ANONYMOUS READY
        </span>
      </div>

      {/* Main 2-Column Desktop / Stacked Mobile Layout */}
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-12">
        {/* Feedback Form — Exact Penpot 05 Multi-Card Hierarchy (Sticky on Desktop) */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 lg:sticky lg:top-24 lg:col-span-7 lg:self-start"
          noValidate
        >
          {/* Card 1: Topic Selector */}
          <BentoCard padding="md" className="space-y-2.5">
            <span className="block font-mono text-[10px] font-bold tracking-[0.14em] text-on-surface-variant uppercase">
              SELECT TOPIC
            </span>
            <div className="flex flex-wrap gap-1.5 sm:gap-2" role="group" aria-label="Select feedback topic">
              {TOPICS.map((t) => (
                <PillButton
                  key={t.value}
                  size="sm"
                  variant="tactile"
                  active={category === t.value}
                  onClick={() => setCategory(t.value)}
                  className="!px-3 !py-1.5 !text-[10px]"
                >
                  {t.label}
                </PillButton>
              ))}
            </div>
          </BentoCard>

          {/* Card 2: Form Fields */}
          <BentoCard padding="lg" className="space-y-4">
            {/* Subject */}
            <div className="space-y-1.5">
              <label
                htmlFor="feedback-subject"
                className="block font-mono text-[10px] font-bold tracking-[0.14em] text-on-surface-variant uppercase"
              >
                SUBJECT / TITLE
              </label>
              <input
                id="feedback-subject"
                name="subject"
                type="text"
                autoComplete="off"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Extend Study Hub hours on weekends…"
                className="surface-recessed w-full rounded-[14px] px-4 py-3 text-base text-on-surface placeholder:text-on-surface-variant focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-pink sm:text-sm"
              />
            </div>

            {/* Message */}
            <div className="space-y-1.5">
              <label
                htmlFor="feedback-message"
                className="block font-mono text-[10px] font-bold tracking-[0.14em] text-on-surface-variant uppercase"
              >
                YOUR SUGGESTION OR CONCERN
              </label>
              <textarea
                id="feedback-message"
                name="message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Many BSIT and senior high students review at night. Keeping the Study Hub open until 8 PM on Saturdays would really help…"
                className="surface-recessed w-full resize-y rounded-[16px] px-4 py-3 text-base leading-relaxed text-on-surface placeholder:text-on-surface-variant focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-pink sm:text-sm"
              />
            </div>

            {/* Anonymous Mode + Consent Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => setIsAnonymous((v) => !v)}
                aria-pressed={isAnonymous}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-wider uppercase cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-primary-pink ${
                  isAnonymous
                    ? "pill-pink-3d"
                    : "surface-recessed text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {isAnonymous ? (
                  <Lock className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <UserCheck className="h-3 w-3 text-primary-pink" aria-hidden="true" />
                )}
                <span>ANONYMOUS MODE: {isAnonymous ? "ON" : "OFF"}</span>
              </button>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-on-surface cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={consentAgreed}
                  onChange={(e) => setConsentAgreed(e.target.checked)}
                  className="h-4 w-4 accent-primary-pink"
                />
                <span>Privacy &amp; Consent Agreed</span>
              </label>
            </div>

            {/* Identity Field — Visibly toggles with Anonymous Mode */}
            <AnimatePresence mode="wait" initial={false}>
              {isAnonymous ? (
                <motion.div
                  key="anon-hint"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                  className="surface-recessed flex items-center gap-2.5 rounded-[14px] px-4 py-3 text-xs text-on-surface-variant"
                >
                  <Lock className="h-3.5 w-3.5 shrink-0 text-primary-pink" aria-hidden="true" />
                  <span>
                    Submitting as <strong className="text-on-surface">Anonymous Youth</strong> — no personal details stored.
                  </span>
                </motion.div>
              ) : (
                <motion.div
                  key="identity-input"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-3"
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="feedback-author"
                        className="block font-mono text-[10px] font-bold tracking-[0.14em] text-on-surface-variant uppercase"
                      >
                        FULL NAME
                      </label>
                      <input
                        id="feedback-author"
                        name="authorName"
                        type="text"
                        autoComplete="name"
                        value={authorName}
                        onChange={(e) => setAuthorName(e.target.value)}
                        placeholder="e.g., Juan Dela Cruz…"
                        className="surface-recessed w-full rounded-[14px] px-4 py-2.5 text-base text-on-surface placeholder:text-on-surface-variant focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-pink sm:text-sm"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="feedback-purok"
                        className="block font-mono text-[10px] font-bold tracking-[0.14em] text-on-surface-variant uppercase"
                      >
                        PUROK / ZONE
                      </label>
                      <input
                        id="feedback-purok"
                        name="purok"
                        type="text"
                        autoComplete="off"
                        value={purok}
                        onChange={(e) => setPurok(e.target.value)}
                        placeholder="e.g., Purok 3…"
                        className="surface-recessed w-full rounded-[14px] px-4 py-2.5 text-base text-on-surface placeholder:text-on-surface-variant focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-pink sm:text-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="feedback-email"
                      className="block font-mono text-[10px] font-bold tracking-[0.14em] text-on-surface-variant uppercase"
                    >
                      EMAIL (OPTIONAL, FOR SK REPLY)
                    </label>
                    <input
                      id="feedback-email"
                      name="authorEmail"
                      type="email"
                      autoComplete="email"
                      spellCheck={false}
                      value={authorEmail}
                      onChange={(e) => setAuthorEmail(e.target.value)}
                      placeholder="e.g., juan@email.com…"
                      className="surface-recessed w-full rounded-[14px] px-4 py-2.5 text-base text-on-surface placeholder:text-on-surface-variant focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-pink sm:text-sm"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </BentoCard>

          {/* Card 3: Tonal Pink RA 10173 Privacy Box (1:1 Penpot 05) */}
          <BentoCard variant="tonal" padding="md" className="flex items-start gap-3">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-primary-pink" aria-hidden="true" />
            <div>
              <p className="font-display text-sm font-extrabold text-on-surface">
                Protected under RA 10173 (Data Privacy)
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-on-surface-variant">
                Visible only to authorized SK officials. Personal details are never
                displayed publicly.
              </p>
            </div>
          </BentoCard>

          {/* Status Alerts */}
          <div aria-live="polite" className="space-y-2">
            {error && (
              <p className="rounded-2xl border border-primary-pink/40 bg-primary-container/60 px-4 py-2.5 text-xs font-semibold text-on-surface">
                {error}
              </p>
            )}
            {successMsg && (
              <p className="flex items-center gap-2 rounded-2xl border border-primary-pink/40 bg-primary-container/60 px-4 py-2.5 text-xs font-semibold text-on-surface">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-primary-pink" aria-hidden="true" />
                <span>{successMsg}</span>
              </p>
            )}
          </div>

          <PillButton
            type="submit"
            variant="pink"
            size="lg"
            disabled={submitting}
            className="w-full"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>
              {submitting ? "Submitting…" : "Submit Feedback to SK Council"}
            </span>
          </PillButton>
        </form>

        {/* Community Feedback & Official SK Responses Feed */}
        <div className="space-y-4 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[11px] font-bold tracking-[0.14em] text-primary-pink uppercase tabular-nums">
              RECENT YOUTH SUBMISSIONS ({items.length})
            </p>
            <MessageSquareHeart className="h-4 w-4 text-primary-pink" aria-hidden="true" />
          </div>

          {loading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <TactileTile key={i} className="h-32 animate-pulse">
                  <span className="sr-only">Loading feedback…</span>
                </TactileTile>
              ))}
            </div>
          ) : items.length === 0 ? (
            <BentoCard padding="md" className="text-center">
              <p className="font-display text-base font-bold text-on-surface">
                No public feedback yet
              </p>
              <p className="mt-1 text-xs text-on-surface-variant">
                Be the first San Lorenzo youth to share a suggestion.
              </p>
            </BentoCard>
          ) : (
            <div className="space-y-3.5">
              {items.slice(0, 6).map((fb) => (
                <BentoCard key={fb.id} padding="md" className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="surface-recessed rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-wider text-primary-pink uppercase">
                      {fb.category}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-wider uppercase ${
                        fb.status.toUpperCase() === "RESOLVED" ||
                        fb.status.toUpperCase() === "REVIEWED"
                          ? "pill-pink-3d"
                          : "surface-recessed text-on-surface-variant"
                      }`}
                    >
                      {fb.status}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-display text-base font-extrabold text-on-surface">
                      {fb.subject}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
                      {fb.message}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/10 pt-2.5 font-mono text-[10px] text-on-surface-variant tabular-nums">
                    <span>{fb.isAnonymous ? "Anonymous Youth" : fb.authorName}</span>
                    <span>{formatDate(fb.createdAt)}</span>
                  </div>

                  {fb.officialResponse && (
                    <TactileTile variant="tonal" padding="sm" className="space-y-1">
                      <p className="inline-flex items-center gap-1.5 font-mono text-[9px] font-bold tracking-wider text-primary-pink uppercase">
                        <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                        SK COUNCIL RESPONSE
                      </p>
                      <p className="text-xs leading-relaxed text-on-surface">
                        {fb.officialResponse}
                      </p>
                    </TactileTile>
                  )}
                </BentoCard>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
