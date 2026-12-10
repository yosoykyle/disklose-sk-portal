"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  CheckCircle2,
  Lock,
  MessageSquareHeart,
  RefreshCw,
  Send,
  ShieldCheck,
} from "lucide-react";
import {
  TactileTile,
} from "@/components/ui";
import { GlassActionButton } from "@/components/liquid-glass/glass-action-button";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { GlassInput } from "@/components/liquid-glass/glass-input";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import { Switch } from "@/components/liquid-glass/controls/Switch";
import { Checkbox } from "@/components/liquid-glass/controls/Checkbox";
import { toast } from "@/components/liquid-glass/glass-toast";
import {
  DISKLOS_GLASS_SURFACE,
  DISKLOS_INPUT_CLASS,
  DISKLOS_INPUT_OPTICS,
  DISKLOS_SWEEP_COLORS,
  runWithSweep,
} from "@/lib/disklose-glass";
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
  const [loadError, setLoadError] = useState(false);

  const [category, setCategory] = useState<FeedbackCategory>("PROJECTS");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [purok, setPurok] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [consentAgreed, setConsentAgreed] = useState(true);

  const [fieldErrors, setFieldErrors] = useState<{
    subject?: boolean;
    message?: boolean;
  }>({});
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    const hasDraft = subject.trim().length > 0 || message.trim().length > 0;
    if (!hasDraft) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [subject, message]);

  const loadFeedback = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const list = await fetchFeedback();
      setItems(list);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFeedback();
  }, [loadFeedback]);

  async function submitFeedbackAction() {
    setFieldErrors({});
    setSuccessMsg(null);

    if (honeypot.trim()) {
      return;
    }

    if (!subject.trim()) {
      const msg = "Please enter a subject or title for your feedback.";
      setFieldErrors({ subject: true });
      toast.dismiss();
      toast.error(msg);
      document.getElementById("feedback-subject")?.focus();
      throw new Error(msg);
    }
    if (message.trim().length < 8) {
      const msg =
        "Please write a brief suggestion or concern (at least 8 characters).";
      setFieldErrors({ message: true });
      toast.dismiss();
      toast.error(msg);
      document.getElementById("feedback-message")?.focus();
      throw new Error(msg);
    }
    if (!consentAgreed) {
      const msg =
        "Please confirm privacy consent under RA 10173 before submitting.";
      toast.dismiss();
      toast.error(msg);
      throw new Error(msg);
    }

    const effectiveAnonymous = isAnonymous || !authorName.trim();

    try {
      const created = await submitFeedback({
        category,
        subject: subject.trim(),
        message: message.trim(),
        authorName: effectiveAnonymous ? "Anonymous Youth" : authorName.trim(),
        purok: effectiveAnonymous ? undefined : purok.trim() || undefined,
        authorEmail: effectiveAnonymous
          ? undefined
          : authorEmail.trim() || undefined,
        isAnonymous: effectiveAnonymous,
      });
      setItems((prev) => [created, ...prev]);
      setSubject("");
      setMessage("");
      setAuthorName("");
      setPurok("");
      setAuthorEmail("");
      setSuccessMsg(
        "Thank you! Your feedback has been sent directly to the SK Council queue."
      );
      toast.success("Feedback submitted", {
        description:
          "Your message was sent directly to the SK Council queue.",
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Unable to submit feedback right now. Please try again.";
      toast.dismiss();
      toast.error("Submission failed", { description: msg });
      throw err instanceof Error ? err : new Error(msg);
    }
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-primary-pink uppercase sm:text-[11px]">
            SK CITIZEN DESK
          </p>
          <h1 className="mt-1 truncate font-display text-2xl font-extrabold leading-tight tracking-tight text-balance text-on-surface sm:text-3xl lg:text-4xl">
            Youth Feedback &amp; Suggestions
          </h1>
        </div>
      </div>

      {/* Main 2-Column Desktop / Stacked Mobile Balanced Bento Layout */}
      <div className="grid gap-4 lg:grid-cols-12 lg:items-start">
        {/* Left: ONE Cohesive Liquid Glass Form Sheet (Sticky on Desktop) */}
        <form
          onSubmit={(e) => e.preventDefault()}
          className="min-w-0 max-w-full lg:sticky lg:top-24 lg:col-span-7"
          noValidate
        >
          <GlassCard
            {...DISKLOS_GLASS_SURFACE}
            className="relative space-y-5 rounded-[28px] p-4 sm:p-6"
          >
            {/* Compact Integrated Topic Selector */}
            <div className="flex flex-col gap-2.5 border-b border-white/10 pb-4 sm:flex-row sm:items-center sm:justify-between [[data-theme=light]_&]:border-black/10">
              <div className="min-w-0">
                <span className="block font-mono text-[10px] font-bold tracking-[0.14em] text-primary-pink uppercase">
                  SELECT TOPIC
                </span>
                <p className="mt-0.5 text-xs text-on-surface-variant">
                  Route your suggestion to the right SK committee
                </p>
              </div>
              <div className="w-fit max-w-full shrink-0">
                <GlassTabs
                  aria-label="Select feedback topic"
                  size="sm"
                  value={category}
                  onValueChange={(v) => setCategory(v as FeedbackCategory)}
                  highlightClassName="bg-[#FF4D94] text-white"
                  options={TOPICS}
                />
              </div>
            </div>

            {/* Subject */}
            <div className="space-y-1.5">
              <label
                htmlFor="feedback-subject"
                className="block font-mono text-[10px] font-bold tracking-[0.14em] text-on-surface-variant uppercase"
              >
                SUBJECT / TITLE
              </label>
              {/* Offscreen honeypot field for basic automated spam deterrence */}
              <input
                type="text"
                name="website"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                aria-hidden="true"
                autoComplete="off"
                className="sr-only"
              />

              <GlassInput
                id="feedback-subject"
                name="subject"
                type="text"
                size="md"
                material="tinted"
                optics={DISKLOS_INPUT_OPTICS}
                autoComplete="off"
                aria-invalid={Boolean(fieldErrors.subject)}
                value={subject}
                onValueChange={(v) => {
                  setSubject(v);
                  if (fieldErrors.subject) {
                    setFieldErrors((prev) => ({ ...prev, subject: false }));
                  }
                }}
                clearable
                clearLabel="Clear subject"
                placeholder="e.g., Extend Study Hub hours on weekends…"
                className={DISKLOS_INPUT_CLASS}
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
                aria-invalid={Boolean(fieldErrors.message)}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (fieldErrors.message) {
                    setFieldErrors((prev) => ({ ...prev, message: false }));
                  }
                }}
                placeholder="Describe your suggestion, inquiry, or request for the SK Council…"
                className={`surface-recessed w-full resize-y rounded-[16px] px-4 py-3 text-base leading-relaxed text-on-surface placeholder:text-on-surface-variant focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-pink sm:text-sm ${
                  fieldErrors.message ? "ring-1 ring-primary-pink" : ""
                }`}
              />
            </div>

            {/* Integrated Privacy & Identity Controls Well */}
            <div className="surface-recessed space-y-3.5 rounded-[18px] p-4">
              <Switch
                checked={isAnonymous}
                onChange={setIsAnonymous}
                color="#FF4D94"
                size="md"
                label={isAnonymous ? "Anonymous Mode: ON" : "Anonymous Mode: OFF"}
                description={
                  isAnonymous
                    ? "Submitting as Anonymous Youth — no personal details stored."
                    : "Optional name, purok & email shown below (private to SK Council)."
                }
              />

              <AnimatePresence mode="wait" initial={false}>
                {!isAnonymous && (
                  <motion.div
                    key="identity-input"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-3 border-t border-white/10 pt-3.5 [[data-theme=light]_&]:border-black/10"
                  >
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="feedback-author"
                          className="block font-mono text-[10px] font-bold tracking-[0.14em] text-on-surface-variant uppercase"
                        >
                          FULL NAME
                        </label>
                        <GlassInput
                          id="feedback-author"
                          name="authorName"
                          type="text"
                          size="md"
                          material="tinted"
                          optics={DISKLOS_INPUT_OPTICS}
                          autoComplete="name"
                          value={authorName}
                          onValueChange={(v) => setAuthorName(v)}
                          clearable
                          clearLabel="Clear name"
                          placeholder="e.g., Juan Dela Cruz…"
                          className={DISKLOS_INPUT_CLASS}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="feedback-purok"
                          className="block font-mono text-[10px] font-bold tracking-[0.14em] text-on-surface-variant uppercase"
                        >
                          PUROK / ZONE
                        </label>
                        <GlassInput
                          id="feedback-purok"
                          name="purok"
                          type="text"
                          size="md"
                          material="tinted"
                          optics={DISKLOS_INPUT_OPTICS}
                          autoComplete="off"
                          value={purok}
                          onValueChange={(v) => setPurok(v)}
                          clearable
                          clearLabel="Clear purok"
                          placeholder="e.g., Purok 3…"
                          className={DISKLOS_INPUT_CLASS}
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
                      <GlassInput
                        id="feedback-email"
                        name="authorEmail"
                        type="email"
                        size="md"
                        material="tinted"
                        optics={DISKLOS_INPUT_OPTICS}
                        autoComplete="email"
                        spellCheck={false}
                        value={authorEmail}
                        onValueChange={(v) => setAuthorEmail(v)}
                        clearable
                        clearLabel="Clear email"
                        placeholder="e.g., juan@email.com…"
                        className={DISKLOS_INPUT_CLASS}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="border-t border-white/10 pt-3 [[data-theme=light]_&]:border-black/10">
                <Checkbox
                  checked={consentAgreed}
                  onChange={setConsentAgreed}
                  color="#FF4D94"
                  size="sm"
                  label="I consent to the Data Privacy notice (RA 10173)"
                  description="Visible only to authorized SK Council officers."
                />
              </div>
            </div>

            {/* Success Confirmation */}
            {successMsg && (
              <div aria-live="polite">
                <p className="flex items-center gap-2 rounded-2xl border border-primary-pink/40 bg-primary-container/60 px-4 py-2.5 text-xs font-semibold text-on-surface">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-primary-pink" aria-hidden="true" />
                  <span>{successMsg}</span>
                </p>
              </div>
            )}

            {/* Action Bar: Intrinsic-Width GlassActionButton with Pink Sweep Wave */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 [[data-theme=light]_&]:border-black/10">
              <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-wider text-on-surface-variant uppercase">
                <Lock className="h-3.5 w-3.5 shrink-0 text-primary-pink" aria-hidden="true" />
                <span>Private to SK Council • RA 10173</span>
              </p>

              <GlassActionButton
                size="lg"
                material="tinted"
                aria-label="Submit Feedback to SK Council"
                icon={<Send className="h-4 w-4" aria-hidden="true" />}
                pendingLabel="Sending…"
                successLabel="Sent to SK Council"
                errorLabel="Check fields & retry"
                resetAfter={2600}
                onAction={submitFeedbackAction}
                sweep={{
                  from: "center",
                  colors: [...DISKLOS_SWEEP_COLORS],
                }}
                className="bg-[#FF4D94] font-mono text-xs font-bold tracking-wider text-white uppercase"
              >
                Submit to SK Council
              </GlassActionButton>
            </div>
          </GlassCard>
        </form>

        {/* Right: Matching Liquid Glass Sheet for Recent Youth Submissions */}
        <GlassCard
          {...DISKLOS_GLASS_SURFACE}
          className="relative min-w-0 space-y-3.5 rounded-[28px] p-4 sm:p-5 lg:col-span-5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[11px] font-bold tracking-[0.14em] text-primary-pink uppercase tabular-nums">
              RECENT YOUTH SUBMISSIONS ({items.length})
            </p>
            <MessageSquareHeart className="h-4 w-4 text-primary-pink" aria-hidden="true" />
          </div>

          {loading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <TactileTile key={i} variant="recessed" className="h-28 animate-pulse">
                  <span className="sr-only">Loading feedback…</span>
                </TactileTile>
              ))}
            </div>
          ) : loadError ? (
            <TactileTile
              variant="recessed"
              padding="md"
              className="flex flex-col items-center gap-3 text-center"
            >
              <AlertCircle
                className="h-5 w-5 text-primary-pink"
                aria-hidden="true"
              />
              <div>
                <p className="font-display text-base font-bold text-on-surface">
                  Unable to load youth submissions
                </p>
                <p className="mt-1 text-xs text-on-surface-variant">
                  The feedback queue is temporarily unreachable. Please retry.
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
                onClick={(e) => void runWithSweep(e.currentTarget, loadFeedback)}
                className="bg-[#FF4D94] font-mono text-[10px] font-bold tracking-wider text-white uppercase"
              >
                Retry
              </GlassButton>
            </TactileTile>
          ) : items.length === 0 ? (
            <TactileTile variant="recessed" padding="md" className="text-center">
              <p className="font-display text-base font-bold text-on-surface">
                No public feedback yet
              </p>
              <p className="mt-1 text-xs text-on-surface-variant">
                Be the first San Lorenzo youth to share a suggestion.
              </p>
            </TactileTile>
          ) : (
            <div className="space-y-3">
              {items.slice(0, 6).map((fb) => (
                <TactileTile
                  key={fb.id}
                  variant="recessed"
                  padding="md"
                  className="space-y-2.5 rounded-[18px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="surface-tile rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-wider text-primary-pink uppercase">
                      {fb.category}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-wider uppercase ${
                        fb.status.toUpperCase() === "RESOLVED" ||
                        fb.status.toUpperCase() === "REVIEWED"
                          ? "pill-pink-3d"
                          : "surface-tile text-on-surface-variant"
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

                  <div className="flex items-center justify-between border-t border-white/10 pt-2 font-mono text-[10px] text-on-surface-variant tabular-nums [[data-theme=light]_&]:border-black/10">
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
                </TactileTile>
              ))}
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
