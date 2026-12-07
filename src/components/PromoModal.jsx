import React, { useState, useEffect, useRef } from 'react';
import { X, Lock, CheckCircle2, AlertCircle, Instagram, Loader2 } from 'lucide-react';

export default function PromoModal({ isOpen, onClose, onRedeemSuccess, quota }) {
  const [code, setCode] = useState('');
  const [status, setStatus] = useState({ type: 'idle', message: '' }); // idle | loading | error | success
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setStatus({ type: 'idle', message: '' });
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) {
      setStatus({ type: 'error', message: 'Please enter a promo code.' });
      return;
    }

    setStatus({ type: 'loading', message: '' });
    try {
      const res = await fetch('/api/gate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'redeem', code: trimmed }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setStatus({
          type: 'success',
          message: 'Unlimited Pass unlocked for 24 hours!',
        });
        onRedeemSuccess();
        setTimeout(() => {
          onClose();
        }, 1200);
      } else {
        setStatus({
          type: 'error',
          message: data.error || 'Invalid promo code. Please check and try again.',
        });
      }
    } catch {
      setStatus({
        type: 'error',
        message: 'Network error while verifying code. Please try again.',
      });
    }
  };

  const isLimitReached = !quota.unlimited && quota.remaining === 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs dark:bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="promo-modal-title"
    >
      <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-7 dark:border-white/10 dark:bg-slate-900">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>

        <h2 id="promo-modal-title" className="text-xl font-bold text-slate-900 dark:text-slate-50">
          {isLimitReached ? 'Daily Free Limit Reached (5/5 Used)' : 'Unlock Unlimited Downloads'}
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Come back tomorrow for 5 more free downloads, or enter a promo code to unlock unlimited
          downloads for 24 hours.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <div>
            <label htmlFor="promo-code-input" className="sr-only">
              Promo code
            </label>
            <input
              ref={inputRef}
              id="promo-code-input"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter promo code (e.g. POSTER24)"
              disabled={status.type === 'loading' || status.type === 'success'}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:outline-none dark:border-white/10 dark:bg-slate-800 dark:text-slate-50 dark:placeholder:text-slate-500 dark:focus:bg-slate-800"
            />
          </div>

          {status.type === 'error' && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/60 dark:text-rose-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{status.message}</span>
            </div>
          )}

          {status.type === 'success' && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{status.message}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={status.type === 'loading' || status.type === 'success'}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            {status.type === 'loading' && (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            )}
            <span>Apply Code</span>
          </button>
        </form>

        <p className="mt-5 border-t border-slate-100 pt-4 text-center text-xs leading-relaxed text-slate-500 dark:border-white/10 dark:text-slate-400">
          🎄 Christmas Gift: Try code{' '}
          <strong className="font-semibold text-slate-800 dark:text-slate-200">XMAS24</strong> or DM{' '}
          <a
            href="https://instagram.com/getyourpostermade"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-slate-800 hover:text-emerald-700 hover:underline dark:text-slate-200 dark:hover:text-emerald-400"
          >
            <Instagram className="h-3.5 w-3.5 text-rose-500" aria-hidden="true" />
            <span>@getyourpostermade</span>
          </a>{' '}
          on Instagram for 24h unlimited downloads.
        </p>
      </div>
    </div>
  );
}
