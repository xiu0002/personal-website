"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

type Theme = "light" | "dark";

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  localStorage.setItem("theme", theme);
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const storedTheme = localStorage.getItem("theme") as Theme | null;
    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    const nextTheme = storedTheme ?? systemTheme;

    applyTheme(nextTheme);
    setTheme(nextTheme);
    setMounted(true);
  }, []);

  function handleToggle() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    setTheme(nextTheme);
  }

  const currentTheme = mounted ? theme : "light";
  const nextThemeLabel = currentTheme === "dark" ? "切換為淺色模式" : "切換為深色模式";

  return (
    <motion.button
      type="button"
      onClick={handleToggle}
      aria-label={nextThemeLabel}
      title={nextThemeLabel}
      className="secondary-button h-11 min-w-[116px] gap-2 px-4"
      disabled={!mounted}
      whileTap={{ scale: 0.96 }}
    >
      <AnimatePresence initial={false} mode="wait">
        <motion.span
          key={currentTheme}
          initial={{ opacity: 0, y: 6, rotate: -12 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          exit={{ opacity: 0, y: -6, rotate: 12 }}
          transition={{ duration: 0.24, ease: "easeOut" }}
          className="inline-flex items-center gap-2"
        >
          <motion.span
            aria-hidden="true"
            animate={{ rotate: currentTheme === "dark" ? [0, 16, 0] : [0, -16, 0] }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="text-base"
          >
            {currentTheme === "dark" ? "🌙" : "☀️"}
          </motion.span>
          <span className="text-sm font-semibold">{currentTheme === "dark" ? "深色" : "淺色"}</span>
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
