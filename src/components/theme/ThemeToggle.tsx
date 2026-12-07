"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Moon, Sun } from "lucide-react";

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
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const resolved = resolveTheme();
    setTheme(resolved);
    document.documentElement.setAttribute("data-theme", resolved);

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
    };

    media.addEventListener("change", handleMediaChange);
    return () => media.removeEventListener("change", handleMediaChange);
  }, []);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  };

  const isDark = theme === "dark";
  const label = `Switch to ${isDark ? "light" : "dark"} mode`;

  return (
    <motion.button
      type="button"
      onClick={toggle}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.92, y: 0.5 }}
      transition={{ type: "spring", stiffness: 520, damping: 28 }}
      aria-label={label}
      title={label}
      style={{
        background: isDark ? "rgba(9, 9, 12, 0.94)" : "rgba(223, 223, 232, 0.94)",
        boxShadow: isDark
          ? "inset 0 2px 4px rgba(0, 0, 0, 0.85), 0 1px 0 rgba(255, 255, 255, 0.09)"
          : "inset 0 2px 4px rgba(20, 20, 24, 0.16), 0 1px 0 rgba(255, 255, 255, 0.90)",
      }}
      className="inline-flex h-[30px] w-[34px] shrink-0 items-center justify-center rounded-full cursor-pointer touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink sm:h-[32px] sm:w-[36px]"
    >
      <motion.span
        key={theme}
        initial={prefersReducedMotion ? false : { rotate: -35, scale: 0.8, opacity: 0.5 }}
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
