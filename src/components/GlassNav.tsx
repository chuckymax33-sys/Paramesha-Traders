import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import {
  ClipboardList,
  FileText,
  Receipt,
  Search,
  Printer,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useGlassTheme } from "@/hooks/use-glass-theme";

const items = [
  { to: "/daily-entry", label: "Daily Entry", shortLabel: "Entry", icon: ClipboardList },
  { to: "/billing", label: "Billing", shortLabel: "Billing", icon: Receipt },
  { to: "/quotation", label: "Quotation", shortLabel: "Quote", icon: FileText },
  { to: "/search", label: "Search", shortLabel: "Search", icon: Search },
  { to: "/printed-bills", label: "Printed Bills", shortLabel: "Bills", icon: Printer },
] as const;

export function GlassNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { logout } = useStore();
  const { isDark, toggleTheme } = useGlassTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const handleSignOut = () => {
    setMobileMenuOpen(false);
    logout();
    navigate({ to: "/" });
  };

  return (
    <>
      <header className="fixed top-3 inset-x-0 z-40 px-3 sm:px-6 pointer-events-none">
        <div className="pointer-events-auto mx-auto max-w-6xl glass-nav rounded-3xl md:rounded-full px-3 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-2 md:gap-3">
          <Link to="/daily-entry" className="flex items-center gap-2.5 shrink-0">
            <span className="rounded-2xl bg-white/80 dark:bg-white/90 p-1 shadow-sm border border-white/70 inline-flex items-center justify-center">
              <img
                src="/pt.logo.png"
                alt="Shanku Chakram Logo"
                className="h-8 sm:h-9 w-auto object-contain"
              />
            </span>
            <span className="font-semibold tracking-tight text-sm md:hidden lg:inline">
              Shanku Chakram
            </span>
          </Link>

          {/* Desktop & Tablet Navigation */}
          <nav className="hidden md:flex flex-1 justify-center min-w-0">
            <ul className="glass-segmented rounded-full p-1 flex items-center justify-center gap-1">
              {items.map((it) => {
                const active = pathname.startsWith(it.to);
                const Icon = it.icon;
                return (
                  <li key={it.to} className="relative">
                    <Link
                      to={it.to}
                      className={`relative inline-flex items-center gap-1.5 rounded-full px-3 lg:px-4 py-1.5 text-xs lg:text-sm font-medium transition-colors whitespace-nowrap ${
                        active
                          ? "text-primary font-semibold"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="nav-pill-desktop"
                          className="absolute inset-0 rounded-full glass-pill-active"
                          transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        />
                      )}
                      <Icon className="h-3.5 w-3.5 lg:h-4 lg:w-4 relative" />
                      <span className="relative">{it.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? "Switch to light glass mode" : "Switch to dark glass mode"}
              title={isDark ? "Switch to light glass" : "Switch to dark glass"}
              className="glass-button rounded-full h-10 w-10 grid place-items-center"
            >
              {isDark ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              className="hidden md:inline-flex glass-button rounded-full px-3.5 py-2 text-xs lg:text-sm font-medium items-center gap-2"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign out</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="md:hidden glass-button rounded-full h-10 w-10 grid place-items-center"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 -z-10 bg-black/15 backdrop-blur-[2px] pointer-events-auto md:hidden"
                aria-hidden="true"
              />
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-auto md:hidden mt-2 mx-auto max-w-6xl glass-strong rounded-3xl p-2"
              >
                <nav aria-label="Mobile navigation">
                  <ul className="flex flex-col gap-1">
                    {items.map((it) => {
                      const active = pathname.startsWith(it.to);
                      const Icon = it.icon;
                      return (
                        <li key={it.to}>
                          <Link
                            to={it.to}
                            onClick={() => setMobileMenuOpen(false)}
                            className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-colors ${
                              active
                                ? "glass-pill-active text-primary font-semibold"
                                : "text-foreground/80 hover:bg-white/25 dark:hover:bg-white/10"
                            }`}
                          >
                            <Icon className="h-4 w-4 shrink-0" />
                            <span>{it.label}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </nav>

                <div className="my-2 h-px bg-[var(--glass-divider)]" />

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
                >
                  <LogOut className="h-4 w-4 shrink-0" />
                  <span>Sign out</span>
                </button>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Bottom Navigation Dock */}
      <nav
        aria-label="Quick mobile navigation"
        className="fixed bottom-3 inset-x-3 z-40 pointer-events-none md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        <ul className="pointer-events-auto glass-nav rounded-3xl p-1.5 grid grid-cols-5 gap-1">
          {items.map((it) => {
            const active = pathname.startsWith(it.to);
            const Icon = it.icon;
            return (
              <li key={it.to} className="relative">
                <Link
                  to={it.to}
                  className={`relative flex flex-col items-center justify-center gap-1 rounded-2xl py-2 px-1 text-[11px] leading-none transition-colors ${
                    active
                      ? "text-primary font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill-mobile"
                      className="absolute inset-0 rounded-2xl glass-pill-active"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    />
                  )}
                  <Icon className="h-4 w-4 relative shrink-0" />
                  <span className="relative truncate max-w-full">{it.shortLabel}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
