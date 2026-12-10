"use client";

import { useEffect, useState } from "react";
import { DEFAULT_FISCAL_YEAR, getCurrentFiscalYear } from "@/lib/fiscal-year";

/**
 * Next.js 16 Cache Components–safe dynamic fiscal year hook.
 * Renders deterministically during static prerender and syncs to the live
 * system year on mount via useEffect (zero prerender or hydration errors).
 */
export function useCurrentFiscalYear(): number {
  const [year, setYear] = useState<number>(DEFAULT_FISCAL_YEAR);

  useEffect(() => {
    setYear(getCurrentFiscalYear());
  }, []);

  return year;
}
