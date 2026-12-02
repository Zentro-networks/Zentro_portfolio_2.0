import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, ZoomIn, ZoomOut } from 'lucide-react';

export interface ScaledViewportFrameProps {
  targetWidth: number;
  maxHeight?: number;
  label?: string;
  children: React.ReactNode;
}

export const ScaledViewportFrame: React.FC<ScaledViewportFrameProps> = ({
  targetWidth,
  maxHeight = 640,
  label,
  children,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(800);
  const [manualScale, setManualScale] = useState<'fit' | number>('fit');

  useEffect(() => {
    const update = () => {
      if (containerRef.current) {
        setContainerWidth(Math.max(280, containerRef.current.clientWidth - 16));
      }
    };
    update();
    const ro = new ResizeObserver(update);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  const fitScale = Math.min(1, containerWidth / targetWidth);
  const scale = manualScale === 'fit' ? fitScale : manualScale;

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) containerRef.current.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
  };

  return (
    <div ref={containerRef} className="w-full space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#9FAEAD] px-1">
        <span>{label || `${targetWidth}px Viewport`} · {Math.round(scale * 100)}%</span>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setManualScale('fit')} className={`px-2 py-0.5 rounded ${manualScale === 'fit' ? 'bg-[#087F7B] text-white' : 'bg-[#071415] border border-white/15'}`}>
            Fit
          </button>
          <button type="button" onClick={() => setManualScale(1)} className={`px-2 py-0.5 rounded ${manualScale === 1 ? 'bg-[#087F7B] text-white' : 'bg-[#071415] border border-white/15'}`}>
            100%
          </button>
          <button type="button" onClick={() => setManualScale(Math.max(0.25, Number((scale - 0.1).toFixed(2))))} className="p-1 rounded bg-[#071415] border border-white/15" title="Zoom out">
            <ZoomOut className="w-3 h-3" />
          </button>
          <button type="button" onClick={() => setManualScale(Math.min(1.5, Number((scale + 0.1).toFixed(2))))} className="p-1 rounded bg-[#071415] border border-white/15" title="Zoom in">
            <ZoomIn className="w-3 h-3" />
          </button>
          <button type="button" onClick={toggleFullscreen} className="p-1 rounded bg-[#071415] border border-white/15" title="Fullscreen">
            <Maximize2 className="w-3 h-3" />
          </button>
        </div>
      </div>

      <div
        style={{ maxHeight }}
        className="overflow-auto rounded-xl border border-[#00A99D]/30 bg-[#040C0D] p-4 flex justify-center items-start"
      >
        <div
          style={{
            width: Math.round(targetWidth * scale),
            minWidth: Math.round(targetWidth * scale),
          }}
          className="mx-auto shadow-2xl rounded-lg overflow-hidden bg-white"
        >
          <div
            style={{
              width: targetWidth,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
