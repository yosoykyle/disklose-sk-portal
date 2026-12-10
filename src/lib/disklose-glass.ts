import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import type { GlassOptics } from "@/components/liquid-glass/glass-layer";
import {
  sweepFrom,
  sweepPage,
  type SWEEP,
  type SweepFrom,
} from "@/components/liquid-glass/glass-sweep";

/**
 * diSKlose 4-stop Hot Pink wave palette (back -> front: deep, vivid, light, pale)
 * synced 1:1 with Penpot design tokens (--primary-container, pill deep, --primary-pink, light rose).
 */
export const DISKLOS_SWEEP_COLORS = [
  "#7A1241",
  "#D81B68",
  "#FF4D94",
  "#FCE7F3",
] as const;

const DISKLOS_LUXE_WAVE = {
  anticipation: 0.14,
  travel: 2.25,
  linger: -0.25,
  rimFade: 1.2,
  hairlineLinger: 0.25,
  hairlineFade: 1.1,
  particleLife: 1.45,
} as const;

export const DISKLOS_ROUTE_SWEEP_TUNE: Partial<typeof SWEEP> = {
  gather: 95,
  hold: 0.65,
  strike: 1.05,
  snap: 125,
  letGo: 210,
  wave: DISKLOS_LUXE_WAVE,
};

export const DISKLOS_THEME_SWEEP_TUNE: Partial<typeof SWEEP> = {
  gather: 110,
  hold: 0.7,
  strike: 1.1,
  snap: 140,
  letGo: 220,
  wave: DISKLOS_LUXE_WAVE,
};

export const DISKLOS_NAV_GLASS_OPTICS: GlassOptics = {
  bendMode: "bezel",
  bendDepth: 0.28,
  refraction: 1.65,
  dispersion: 0.35,
  saturation: 1.65,
  frostMix: 0.85,
  frostEdge: 0.7,
  rimShine: 0.65,
  borderColor: "#ffffff",
  borderAlpha: 0.55,
  borderWidth: 1,
  outlineColor: "#000000",
  outlineAlpha: 0.08,
  outlineWidth: 0.75,
  light: 0.45,
  rim: 0.7,
  inner: 0.18,
  reflection: 0.24,
  caustic: 0.16,
  cursorLight: true,
  dark: {
    tintColor: "#14141C",
    tint: 0.52,
    borderColor: "#ffffff",
    borderAlpha: 0.24,
    outlineColor: "#000000",
    outlineAlpha: 0.22,
  },
};

export const DISKLOS_GLASS_SURFACE = {
  blur: 7,
  tint: 0.46,
  optics: DISKLOS_NAV_GLASS_OPTICS,
} as const;

export const DISKLOS_INPUT_OPTICS: GlassOptics = {
  outlineColor: "#000000",
  outlineAlpha: 0.05,
  outlineWidth: 0.75,
  inner: 0.12,
  reflection: 0.14,
  caustic: 0.12,
  rim: 0.3,
  mirror: 0.12,
  shadow: 0.35,
  shadowSoftness: 6,
  shadowOffset: 0.8,
  dark: {
    outlineColor: "#ffffff",
    outlineAlpha: 0.12,
  },
};

export const DISKLOS_INPUT_CLASS =
  "w-full border border-white/10 bg-[#101016] text-on-surface [[data-theme=light]_&]:border-black/[0.07] [[data-theme=light]_&]:bg-[#F2F2F7]";

export const DISKLOS_SECONDARY_BTN_CLASS =
  "border border-white/12 bg-surface-high text-on-surface [[data-theme=light]_&]:border-black/[0.07] [[data-theme=light]_&]:bg-[#F2F2F7]";

export function navigateWithSweep(
  router: AppRouterInstance,
  href: string,
  control: Element | null,
  from: SweepFrom = "center"
) {
  const go = () => router.push(href);
  if (
    !control ||
    !sweepPage({
      ...sweepFrom(control, from),
      colors: [...DISKLOS_SWEEP_COLORS],
      tune: DISKLOS_ROUTE_SWEEP_TUNE,
      work: Promise.resolve(),
      change: go,
    })
  ) {
    go();
  }
}

export function runWithSweep(
  control: Element | null,
  work: () => Promise<unknown>,
  from: SweepFrom = "center"
): Promise<void> {
  const origin = control ? sweepFrom(control, from) : null;
  const task = Promise.resolve()
    .then(work)
    .catch(() => undefined);

  if (origin) {
    sweepPage({
      ...origin,
      colors: [...DISKLOS_SWEEP_COLORS],
      tune: DISKLOS_ROUTE_SWEEP_TUNE,
      work: task,
      change: () => undefined,
    });
  }

  return task.then(() => undefined);
}
