import React from 'react';
import { Sparkles, ExternalLink, Infinity as InfinityIcon, Snowflake } from 'lucide-react';

export default function Navbar({ quota, onLogoClick, onOpenPromo, snowEnabled, onToggleSnow }) {
  const { remaining, limit, unlimited } = quota;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={onLogoClick}
          className="group flex items-center gap-2.5 rounded-xl text-left transition hover:opacity-90"
          aria-label="RemoveBG Studio Home"
        >
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 shadow-sm transition-transform group-hover:scale-105">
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
            <span className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
              RemoveBG Studio
            </span>
            <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
              by Get Your Poster Made
            </span>
          </div>
        </button>

        <nav className="flex items-center gap-2 sm:gap-3" aria-label="Primary navigation">
          <button
            type="button"
            onClick={onToggleSnow}
            aria-pressed={snowEnabled}
            aria-label={snowEnabled ? 'Turn falling snow off' : 'Turn falling snow on'}
            title={snowEnabled ? 'Snowfall: On' : 'Snowfall: Off'}
            className={`inline-flex items-center justify-center gap-1.5 rounded-full border p-2 text-xs font-semibold transition sm:px-3 sm:py-1.5 ${
              snowEnabled
                ? 'border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100'
                : 'border-slate-200 bg-white text-slate-400 hover:bg-slate-50 hover:text-slate-600'
            }`}
          >
            <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden md:inline">Snow</span>
          </button>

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
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                : remaining === 0
                  ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {unlimited ? (
              <>
                <InfinityIcon className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                <span>Unlimited Pass Active</span>
              </>
            ) : (
              <>
                <Sparkles
                  className={`h-3.5 w-3.5 ${remaining === 0 ? 'text-rose-500' : 'text-emerald-600'}`}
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
            className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 sm:inline-flex sm:text-sm"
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
