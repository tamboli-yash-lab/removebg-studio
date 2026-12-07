import React from 'react';
import {
  Sparkles,
  ExternalLink,
  Infinity as InfinityIcon,
  Snowflake,
  Sun,
  Moon,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export default function Navbar({
  quota,
  onLogoClick,
  onOpenPromo,
  snowEnabled,
  onToggleSnow,
  theme,
  onToggleTheme,
}) {
  const { remaining, limit, unlimited } = quota;
  const isDark = theme === 'dark';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl transition-colors dark:border-white/10 dark:bg-zinc-950/85">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={onLogoClick}
          className="group flex items-center gap-2.5 rounded-xl text-left transition hover:opacity-90"
          aria-label="RemoveBG Studio Home"
        >
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 shadow-sm transition-transform group-hover:scale-105 dark:bg-slate-800 dark:ring-1 dark:ring-white/10">
            <svg
              width="22"
              height="22"
              viewBox="0 0 36 36"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <rect x="4" y="4" width="13" height="13" rx="3" fill="#10B981" />
              <rect x="19" y="19" width="13" height="13" rx="3" fill="#3B82F6" />
              <rect x="19" y="4" width="13" height="13" rx="3" fill="#FFFFFF" fillOpacity="0.28" />
              <rect x="4" y="19" width="13" height="13" rx="3" fill="#FFFFFF" fillOpacity="0.28" />
            </svg>
            {/* Minimalist festive Santa-hat accent */}
            <svg
              width="16"
              height="14"
              viewBox="0 0 16 14"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="pointer-events-none absolute -top-1.5 -right-1.5 drop-shadow-xs"
            >
              <path d="M2 10C3.5 4.5 7.5 1.5 12.5 2.5C11 5.5 11.5 8 12.5 10H2Z" fill="#DC2626" />
              <rect x="1.2" y="9.2" width="11.8" height="2.6" rx="1.3" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.6" />
              <circle cx="13.2" cy="2.8" r="1.7" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.6" />
            </svg>
          </span>
          <div className="flex flex-col">
            <span className="text-base font-bold tracking-tight text-slate-900 sm:text-lg dark:text-slate-50">
              RemoveBG Studio
            </span>
            <span className="hidden text-[11px] font-medium text-slate-500 sm:block dark:text-slate-400">
              by Get Your Poster Made
            </span>
          </div>
        </button>

        <nav className="flex items-center gap-2 sm:gap-2.5" aria-label="Primary navigation">
          {/* Snowfall Toggle */}
          <button
            type="button"
            onClick={onToggleSnow}
            aria-pressed={snowEnabled}
            aria-label={snowEnabled ? 'Turn falling snow off' : 'Turn falling snow on'}
            title={snowEnabled ? 'Snowfall: On' : 'Snowfall: Off'}
            className={`inline-flex items-center justify-center gap-1.5 rounded-full border p-2 text-xs font-semibold transition sm:px-3 sm:py-1.5 ${
              snowEnabled
                ? 'border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100 dark:border-sky-500/30 dark:bg-sky-950/60 dark:text-sky-300 dark:hover:bg-sky-900/60'
                : 'border-slate-200 bg-white text-slate-400 hover:bg-slate-50 hover:text-slate-600 dark:border-white/10 dark:bg-slate-900 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden md:inline">Snow</span>
          </button>

          {/* Light / Dark Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle dark and light theme"
            aria-pressed={isDark}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:bg-slate-900 dark:text-amber-300 dark:hover:bg-slate-800"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={isDark ? 'moon' : 'sun'}
                initial={{ rotate: -60, scale: 0.6, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                exit={{ rotate: 60, scale: 0.6, opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="flex items-center justify-center"
              >
                {isDark ? (
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Sun className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                )}
              </motion.span>
            </AnimatePresence>
          </button>

          {/* Quota Pill */}
          <button
            type="button"
            onClick={onOpenPromo}
            aria-label={
              unlimited
                ? 'Unlimited Pass Active'
                : `${remaining} of ${limit} free downloads left today. Click to enter a promo code.`
            }
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition sm:text-sm ${
              unlimited
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60'
                : remaining === 0
                  ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-900/60'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            {unlimited ? (
              <>
                <InfinityIcon className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>Unlimited Pass Active</span>
              </>
            ) : (
              <>
                <Sparkles
                  className={`h-3.5 w-3.5 ${remaining === 0 ? 'text-rose-500' : 'text-emerald-600 dark:text-emerald-400'}`}
                  aria-hidden="true"
                />
                <span>
                  <span className="font-bold">{remaining}</span> of {limit} free downloads left today
                </span>
              </>
            )}
          </button>

          <a
            href="https://poster-made.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 sm:inline-flex sm:text-sm dark:border-white/10 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-white/20 dark:hover:bg-slate-800 dark:hover:text-white"
            aria-label="Open Poster Made in a new tab"
          >
            <span>Poster Made</span>
            <ExternalLink className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          </a>
        </nav>
      </div>
    </header>
  );
}
