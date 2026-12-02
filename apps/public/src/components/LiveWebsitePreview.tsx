import React, { useEffect, useRef, useState } from 'react';
import {
  ExternalLink,
  Laptop,
  Maximize2,
  Minimize2,
  Monitor,
  RefreshCw,
  RotateCw,
  Smartphone,
  Tablet,
} from 'lucide-react';
import { sanitizeUrl } from '@zentro/utilities';
import { API_BASE } from '../lib/api';

export type PreviewDeviceKey =
  | 'desktop'
  | 'laptop'
  | 'tablet-portrait'
  | 'tablet-landscape'
  | 'mobile-portrait'
  | 'mobile-landscape';

const DEVICES: Record<PreviewDeviceKey, { label: string; width: number; height: number; icon: React.ComponentType<any> }> = {
  desktop: { label: 'Desktop', width: 1440, height: 900, icon: Monitor },
  laptop: { label: 'Laptop', width: 1366, height: 768, icon: Laptop },
  'tablet-portrait': { label: 'Tablet Portrait', width: 768, height: 1024, icon: Tablet },
  'tablet-landscape': { label: 'Tablet Landscape', width: 1024, height: 768, icon: Tablet },
  'mobile-portrait': { label: 'Mobile Portrait', width: 390, height: 844, icon: Smartphone },
  'mobile-landscape': { label: 'Mobile Landscape', width: 844, height: 390, icon: Smartphone },
};

export interface LiveWebsitePreviewProps {
  liveUrl?: string;
  title: string;
  fallbackImage?: string;
  screenshots?: string[];
  deviceScreenshots?: Partial<Record<PreviewDeviceKey, string[]>>;
  previewSettings?: {
    enabled?: boolean;
    defaultDevice?: PreviewDeviceKey;
    showExternalButton?: boolean;
    allowFullscreen?: boolean;
  };
}

