import React from 'react';
import { ExternalLink, Instagram } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/80 bg-slate-50/70">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6">
        <div className="flex flex-col items-center gap-1 sm:items-start">
          <p className="font-semibold text-slate-800">
            RemoveBG Studio{' '}
            <span className="font-normal text-slate-500">
              — Part of the Get Your Poster Made ecosystem
            </span>
          </p>
          <p className="text-xs text-slate-500">
            100% client-side AI processing. Your images never leave your device.
          </p>
        </div>

        <div className="flex items-center gap-5">
          <a
            href="https://instagram.com/getyourpostermade"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-slate-600 transition hover:text-slate-900"
            aria-label="Follow @getyourpostermade on Instagram"
          >
            <Instagram className="h-4 w-4 text-rose-500" aria-hidden="true" />
            <span>@getyourpostermade</span>
          </a>

          <a
            href="https://poster-made.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-slate-600 transition hover:text-slate-900"
            aria-label="Visit Poster Made"
          >
            <span>Poster Made</span>
            <ExternalLink className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
