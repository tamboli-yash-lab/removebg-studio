import React from 'react';
import { ArrowLeft, ShieldCheck, FileText } from 'lucide-react';

export default function LegalPage({ type, onBack }) {
  const isPrivacy = type === 'privacy';

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 dark:border-white/10 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to RemoveBG Studio</span>
      </button>

      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 dark:border-white/10 dark:bg-slate-900">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300">
          {isPrivacy ? (
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{isPrivacy ? 'Privacy Policy' : 'Terms of Use'}</span>
        </div>

        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
          {isPrivacy ? 'Privacy Policy' : 'Terms of Use'}
        </h1>

        <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {isPrivacy ? (
            <>
              <p>
                <strong className="font-semibold text-slate-900 dark:text-slate-100">
                  100% Client-Side Image Processing:
                </strong>{' '}
                RemoveBG Studio processes all uploaded and pasted images locally in your web browser
                using WebAssembly/ONNX. Your photos are never uploaded to or stored on our servers.
              </p>
              <p>
                <strong className="font-semibold text-slate-900 dark:text-slate-100">
                  Download Quota &amp; Promo Codes:
                </strong>{' '}
                To enforce the free daily download limit (5 exports/day) and 24-hour promo passes,
                our serverless endpoint (<code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs dark:bg-slate-800">/api/gate</code>)
                temporarily stores a hashed/rate-limit counter keyed by IP address with a 24-hour
                automatic expiration.
              </p>
              <p>
                <strong className="font-semibold text-slate-900 dark:text-slate-100">
                  Local Preferences:
                </strong>{' '}
                We store your theme preference (<code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs dark:bg-slate-800">removebg-theme</code>)
                and snowfall toggle (<code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs dark:bg-slate-800">removebg_snow_enabled</code>)
                locally in your browser&apos;s <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs dark:bg-slate-800">localStorage</code>.
              </p>
            </>
          ) : (
            <>
              <p>
                <strong className="font-semibold text-slate-900 dark:text-slate-100">
                  Personal &amp; Commercial Use:
                </strong>{' '}
                Cutouts and PNG exports created with RemoveBG Studio are free for both personal and
                commercial projects with zero watermarks.
              </p>
              <p>
                <strong className="font-semibold text-slate-900 dark:text-slate-100">
                  Fair Usage:
                </strong>{' '}
                Free usage includes up to 5 full-resolution PNG downloads per day per IP address, or
                unlimited downloads for 24 hours with a valid promo code. Automated scraping or
                abuse of the rate-limit endpoint is prohibited.
              </p>
              <p>
                <strong className="font-semibold text-slate-900 dark:text-slate-100">
                  Warranty Disclaimer:
                </strong>{' '}
                RemoveBG Studio is provided &ldquo;as is&rdquo; as part of the Get Your Poster Made
                ecosystem. You retain full responsibility for ensuring you have rights to the images
                you edit.
              </p>
            </>
          )}
        </div>
      </article>
    </main>
  );
}
