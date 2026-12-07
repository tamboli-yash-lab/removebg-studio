import React, { useCallback, useEffect, useRef, useState } from 'react';
import { removeBackground } from '@imgly/background-removal';
import Navbar from './components/Navbar';
import HeroUpload from './components/HeroUpload';
import CanvasEditor from './components/CanvasEditor';
import PromoModal from './components/PromoModal';
import Footer from './components/Footer';
import SnowfallOverlay from './components/SnowfallOverlay';
import LegalPage from './components/LegalPage';

const SNOW_STORAGE_KEY = 'removebg_snow_enabled';
const THEME_STORAGE_KEY = 'removebg-theme';

export default function App() {
  const [originalImageUrl, setOriginalImageUrl] = useState(null);
  const [autoCutBlob, setAutoCutBlob] = useState(null);
  const [fileName, setFileName] = useState('image');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState({ stageText: '', percent: 0 });
  const [uploadError, setUploadError] = useState('');

  const [quota, setQuota] = useState({ remaining: 5, limit: 5, unlimited: false });
  const [isPromoOpen, setIsPromoOpen] = useState(false);
  const [snowEnabled, setSnowEnabled] = useState(() => {
    try {
      const saved = localStorage.getItem(SNOW_STORAGE_KEY);
      return saved === null ? true : saved !== 'false';
    } catch {
      return true;
    }
  });
  const [theme, setTheme] = useState(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  );
  const [pathname, setPathname] = useState(() => window.location.pathname);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
      setPathname(path);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.classList.toggle('dark', next === 'dark');
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const handleToggleSnow = useCallback(() => {
    setSnowEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SNOW_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const currentUrlRef = useRef(null);
  const activeRunIdRef = useRef(0);

  // Fetch initial quota status from /api/gate
  const fetchQuotaStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/gate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'status' }),
      });
      if (res.ok) {
        const data = await res.json();
        setQuota({
          remaining: typeof data.remaining === 'number' ? data.remaining : 5,
          limit: typeof data.limit === 'number' ? data.limit : 5,
          unlimited: Boolean(data.unlimited),
        });
      }
    } catch {
      // Local dev without Vercel serverless function falls back cleanly
    }
  }, []);

  useEffect(() => {
    fetchQuotaStatus();
  }, [fetchQuotaStatus]);

  // Clean up object URL on unmount
  useEffect(() => {
    return () => {
      if (currentUrlRef.current) {
        URL.revokeObjectURL(currentUrlRef.current);
      }
    };
  }, []);

  const processImageBlob = useCallback(async (blob, baseName) => {
    const runId = ++activeRunIdRef.current;

    if (currentUrlRef.current) {
      URL.revokeObjectURL(currentUrlRef.current);
    }

    const objectUrl = URL.createObjectURL(blob);
    currentUrlRef.current = objectUrl;

    setUploadError('');
    setOriginalImageUrl(objectUrl);
    setAutoCutBlob(null);
    setFileName(baseName);
    setIsProcessing(true);
    setProgress({ stageText: 'Loading browser AI model...', percent: 10 });

    try {
      const resultBlob = await removeBackground(blob, {
        progress: (key, current, total) => {
          if (activeRunIdRef.current !== runId) return;
          const ratio = total > 0 ? Math.min(1, current / total) : 0;
          const pct = Math.round(ratio * 100);
          const isModelFetch = key.includes('fetch') || key.includes('model');
          setProgress({
            stageText: isModelFetch ? 'Loading browser AI model...' : 'Isolating subject...',
            percent: Math.max(10, pct),
          });
        },
      });

      if (activeRunIdRef.current !== runId) return;
      setAutoCutBlob(resultBlob);
      setProgress({ stageText: 'Done!', percent: 100 });
    } catch (err) {
      if (activeRunIdRef.current !== runId) return;
      console.error('Background removal error:', err);
      setUploadError(
        'Could not process this image in the browser. Please try another PNG, JPG, or WEBP image.'
      );
      setOriginalImageUrl(null);
      setAutoCutBlob(null);
    } finally {
      if (activeRunIdRef.current === runId) {
        setIsProcessing(false);
      }
    }
  }, []);

  const handleFileSelect = useCallback(
    (file) => {
      const baseName = file.name ? file.name.replace(/\.[^/.]+$/, '') : 'image';
      processImageBlob(file, baseName);
    },
    [processImageBlob]
  );

  const handleSampleSelect = useCallback(
    async (sample) => {
      setUploadError('');
      try {
        const res = await fetch(sample.url, { mode: 'cors' });
        if (!res.ok) throw new Error('Failed to fetch sample image');
        const blob = await res.blob();
        processImageBlob(blob, sample.id);
      } catch (err) {
        console.error('Sample load error:', err);
        setUploadError(
          'Could not load the sample image (network blocked or offline). Please upload a local image instead.'
        );
      }
    },
    [processImageBlob]
  );

  // Global Ctrl/Cmd + V paste support anywhere on the page
  useEffect(() => {
    const handlePaste = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.target?.isContentEditable) {
        return;
      }
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            handleFileSelect(file);
            break;
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [handleFileSelect]);

  const handleResetToUpload = useCallback(() => {
    activeRunIdRef.current += 1;
    if (currentUrlRef.current) {
      URL.revokeObjectURL(currentUrlRef.current);
      currentUrlRef.current = null;
    }
    setOriginalImageUrl(null);
    setAutoCutBlob(null);
    setIsProcessing(false);
    setUploadError('');
  }, []);

  const handleDownloadRequest = useCallback(async (performExport) => {
    try {
      const res = await fetch('/api/gate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'consume' }),
      });

      if (res.ok) {
        const data = await res.json();
        setQuota((prev) => ({
          remaining: typeof data.remaining === 'number' ? data.remaining : prev.remaining,
          limit: typeof data.limit === 'number' ? data.limit : prev.limit,
          unlimited: Boolean(data.unlimited),
        }));

        if (data.allowed === false) {
          setIsPromoOpen(true);
          return;
        }
      }
    } catch {
      // Graceful fallback if /api/gate is unavailable in pure Vite local dev
    }

    performExport();
  }, []);

  const isInEditor = Boolean(originalImageUrl || isProcessing);
  const isLegalRoute = pathname === '/privacy' || pathname === '/terms';

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA] text-slate-900 transition-colors dark:bg-zinc-950 dark:text-slate-50">
      <SnowfallOverlay active={snowEnabled && !isInEditor} theme={theme} />

      <Navbar
        quota={quota}
        onLogoClick={() => {
          handleResetToUpload();
          navigate('/');
        }}
        onOpenPromo={() => setIsPromoOpen(true)}
        snowEnabled={snowEnabled}
        onToggleSnow={handleToggleSnow}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      {isLegalRoute ? (
        <LegalPage
          type={pathname === '/privacy' ? 'privacy' : 'terms'}
          onBack={() => navigate('/')}
        />
      ) : isInEditor ? (
        <CanvasEditor
          originalImageUrl={originalImageUrl}
          autoCutBlob={autoCutBlob}
          fileName={fileName}
          isProcessing={isProcessing}
          progress={progress}
          onResetToUpload={handleResetToUpload}
          onDownloadRequest={handleDownloadRequest}
          theme={theme}
        />
      ) : (
        <HeroUpload
          onFileSelect={handleFileSelect}
          onSampleSelect={handleSampleSelect}
          errorMessage={uploadError}
        />
      )}

      <Footer onNavigate={navigate} />

      <PromoModal
        isOpen={isPromoOpen}
        onClose={() => setIsPromoOpen(false)}
        quota={quota}
        onRedeemSuccess={() =>
          setQuota((prev) => ({
            ...prev,
            unlimited: true,
          }))
        }
      />
    </div>
  );
}
