import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Film,
  Info,
  Layers,
  Maximize2,
  Monitor,
  Navigation,
  Pause,
  Play,
  ShieldAlert,
  Smartphone,
  Tablet,
  Users,
  Volume2,
  VolumeX,
  ZoomIn,
  Image as ImageIcon,
} from 'lucide-react';
import { DeviceMockupFrame } from '@zentro/three-d';
import { formatDuration, sanitizeUrl } from '@zentro/utilities';
import { trackEvent } from '../lib/api';
import { LiveWebsitePreview } from '../components/LiveWebsitePreview';
import { ScreenshotCarousel } from '../components/ScreenshotCarousel';
import { BilingualDemoPlayer } from '../components/BilingualDemoPlayer';

type TheatreMode =
  | 'cinematic'
  | 'role'
  | 'module'
  | 'guided'
  | 'device'
  | 'screenshot'
  | 'live';

const MODES: Array<{ id: TheatreMode; label: string; icon: React.ComponentType<any> }> = [
  { id: 'cinematic', label: 'Cinematic', icon: Film },
  { id: 'role', label: 'Role Experience', icon: Users },
  { id: 'module', label: 'Module Experience', icon: Layers },
  { id: 'guided', label: 'Guided Walkthrough', icon: Navigation },
  { id: 'device', label: 'Device Switching', icon: Monitor },
  { id: 'screenshot', label: 'Screenshots & Zoom', icon: ImageIcon },
  { id: 'live', label: 'Live Experience', icon: ExternalLink },
];

