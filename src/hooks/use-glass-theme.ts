import { useCallback, useEffect, useState } from "react";

export type GlassTheme = "light" | "dark";

const THEME_STORAGE_KEY = "paramesha-glass-theme";

function applyGlassTheme(theme: GlassTheme) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", theme === "dark");
}

export function useGlassTheme() {
  const [theme, setTheme] = useState<GlassTheme>("light");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "dark" || saved === "light") {
        setTheme(saved);
        applyGlassTheme(saved);
      } else {
        applyGlassTheme("light");
      }
    } catch {
      applyGlassTheme("light");
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: GlassTheme = prev === "dark" ? "light" : "dark";
      applyGlassTheme(next);
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage write errors in restricted browsing modes
      }
      return next;
    });
  }, []);

  return {
    theme,
    toggleTheme,
    isDark: theme === "dark",
  };
}
