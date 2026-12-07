"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { AmbientBackdrop } from "@/components/brand/AmbientBackdrop";
import { ScallopLogo } from "@/components/brand/ScallopLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

const DEFAULT_DEMO_EMAIL = "admin@disklose.gov.ph";
const DEFAULT_DEMO_PASS = "AdminSK2026!";

export function AdminLoginView() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { credentials: "include" })
      .then((res) => {
        if (active && res.ok) {
          router.replace("/admin");
        }
      })
      .catch(() => {
        // Ignore network errors on initial session check
      });
    return () => {
      active = false;
    };
  }, [router]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Enter both your official SK email and password to continue.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: trimmedEmail, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(
          typeof data?.error === "string"
            ? data.error
            : "Invalid credentials. Check your SK Admin email and password and try again."
        );
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError(
        "Unable to reach the authentication service. Confirm the server is running and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const fillDemoCredentials = () => {
    setEmail(DEFAULT_DEMO_EMAIL);
    setPassword(DEFAULT_DEMO_PASS);
    setError(null);
  };

  return (
    <main className="relative flex min-h-screen flex-col justify-between overflow-x-clip px-4 py-4 sm:px-6 sm:py-5 lg:px-10">
      <AmbientBackdrop />

      {/* Top Bar — 1:1 with Penpot 06A SK Admin Sign-In (w=1240, h=62, r=20) */}
      <header className="surface-bento mx-auto flex w-full max-w-[1240px] flex-wrap items-center justify-between gap-3 rounded-[20px] px-4 py-2.5 sm:px-5">
        <Link
          href="/"
          className="group flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-pink rounded-2xl"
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
          <Link
            href="/"
            className="pill-tactile-3d inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 font-mono text-[10px] font-bold tracking-wider uppercase transition-transform hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-primary-pink" aria-hidden="true" />
            <span>Portal</span>
          </Link>
        </div>
      </header>

      {/* Centered 2.5D Neo-Skeuomorphic Sign-In Bento Card (1:1 Penpot 06A: w=544, r=24) */}
      <section className="mx-auto my-6 w-full max-w-[544px]">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
          className="surface-bento rounded-[24px] p-6 sm:p-8"
        >
          {/* Top Status Chips + Brand Scallop */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <ScallopLogo size={38} />
              <span className="pill-tactile-3d inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[9px] font-bold tracking-[0.14em] text-on-surface-variant uppercase">
                <ShieldCheck className="h-3 w-3 text-primary-pink" aria-hidden="true" />
                <span>HTTPS ENCRYPTED</span>
              </span>
            </div>
            <span className="surface-recessed rounded-full px-3 py-1 font-mono text-[9px] font-bold tracking-[0.14em] text-primary-pink uppercase">
              LIVE MYSQL AUTH
            </span>
          </div>

          {/* Headline */}
          <div className="mt-6">
            <h1 className="font-display text-[26px] font-extrabold leading-tight tracking-tight text-on-surface sm:text-[30px] text-balance">
              Sign in to Admin Dashboard
            </h1>
            <p className="mt-1.5 text-xs font-medium text-on-surface-variant sm:text-sm">
              Access is assigned to your verified SK Council account.
            </p>
          </div>

          {/* Sign-In Form */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            <div>
              <label
                htmlFor="admin-email"
                className="block font-mono text-[10px] font-bold tracking-[0.14em] text-on-surface-variant uppercase"
              >
                OFFICIAL SK USERNAME OR EMAIL
              </label>
              <div className="surface-recessed mt-2 flex items-center gap-3 rounded-2xl px-4 py-3.5 focus-within:ring-2 focus-within:ring-primary-pink">
                <Mail
                  className="h-4 w-4 shrink-0 text-primary-pink"
                  aria-hidden="true"
                />
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  spellCheck={false}
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@disklose.gov.ph…"
                  className="w-full bg-transparent text-base font-medium text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block font-mono text-[10px] font-bold tracking-[0.14em] text-on-surface-variant uppercase"
              >
                PASSWORD
              </label>
              <div className="surface-recessed mt-2 flex items-center gap-3 rounded-2xl px-4 py-3 focus-within:ring-2 focus-within:ring-primary-pink">
                <Lock
                  className="h-4 w-4 shrink-0 text-primary-pink"
                  aria-hidden="true"
                />
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-transparent text-base font-medium text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="pill-tactile-3d shrink-0 cursor-pointer rounded-full px-3 py-1 font-mono text-[9px] font-bold tracking-widest uppercase transition-transform active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-primary-pink"
                >
                  {showPassword ? "HIDE" : "SHOW"}
                </button>
              </div>
            </div>

            {/* Session Policy Row (1:1 Penpot) */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <span className="surface-recessed rounded-full px-3 py-1 font-mono text-[9px] font-bold tracking-[0.12em] text-primary-pink uppercase">
                AUTOMATIC SESSION TIMEOUT
              </span>
              <span className="text-[11px] font-medium text-on-surface-variant">
                Role permissions apply automatically on sign-in
              </span>
            </div>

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

            {/* Primary 3D Hot Pink Sign-In CTA */}
            <motion.button
              type="submit"
              disabled={isSubmitting}
              whileTap={{ scale: 0.98, y: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              className="pill-pink-3d flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full px-6 py-3.5 font-display text-sm font-bold tracking-wide disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Signing In…</span>
                </>
              ) : (
                <>
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                  <span>Sign In to Dashboard</span>
                </>
              )}
            </motion.button>
          </form>

          {/* Youth Visitor Callout Well (1:1 Penpot: r=16 recessed well) */}
          <div className="surface-recessed mt-6 flex flex-col gap-3 rounded-[16px] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-on-surface">
                Are you a Youth Visitor?
              </p>
              <p className="mt-0.5 text-xs text-on-surface-variant">
                No account needed to view disclosures, budgets, projects, or send feedback.
              </p>
            </div>
            <Link
              href="/"
              className="pill-pink-3d inline-flex w-fit shrink-0 items-center justify-center gap-1.5 rounded-[12px] px-4 py-2 font-mono text-[10px] font-bold tracking-wider uppercase transition-transform hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink"
            >
              <span>Public Portal</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {/* Seeded Demo Quick-Fill Helper */}
          <div className="surface-recessed mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-primary-pink" aria-hidden="true" />
              <span className="truncate font-mono text-[10px] text-on-surface-variant">
                Demo: <strong className="text-on-surface">{DEFAULT_DEMO_EMAIL}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={fillDemoCredentials}
              className="cursor-pointer font-mono text-[10px] font-bold tracking-wider text-primary-pink uppercase underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-primary-pink"
            >
              Auto-Fill Demo
            </button>
          </div>
        </motion.div>
      </section>

      {/* Footer Strip (1:1 Penpot) */}
      <footer className="mx-auto flex w-full max-w-[1240px] flex-wrap items-center justify-between gap-2 pb-1 font-mono text-[10px] text-on-surface-variant">
        <span>diSKlose: SK Transparency Portal • PUP San Pedro BSIT 4-1 • Group 4</span>
        <span>RA 10742 • RA 10173 • DICT MC 2017-004</span>
      </footer>
    </main>
  );
}
