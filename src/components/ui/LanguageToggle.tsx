"use client";

import { motion, useReducedMotion } from "motion/react";
import { Languages } from "lucide-react";

export type PortalLanguage = "en" | "fil";

export interface LanguageToggleProps {
  value: PortalLanguage;
  onChange: (lang: PortalLanguage) => void;
  className?: string;
}

const OPTIONS: { id: PortalLanguage; label: string; full: string }[] = [
  { id: "en", label: "EN", full: "English" },
  { id: "fil", label: "FIL", full: "Filipino" },
];

export function LanguageToggle({
  value,
  onChange,
  className = "",
}: LanguageToggleProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      role="group"
      aria-label="Language selector"
      className={`surface-recessed inline-flex w-fit shrink-0 self-start items-center gap-0.5 rounded-full p-1 sm:self-auto ${className}`}
    >
      <span
        aria-hidden="true"
        className="flex items-center pl-1.5 pr-0.5 text-on-surface-variant"
      >
        <Languages className="h-3.5 w-3.5 text-primary-pink" />
      </span>
      {OPTIONS.map((opt) => {
        const isActive = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            aria-pressed={isActive}
            aria-label={`Switch to ${opt.full}`}
            className={`relative rounded-full px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider uppercase cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink touch-manipulation ${
              isActive
                ? "text-white"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="disklose-lang-pill"
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 480, damping: 32 }
                }
                className="pill-pink-3d absolute inset-0 rounded-full"
              />
            )}
            <span className="relative z-10">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
