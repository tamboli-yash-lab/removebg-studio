import React, { useRef, useState } from 'react';
import {
  Upload,
  Sparkles,
  Paintbrush,
  Download,
  Clipboard,
  ShieldCheck,
  Image as ImageIcon,
  ArrowRight,
} from 'lucide-react';

const SAMPLE_IMAGES = [
  {
    id: 'portrait',
    label: 'Portrait',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=80',
    alt: 'Woman portrait sample photo',
  },
  {
    id: 'product',
    label: 'Product',
    url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
    alt: 'Red running sneaker product sample photo',
  },
  {
    id: 'multi',
    label: 'Multi-Object',
    url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80',
    alt: 'Smartphone and desk objects sample photo',
  },
];

export default function HeroUpload({ onFileSelect, onSampleSelect, errorMessage }) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onFileSelect(file);
    }
  };

  const handleInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelect(file);
      e.target.value = '';
    }
  };

  return (
    <main className="flex-1">
      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pt-10 pb-14 sm:px-6 sm:pt-16 sm:pb-20">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column */}
          <div className="lg:col-span-6">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-200/90 bg-white/80 px-3.5 py-1 text-xs font-semibold text-slate-800 shadow-xs backdrop-blur-md dark:border-sky-500/30 dark:bg-slate-900/80 dark:text-slate-100">
                <span>❄️ Holiday Edition • Free Christmas Cutouts &amp; Cards</span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>100% Private Browser AI</span>
              </div>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl lg:leading-[1.12] dark:text-slate-50">
              Remove Image Backgrounds Automatically{' '}
              <span className="text-emerald-600 dark:text-emerald-400">
                — &amp; Brush What You Want to Keep
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-400">
              Instant AI cutouts right in your browser with zero uploads to external servers. Use
              our precision{' '}
              <strong className="font-semibold text-slate-800 dark:text-slate-200">
                Keep &amp; Erase
              </strong>{' '}
              brush to restore exact objects or clean up edges, then download full-resolution PNGs.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
                <span>No sign-up required</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-blue-500" aria-hidden="true" />
                <span>Full-size PNG export</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-slate-400" aria-hidden="true" />
                <span>PNG, JPG &amp; WEBP</span>
              </div>
            </div>
          </div>

          {/* Right Column: Drag & Drop Upload Card */}
          <div className="relative lg:col-span-6">
            {/* Winter Ambient Glow (Light & Dark) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 -z-10 rounded-3xl opacity-80 blur-2xl dark:hidden"
              style={{
                background:
                  'radial-gradient(circle at 20% 20%, #E0F2FE 0%, transparent 55%), radial-gradient(circle at 85% 30%, #D1FAE5 0%, transparent 50%), radial-gradient(circle at 50% 90%, #FEF3C7 0%, transparent 55%)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 -z-10 hidden rounded-3xl bg-gradient-to-br from-emerald-950/40 via-sky-950/30 to-transparent blur-2xl dark:block"
            />
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`rounded-2xl border-2 border-dashed bg-slate-50/70 p-6 shadow-sm transition-all sm:p-8 dark:bg-slate-900/70 ${
                isDragging
                  ? 'scale-[1.01] border-emerald-500 bg-emerald-50/60 shadow-md dark:bg-emerald-950/40'
                  : 'border-slate-200 hover:border-slate-300 dark:border-white/10 dark:hover:border-white/20'
              }`}
            >
              <div className="flex flex-col items-center rounded-xl bg-white px-6 py-10 text-center shadow-xs ring-1 ring-slate-200/70 dark:bg-slate-900 dark:ring-white/10">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400">
                  <Upload className="h-7 w-7" aria-hidden="true" />
                </div>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-7 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99]"
                  aria-label="Upload an image to remove background"
                >
                  <ImageIcon className="h-5 w-5" aria-hidden="true" />
                  <span>Upload Image</span>
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleInputChange}
                  className="hidden"
                  aria-hidden="true"
                />

                <p className="mt-4 text-sm font-medium text-slate-600 dark:text-slate-300">
                  or drop an image here
                </p>

                <div className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  <Clipboard className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Paste anywhere with Ctrl+V / ⌘V</span>
                </div>

                {errorMessage && (
                  <p
                    role="alert"
                    className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/60 dark:text-rose-300"
                  >
                    {errorMessage}
                  </p>
                )}
              </div>

              {/* Sample Images */}
              <div className="mt-6">
                <p className="mb-3 text-center text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  No image handy? Try one of these:
                </p>
                <div className="grid grid-cols-3 gap-3">
                  {SAMPLE_IMAGES.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => onSampleSelect(sample)}
                      className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-xs transition hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-sm dark:border-white/10 dark:bg-slate-900 dark:hover:border-emerald-500/60"
                      aria-label={`Try ${sample.label} sample image`}
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                        <img
                          src={sample.url}
                          alt={sample.alt}
                          crossOrigin="anonymous"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          loading="lazy"
                        />
                      </div>
                      <div className="px-2.5 py-1.5 text-center text-xs font-semibold text-slate-700 group-hover:text-emerald-700 dark:text-slate-200 dark:group-hover:text-emerald-400">
                        {sample.label}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Visual Strip */}
      <section className="border-t border-slate-200/80 bg-slate-50/60 py-12 dark:border-white/10 dark:bg-zinc-900/40">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="flex items-start gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-slate-900">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-50">
                  1. Auto-Remove in Browser
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  AI segmentation runs locally on your device in seconds—no server queue or privacy
                  trade-offs.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-slate-900">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                <Paintbrush className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-50">
                  2. Brush to Keep or Erase
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Paint with the emerald Keep brush to restore cut-out objects, or Rose Erase to
                  tidy up edges.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-slate-900">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                <Download className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-50">
                  3. Download Clean PNG
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Pick transparent or solid backdrops and export full-resolution PNGs ready for{' '}
                  <a
                    href="https://poster-made.vercel.app"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 font-semibold text-blue-600 hover:underline dark:text-blue-400"
                  >
                    Poster Made
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
