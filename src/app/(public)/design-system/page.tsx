"use client";

import { motion } from "motion/react";
import { ScallopLogo } from "@/components/brand/ScallopLogo";

const COLOR_ROLES = [
  { token: "surface", darkHex: "#121215", lightHex: "#F1F1F5", role: "Matte Base", varName: "var(--surface)" },
  { token: "surface-recessed", darkHex: "#0B0B0E", lightHex: "#E2E2E9", role: "Carved Tracks / Wells", varName: "var(--surface-recessed)" },
  { token: "surface-container", darkHex: "#1F1F25", lightHex: "#FAFAFC", role: "Raised Bento Card", varName: "var(--surface-container)" },
  { token: "surface-high", darkHex: "#282830", lightHex: "#FFFFFF", role: "Elevated Tactile Tile", varName: "var(--surface-high)" },
  { token: "primary-pink", darkHex: "#FF4D94", lightHex: "#FF4D94", role: "3D Hot Pink Accent", varName: "var(--primary-pink)" },
  { token: "primary-container", darkHex: "#7A1241", lightHex: "#FCE7F3", role: "Tonal Pink Card", varName: "var(--primary-container)" },
  { token: "on-surface", darkHex: "#FAFAFC", lightHex: "#141418", role: "Crisp Headlines", varName: "var(--on-surface)" },
  { token: "on-surface-variant", darkHex: "#B8B8C4", lightHex: "#3F3F46", role: "Readable Body Copy", varName: "var(--on-surface-variant)" },
];

export default function DesignSystemPage() {
  return (
    <div className="space-y-8">
      <header className="flex items-start gap-4">
        <motion.div
          whileHover={{ rotate: 12, scale: 1.05 }}
          transition={{ type: "spring", stiffness: 360, damping: 20 }}
          className="shrink-0"
        >
          <ScallopLogo size={60} />
        </motion.div>
        <div>
          <p className="font-mono text-[11px] font-bold tracking-[0.18em] text-primary-pink uppercase">
            M3 EXPRESSIVE • NEO-SKEUOMORPHIC • DORFIC TACTILE
          </p>
          <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight text-on-surface sm:text-5xl">
            diSKlose Design Language
          </h1>
          <p className="mt-1.5 text-sm font-medium text-on-surface-variant">
            1:1 Penpot Token Foundation • Dark &amp; Light Modes • Live MySQL + Next.js
          </p>
        </div>
      </header>

      {/* 01 Color Roles */}
      <section className="surface-bento rounded-[28px] p-6 sm:p-8">
        <p className="font-mono text-xs font-bold tracking-[0.14em] text-primary-pink uppercase">
          01 / M3E CHARCOAL + HOT PINK ROLES
        </p>
        <p className="mt-1 text-sm text-on-surface-variant">
          Monochrome elevation steps paired with a single vibrant 3D Hot Pink accent.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {COLOR_ROLES.map((c) => (
            <div
              key={c.token}
              className="surface-tile flex flex-col justify-between rounded-[22px] p-4"
            >
              <div
                className="h-12 w-full rounded-2xl border border-white/10 shadow-inner"
                style={{ backgroundColor: c.varName }}
              />
              <div className="mt-3">
                <p className="font-mono text-[11px] font-bold text-primary-pink">
                  {c.token}
                </p>
                <p className="font-display text-base font-extrabold text-on-surface">
                  {c.darkHex}{" "}
                  <span className="text-xs font-normal text-on-surface-variant">
                    / {c.lightHex}
                  </span>
                </p>
                <p className="text-xs font-medium text-on-surface-variant">
                  {c.role}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 02 Shape Grammar + 03 Typography */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="surface-bento rounded-[28px] p-6 sm:p-8">
          <p className="font-mono text-xs font-bold tracking-[0.14em] text-primary-pink uppercase">
            02 / M3E SHAPE-MORPHING + 2.5D
          </p>
          <div className="mt-5 grid grid-cols-2 gap-4">
            <motion.div
              whileHover={{ y: -2 }}
              className="surface-tile flex h-28 flex-col items-center justify-center rounded-[32px] p-4 text-center"
            >
              <span className="font-display text-sm font-bold">32dp Squircle</span>
              <span className="text-xs text-on-surface-variant">Raised Bento Cards</span>
            </motion.div>

            <motion.div
              whileTap={{ scale: 0.96, y: 1 }}
              className="flex h-28 flex-col items-center justify-center p-4 text-center"
            >
              <span className="pill-pink-3d rounded-full px-5 py-2.5 font-mono text-xs font-bold tracking-wider uppercase">
                3D HOT PINK
              </span>
              <span className="mt-2 text-xs text-on-surface-variant">Bars / Chips / CTAs</span>
            </motion.div>

            <div className="surface-tile shape-asymmetric flex h-28 flex-col items-center justify-center p-4 text-center">
              <span className="font-display text-sm font-bold">Asymmetric</span>
              <span className="text-xs text-on-surface-variant">Youth Callouts</span>
            </div>

            <div className="surface-tile flex h-28 flex-col items-center justify-center rounded-[28px] p-4 text-center">
              <ScallopLogo size={42} />
              <span className="mt-1.5 text-xs text-on-surface-variant">9-Lobe Scallop</span>
            </div>
          </div>
        </section>

        <section className="surface-bento rounded-[28px] p-6 sm:p-8">
          <p className="font-mono text-xs font-bold tracking-[0.14em] text-primary-pink uppercase">
            03 / M3E EMPHASIZED TYPE SCALE
          </p>
          <div className="mt-5 space-y-4">
            <div>
              <p className="font-display text-4xl font-extrabold tracking-tight text-on-surface">
                33% / diSKlose
              </p>
              <p className="font-mono text-[11px] text-on-surface-variant">
                Bricolage Grotesque 800 — Display Stats &amp; Headlines
              </p>
            </div>
            <div>
              <p className="text-[15px] font-medium leading-relaxed text-on-surface">
                Plus Jakarta Sans 500: Crisp, readable body copy with strong contrast across Dark &amp; Light surfaces.
              </p>
            </div>
            <div className="surface-recessed rounded-2xl px-4 py-3">
              <p className="font-mono text-xs font-bold tracking-wide text-primary-pink">
                JETBRAINS MONO 700 // RA 10173 • DICT MC 2017-004 • N = 15
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
