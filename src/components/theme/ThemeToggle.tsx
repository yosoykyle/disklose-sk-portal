"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { motion, useReducedMotion } from "motion/react";
import { Moon, Sun } from "lucide-react";
import {
  sweepFrom,
  sweepPage,
  warmSweep,
} from "@/components/liquid-glass/glass-sweep";
import {
  DISKLOS_SWEEP_COLORS,
  DISKLOS_THEME_SWEEP_TUNE,
} from "@/lib/disklose-glass";

const STORAGE_KEY = "disklose_theme";

function resolveTheme(): "dark" | "light" {
  if (typeof window === "undefined") return "dark";
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "light" || attr === "dark") return attr;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // ignore storage errors
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function clearOffscreenGlassCanvases() {
  if (typeof window === "undefined") return;
  const vh = window.innerHeight;
  const vw = window.innerWidth;
  document.querySelectorAll<HTMLElement>("[data-glass-host]").forEach((host) => {
    const rect = host.getBoundingClientRect();
    const offscreen =
      rect.bottom < -40 ||
      rect.top > vh + 40 ||
      rect.right < -40 ||
      rect.left > vw + 40;
    if (!offscreen) return;
    const canvas = host.firstElementChild;
    if (canvas instanceof HTMLCanvasElement) {
      // 1x1 clears stale previous-theme pixels, stays safe for Canvas 2D drawImage,
      // and is strictly < Math.max(2, ...) so engine.ts resets `on.sent` and re-blits on reveal.
      canvas.width = 1;
      canvas.height = 1;
    }
  });
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const prefersReducedMotion = useReducedMotion();
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const sweepingRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const resolved = resolveTheme();
    setTheme(resolved);
    document.documentElement.setAttribute("data-theme", resolved);
    document.documentElement.classList.toggle("dark", resolved === "dark");
    document.documentElement.style.colorScheme = resolved;

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleMediaChange = (e: MediaQueryListEvent) => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved === "light" || saved === "dark") return;
      } catch {
        // ignore storage errors
      }
      const next = e.matches ? "dark" : "light";
      setTheme(next);
      document.documentElement.setAttribute("data-theme", next);
      document.documentElement.classList.toggle("dark", next === "dark");
      document.documentElement.style.colorScheme = next;
      clearOffscreenGlassCanvases();
    };

    media.addEventListener("change", handleMediaChange);
    return () => media.removeEventListener("change", handleMediaChange);
  }, []);

  useEffect(() => {
    if (!btnRef.current) return;
    return warmSweep(btnRef.current, "center");
  }, []);

  const toggle = () => {
    if (sweepingRef.current) return;

    const current = resolveTheme();
    const next = current === "dark" ? "light" : "dark";
    const applyTheme = () => {
      document.documentElement.setAttribute("data-theme", next);
      document.documentElement.classList.toggle("dark", next === "dark");
      document.documentElement.style.colorScheme = next;
      clearOffscreenGlassCanvases();
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // ignore storage errors
      }
      flushSync(() => setTheme(next));
    };

    const el = btnRef.current;
    const started =
      !!el &&
      sweepPage({
        ...sweepFrom(el, "center"),
        colors: [...DISKLOS_SWEEP_COLORS],
        tune: DISKLOS_THEME_SWEEP_TUNE,
        work: Promise.resolve(),
        change: applyTheme,
      });

    if (started) {
      sweepingRef.current = true;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        sweepingRef.current = false;
        timerRef.current = null;
      }, 1880);
      return;
    }

    applyTheme();
  };

  const isDark = theme === "dark";
  const label = `Switch to ${isDark ? "light" : "dark"} mode`;

  return (
    <motion.button
      ref={btnRef}
      type="button"
      onClick={toggle}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.92, y: 0.5 }}
      transition={{ type: "spring", stiffness: 520, damping: 28 }}
      aria-label={label}
      title={label}
      style={{
        background: isDark
          ? "rgba(9, 9, 12, 0.94)"
          : "rgba(223, 223, 232, 0.94)",
        boxShadow: isDark
          ? "inset 0 2px 4px rgba(0, 0, 0, 0.85), 0 1px 0 rgba(255, 255, 255, 0.09)"
          : "inset 0 2px 4px rgba(20, 20, 24, 0.16), 0 1px 0 rgba(255, 255, 255, 0.90)",
      }}
      className="inline-flex h-[30px] w-[34px] shrink-0 items-center justify-center rounded-full cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink sm:h-[32px] sm:w-[36px]"
    >
      <motion.span
        key={theme}
        initial={
          prefersReducedMotion
            ? false
            : { rotate: -35, scale: 0.8, opacity: 0.5 }
        }
        animate={{ rotate: 0, scale: 1, opacity: 1 }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { type: "spring", stiffness: 420, damping: 22 }
        }
        className="flex items-center justify-center"
      >
        {isDark ? (
          <Sun size={15} strokeWidth={2.1} color="#FF70AB" aria-hidden="true" />
        ) : (
          <Moon size={15} strokeWidth={2.1} color="#BE185D" aria-hidden="true" />
        )}
      </motion.span>
    </motion.button>
  );
}
