import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Film,
  Languages,
  Loader2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatDuration } from '@zentro/utilities';
import { trackEvent } from '../lib/api';

export interface DemoChapter {
  id: string;
  chapter_key?: string;
  language?: string;
  title: string;
  description?: string;
  timestamp_seconds: number;
  end_seconds?: number | null;
  thumbnail_url?: string;
  role_key?: string;
  module_key?: string;
  sort_order?: number;
}

export interface VideoSourceEntry {
  url: string;
  durationSeconds?: number;
  label?: string;
}

export interface DemoRecord {
  id: string;
  title: string;
  description?: string;
  video_url?: string;
  videoSources?: Record<string, VideoSourceEntry>;
  thumbnail_url?: string;
  captions_url?: string;
  duration_seconds?: number;
  chapters?: DemoChapter[];
}

const LANG_LABELS: Record<string, string> = {
  ta: 'தமிழ்',
  en: 'English',
};

export const BilingualDemoPlayer: React.FC<{
  product: any;
  demo: DemoRecord;
  compact?: boolean;
  initialRoleFilter?: string;
  initialModuleFilter?: string;
}> = ({ product, demo, compact = false, initialRoleFilter = 'all', initialModuleFilter = 'all' }) => {
  const availableLangs = useMemo(() => {
    const keys = Object.keys(demo?.videoSources || {}).filter((k) => Boolean(demo.videoSources?.[k]?.url));
    if (keys.length === 0 && demo?.video_url) return ['en'];
    // Order தமிழ் | English prominently
    const ordered: string[] = [];
    if (keys.includes('ta')) ordered.push('ta');
    if (keys.includes('en')) ordered.push('en');
    for (const k of keys) {
      if (!ordered.includes(k)) ordered.push(k);
    }
    return ordered.length > 0 ? ordered : ['en'];
  }, [demo]);

  const [lang, setLang] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('zentro_demo_lang');
      if (saved && availableLangs.includes(saved)) return saved;
    } catch {}
    return availableLangs.includes('en') ? 'en' : availableLangs[0] || 'en';
  });

  useEffect(() => {
    if (!availableLangs.includes(lang)) {
      setLang(availableLangs.includes('en') ? 'en' : availableLangs[0] || 'en');
    }
  }, [availableLangs, lang]);

  const activeSource = useMemo(() => {
    const fromMap = demo?.videoSources?.[lang];
    if (fromMap?.url) return fromMap;
    if (demo?.video_url) return { url: demo.video_url, durationSeconds: demo.duration_seconds || 0, label: 'English' };
    return null;
  }, [demo, lang]);

  const chaptersForLang = useMemo(() => {
    const all = demo?.chapters || [];
    const matching = all.filter((c) => (c.language || 'en') === lang);
    const list = matching.length > 0 ? matching : all;
    return list
      .slice()
      .sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0) || (a.timestamp_seconds || 0) - (b.timestamp_seconds || 0));
  }, [demo?.chapters, lang]);

  const [roleFilter, setRoleFilter] = useState<string>(initialRoleFilter);
  const [moduleFilter, setModuleFilter] = useState<string>(initialModuleFilter);

  useEffect(() => {
    setRoleFilter(initialRoleFilter);
  }, [initialRoleFilter]);

  useEffect(() => {
    setModuleFilter(initialModuleFilter);
  }, [initialModuleFilter]);

  const filteredChapters = useMemo(() => {
    return chaptersForLang.filter((c) => {
      const rOk = roleFilter === 'all' || c.role_key === roleFilter;
      const mOk = moduleFilter === 'all' || c.module_key === moduleFilter;
      return rOk && mOk;
    });
  }, [chaptersForLang, roleFilter, moduleFilter]);

  const rolesInChapters = useMemo(
    () => Array.from(new Set(chaptersForLang.map((c) => c.role_key).filter(Boolean))) as string[],
    [chaptersForLang]
  );
  const modulesInChapters = useMemo(
    () => Array.from(new Set(chaptersForLang.map((c) => c.module_key).filter(Boolean))) as string[],
    [chaptersForLang]
  );

  const videoRef = useRef<HTMLVideoElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pendingSwitchRef = useRef<{ seekTime: number; shouldPlay: boolean; speed: number; volume: number; muted: boolean } | null>(null);

  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.9);
  const [speed, setSpeed] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(activeSource?.durationSeconds || demo?.duration_seconds || 90);
  const [buffering, setBuffering] = useState(false);
  const [videoError, setVideoError] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [chaptersExpanded, setChaptersExpanded] = useState(true);
  const [retrySeed, setRetrySeed] = useState(0);

  useEffect(() => {
    setRoleFilter('all');
    setModuleFilter('all');
    setCurrentTime(0);
    setPlaying(false);
    setVideoError('');
    setDuration(activeSource?.durationSeconds || demo?.duration_seconds || 90);
  }, [demo?.id]);

  const getChapterEnd = (list: DemoChapter[], idx: number, totalDur: number) => {
    const ch = list[idx];
    if (!ch) return totalDur;
    if (ch.end_seconds && ch.end_seconds > ch.timestamp_seconds) return ch.end_seconds;
    const next = list[idx + 1];
    return next ? next.timestamp_seconds : Math.max(totalDur, ch.timestamp_seconds + 1);
  };

  const activeChapterIdx = useMemo(() => {
    if (chaptersForLang.length === 0) return -1;
    let found = 0;
    for (let i = 0; i < chaptersForLang.length; i++) {
      if (currentTime >= chaptersForLang[i].timestamp_seconds - 0.3) found = i;
    }
    return found;
  }, [chaptersForLang, currentTime]);

  const activeChapter = activeChapterIdx >= 0 ? chaptersForLang[activeChapterIdx] : null;
  const activeChapterEnd = activeChapterIdx >= 0 ? getChapterEnd(chaptersForLang, activeChapterIdx, duration) : duration;
  const activeChapterProgress =
    activeChapter && activeChapterEnd > activeChapter.timestamp_seconds
      ? Math.min(100, Math.max(0, ((currentTime - activeChapter.timestamp_seconds) / (activeChapterEnd - activeChapter.timestamp_seconds)) * 100))
      : 0;

  const switchLanguage = (nextLang: string) => {
    if (nextLang === lang || !availableLangs.includes(nextLang)) return;
    try {
      localStorage.setItem('zentro_demo_lang', nextLang);
    } catch {}

    const prevList = chaptersForLang;
    const currIdx = activeChapterIdx >= 0 ? activeChapterIdx : 0;
    const currCh = prevList[currIdx];
    const currEnd = currCh ? getChapterEnd(prevList, currIdx, duration) : duration;
    const ratio =
      currCh && currEnd > currCh.timestamp_seconds
        ? Math.min(0.98, Math.max(0, (currentTime - currCh.timestamp_seconds) / (currEnd - currCh.timestamp_seconds)))
        : duration > 0
        ? currentTime / duration
        : 0;

    const nextAll = (demo?.chapters || []).filter((c) => (c.language || 'en') === nextLang);
    const nextSorted = nextAll
      .slice()
      .sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0) || (a.timestamp_seconds || 0) - (b.timestamp_seconds || 0));

    let targetTime = 0;
    const targetCh =
      (currCh?.chapter_key ? nextSorted.find((c) => c.chapter_key === currCh.chapter_key) : undefined) ||
      nextSorted[Math.min(currIdx, Math.max(0, nextSorted.length - 1))];

    if (targetCh) {
      const idxInNext = nextSorted.indexOf(targetCh);
      const nextDur = demo?.videoSources?.[nextLang]?.durationSeconds || duration;
      const tEnd = getChapterEnd(nextSorted, idxInNext, nextDur);
      targetTime = Math.round(targetCh.timestamp_seconds + ratio * Math.max(0, tEnd - targetCh.timestamp_seconds));
    } else {
      const nextDur = demo?.videoSources?.[nextLang]?.durationSeconds || duration;
      targetTime = Math.round(ratio * nextDur);
    }

    const wasPlaying = videoRef.current ? !videoRef.current.paused : playing;
    pendingSwitchRef.current = {
      seekTime: targetTime,
      shouldPlay: wasPlaying,
      speed,
      volume,
      muted,
    };
    setVideoError('');
    setBuffering(true);
    setLang(nextLang);
    setCurrentTime(targetTime);
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v || !activeSource?.url) return;
    if (v.paused) {
      v.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const seekTo = (sec: number, autoPlay = false) => {
    const clamped = Math.max(0, Math.min(duration || 9999, sec));
    setCurrentTime(clamped);
    const v = videoRef.current;
    if (v) {
      v.currentTime = clamped;
      if (autoPlay && v.paused) {
        v.play().then(() => setPlaying(true)).catch(() => {});
      }
    }
  };

  const changeSpeed = () => {
    const speeds = [0.75, 1, 1.25, 1.5, 2];
    const next = speeds[(speeds.indexOf(speed) + 1) % speeds.length];
    setSpeed(next);
    if (videoRef.current) videoRef.current.playbackRate = next;
  };

  const toggleFullscreen = () => {
    if (!stageRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    } else {
      stageRef.current.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    }
  };

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    const hasVideo = Boolean(activeSource?.url);

  return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const applyPendingSwitch = (v: HTMLVideoElement) => {
    if (!pendingSwitchRef.current) return;
    const p = pendingSwitchRef.current;
    pendingSwitchRef.current = null;
    const target = Math.min(p.seekTime, Math.max(0, (v.duration || p.seekTime) - 0.5));
    try {
      v.currentTime = target;
      setCurrentTime(target);
    } catch {}
    v.playbackRate = p.speed;
    v.volume = p.volume;
    v.muted = p.muted;
    if (p.shouldPlay) {
      v.play().then(() => setPlaying(true)).catch(() => {});
    }
  };

  const hasVideo = Boolean(activeSource?.url);

  return (
    <div ref={stageRef} className="rounded-2xl bg-[#071415] border border-[#00A99D]/30 overflow-hidden shadow-2xl">
      {/* Top Language & Chapter Header Bar */}
      <div className="px-4 py-3 bg-[#040C0D] border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#00A99D]">
            {product?.name} · Interactive Video Walkthrough
          </div>
          <h2 className="text-sm sm:text-base font-bold text-white truncate">{demo?.title}</h2>
        </div>

        {/* தமிழ் | English Language Switcher */}
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono text-[#9FAEAD]">
            <Languages className="w-3.5 h-3.5 text-[#00A99D]" /> Audio:
          </span>
          <div className="inline-flex rounded-lg bg-[#0E1D1E] p-1 border border-[#00A99D]/30" role="group" aria-label="Video Language Selector">
            {availableLangs.map((code) => {
              const active = lang === code;
              const lbl = demo?.videoSources?.[code]?.label || LANG_LABELS[code] || code.toUpperCase();
              const hasVideo = Boolean(activeSource?.url);

  return (
                <button
                  key={code}
                  type="button"
                  onClick={() => switchLanguage(code)}
                  aria-pressed={active}
                  className={`px-3 py-1 rounded-md text-xs font-bold transition-colors ${
                    active ? 'bg-[#00A99D] text-[#040C0D]' : 'text-[#9FAEAD] hover:text-white'
                  }`}
                >
                  {lbl}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Split Grid: Player (left) + Chapters (right) */}
      <div className={`grid grid-cols-1 ${compact ? 'lg:grid-cols-12' : 'lg:grid-cols-12'}`}>
        {/* Video Stage + Controls */}
        <div className="lg:col-span-8 flex flex-col bg-black">
          <div className="relative aspect-video w-full bg-black flex items-center justify-center overflow-hidden">
            {hasVideo && !videoError ? (
              <video
                ref={videoRef}
                key={`${demo.id}-${lang}-${retrySeed}`}
                src={activeSource!.url}
                poster={activeChapter?.thumbnail_url || demo.thumbnail_url || product?.heroImage}
                preload="metadata"
                playsInline
                muted={muted}
                onLoadStart={() => setBuffering(true)}
                onWaiting={() => setBuffering(true)}
                onCanPlay={(e) => {
                  applyPendingSwitch(e.currentTarget);
                  setBuffering(false);
                }}
                onPlaying={() => {
                  setBuffering(false);
                  setPlaying(true);
                }}
                onPause={() => setPlaying(false)}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => {
                  const v = e.currentTarget;
                  setDuration(v.duration || activeSource?.durationSeconds || 90);
                  v.playbackRate = speed;
                  v.volume = volume;
                  v.muted = muted;
                  applyPendingSwitch(v);
                  setBuffering(false);
                }}
                onError={() => {
                  setBuffering(false);
                  setVideoError('Unable to stream demonstration video. Please check connection and retry.');
                }}
                onEnded={() => {
                  setPlaying(false);
                  trackEvent('demo_complete', '/demo-theatre', product?.slug);
                }}
                onClick={togglePlay}
                className="w-full h-full object-contain bg-black cursor-pointer"
              >
                {demo.captions_url && <track kind="captions" src={demo.captions_url} />}
              </video>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-3 bg-[#040C0D]">
                {videoError ? (
                  <>
                    <AlertCircle className="w-8 h-8 text-amber-400" />
                    <p className="text-xs text-[#9FAEAD] max-w-md">{videoError}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setVideoError('');
                        setRetrySeed((s) => s + 1);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#087F7B] text-white text-xs font-semibold"
                    >
                      <RotateCw className="w-3.5 h-3.5" /> Retry Video
                    </button>
                  </>
                ) : (
                  <>
                    <Film className="w-8 h-8 text-[#00A99D]" />
                    <p className="text-xs text-[#9FAEAD]">No video source configured for this demonstration.</p>
                  </>
                )}
              </div>
            )}

            {buffering && hasVideo && !videoError && (
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center bg-black/35">
                <Loader2 className="w-8 h-8 text-[#00A99D] animate-spin" />
              </div>
            )}
          </div>

          {/* Active Chapter Bar + Controls */}
          <div className="bg-[#071415] border-t border-white/10 p-3.5 space-y-2.5">
            {activeChapter && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="px-2 py-0.5 rounded bg-[#003735] text-[#95F2ED] font-mono text-[10px] shrink-0">
                    CH {String(activeChapterIdx + 1).padStart(2, '0')} / {String(chaptersForLang.length).padStart(2, '0')}
                  </span>
                  <span className="font-bold text-white truncate">{activeChapter.title}</span>
                </div>
                <span className="text-[11px] font-mono text-[#00A99D]">
                  {Math.round(activeChapterProgress)}% chapter progress
                </span>
              </div>
            )}

            {/* Seek Timeline */}
            <input
              type="range"
              min={0}
              max={duration || 90}
              step={0.5}
              value={currentTime}
              onChange={(e) => seekTo(Number(e.target.value))}
              aria-label="Seek demonstration timeline"
              className="w-full accent-[#00A99D] cursor-pointer"
            />

            {/* Controls Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  disabled={!hasVideo}
                  className="p-2 rounded-lg bg-[#087F7B] hover:bg-[#00A99D] text-white disabled:opacity-40"
                  aria-label={playing ? 'Pause' : 'Play'}
                >
                  {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
                {chaptersForLang.length > 1 && (
                  <>
                    <button
                      type="button"
                      disabled={activeChapterIdx <= 0}
                      onClick={() => seekTo(chaptersForLang[Math.max(0, activeChapterIdx - 1)].timestamp_seconds, playing)}
                      aria-label="Previous chapter"
                      className="p-1.5 rounded-lg bg-[#0E1D1E] border border-white/10 text-white/90 hover:border-[#00A99D] disabled:opacity-40"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={activeChapterIdx >= chaptersForLang.length - 1}
                      onClick={() => seekTo(chaptersForLang[Math.min(chaptersForLang.length - 1, activeChapterIdx + 1)].timestamp_seconds, playing)}
                      aria-label="Next chapter"
                      className="p-1.5 rounded-lg bg-[#0E1D1E] border border-white/10 text-white/90 hover:border-[#00A99D] disabled:opacity-40"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const nextMuted = !muted;
                    setMuted(nextMuted);
                    if (videoRef.current) videoRef.current.muted = nextMuted;
                  }}
                  aria-label="Toggle mute"
                  className="p-1.5 rounded hover:bg-white/10 text-white"
                >
                  {muted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={muted ? 0 : volume}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setVolume(val);
                    setMuted(val === 0);
                    if (videoRef.current) {
                      videoRef.current.volume = val;
                      videoRef.current.muted = val === 0;
                    }
                  }}
                  aria-label="Volume"
                  className="w-16 sm:w-20 accent-[#00A99D] hidden sm:inline-block"
                />
                <span className="font-mono tabular-nums text-[#9FAEAD] text-[11px]">
                  {formatDuration(currentTime)} / {formatDuration(duration)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={changeSpeed}
                  className="px-2.5 py-1 rounded bg-white/5 font-mono hover:bg-white/10 text-white"
                >
                  {speed}x
                </button>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                  className="p-1.5 rounded hover:bg-white/10 text-white"
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Adjacent / Collapsible Chapter Navigation */}
        <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-white/10 bg-[#071415] flex flex-col">
          <div className="p-3.5 border-b border-white/10 flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-mono uppercase tracking-wider text-[#00A99D]">
                Chapters ({filteredChapters.length}) · {LANG_LABELS[lang] || lang.toUpperCase()}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setChaptersExpanded((v) => !v)}
              className="lg:hidden inline-flex items-center gap-1 text-xs text-[#95F2ED]"
            >
              {chaptersExpanded ? 'Hide' : 'Show'}
              {chaptersExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          {chaptersExpanded && (
            <>
              {(rolesInChapters.length > 1 || modulesInChapters.length > 1) && (
                <div className="px-3.5 py-2 border-b border-white/10 flex flex-wrap gap-2 text-[11px]">
                  {rolesInChapters.length > 1 && (
                    <select
                      value={roleFilter}
                      onChange={(e) => setRoleFilter(e.target.value)}
                      aria-label="Filter chapters by role"
                      className="px-2 py-1 rounded bg-[#040C0D] border border-white/15 text-[#9FAEAD]"
                    >
                      <option value="all">All Roles</option>
                      {rolesInChapters.map((r) => (
                        <option key={r} value={r}>{r.replace(/_/g, ' ')}</option>
                      ))}
                    </select>
                  )}
                  {modulesInChapters.length > 1 && (
                    <select
                      value={moduleFilter}
                      onChange={(e) => setModuleFilter(e.target.value)}
                      aria-label="Filter chapters by module"
                      className="px-2 py-1 rounded bg-[#040C0D] border border-white/15 text-[#9FAEAD]"
                    >
                      <option value="all">All Modules</option>
                      {modulesInChapters.map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  )}
                </div>
              )}

              <div className="overflow-y-auto max-h-[420px] lg:max-h-[470px] p-2.5 space-y-2">
                {filteredChapters.map((ch, idx) => {
                  const isActive = activeChapter?.id === ch.id;
                  const chEnd = ch.end_seconds || chaptersForLang[chaptersForLang.indexOf(ch) + 1]?.timestamp_seconds || duration;
                  const hasVideo = Boolean(activeSource?.url);

  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => seekTo(ch.timestamp_seconds, true)}
                      className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-start gap-3 ${
                        isActive
                          ? 'bg-[#087F7B]/25 border-[#00A99D] shadow-lg'
                          : 'bg-[#040C0D] border-white/10 hover:border-[#00A99D]/50'
                      }`}
                    >
                      <img
                        src={ch.thumbnail_url || demo.thumbnail_url || product?.heroImage}
                        alt={ch.title}
                        loading="lazy"
                        className="w-20 h-12 rounded-md object-contain bg-black shrink-0 border border-white/10"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-mono text-[#00A99D]">
                            {String(idx + 1).padStart(2, '0')} · {formatDuration(ch.timestamp_seconds)} – {formatDuration(chEnd)}
                          </span>
                        </div>
                        <div className="text-xs font-bold text-white leading-snug mt-0.5">{ch.title}</div>
                        {ch.description && (
                          <p className="text-[11px] text-[#9FAEAD] line-clamp-2 mt-0.5">{ch.description}</p>
                        )}
                      </div>
                    </button>
                  );
                })}
                {filteredChapters.length === 0 && (
                  <p className="text-xs text-[#9FAEAD] text-center py-6">No chapters match this filter.</p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
