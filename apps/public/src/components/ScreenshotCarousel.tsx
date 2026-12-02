import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Pause, Play, X, ZoomIn, ZoomOut } from 'lucide-react';

export interface ScreenshotItem {
  src: string;
  label?: string;
}

export interface CarouselSettings {
  autoplay?: boolean;
  durationMs?: number;
  transition?: 'fade' | 'slide' | 'zoom';
  loop?: boolean;
  showDots?: boolean;
  showCaptions?: boolean;
  allowFullscreen?: boolean;
  imageFit?: 'contain' | 'cover';
}

export const ScreenshotCarousel: React.FC<{
  shots: ScreenshotItem[];
  settings?: CarouselSettings;
  title?: string;
}> = ({ shots, settings = {}, title = 'Project Screenshots' }) => {
  const [index, setIndex] = useState(0);
  const reducedMotion =
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const [userPaused, setUserPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [tabHidden, setTabHidden] = useState(
    typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false
  );
  const [fullscreenOpen, setFullscreenOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const onVis = () => setTabHidden(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    setIndex(0);
  }, [shots.length]);

  const autoplayEnabled =
    settings.autoplay !== false &&
    !reducedMotion &&
    !userPaused &&
    !hoverPaused &&
    !fullscreenOpen &&
    !zoomed &&
    !tabHidden &&
    shots.length > 1;
  const intervalMs = Math.max(2000, Number(settings.durationMs || 4000));
  const loop = settings.loop !== false;

  useEffect(() => {
    if (!autoplayEnabled) return;
    const timer = setInterval(() => {
      setIndex((curr) => (curr + 1 < shots.length ? curr + 1 : loop ? 0 : curr));
    }, intervalMs);
    return () => clearInterval(timer);
  }, [autoplayEnabled, intervalMs, shots.length, loop]);

  if (!shots || shots.length === 0) {
    return (
      <div className="rounded-2xl bg-white border border-[#D6E6E4] p-8 text-center text-sm text-[#526160]">
        No screenshots available for this project.
      </div>
    );
  }

  const goPrev = () => setIndex((curr) => (curr - 1 >= 0 ? curr - 1 : loop ? shots.length - 1 : 0));
  const goNext = () => setIndex((curr) => (curr + 1 < shots.length ? curr + 1 : loop ? 0 : curr));

  const current = shots[index] || shots[0];
  const nextShot = shots[(index + 1) % shots.length];

  return (
    <div
      className="space-y-4"
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocus={() => setHoverPaused(true)}
      onBlur={() => setHoverPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') goPrev();
        if (e.key === 'ArrowRight') goNext();
      }}
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label={title}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">{title}</h2>
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="px-2.5 py-1 rounded bg-white border border-[#D6E6E4] text-[#172524] tabular-nums">
            {index + 1} / {shots.length}
          </span>
          {shots.length > 1 && (
            <button
              type="button"
              onClick={() => setUserPaused((p) => !p)}
              aria-label={userPaused ? 'Resume slideshow' : 'Pause slideshow'}
              className="inline-flex items-center gap-1 px-3 py-1 rounded bg-white border border-[#D6E6E4] hover:border-[#087F7B] font-semibold"
            >
              {userPaused ? <Play className="w-3.5 h-3.5 text-[#087F7B]" /> : <Pause className="w-3.5 h-3.5 text-[#087F7B]" />}
              <span>{userPaused ? 'Play' : 'Pause'}</span>
            </button>
          )}
          {settings.allowFullscreen !== false && (
            <>
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-label={zoomed ? 'Reset zoom' : 'Zoom screenshot'}
                className={`p-1.5 rounded border transition-colors ${
                  zoomed
                    ? 'bg-[#087F7B] text-white border-[#087F7B]'
                    : 'bg-white border-[#D6E6E4] hover:border-[#087F7B] text-[#172524]'
                }`}
              >
                {zoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => setFullscreenOpen(true)}
                aria-label="Fullscreen screenshot"
                className="p-1.5 rounded bg-white border border-[#D6E6E4] hover:border-[#087F7B] text-[#172524]"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Centered Single-Screen Slide Container (No side overlay arrows) */}
      <div
        className="relative rounded-2xl overflow-hidden bg-[#040C0D] border border-[#D6E6E4] shadow-lg mx-auto"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const diff = e.changedTouches[0].clientX - touchStartX.current;
          if (Math.abs(diff) > 40) {
            if (diff > 0) goPrev();
            else goNext();
          }
          touchStartX.current = null;
        }}
      >
        <div className="aspect-video max-h-[540px] w-full flex items-center justify-center bg-[#040C0D] overflow-hidden p-2">
          <img
            key={current.src}
            src={current.src}
            alt={current.label || title}
            className={`w-full h-full transition-all duration-500 ${
              zoomed ? 'scale-125 cursor-zoom-out' : 'scale-100'
            } ${settings.imageFit === 'cover' ? 'object-cover' : 'object-contain'}`}
            onClick={() => zoomed && setZoomed(false)}
          />
        </div>
        {/* Preload next slide */}
        {nextShot && nextShot.src !== current.src && <link rel="prefetch" href={nextShot.src} />}
      </div>

      {/* Centered Caption & Pagination Dots */}
      <div className="flex flex-col items-center justify-center gap-2.5 text-center">
        {settings.showCaptions !== false && current.label && (
          <p className="text-sm font-medium text-[#526160]">{current.label}</p>
        )}
        {settings.showDots !== false && shots.length > 1 && (
          <div className="flex items-center justify-center gap-2" role="tablist" aria-label="Slide pagination">
            {shots.map((s, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === index}
                onClick={() => setIndex(i)}
                aria-label={`Go to slide ${i + 1}${s.label ? `: ${s.label}` : ''}`}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  i === index ? 'w-7 bg-[#087F7B]' : 'w-2.5 bg-[#D6E6E4] hover:bg-[#00A99D]'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox */}
      {fullscreenOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4">
          <button
            type="button"
            onClick={() => setFullscreenOpen(false)}
            aria-label="Close fullscreen"
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={current.src}
            alt={current.label || title}
            className="max-w-full max-h-[85vh] object-contain rounded-lg"
          />
          {current.label && <p className="text-sm text-white/80 mt-3">{current.label}</p>}
        </div>
      )}
    </div>
  );
};
