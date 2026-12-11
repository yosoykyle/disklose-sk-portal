"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, KeyRound, Lock, Mail } from "lucide-react";
import { AmbientBackdrop } from "@/components/brand/AmbientBackdrop";
import { ScallopLogo } from "@/components/brand/ScallopLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { SweepButton } from "@/components/ui/SweepButton";
import { GlassActionButton } from "@/components/liquid-glass/glass-action-button";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { GlassInput } from "@/components/liquid-glass/glass-input";
import { toast } from "@/components/liquid-glass/glass-toast";
import {
  DISKLOS_GLASS_SURFACE,
  DISKLOS_INPUT_CLASS,
  DISKLOS_INPUT_OPTICS,
  DISKLOS_ROUTE_SWEEP_TUNE,
  DISKLOS_SECONDARY_BTN_CLASS,
  DISKLOS_SWEEP_COLORS,
  navigateWithSweep,
} from "@/lib/disklose-glass";

const DEFAULT_DEMO_EMAIL = "admin@disklose.gov.ph";
const DEFAULT_DEMO_PASS = "AdminSK2026!";

export function AdminLoginView() {
  const router = useRouter();
  const actionHostRef = useRef<HTMLDivElement | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [actionResetKey, setActionResetKey] = useState(0);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { credentials: "include", cache: "no-store" })
      .then((res) => {
        if (!active) return;
        if (res.ok) {
          router.replace("/admin");
        } else {
          setActionResetKey((k) => k + 1);
        }
      })
      .catch(() => {
        // Ignore network errors on initial session check
      });
    return () => {
      active = false;
    };
  }, [router]);

  const performSignIn = async () => {
    setError(null);
    setFieldErrors({});

    const trimmedEmail = email.trim();
    const nextFieldErrors: { email?: string; password?: string } = {};
    if (!trimmedEmail) {
      nextFieldErrors.email = "Enter your official SK email address.";
    }
    if (!password) {
      nextFieldErrors.password = "Enter your password.";
    }
    if (nextFieldErrors.email || nextFieldErrors.password) {
      setFieldErrors(nextFieldErrors);
      const msg =
        nextFieldErrors.email && nextFieldErrors.password
          ? "Enter both your official SK email and password to continue."
          : (nextFieldErrors.email ?? nextFieldErrors.password ?? "Check your credentials.");
      setError(msg);
      toast.dismiss();
      toast.error(msg);
      const firstId = nextFieldErrors.email ? "admin-email" : "admin-password";
      document.getElementById(firstId)?.focus();
      throw new Error(msg);
    }

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: trimmedEmail, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg =
          typeof data?.error === "string"
            ? data.error
            : "Invalid credentials. Check your SK Admin email and password and try again.";
        setError(msg);
        toast.error("Sign-in failed", { description: msg });
        throw new Error(msg);
      }

      toast.success("Signed in", {
        description: "Opening SK Admin Dashboard…",
      });
    } catch (err) {
      if (err instanceof Error && err.message && error !== err.message) {
        if (!error) {
          const fallback =
            "Unable to reach the authentication service. Confirm the server is running and try again.";
          if (err.message === "Failed to fetch") {
            setError(fallback);
            toast.error("Connection error", { description: fallback });
          }
        }
      }
      throw err;
    }
  };

  const fillDemoCredentials = () => {
    setEmail(DEFAULT_DEMO_EMAIL);
    setPassword(DEFAULT_DEMO_PASS);
    setError(null);
    setFieldErrors({});
    setActionResetKey((k) => k + 1);
  };

  const handlePortalSweep = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    navigateWithSweep(router, "/", e.currentTarget, "center");
  };

  return (
    <main className="relative flex min-h-screen flex-col justify-between overflow-x-clip px-4 py-4 sm:px-6 sm:py-5 lg:px-8">
      <AmbientBackdrop />

      {/* Sticky Liquid Glass Top Bar — matches PortalHeader */}
      <header className="sticky top-3 z-40 mx-auto w-full max-w-7xl">
        <GlassCard
          {...DISKLOS_GLASS_SURFACE}
          className="relative flex min-h-[60px] w-full items-center justify-between gap-3 rounded-[28px] px-3.5 py-2 sm:px-5"
        >
          <Link
            href="/"
            onClick={handlePortalSweep}
            className="group flex items-center gap-3 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-pink"
          >
          <motion.div
            whileHover={{ rotate: 12, scale: 1.05 }}
            transition={{ type: "spring", stiffness: 360, damping: 20 }}
            className="shrink-0"
          >
            <ScallopLogo size={44} />
          </motion.div>
          <div>
            <p
              translate="no"
              className="font-display text-lg font-extrabold leading-tight tracking-tight text-on-surface"
            >
              diSKlose
            </p>
            <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-on-surface-variant uppercase">
              SK Administrative Access
            </p>
          </div>
        </Link>

        <div className="flex w-fit shrink-0 items-center gap-2">
          <ThemeToggle />
          <SweepButton
            href="/"
            size="sm"
            material="tinted"
            icon={<ArrowLeft className="h-3.5 w-3.5 text-primary-pink" aria-hidden="true" />}
            iconPosition="start"
            className={`${DISKLOS_SECONDARY_BTN_CLASS} font-mono text-[10px] font-bold tracking-wider uppercase`}
          >
            Portal
          </SweepButton>
        </div>
        </GlassCard>
      </header>

      {/* Centered Minimal Apple HIG Liquid Glass Sign-In Card */}
      <section className="mx-auto my-8 w-full max-w-[460px]">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
        >
          <GlassCard
            {...DISKLOS_GLASS_SURFACE}
            className="relative rounded-[28px] p-6 sm:p-8"
          >
          {/* Brand + Title */}
          <div className="flex flex-col items-start gap-3">
            <ScallopLogo size={40} />
            <div>
              <h1 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-on-surface sm:text-[28px] text-balance">
                SK Admin Sign In
              </h1>
              <p className="mt-1 text-xs font-medium text-on-surface-variant sm:text-sm">
                Brgy. San Lorenzo Ruiz Council
              </p>
            </div>
          </div>

          {/* Sign-In Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              actionHostRef.current?.querySelector("button")?.click();
            }}
            className="mt-6 space-y-4"
            noValidate
          >
            <div className="space-y-1.5">
              <label
                htmlFor="admin-email"
                className="block font-mono text-[10px] font-bold tracking-[0.14em] text-on-surface-variant uppercase"
              >
                Email
              </label>
              <GlassInput
                id="admin-email"
                name="email"
                type="email"
                size="lg"
                material="tinted"
                optics={DISKLOS_INPUT_OPTICS}
                autoComplete="username"
                autoCorrect="off"
                autoCapitalize="none"
                enterKeyHint="next"
                spellCheck={false}
                required
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "admin-email-error" : undefined}
                clearable
                clearLabel="Clear email"
                start={<Mail className="h-4 w-4 text-primary-pink" aria-hidden="true" />}
                value={email}
                onValueChange={(v) => {
                  setEmail(v);
                  setActionResetKey((k) => k + 1);
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                placeholder="admin@disklose.gov.ph…"
                className={DISKLOS_INPUT_CLASS}
              />
              {fieldErrors.email ? (
                <p
                  id="admin-email-error"
                  className="text-xs font-medium text-primary-pink"
                >
                  {fieldErrors.email}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="block font-mono text-[10px] font-bold tracking-[0.14em] text-on-surface-variant uppercase"
              >
                Password
              </label>
              <GlassInput
                id="admin-password"
                name="password"
                type={showPassword ? "text" : "password"}
                size="lg"
                material="tinted"
                optics={DISKLOS_INPUT_OPTICS}
                autoComplete="current-password"
                enterKeyHint="done"
                required
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={
                  fieldErrors.password ? "admin-password-error" : undefined
                }
                clearable={false}
                start={<Lock className="h-4 w-4 text-primary-pink" aria-hidden="true" />}
                end={
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-pressed={showPassword}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="pill-tactile-3d shrink-0 cursor-pointer rounded-full px-2.5 py-1 font-mono text-[9px] font-bold tracking-widest uppercase transition-transform active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-primary-pink"
                  >
                    {showPassword ? "HIDE" : "SHOW"}
                  </button>
                }
                value={password}
                onValueChange={(v) => {
                  setPassword(v);
                  setActionResetKey((k) => k + 1);
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                placeholder="••••••••••••"
                className={DISKLOS_INPUT_CLASS}
              />
              {fieldErrors.password ? (
                <p
                  id="admin-password-error"
                  className="text-xs font-medium text-primary-pink"
                >
                  {fieldErrors.password}
                </p>
              ) : null}
            </div>

            {/* Native submit button for Enter key & browser password manager autofill */}
            <button type="submit" tabIndex={-1} aria-hidden="true" className="sr-only">
              Sign In
            </button>

            {/* Error Alert */}
            {error ? (
              <div
                role="alert"
                aria-live="polite"
                className="rounded-2xl border border-primary-pink/40 bg-primary-container/35 px-4 py-3 text-xs font-medium text-on-surface sm:text-sm"
              >
                {error}
              </div>
            ) : null}

            {/* Primary Liquid Glass Sign-In CTA */}
            <div ref={actionHostRef} className="flex justify-center pt-2">
              <GlassActionButton
                size="lg"
                material="tinted"
                aria-label="Sign In"
                icon={<KeyRound className="h-4 w-4" aria-hidden="true" />}
                pendingLabel="Signing In…"
                successLabel="Signed In"
                errorLabel="Sign-in failed — retry"
                resetAfter={1800}
                resetKey={actionResetKey}
                onAction={performSignIn}
                sweep={{
                  from: "center",
                  colors: [...DISKLOS_SWEEP_COLORS],
                  tune: DISKLOS_ROUTE_SWEEP_TUNE,
                  change: () => {
                    router.replace("/admin");
                    router.refresh();
                  },
                }}
                className="bg-[#FF4D94] font-display text-sm font-bold tracking-wide text-white"
              >
                Sign In
              </GlassActionButton>
            </div>
          </form>

          {/* Subtle Single-Line Card Footer */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 text-xs [[data-theme=light]_&]:border-black/[0.08]">
            <Link
              href="/"
              onClick={handlePortalSweep}
              className="font-medium text-on-surface-variant transition-colors hover:text-primary-pink focus-visible:outline-2 focus-visible:outline-primary-pink"
            >
              Return to public portal
            </Link>
            <button
              type="button"
              onClick={fillDemoCredentials}
              className="cursor-pointer font-mono text-[10px] font-bold tracking-wider text-primary-pink uppercase underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-primary-pink"
            >
              Use demo account
            </button>
          </div>
          </GlassCard>
        </motion.div>
      </section>

      {/* Footer Strip */}
      <footer className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 pb-1 font-mono text-[10px] text-on-surface-variant">
        <span>diSKlose: SK Transparency Portal • PUP San Pedro BSIT 4-1 • Group 4</span>
        <span>RA 10742 • RA 10173 • DICT MC 2017-004</span>
      </footer>
    </main>
  );
}
