export const DEFAULT_FISCAL_YEAR = 2026;

/**
 * Returns the active calendar/fiscal year dynamically from the system clock.
 * Safe to call in API routes, event handlers, and useEffect callbacks.
 * In Client Component render bodies, use `useCurrentFiscalYear()` instead
 * to satisfy Next.js 16 Cache Components prerendering rules.
 */
export function getCurrentFiscalYear(): number {
  return new Date().getFullYear();
}