export const DemoTheatrePage: React.FC<{ bootstrap: any }> = ({ bootstrap }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const products: any[] = bootstrap?.products || [];
  const requestedSlug = searchParams.get('product') || products[0]?.slug || 'zentro-buildmart';
  const product = products.find((p) => p.slug === requestedSlug) || products[0];

  const [mode, setMode] = useState<TheatreMode>('cinematic');
  const [selectedDemoIdx, setSelectedDemoIdx] = useState(0);
  const [selectedRoleIdx, setSelectedRoleIdx] = useState(0);
  const [selectedModuleIdx, setSelectedModuleIdx] = useState(0);
  const [guidedStep, setGuidedStep] = useState(0);
  const [deviceView, setDeviceView] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [zoomed, setZoomed] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState<any>(null);

  // Video player state
  const videoRef = useRef<HTMLVideoElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(90);
  const [captionsOn, setCaptionsOn] = useState(true);

  const demos: any[] = product?.demonstrations || [];
  const currentDemo = demos[selectedDemoIdx] || demos[0];
  const hasRealVideo = Boolean(currentDemo?.video_url);
  const chapters: any[] = currentDemo?.chapters || [];
  const hotspots: any[] = currentDemo?.hotspots || [];
  const roles: any[] = product?.roles || [];
  const modules: any[] = product?.modules || [];
  const workflow: any[] = product?.workflow || [];

  useEffect(() => {
    if (product) trackEvent('demo_start', '/demo-theatre', product.slug);
    setSelectedDemoIdx(0);
    setSelectedRoleIdx(0);
    setSelectedModuleIdx(0);
    setGuidedStep(0);
    setActiveHotspot(null);
  }, [product?.slug]);

  const togglePlay = () => {
    if (hasRealVideo && videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
        setPlaying(true);
      } else {
        videoRef.current.pause();
        setPlaying(false);
      }
    } else {
      setPlaying((v) => !v);
    }
  };

  const seekTo = (sec: number) => {
    setCurrentTime(sec);
    if (hasRealVideo && videoRef.current) {
      videoRef.current.currentTime = sec;
    }
  };

  const changeSpeed = () => {
    const speeds = [0.75, 1, 1.25, 1.5];
    const next = speeds[(speeds.indexOf(speed) + 1) % speeds.length];
    setSpeed(next);
    if (videoRef.current) videoRef.current.playbackRate = next;
  };

  const toggleFullscreen = () => {
    if (!stageRef.current) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else stageRef.current.requestFullscreen?.().catch(() => {});
  };

  if (!product) {
    return (
      <div className="min-h-[60vh] bg-[#040C0D] text-white flex items-center justify-center p-8">
        <p className="text-[#9FAEAD]">Loading Product Demonstration Theatre...</p>
      </div>
    );
  }

  return (
    <div className="bg-[#040C0D] text-white min-h-screen">
      <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-10 space-y-8">
        {/* Header & Product Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#00A99D]/20 pb-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[#00A99D]">
              7-Mode Interactive Showcase
            </p>
            <h1 className="zentro-page-heading mt-1">Product Demonstration Theatre</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {products.map((p) => (
              <button
                key={p.slug}
                type="button"
                onClick={() => setSearchParams({ product: p.slug })}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
                  p.slug === product.slug
                    ? 'bg-[#087F7B] text-white'
                    : 'bg-[#071415] text-[#9FAEAD] border border-[#00A99D]/25 hover:text-white'
                }`}
              >
                {p.name}
              </button>
            ))}
            {product.liveUrl && (
              <a
                href={sanitizeUrl(product.liveUrl)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#00A99D]/40 text-[#95F2ED] hover:bg-[#071415] text-xs font-semibold"
              >
                Open Live Product <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            <Link
              to={`/contact?product=${product.slug}`}
              className="px-3.5 py-2 rounded-lg bg-[#087F7B] hover:bg-[#00A99D] text-white text-xs font-semibold"
            >
              Request Demo
            </Link>
          </div>
        </div>

        {/* 7-Mode Selector */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Theatre Modes">
          {MODES.map((m) => {
            const Icon = m.icon;
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(m.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
                  active
                    ? 'bg-[#00A99D] text-[#040C0D]'
                    : 'bg-[#071415] text-[#9FAEAD] border border-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {m.label}
              </button>
            );
          })}
        </div>

        {/* MODE 1: CINEMATIC (Bilingual Tamil | English Chapter-Based Player) */}
        {mode === 'cinematic' && currentDemo && (
          <div className="space-y-6">
            <BilingualDemoPlayer product={product} demo={currentDemo} />

            {demos.length > 1 && (
              <div className="space-y-2">
                <h3 className="text-xs font-mono uppercase tracking-wider text-[#00A99D]">
                  All {product.name} Demonstrations ({demos.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {demos.map((d: any, idx: number) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setSelectedDemoIdx(idx)}
                      className={`text-left p-3 rounded-xl border transition-all flex items-center gap-3 ${
                        selectedDemoIdx === idx
                          ? 'bg-[#087F7B]/20 border-[#00A99D]'
                          : 'bg-[#071415] border-white/10 hover:border-white/25'
                      }`}
                    >
                      <img
                        src={d.thumbnail_url || product.heroImage}
                        alt={d.title}
                        className="w-14 h-10 rounded object-contain shrink-0 bg-black"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{d.title}</div>
                        <div className="text-[11px] text-[#9FAEAD] truncate">
                          {d.videoSources?.ta?.url ? 'தமிழ் · English' : d.module_key || 'Walkthrough'}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* MODE 2: ROLE EXPERIENCE */}
        {mode === 'role' && (
          <div className="rounded-2xl bg-[#071415] border border-[#00A99D]/25 p-6 space-y-6">
            <div className="flex flex-wrap gap-2">
              {roles.map((r: any, idx: number) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedRoleIdx(idx)}
                  className={`px-4 py-2 rounded-lg text-xs font-bold ${
                    selectedRoleIdx === idx ? 'bg-[#087F7B] text-white' : 'bg-[#040C0D] text-[#9FAEAD]'
                  }`}
                >
                  {r.title}
                </button>
              ))}
            </div>
            {roles[selectedRoleIdx] && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                <div className="space-y-3">
                  <span className="text-xs font-mono text-[#00A99D]">{roles[selectedRoleIdx].badge}</span>
                  <h2 className="text-2xl font-bold">{roles[selectedRoleIdx].title}</h2>
                  <p className="text-sm text-[#95F2ED]">{roles[selectedRoleIdx].subtitle}</p>
                  <p className="text-sm text-[#9FAEAD]">{roles[selectedRoleIdx].description}</p>
                </div>
                <ul className="space-y-2">
                  {(roles[selectedRoleIdx].capabilities || []).map((c: string, i: number) => (
                    <li key={i} className="text-xs bg-[#040C0D] p-3 rounded-lg border border-white/10">
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {currentDemo && (
              <BilingualDemoPlayer
                product={product}
                demo={currentDemo}
                compact
                initialRoleFilter={roles[selectedRoleIdx]?.id || 'all'}
              />
            )}
          </div>
        )}

        {/* MODE 3: MODULE EXPERIENCE */}
        {mode === 'module' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 space-y-2">
              {modules.map((m: any, idx: number) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedModuleIdx(idx)}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-xs font-semibold ${
                    selectedModuleIdx === idx
                      ? 'bg-[#087F7B]/20 border-[#00A99D] text-white'
                      : 'bg-[#071415] border-white/10 text-[#9FAEAD]'
                  }`}
                >
                  {m.name}
                </button>
              ))}
            </div>
            {modules[selectedModuleIdx] && (
              <div className="lg:col-span-8 rounded-2xl bg-[#071415] border border-[#00A99D]/25 p-6 space-y-4">
                <h2 className="text-xl font-bold">{modules[selectedModuleIdx].name}</h2>
                <p className="text-sm text-[#9FAEAD]">{modules[selectedModuleIdx].summary}</p>
                {modules[selectedModuleIdx].previewImage && (
                  <DeviceMockupFrame
                    screenshotUrl={modules[selectedModuleIdx].previewImage}
                    title={modules[selectedModuleIdx].name}
                    device="desktop"
                  />
                )}
                {currentDemo && (
                  <BilingualDemoPlayer
                    product={product}
                    demo={currentDemo}
                    compact
                    initialModuleFilter={modules[selectedModuleIdx]?.id || 'all'}
                  />
                )}
              </div>
            )}
          </div>
        )}

        {/* MODE 4: GUIDED WALKTHROUGH */}
        {mode === 'guided' && workflow.length > 0 && (
          <div className="rounded-2xl bg-[#071415] border border-[#00A99D]/25 p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {workflow.map((w: any, idx: number) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setGuidedStep(idx)}
                    className={`px-2.5 py-1 rounded-md font-mono text-xs transition-colors ${
                      guidedStep === idx
                        ? 'bg-[#087F7B] text-white font-bold'
                        : 'bg-[#040C0D] text-[#9FAEAD] hover:text-white border border-white/10'
                    }`}
                  >
                    {String(w.step || idx + 1).padStart(2, '0')}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={guidedStep === 0}
                  onClick={() => setGuidedStep((s) => Math.max(0, s - 1))}
                  aria-label="Previous walkthrough step"
                  className="p-2 rounded-lg bg-[#040C0D] border border-white/15 disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={guidedStep === workflow.length - 1}
                  onClick={() => setGuidedStep((s) => Math.min(workflow.length - 1, s + 1))}
                  aria-label="Next walkthrough step"
                  className="p-2 rounded-lg bg-[#087F7B] text-white disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-6 space-y-3">
                <span className="font-mono text-xs text-[#00A99D]">
                  STEP {workflow[guidedStep]?.step || guidedStep + 1} OF {String(workflow.length).padStart(2, '0')}
                </span>
                <h2 className="zentro-section-heading">{workflow[guidedStep]?.title}</h2>
                <p className="text-[#9FAEAD] zentro-body">{workflow[guidedStep]?.description}</p>
                {workflow[guidedStep]?.outcome && (
                  <p className="text-sm font-semibold text-[#00A99D]">Outcome: {workflow[guidedStep].outcome}</p>
                )}
              </div>
              <div className="lg:col-span-6">
                <div className="rounded-xl overflow-hidden bg-[#040C0D] border border-white/10 p-2">
                  <img
                    src={
                      modules[guidedStep % Math.max(1, modules.length)]?.previewImage ||
                      currentDemo?.thumbnail_url ||
                      product.heroImage
                    }
                    alt={workflow[guidedStep]?.title || product.name}
                    className="w-full max-h-[360px] object-contain rounded-lg"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MODE 5: DEVICE SWITCHING */}
        {mode === 'device' && (
          <div className="space-y-4">
            {product.liveUrl || product.demoUrl ? (
              <LiveWebsitePreview
                liveUrl={product.liveUrl || product.demoUrl}
                title={product.name}
                fallbackImage={currentDemo?.thumbnail_url || product.heroImage}
                screenshots={[
                  ...(product.heroImage ? [product.heroImage] : []),
                  ...modules.map((m: any) => m.previewImage).filter(Boolean),
                ]}
              />
            ) : (
              <div className="rounded-2xl bg-[#071415] border border-[#00A99D]/25 p-6 space-y-6">
                <div className="flex items-center justify-center gap-3">
                  {[
                    { id: 'desktop', label: 'Desktop', icon: Monitor },
                    { id: 'tablet', label: 'Tablet', icon: Tablet },
                    { id: 'mobile', label: 'Mobile', icon: Smartphone },
                  ].map((d) => {
                    const Icon = d.icon;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setDeviceView(d.id as any)}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold ${
                          deviceView === d.id ? 'bg-[#087F7B] text-white' : 'bg-[#040C0D] text-[#9FAEAD]'
                        }`}
                      >
                        <Icon className="w-4 h-4" /> {d.label}
                      </button>
                    );
                  })}
                </div>
                <DeviceMockupFrame
                  screenshotUrl={currentDemo?.thumbnail_url || product.heroImage}
                  title={`${product.name} · ${deviceView.toUpperCase()}`}
                  device={deviceView}
                />
              </div>
            )}
          </div>
        )}

        {/* MODE 6: SCREENSHOTS & ZOOM */}
        {mode === 'screenshot' && (
          <div className="rounded-2xl bg-[#F4F7F3] text-[#172524] p-5 sm:p-8 border border-[#D6E6E4]">
            <ScreenshotCarousel
              title={`${product.name} — Module Screenshots`}
              shots={[
                ...(product.heroImage ? [{ src: product.heroImage, label: `${product.name} Overview` }] : []),
                ...modules
                  .filter((m) => m.previewImage)
                  .map((m) => ({ src: m.previewImage, label: m.name })),
              ]}
              settings={{ autoplay: true, durationMs: 4000, imageFit: 'contain', showDots: true }}
            />
          </div>
        )}

        {/* MODE 7: LIVE EXPERIENCE */}
        {mode === 'live' && (
          <div className="space-y-5">
            <LiveWebsitePreview
              liveUrl={product.liveUrl || product.demoUrl}
              title={product.name}
              fallbackImage={currentDemo?.thumbnail_url || product.heroImage}
              screenshots={[
                ...(product.heroImage ? [product.heroImage] : []),
                ...modules.map((m: any) => m.previewImage).filter(Boolean),
              ]}
            />
            <div className="rounded-2xl bg-[#071415] border border-[#00A99D]/30 p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3 text-xs text-[#9FAEAD] max-w-2xl">
                <ShieldAlert className="w-5 h-5 text-[#00A99D] shrink-0" />
                <span>
                  Production platforms enforce authentication and frame-ancestor security headers. Launch the live
                  application in a dedicated browser tab or request a guided walkthrough with ZENTRO NETWORKS.
                </span>
              </div>
              <div className="flex flex-wrap gap-3">
                {product.liveUrl && (
                  <a
                    href={sanitizeUrl(product.liveUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#087F7B] hover:bg-[#00A99D] text-white text-xs font-semibold"
                  >
                    Launch {product.name} Live <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                <Link
                  to={`/contact?product=${product.slug}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-white/20 text-white hover:bg-white/5 text-xs font-semibold"
                >
                  Schedule Guided Demo
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
