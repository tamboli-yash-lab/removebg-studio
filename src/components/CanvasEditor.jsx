import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Undo2,
  Redo2,
  RotateCcw,
  Eye,
  SplitSquareHorizontal,
  ZoomIn,
  ZoomOut,
  Download,
  ExternalLink,
  Upload,
  Plus,
  Minus,
  Eraser,
  Paintbrush,
  Loader2,
  MoveHorizontal,
  Grid,
} from 'lucide-react';

const MAX_HISTORY = 20;
const MIN_BRUSH = 5;
const MAX_BRUSH = 120;

const BG_SWATCHES = [
  { id: 'transparent', label: 'Transparent', value: 'transparent' },
  { id: 'white', label: 'Pure White', value: '#FFFFFF' },
  { id: 'black', label: 'Studio Black', value: '#000000' },
  { id: 'blue', label: 'Soft Blue (ID)', value: '#DCEBFF' },
  { id: 'crimson', label: 'Festive Crimson', value: '#991B1B' },
  { id: 'evergreen', label: 'Pine Evergreen', value: '#064E3B' },
  {
    id: 'winter-frost',
    label: 'Winter Frost',
    value: 'linear-gradient(135deg, #E0F2FE 0%, #F8FAFC 55%, #DBEAFE 100%)',
    stops: [
      [0, '#E0F2FE'],
      [0.55, '#F8FAFC'],
      [1, '#DBEAFE'],
    ],
  },
  {
    id: 'holiday-gold',
    label: 'Holiday Gold',
    value: 'linear-gradient(135deg, #FEF3C7 0%, #FDE68A 50%, #F59E0B 100%)',
    stops: [
      [0, '#FEF3C7'],
      [0.5, '#FDE68A'],
      [1, '#F59E0B'],
    ],
  },
];

function fillCanvasBackground(ctx, bgValue, x, y, w, h, fullWidth, fullHeight) {
  if (bgValue === 'transparent') return;
  const preset = BG_SWATCHES.find((s) => s.value === bgValue);
  if (preset?.stops) {
    const grad = ctx.createLinearGradient(0, 0, fullWidth, fullHeight);
    for (const [offset, color] of preset.stops) {
      grad.addColorStop(offset, color);
    }
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = bgValue;
  }
  ctx.fillRect(x, y, w, h);
}

