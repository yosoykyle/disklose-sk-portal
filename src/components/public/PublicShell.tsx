import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, GraduationCap } from "lucide-react";
import { AmbientBackdrop } from "@/components/brand/AmbientBackdrop";
import { ScallopLogo } from "@/components/brand/ScallopLogo";
import { MobileNavDock, PortalHeader } from "@/components/ui";
import { SweepButton } from "@/components/ui/SweepButton";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { DISKLOS_GLASS_SURFACE } from "@/lib/disklose-glass";

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-bold pill-pink-3d"
      >
        Skip to main content
      </a>

      <AmbientBackdrop />
      <PortalHeader />

      <main
        id="main-content"
        className="mx-auto w-full max-w-7xl flex-1 px-4 pb-6 pt-7 sm:px-6 sm:pt-9 md:pb-8 lg:px-8 lg:pt-10"
      >
        {children}
      </main>

      <footer className="mx-auto w-full max-w-7xl px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-6 md:pb-8 lg:px-8">
        <GlassCard
          {...DISKLOS_GLASS_SURFACE}
          className="relative flex flex-col items-start justify-between gap-3.5 rounded-[24px] px-4 py-4 sm:rounded-[28px] sm:px-6 lg:flex-row lg:items-center"
        >
          <div className="flex min-w-0 items-center gap-3">
            <ScallopLogo size={30} className="shrink-0" />
            <div className="min-w-0">
              <p className="font-display text-xs font-extrabold leading-snug text-on-surface sm:text-sm">
                di<span className="text-primary-pink">SK</span>lose: SK Transparency Portal
              </p>
              <p className="font-mono text-[9px] font-bold tracking-[0.11em] text-on-surface-variant uppercase sm:text-[10px]">
                Brgy. San Lorenzo Ruiz • RA 10742 • RA 11768 • RA 10173
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <SweepButton
              href="/about"
              size="sm"
              material="tinted"
              icon={<ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />}
              className="bg-[#FF4D94] font-mono text-[10px] font-bold tracking-wider text-white uppercase"
            >
              <GraduationCap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">About • PUP BSIT 4-1</span>
              <span className="hidden sm:inline">About This Project • PUP San Pedro BSIT 4-1</span>
            </SweepButton>

            <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] font-bold tracking-wider uppercase">
              <Link
                href="/transparency"
                className="text-on-surface-variant transition-colors hover:text-primary-pink"
              >
                Board
              </Link>
              <Link
                href="/admin/login"
                className="text-primary-pink transition-opacity hover:opacity-80"
              >
                SK Admin
              </Link>
            </div>
          </div>
        </GlassCard>
      </footer>

      <MobileNavDock />
    </div>
  );
}
