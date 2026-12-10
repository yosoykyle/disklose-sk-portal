"use client";

import { Languages } from "lucide-react";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";

export type PortalLanguage = "en" | "fil";

export interface LanguageToggleProps {
  value: PortalLanguage;
  onChange: (lang: PortalLanguage) => void;
  className?: string;
}

const LANGUAGE_OPTIONS = [
  { value: "en", label: "EN" },
  { value: "fil", label: "FIL" },
];

export function LanguageToggle({
  value,
  onChange,
  className = "",
}: LanguageToggleProps) {
  return (
    <div
      className={`inline-flex w-fit shrink-0 self-start items-center gap-1.5 sm:self-auto ${className}`.trim()}
    >
      <Languages
        className="h-3.5 w-3.5 shrink-0 text-primary-pink"
        aria-hidden="true"
      />
      <GlassTabs
        aria-label="Language selector"
        size="sm"
        value={value}
        onValueChange={(next) => {
          if (next === "en" || next === "fil") {
            onChange(next);
          }
        }}
        highlightClassName="bg-[#FF4D94] text-white"
        options={LANGUAGE_OPTIONS}
      />
    </div>
  );
}