export default function CanvasEditor({
  originalImageUrl,
  autoCutBlob,
  fileName,
  isProcessing,
  progress,
  onResetToUpload,
  onDownloadRequest,
  theme = 'light',
}) {
  // Tool & UI state
  const [brushMode, setBrushMode] = useState('keep'); // 'keep' | 'erase'
  const [brushSize, setBrushSize] = useState(32);
  const [bgColor, setBgColor] = useState('transparent');
  const [customColor, setCustomColor] = useState('#10B981');
  const [backdropMode, setBackdropMode] = useState(theme);
  const [zoomMode, setZoomMode] = useState('fit'); // 'fit' | 'actual'
  const [isComparing, setIsComparing] = useState(false);
  const [splitView, setSplitView] = useState(false);
  const [splitPercent, setSplitPercent] = useState(50);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [imgDimensions, setImgDimensions] = useState({ width: 0, height: 0 });
  const [isDownloading, setIsDownloading] = useState(false);

  // Cursor preview state
  const [cursorInfo, setCursorInfo] = useState({
    visible: false,
    x: 0,
    y: 0,
    displayScale: 1,
  });

  // Refs for canvases & drawing
  const displayCanvasRef = useRef(null);
  const origCanvasRef = useRef(null);
  const maskCanvasRef = useRef(null);
  const tempCanvasRef = useRef(null);
  const initialMaskRef = useRef(null);

  const historyRef = useRef([]);
  const historyIdxRef = useRef(-1);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef(null);
  const isDraggingSplitRef = useRef(false);
  const containerRef = useRef(null);

  const syncHistoryFlags = useCallback(() => {
    setCanUndo(historyIdxRef.current > 0);
    setCanRedo(historyIdxRef.current < historyRef.current.length - 1);
  }, []);

  // Sync default canvas checkerboard backdrop when app theme changes
  useEffect(() => {
    setBackdropMode(theme);
  }, [theme]);

  // Render composite onto displayCanvas
  const renderComposite = useCallback(() => {
    const display = displayCanvasRef.current;
    const orig = origCanvasRef.current;
    const mask = maskCanvasRef.current;
    const temp = tempCanvasRef.current;
    if (!display || !orig || !mask || !temp) return;

    const { width, height } = display;
    const ctx = display.getContext('2d');
    ctx.clearRect(0, 0, width, height);

    if (isComparing) {
      ctx.drawImage(orig, 0, 0);
      return;
    }

    // Build masked foreground on temp canvas
    const tCtx = temp.getContext('2d');
    tCtx.clearRect(0, 0, width, height);
    tCtx.globalCompositeOperation = 'source-over';
    tCtx.drawImage(orig, 0, 0);
    tCtx.globalCompositeOperation = 'destination-in';
    tCtx.drawImage(mask, 0, 0);
    tCtx.globalCompositeOperation = 'source-over';

    if (splitView) {
      const splitX = Math.round((splitPercent / 100) * width);

      // Left side: Original image
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, splitX, height);
      ctx.clip();
      ctx.drawImage(orig, 0, 0);
      ctx.restore();

      // Right side: Cutout + selected background
      ctx.save();
      ctx.beginPath();
      ctx.rect(splitX, 0, width - splitX, height);
      ctx.clip();
      fillCanvasBackground(ctx, bgColor, splitX, 0, width - splitX, height, width, height);
      ctx.drawImage(temp, 0, 0);
      ctx.restore();
      return;
    }

    fillCanvasBackground(ctx, bgColor, 0, 0, width, height, width, height);
    ctx.drawImage(temp, 0, 0);
  }, [bgColor, isComparing, splitPercent, splitView]);

  // Initialize canvases once both original image and autoCutBlob are ready
  useEffect(() => {
    if (!originalImageUrl || !autoCutBlob || isProcessing) {
      setCanvasReady(false);
      return;
    }

    let cancelled = false;
    const cutoutUrl = URL.createObjectURL(autoCutBlob);

    const loadImage = (src) =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      });

    Promise.all([loadImage(originalImageUrl), loadImage(cutoutUrl)])
      .then(([origImg, cutImg]) => {
        if (cancelled) return;

        const w = origImg.naturalWidth;
        const h = origImg.naturalHeight;

        const origCanvas = document.createElement('canvas');
        origCanvas.width = w;
        origCanvas.height = h;
        origCanvas.getContext('2d').drawImage(origImg, 0, 0, w, h);

        const maskCanvas = document.createElement('canvas');
        maskCanvas.width = w;
        maskCanvas.height = h;
        const mCtx = maskCanvas.getContext('2d');
        mCtx.drawImage(cutImg, 0, 0, w, h);

        // Convert maskCanvas RGB to pure white while preserving alpha channel
        const imgData = mCtx.getImageData(0, 0, w, h);
        const data = imgData.data;
        for (let i = 0; i < data.length; i += 4) {
          data[i] = 255;
          data[i + 1] = 255;
          data[i + 2] = 255;
        }
        mCtx.putImageData(imgData, 0, 0);

        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = w;
        tempCanvas.height = h;

        origCanvasRef.current = origCanvas;
        maskCanvasRef.current = maskCanvas;
        tempCanvasRef.current = tempCanvas;

        // Save initial mask snapshot for Reset & History
        const initialSnapshot = mCtx.getImageData(0, 0, w, h);
        initialMaskRef.current = initialSnapshot;
        historyRef.current = [initialSnapshot];
        historyIdxRef.current = 0;
        syncHistoryFlags();

        setImgDimensions({ width: w, height: h });
        setCanvasReady(true);
      })
      .catch((err) => {
        console.error('Failed to initialize editor canvases:', err);
      })
      .finally(() => {
        URL.revokeObjectURL(cutoutUrl);
      });

    return () => {
      cancelled = true;
    };
  }, [originalImageUrl, autoCutBlob, isProcessing, syncHistoryFlags]);

  // Re-render composite whenever dependencies or canvasReady change
  useEffect(() => {
    if (canvasReady) {
      renderComposite();
    }
  }, [canvasReady, renderComposite]);

  // History actions
  const pushHistory = useCallback(() => {
    const mask = maskCanvasRef.current;
    if (!mask) return;
    const mCtx = mask.getContext('2d');
    const snapshot = mCtx.getImageData(0, 0, mask.width, mask.height);

    const nextHistory = historyRef.current.slice(0, historyIdxRef.current + 1);
    nextHistory.push(snapshot);
    if (nextHistory.length > MAX_HISTORY) {
      nextHistory.shift();
    }
    historyRef.current = nextHistory;
    historyIdxRef.current = nextHistory.length - 1;
    syncHistoryFlags();
  }, [syncHistoryFlags]);

  const handleUndo = useCallback(() => {
    if (historyIdxRef.current <= 0 || !maskCanvasRef.current) return;
    historyIdxRef.current -= 1;
    const snapshot = historyRef.current[historyIdxRef.current];
    maskCanvasRef.current.getContext('2d').putImageData(snapshot, 0, 0);
    syncHistoryFlags();
    renderComposite();
  }, [renderComposite, syncHistoryFlags]);

  const handleRedo = useCallback(() => {
    if (historyIdxRef.current >= historyRef.current.length - 1 || !maskCanvasRef.current) return;
    historyIdxRef.current += 1;
    const snapshot = historyRef.current[historyIdxRef.current];
    maskCanvasRef.current.getContext('2d').putImageData(snapshot, 0, 0);
    syncHistoryFlags();
    renderComposite();
  }, [renderComposite, syncHistoryFlags]);

  const handleResetToAutoCut = useCallback(() => {
    if (!initialMaskRef.current || !maskCanvasRef.current) return;
    maskCanvasRef.current.getContext('2d').putImageData(initialMaskRef.current, 0, 0);
    pushHistory();
    renderComposite();
  }, [pushHistory, renderComposite]);

  // Keyboard shortcuts: Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z, [, ]
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.target?.isContentEditable) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
        return;
      }

      if (e.key === '[') {
        e.preventDefault();
        setBrushSize((prev) => Math.max(MIN_BRUSH, prev - 5));
      } else if (e.key === ']') {
        e.preventDefault();
        setBrushSize((prev) => Math.min(MAX_BRUSH, prev + 5));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo]);

  // Coordinate mapping helper
  const getCanvasPoint = (e) => {
    const canvas = displayCanvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
      clientOffsetX: e.clientX - rect.left,
      clientOffsetY: e.clientY - rect.top,
      displayScale: rect.width / canvas.width,
    };
  };

  const paintStroke = (from, to) => {
    const mask = maskCanvasRef.current;
    if (!mask) return;
    const mCtx = mask.getContext('2d');
    mCtx.save();
    mCtx.lineCap = 'round';
    mCtx.lineJoin = 'round';
    mCtx.lineWidth = brushSize;

    if (brushMode === 'keep') {
      mCtx.globalCompositeOperation = 'source-over';
      mCtx.strokeStyle = 'rgba(255, 255, 255, 1)';
      mCtx.fillStyle = 'rgba(255, 255, 255, 1)';
    } else {
      mCtx.globalCompositeOperation = 'destination-out';
      mCtx.strokeStyle = 'rgba(0, 0, 0, 1)';
      mCtx.fillStyle = 'rgba(0, 0, 0, 1)';
    }

    mCtx.beginPath();
    mCtx.moveTo(from.x, from.y);
    mCtx.lineTo(to.x, to.y);
    mCtx.stroke();

    // Ensure single-click dots also paint cleanly
    if (from.x === to.x && from.y === to.y) {
      mCtx.beginPath();
      mCtx.arc(to.x, to.y, brushSize / 2, 0, Math.PI * 2);
      mCtx.fill();
    }

    mCtx.restore();
    renderComposite();
  };

  const handlePointerDown = (e) => {
    if (!canvasReady || isComparing || splitView) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);
    if (!pt) return;

    isDrawingRef.current = true;
    lastPointRef.current = pt;
    paintStroke(pt, pt);
  };

  const handlePointerMove = (e) => {
    const pt = getCanvasPoint(e);
    if (pt) {
      setCursorInfo({
        visible: !isComparing && !splitView,
        x: pt.clientOffsetX,
        y: pt.clientOffsetY,
        displayScale: pt.displayScale,
      });
    }

    if (!isDrawingRef.current || !pt || !lastPointRef.current) return;
    paintStroke(lastPointRef.current, pt);
    lastPointRef.current = pt;
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    pushHistory();
  };

  // Split divider drag handlers
  const handleSplitPointerMove = (e) => {
    if (!isDraggingSplitRef.current || !displayCanvasRef.current) return;
    const rect = displayCanvasRef.current.getBoundingClientRect();
    if (rect.width === 0) return;
    const pct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    setSplitPercent(pct);
  };

  const handleSplitPointerUp = () => {
    isDraggingSplitRef.current = false;
  };

  // Full-resolution PNG export
  const performExport = useCallback(() => {
    const orig = origCanvasRef.current;
    const mask = maskCanvasRef.current;
    if (!orig || !mask) return;

    const w = orig.width;
    const h = orig.height;

    const fgCanvas = document.createElement('canvas');
    fgCanvas.width = w;
    fgCanvas.height = h;
    const fgCtx = fgCanvas.getContext('2d');
    fgCtx.drawImage(orig, 0, 0);
    fgCtx.globalCompositeOperation = 'destination-in';
    fgCtx.drawImage(mask, 0, 0);

    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = w;
    exportCanvas.height = h;
    const exCtx = exportCanvas.getContext('2d');

    fillCanvasBackground(exCtx, bgColor, 0, 0, w, h, w, h);
    exCtx.drawImage(fgCanvas, 0, 0);

    exportCanvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${fileName || 'cutout'}-removebg-studio.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    }, 'image/png');
  }, [bgColor, fileName]);

  const handleDownloadClick = async () => {
    if (!canvasReady || isDownloading) return;
    setIsDownloading(true);
    try {
      await onDownloadRequest(performExport);
    } finally {
      setIsDownloading(false);
    }
  };

  const ringDiameterPx = Math.max(6, brushSize * cursorInfo.displayScale);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onResetToUpload}
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-xs transition hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-white/20 dark:hover:bg-slate-800"
          aria-label="Upload a new image"
        >
          <Upload className="h-4 w-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
          <span>New Image</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onPointerDown={() => setIsComparing(true)}
            onPointerUp={() => setIsComparing(false)}
            onPointerLeave={() => setIsComparing(false)}
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') setIsComparing(true);
            }}
            onKeyUp={() => setIsComparing(false)}
            disabled={!canvasReady}
            className={`inline-flex select-none items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
              isComparing
                ? 'border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-500/40 dark:bg-blue-950/60 dark:text-blue-300'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
            } disabled:opacity-50`}
            aria-label="Hold to compare with original image"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            <span>Hold to Compare Original</span>
          </button>

          <button
            type="button"
            onClick={() => setSplitView((v) => !v)}
            disabled={!canvasReady}
            aria-pressed={splitView}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
              splitView
                ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
            } disabled:opacity-50`}
            aria-label="Toggle Before and After split view"
          >
            <SplitSquareHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>Split View</span>
          </button>

          <button
            type="button"
            onClick={() => setBackdropMode((m) => (m === 'light' ? 'dark' : 'light'))}
            disabled={!canvasReady}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 sm:text-sm dark:border-white/10 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            aria-label="Toggle studio checkerboard backdrop"
            title={backdropMode === 'dark' ? 'Switch to Light Grid' : 'Switch to Dark Grid'}
          >
            <Grid className="h-4 w-4" aria-hidden="true" />
            <span>{backdropMode === 'dark' ? 'Dark Grid' : 'Light Grid'}</span>
          </button>

          <button
            type="button"
            onClick={() => setZoomMode((z) => (z === 'fit' ? 'actual' : 'fit'))}
            disabled={!canvasReady}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 sm:text-sm dark:border-white/10 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            aria-label={zoomMode === 'fit' ? 'Zoom to 100%' : 'Zoom to fit screen'}
          >
            {zoomMode === 'fit' ? (
              <>
                <ZoomIn className="h-4 w-4" aria-hidden="true" />
                <span>100%</span>
              </>
            ) : (
              <>
                <ZoomOut className="h-4 w-4" aria-hidden="true" />
                <span>Fit</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Editor Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Canvas Stage */}
        <div className="lg:col-span-8">
          <div
            ref={containerRef}
            onPointerMove={splitView ? handleSplitPointerMove : undefined}
            onPointerUp={splitView ? handleSplitPointerUp : undefined}
            className={`relative flex min-h-[380px] items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-4 shadow-xs sm:min-h-[480px] dark:border-white/10 dark:bg-slate-900/60 ${
              zoomMode === 'actual' ? 'overflow-auto' : 'overflow-hidden'
            }`}
          >
            {isProcessing || !canvasReady ? (
              <div className="flex w-full max-w-sm flex-col items-center gap-4 rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200/70 dark:bg-slate-900 dark:ring-white/10">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400">
                  <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
                </div>
                <div className="w-full">
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-50">
                    {progress.stageText || 'Loading browser AI model...'}
                  </p>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                      style={{ width: `${Math.max(8, progress.percent)}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    Running 100% locally in your browser ({progress.percent}%)
                  </p>
                </div>
              </div>
            ) : (
              <div
                className={`relative inline-block overflow-hidden rounded-xl shadow-sm ring-1 ring-slate-200 dark:ring-white/15 ${
                  bgColor === 'transparent'
                    ? backdropMode === 'dark'
                      ? 'checkerboard-bg-dark'
                      : 'checkerboard-bg'
                    : ''
                }`}
              >
                <canvas
                  ref={displayCanvasRef}
                  width={imgDimensions.width}
                  height={imgDimensions.height}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  onPointerLeave={() => {
                    handlePointerUp();
                    setCursorInfo((c) => ({ ...c, visible: false }));
                  }}
                  style={
                    zoomMode === 'fit'
                      ? { maxWidth: '100%', maxHeight: '60vh', width: 'auto', height: 'auto' }
                      : { width: `${imgDimensions.width}px`, height: `${imgDimensions.height}px` }
                  }
                  className={`block touch-none select-none ${
                    splitView || isComparing ? 'cursor-default' : 'cursor-none'
                  }`}
                  aria-label="Interactive background removal canvas"
                />

                {/* Live Circular Brush Cursor */}
                {cursorInfo.visible && (
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute rounded-full border-2 shadow-xs ${
                      brushMode === 'keep'
                        ? 'border-emerald-500 bg-emerald-500/15'
                        : 'border-rose-500 bg-rose-500/15'
                    }`}
                    style={{
                      width: `${ringDiameterPx}px`,
                      height: `${ringDiameterPx}px`,
                      left: `${cursorInfo.x}px`,
                      top: `${cursorInfo.y}px`,
                      transform: 'translate(-50%, -50%)',
                    }}
                  />
                )}

                {/* Before / After Split Handle */}
                {splitView && (
                  <div
                    role="slider"
                    tabIndex={0}
                    aria-label="Before and after split comparison slider"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(splitPercent)}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowLeft') setSplitPercent((p) => Math.max(0, p - 5));
                      if (e.key === 'ArrowRight') setSplitPercent((p) => Math.min(100, p + 5));
                    }}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      isDraggingSplitRef.current = true;
                    }}
                    style={{ left: `${splitPercent}%` }}
                    className="absolute inset-y-0 z-10 w-0.5 -translate-x-1/2 cursor-ew-resize bg-white shadow-[0_0_6px_rgba(15,23,42,0.5)]"
                  >
                    <div className="absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-md">
                      <MoveHorizontal className="h-4 w-4" aria-hidden="true" />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar Floating Frosted-Glass Editor Dock */}
        <aside className="flex flex-col gap-4 lg:col-span-4">
          {/* Brush Toolbar Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-xs backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-900/85">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-50">
              Precision Keep &amp; Erase Brush
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Paint to restore cut-out objects or erase extra background.
            </p>

            {/* Keep / Erase Mode Buttons */}
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setBrushMode('keep')}
                disabled={!canvasReady}
                aria-pressed={brushMode === 'keep'}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                  brushMode === 'keep'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700 ring-1 ring-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800'
                } disabled:opacity-50`}
                aria-label="Select Keep brush to restore pixels"
              >
                <Paintbrush className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>Keep</span>
              </button>

              <button
                type="button"
                onClick={() => setBrushMode('erase')}
                disabled={!canvasReady}
                aria-pressed={brushMode === 'erase'}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                  brushMode === 'erase'
                    ? 'border-rose-500 bg-rose-50 text-rose-700 ring-1 ring-rose-500/30 dark:bg-rose-950/60 dark:text-rose-300'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800'
                } disabled:opacity-50`}
                aria-label="Select Erase brush to remove pixels"
              >
                <Eraser className="h-4 w-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                <span>Erase</span>
              </button>
            </div>

            {/* Brush Size Slider */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-200">
                <label htmlFor="brush-size-slider">Brush Size</label>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                  {brushSize}px
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBrushSize((s) => Math.max(MIN_BRUSH, s - 5))}
                  disabled={!canvasReady || brushSize <= MIN_BRUSH}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40 dark:border-white/10 dark:text-slate-300 dark:hover:bg-slate-800"
                  aria-label="Decrease brush size"
                >
                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <input
                  id="brush-size-slider"
                  type="range"
                  min={MIN_BRUSH}
                  max={MAX_BRUSH}
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  disabled={!canvasReady}
                  className="h-2 w-full cursor-pointer accent-emerald-600"
                  aria-label="Brush size in pixels"
                />
                <button
                  type="button"
                  onClick={() => setBrushSize((s) => Math.min(MAX_BRUSH, s + 5))}
                  disabled={!canvasReady || brushSize >= MAX_BRUSH}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40 dark:border-white/10 dark:text-slate-300 dark:hover:bg-slate-800"
                  aria-label="Increase brush size"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <p className="mt-1.5 text-[11px] text-slate-400 dark:text-slate-500">
                Tip: Use{' '}
                <kbd className="rounded border border-slate-200 px-1 dark:border-white/10">[</kbd>{' '}
                and{' '}
                <kbd className="rounded border border-slate-200 px-1 dark:border-white/10">]</kbd>{' '}
                to resize,{' '}
                <kbd className="rounded border border-slate-200 px-1 dark:border-white/10">
                  Ctrl+Z
                </kbd>{' '}
                to undo.
              </p>
            </div>

            {/* History & Reset Controls */}
            <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 dark:border-white/10">
              <button
                type="button"
                onClick={handleUndo}
                disabled={!canUndo || !canvasReady}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 dark:border-white/10 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800"
                aria-label="Undo last brush stroke"
              >
                <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Undo</span>
              </button>

              <button
                type="button"
                onClick={handleRedo}
                disabled={!canRedo || !canvasReady}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 dark:border-white/10 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800"
                aria-label="Redo brush stroke"
              >
                <Redo2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Redo</span>
              </button>

              <button
                type="button"
                onClick={handleResetToAutoCut}
                disabled={!canvasReady}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 dark:border-white/10 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800"
                aria-label="Reset mask to automatic AI cutout"
                title="Reset to Auto-Cut"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Background Swatches & Export Card */}
          <div className="rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-xs backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-900/85">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-50">Background</h2>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {BG_SWATCHES.map((swatch) => {
                const isSelected = bgColor === swatch.value;
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    onClick={() => setBgColor(swatch.value)}
                    disabled={!canvasReady}
                    aria-label={`Set background to ${swatch.label}`}
                    aria-pressed={isSelected}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      isSelected
                        ? 'border-slate-900 bg-slate-900 text-white dark:border-emerald-400 dark:bg-emerald-500 dark:text-slate-950'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800'
                    } disabled:opacity-50`}
                  >
                    <span
                      className={`h-3.5 w-3.5 rounded-full border border-slate-300 dark:border-white/20 ${
                        swatch.value === 'transparent' ? 'checkerboard-bg-sm' : ''
                      }`}
                      style={
                        swatch.value !== 'transparent' ? { background: swatch.value } : undefined
                      }
                      aria-hidden="true"
                    />
                    <span>{swatch.label}</span>
                  </button>
                );
              })}

              {/* Custom Color Picker */}
              <label
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  !BG_SWATCHES.some((s) => s.value === bgColor)
                    ? 'border-slate-900 bg-slate-900 text-white dark:border-emerald-400 dark:bg-emerald-500 dark:text-slate-950'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
                aria-label="Pick a custom background color"
              >
                <input
                  type="color"
                  value={customColor}
                  disabled={!canvasReady}
                  onChange={(e) => {
                    setCustomColor(e.target.value);
                    setBgColor(e.target.value);
                  }}
                  className="h-3.5 w-3.5 cursor-pointer rounded-full border-0 bg-transparent p-0"
                  aria-label="Custom background color picker"
                />
                <span>Custom</span>
              </label>
            </div>

            {/* Primary & Secondary Actions */}
            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleDownloadClick}
                disabled={!canvasReady || isDownloading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Download full-resolution PNG"
              >
                {isDownloading ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Download className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{isDownloading ? 'Preparing PNG...' : 'Download PNG'}</span>
              </button>

              <a
                href="https://poster-made.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-6 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 dark:border-blue-500/30 dark:bg-blue-950/50 dark:text-blue-300 dark:hover:bg-blue-900/50"
                aria-label="Open in Poster Made in a new tab"
              >
                <span>Open in Poster Made</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