export const LiveWebsitePreview: React.FC<LiveWebsitePreviewProps> = ({
  liveUrl,
  title,
  fallbackImage,
  screenshots,
  deviceScreenshots,
  previewSettings = {},
}) => {
  const defaultDev = previewSettings.defaultDevice && DEVICES[previewSettings.defaultDevice] ? previewSettings.defaultDevice : 'desktop';
  const [device, setDevice] = useState<PreviewDeviceKey>(defaultDev);
  const [reloadKey, setReloadKey] = useState(0);
  const [checkingEmbed, setCheckingEmbed] = useState(true);
  const [loading, setLoading] = useState(true);
  const [embedRestricted, setEmbedRestricted] = useState(false);
  const [useFallback, setUseFallback] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [containerWidth, setContainerWidth] = useState(1100);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const hasValidUrl = Boolean(liveUrl && !liveUrl.startsWith('#') && previewSettings.enabled !== false);
  const spec = DEVICES[device];

  const activeShots = React.useMemo(() => {
    const devSpecific = deviceScreenshots?.[device];
    const base = devSpecific && devSpecific.length > 0 ? devSpecific : screenshots || [];
    const list = base.length > 0 ? base : fallbackImage ? [fallbackImage] : [];
    return Array.from(new Set(list.filter(Boolean)));
  }, [device, deviceScreenshots, screenshots, fallbackImage]);

  useEffect(() => {
    setSlideIdx(0);
  }, [device, activeShots.length]);

  useEffect(() => {
    if ((!useFallback && hasValidUrl) || activeShots.length <= 1 || hoverPaused || isFullscreen) return;
    const timer = window.setInterval(() => {
      setSlideIdx((curr) => (curr + 1) % activeShots.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [useFallback, hasValidUrl, activeShots.length, hoverPaused, isFullscreen]);

  useEffect(() => {
    if (!hasValidUrl || !liveUrl) {
      setCheckingEmbed(false);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setCheckingEmbed(true);
    setEmbedRestricted(false);
    setUseFallback(false);
    setLoading(true);
    fetch(`${API_BASE}/api/public/preview-check?url=${encodeURIComponent(liveUrl)}`)
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        setCheckingEmbed(false);
        if (d && d.embeddable === false) {
          setEmbedRestricted(true);
          setUseFallback(true);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setCheckingEmbed(false);
      });

    const timeoutId = window.setTimeout(() => {
      if (!cancelled) {
        setCheckingEmbed(false);
        setLoading(false);
      }
    }, 9000);

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, [liveUrl, reloadKey, hasValidUrl]);

  useEffect(() => {
    const updateSize = () => {
      if (stageRef.current) {
        setContainerWidth(Math.max(260, stageRef.current.clientWidth - 32));
      }
    };
    updateSize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateSize) : null;
    if (ro && stageRef.current) ro.observe(stageRef.current);
    window.addEventListener('resize', updateSize);
    return () => {
      window.removeEventListener('resize', updateSize);
      ro?.disconnect();
    };
  }, [isFullscreen]);

  const maxStageHeight = isFullscreen && typeof window !== 'undefined' ? Math.max(420, window.innerHeight - 170) : 600;
  const scale = Math.min(1, containerWidth / spec.width, maxStageHeight / spec.height);
  const scaledWidth = Math.round(spec.width * scale);
  const scaledHeight = Math.round(spec.height * scale);

  const toggleFullscreen = () => {
    if (!wrapperRef.current) return;
    if (!document.fullscreenElement) {
      wrapperRef.current.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  return (
    <div
      ref={wrapperRef}
      className="rounded-2xl border border-[#00A99D]/25 bg-[#071415] text-white overflow-hidden shadow-xl"
    >
      {/* Controls Toolbar */}
      <div className="p-3 sm:p-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-[#040C0D]">
        <div className="flex flex-wrap items-center gap-1.5">
          {(Object.keys(DEVICES) as PreviewDeviceKey[]).map((key) => {
            const d = DEVICES[key];
            const Icon = d.icon;
            const active = device === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setDevice(key)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#087F7B] text-white'
                    : 'bg-[#0E1D1E] text-[#9FAEAD] hover:text-white border border-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{d.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {hasValidUrl && !embedRestricted && (
            <>
              <button
                type="button"
                onClick={() => {
                  setUseFallback(false);
                  setLoading(true);
                  setReloadKey((k) => k + 1);
                }}
                title="Refresh preview"
                className="p-1.5 rounded-lg bg-[#0E1D1E] border border-white/10 text-[#9FAEAD] hover:text-white"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setUseFallback((f) => !f)}
                className="px-2.5 py-1.5 rounded-lg bg-[#0E1D1E] border border-white/10 text-xs text-[#95F2ED] hover:border-[#00A99D]"
              >
                {useFallback ? 'Live View' : 'Screenshot View'}
              </button>
            </>
          )}
          {(device.includes('tablet') || device.includes('mobile')) && (
            <button
              type="button"
              onClick={() => {
                if (device === 'tablet-portrait') setDevice('tablet-landscape');
                else if (device === 'tablet-landscape') setDevice('tablet-portrait');
                else if (device === 'mobile-portrait') setDevice('mobile-landscape');
                else if (device === 'mobile-landscape') setDevice('mobile-portrait');
              }}
              title="Switch orientation"
              className="px-2 py-1.5 rounded-lg bg-[#0E1D1E] border border-white/10 text-xs text-[#9FAEAD] hover:text-white"
            >
              Rotate
            </button>
          )}
          {previewSettings.allowFullscreen !== false && (
            <button
              type="button"
              onClick={toggleFullscreen}
              title="Toggle fullscreen"
              className="p-1.5 rounded-lg bg-[#0E1D1E] border border-white/10 text-[#9FAEAD] hover:text-white"
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          )}
          {hasValidUrl && previewSettings.showExternalButton !== false && (
            <a
              href={sanitizeUrl(liveUrl)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#087F7B] hover:bg-[#00A99D] text-white text-xs font-semibold"
            >
              Open Live Website <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* URL & Viewport Telemetry Bar */}
      <div className="px-4 py-2 bg-[#071415] border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#9FAEAD]">
        <span className="truncate">
          {hasValidUrl ? liveUrl : 'Deployment URL pending — preview unavailable'}
        </span>
        <span className="text-[#00A99D]">
          {spec.label} · {spec.width} × {spec.height}px ({Math.round(scale * 100)}%)
        </span>
      </div>

      {/* Preview Stage (Standard Browser Cursor — Zero Custom Cursor Overlay) */}
      <div ref={stageRef} className="p-4 bg-[#040C0D] flex flex-col items-center justify-center min-h-[360px]">
        {hasValidUrl && checkingEmbed ? (
          <div className="py-20 flex flex-col items-center justify-center gap-2 text-xs font-mono text-[#95F2ED]">
            <RotateCw className="w-5 h-5 animate-spin text-[#00A99D]" />
            <span>Verifying live embed headers for {spec.label}...</span>
          </div>
        ) : hasValidUrl && !useFallback ? (
          <div
            style={{ width: scaledWidth, height: scaledHeight }}
            className="relative rounded-xl overflow-hidden border border-[#00A99D]/30 bg-white shadow-2xl mx-auto"
          >
            {loading && (
              <div className="absolute inset-0 z-10 bg-[#040C0D]/90 flex flex-col items-center justify-center gap-2 text-xs font-mono text-[#95F2ED]">
                <RotateCw className="w-5 h-5 animate-spin text-[#00A99D]" />
                <span>Loading live {spec.label} preview...</span>
              </div>
            )}
            <iframe
              key={`${liveUrl}-${reloadKey}`}
              src={sanitizeUrl(liveUrl)}
              title={`${title} — Live ${spec.label} Preview`}
              onLoad={() => setLoading(false)}
              onError={() => {
                setLoading(false);
                setUseFallback(true);
              }}
              style={{
                width: spec.width,
                height: spec.height,
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
              }}
              className="border-0 bg-white"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            />
          </div>
        ) : (
          <div
            className="w-full flex flex-col items-center justify-center gap-3.5"
            onMouseEnter={() => setHoverPaused(true)}
            onMouseLeave={() => setHoverPaused(false)}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0E1D1E] border border-[#00A99D]/30 text-[11px] font-mono text-[#95F2ED]">
              Website Preview · {spec.label}
            </div>

            <div
              style={{ width: scaledWidth, height: scaledHeight }}
              className="relative rounded-xl overflow-hidden border border-[#00A99D]/30 bg-[#071415] shadow-2xl mx-auto flex items-center justify-center p-2"
            >
              {activeShots[slideIdx] ? (
                <img
                  key={activeShots[slideIdx]}
                  src={activeShots[slideIdx]}
                  alt={`${title} — ${spec.label} Website Preview`}
                  className="w-full h-full object-contain transition-opacity duration-500"
                />
              ) : (
                <span className="text-xs font-mono text-[#9FAEAD]">Preview screenshot unavailable</span>
              )}
            </div>

            {activeShots.length > 1 && (
              <div className="flex items-center justify-center gap-2" role="tablist" aria-label="Website preview slides">
                {activeShots.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    role="tab"
                    aria-selected={i === slideIdx}
                    onClick={() => setSlideIdx(i)}
                    aria-label={`Preview slide ${i + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      i === slideIdx ? 'w-6 bg-[#00A99D]' : 'w-2 bg-white/25 hover:bg-[#00A99D]/70'
                    }`}
                  />
                ))}
              </div>
            )}

            {hasValidUrl && previewSettings.showExternalButton !== false && (
              <a
                href={sanitizeUrl(liveUrl)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#087F7B] hover:bg-[#00A99D] text-white text-xs font-semibold transition-colors"
              >
                Open Live Website <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
