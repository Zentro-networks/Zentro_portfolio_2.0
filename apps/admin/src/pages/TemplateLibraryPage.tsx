import React, { useMemo, useState } from 'react';
import { Eye, Layers, Monitor, Search, Smartphone, Star, Tablet, X } from 'lucide-react';
import { COMPONENT_TEMPLATES, TEMPLATE_CATEGORIES, type TemplateVariation } from '@zentro/templates';
import { ComponentRenderer } from '@zentro/renderer';
import { apiFetch } from '../lib/api';
import { useFeedback } from '../components/FeedbackContext';
import { ScaledViewportFrame } from '../components/ScaledViewportFrame';

function TemplateThumbnail({ tpl }: { tpl: TemplateVariation }) {
  const isDark = tpl.defaultTheme === 'dark';
  const isTeal = tpl.defaultTheme === 'teal';
  const bg = isDark ? '#040C0D' : isTeal ? '#003735' : '#F4F7F3';
  const cardBg = isDark ? '#071415' : isTeal ? '#087F7B' : '#FFFFFF';
  const fg = isDark || isTeal ? '#FFFFFF' : '#172524';
  const muted = isDark || isTeal ? '#9FAEAD' : '#526160';
  const accent = '#00A99D';
  const cat = tpl.category;

  if (cat === 'flowcharts' || cat === 'process-workflow') {
    return (
      <svg viewBox="0 0 160 72" className="w-full h-24 rounded-lg border border-[#D6E6E4]" style={{ background: bg }} aria-hidden="true">
        <rect x="10" y="24" width="34" height="24" rx="5" fill="#087F7B" />
        <line x1="44" y1="36" x2="62" y2="36" stroke={accent} strokeWidth="2" />
        <rect x="62" y="24" width="36" height="24" rx="5" fill={cardBg} stroke={accent} strokeWidth="1.5" />
        <line x1="98" y1="36" x2="116" y2="36" stroke={accent} strokeWidth="2" />
        <rect x="116" y="24" width="34" height="24" rx="5" fill="#087F7B" />
      </svg>
    );
  }
  if (cat === 'hero-sections') {
    return (
      <svg viewBox="0 0 160 72" className="w-full h-24 rounded-lg border border-[#D6E6E4]" style={{ background: bg }} aria-hidden="true">
        <rect x="10" y="14" width="36" height="5" rx="2" fill={accent} />
        <rect x="10" y="24" width="66" height="8" rx="2" fill={fg} />
        <rect x="10" y="36" width="58" height="4" rx="2" fill={muted} />
        <rect x="10" y="47" width="30" height="10" rx="3" fill="#087F7B" />
        <rect x="92" y="14" width="58" height="44" rx="6" fill={cardBg} stroke={accent} strokeOpacity="0.45" />
      </svg>
    );
  }
  if (cat === 'metrics-kpi' || cat === 'stats-analytics') {
    return (
      <svg viewBox="0 0 160 72" className="w-full h-24 rounded-lg border border-[#D6E6E4]" style={{ background: bg }} aria-hidden="true">
        {[10, 48, 86, 124].map((x, i) => (
          <g key={i}>
            <rect x={x} y="16" width="28" height="40" rx="5" fill={cardBg} stroke={accent} strokeOpacity="0.4" />
            <rect x={x + 5} y="25" width="18" height="8" rx="2" fill={accent} />
            <rect x={x + 5} y="38" width="16" height="4" rx="1.5" fill={muted} />
          </g>
        ))}
      </svg>
    );
  }
  if (cat === 'comparison-tables' || cat === 'pricing-tables') {
    return (
      <svg viewBox="0 0 160 72" className="w-full h-24 rounded-lg border border-[#D6E6E4]" style={{ background: bg }} aria-hidden="true">
        {[12, 60, 108].map((x, i) => (
          <g key={i}>
            <rect x={x} y="10" width="40" height="52" rx="5" fill={cardBg} stroke={i === 1 ? accent : '#526160'} strokeWidth={i === 1 ? 1.5 : 0.8} />
            <rect x={x + 7} y="17" width="26" height="5" rx="2" fill={accent} />
            <rect x={x + 7} y="27" width="20" height="7" rx="2" fill={fg} />
            <rect x={x + 7} y="40" width="26" height="3" rx="1" fill={muted} />
            <rect x={x + 7} y="47" width="22" height="3" rx="1" fill={muted} />
          </g>
        ))}
      </svg>
    );
  }
  if (cat === 'faq-accordions' || cat === 'interactive-tabs') {
    return (
      <svg viewBox="0 0 160 72" className="w-full h-24 rounded-lg border border-[#D6E6E4]" style={{ background: bg }} aria-hidden="true">
        {[12, 30, 48].map((y, i) => (
          <g key={i}>
            <rect x="14" y={y} width="132" height="13" rx="4" fill={cardBg} stroke={accent} strokeOpacity="0.35" />
            <rect x="20" y={y + 4.5} width="72" height="4" rx="1.5" fill={fg} />
            <circle cx="136" cy={y + 6.5} r="2.5" fill={accent} />
          </g>
        ))}
      </svg>
    );
  }
  if (cat === 'three-d-sections' || cat === 'animation-presets') {
    return (
      <svg viewBox="0 0 160 72" className="w-full h-24 rounded-lg border border-[#D6E6E4]" style={{ background: bg }} aria-hidden="true">
        <polygon points="80,10 110,26 110,48 80,62 50,48 50,26" fill={cardBg} stroke={accent} strokeWidth="1.5" />
        <line x1="80" y1="10" x2="80" y2="36" stroke={accent} strokeOpacity="0.6" />
        <line x1="80" y1="36" x2="110" y2="26" stroke={accent} strokeOpacity="0.6" />
        <line x1="80" y1="36" x2="50" y2="26" stroke={accent} strokeOpacity="0.6" />
      </svg>
    );
  }
  if (cat === 'contact-forms' || cat === 'newsletter-enquiry') {
    return (
      <svg viewBox="0 0 160 72" className="w-full h-24 rounded-lg border border-[#D6E6E4]" style={{ background: bg }} aria-hidden="true">
        <rect x="24" y="10" width="112" height="52" rx="6" fill={cardBg} stroke={accent} strokeOpacity="0.35" />
        <rect x="34" y="18" width="44" height="8" rx="2" fill={bg} stroke={muted} strokeOpacity="0.4" />
        <rect x="82" y="18" width="44" height="8" rx="2" fill={bg} stroke={muted} strokeOpacity="0.4" />
        <rect x="34" y="30" width="92" height="12" rx="2" fill={bg} stroke={muted} strokeOpacity="0.4" />
        <rect x="34" y="46" width="38" height="9" rx="3" fill="#087F7B" />
      </svg>
    );
  }
  if (cat === 'navigation-headers' || cat === 'footers') {
    return (
      <svg viewBox="0 0 160 72" className="w-full h-24 rounded-lg border border-[#D6E6E4]" style={{ background: bg }} aria-hidden="true">
        <rect x="10" y={cat === 'footers' ? 32 : 12} width="140" height="26" rx="4" fill={cardBg} stroke={accent} strokeOpacity="0.35" />
        <rect x="18" y={cat === 'footers' ? 40 : 21} width="26" height="8" rx="2" fill={accent} />
        <rect x="64" y={cat === 'footers' ? 42 : 23} width="18" height="4" rx="1" fill={fg} />
        <rect x="88" y={cat === 'footers' ? 42 : 23} width="18" height="4" rx="1" fill={fg} />
        <rect x="114" y={cat === 'footers' ? 40 : 20} width="28" height="9" rx="3" fill="#087F7B" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 160 72" className="w-full h-24 rounded-lg border border-[#D6E6E4]" style={{ background: bg }} aria-hidden="true">
      {[10, 58, 106].map((x, i) => (
        <g key={i}>
          <rect x={x} y="12" width="44" height="48" rx="5" fill={cardBg} stroke={accent} strokeOpacity="0.35" />
          <rect x={x + 6} y="18" width="32" height="14" rx="3" fill={accent} fillOpacity="0.22" />
          <rect x={x + 6} y="37" width="28" height="4" rx="1.5" fill={fg} />
          <rect x={x + 6} y="45" width="22" height="3" rx="1.5" fill={muted} />
        </g>
      ))}
    </svg>
  );
}

export const TemplateLibraryPage: React.FC = () => {
  const toast = useFeedback();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [savedMsg, setSavedMsg] = useState('');
  const [previewTpl, setPreviewTpl] = useState<TemplateVariation | null>(null);
  const [previewVp, setPreviewVp] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COMPONENT_TEMPLATES.filter((t) => {
      const catOk = selectedCategory === 'all' || t.category === selectedCategory;
      const qOk =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.categoryLabel.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [selectedCategory, query]);

  const toggleFav = (id: string) => {
    setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  };

  const saveAsCustomTemplate = async (tpl: any) => {
    try {
      await apiFetch('/api/admin/templates', {
        method: 'POST',
        body: JSON.stringify({
          name: `${tpl.name} (Custom Copy)`,
          category: tpl.category,
          scope: 'component',
          config: tpl,
        }),
      });
      setSavedMsg(`Saved "${tpl.name}" to Custom Templates.`);
      toast.success('Template Saved', `"${tpl.name}" added to My Saved Components.`);
    } catch (err: any) {
      toast.error('Save Failed', err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Component Template Library</h1>
          <p className="text-sm text-[#526160]">
            {COMPONENT_TEMPLATES.length} verified variations across {TEMPLATE_CATEGORIES.length} categories with live preview
          </p>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 text-[#778581] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 148 templates..."
            className="pl-9 pr-3 py-2 rounded-lg bg-white border border-[#D6E6E4] text-xs"
          />
        </div>
      </div>

      {savedMsg && <div className="p-3 rounded-lg bg-[#E6F6EC] text-[#006E2D] text-xs font-semibold">{savedMsg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-3 space-y-1 bg-white rounded-xl border border-[#D6E6E4] p-3 max-h-[75vh] overflow-y-auto">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold flex justify-between ${
              selectedCategory === 'all' ? 'bg-[#087F7B] text-white' : 'hover:bg-[#F4F7F3]'
            }`}
          >
            <span>All Categories</span>
            <span className="font-mono">{COMPONENT_TEMPLATES.length}</span>
          </button>
          {TEMPLATE_CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => setSelectedCategory(cat.key)}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex justify-between ${
                selectedCategory === cat.key ? 'bg-[#087F7B] text-white' : 'hover:bg-[#F4F7F3]'
              }`}
            >
              <span className="truncate">{cat.label}</span>
              <span className="font-mono text-[10px]">{cat.expectedCount}</span>
            </button>
          ))}
        </div>

        <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 content-start">
          {filtered.map((tpl) => {
            const isFav = favorites.includes(tpl.id);
            return (
              <div key={tpl.id} className="rounded-xl bg-white border border-[#D6E6E4] p-4 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase text-[#087F7B]">{tpl.categoryLabel}</span>
                    <button type="button" onClick={() => toggleFav(tpl.id)} aria-label="Favorite template">
                      <Star className={`w-4 h-4 ${isFav ? 'fill-amber-400 text-amber-400' : 'text-[#778581]'}`} />
                    </button>
                  </div>
                  <TemplateThumbnail tpl={tpl} />
                  <div className="font-bold text-sm flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[#087F7B]" />
                    <span>{tpl.name}</span>
                  </div>
                  <p className="text-xs text-[#526160]">{tpl.description}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#EEF2EE]">
                  <button
                    type="button"
                    onClick={() => setPreviewTpl(tpl)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#172524] hover:text-[#087F7B]"
                  >
                    <Eye className="w-3.5 h-3.5" /> Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => saveAsCustomTemplate(tpl)}
                    className="text-xs font-semibold text-[#087F7B] hover:underline"
                  >
                    Use / Save Template
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {previewTpl && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="p-4 border-b border-[#D6E6E4] flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-mono uppercase text-[#087F7B]">{previewTpl.categoryLabel}</span>
                <h3 className="font-bold text-base">{previewTpl.name}</h3>
              </div>
              <div className="flex items-center gap-2">
                {([
                  ['desktop', Monitor, 'Desktop'],
                  ['tablet', Tablet, 'Tablet'],
                  ['mobile', Smartphone, 'Mobile'],
                ] as const).map(([vp, Icon, lbl]) => (
                  <button
                    key={vp}
                    type="button"
                    onClick={() => setPreviewVp(vp)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold ${
                      previewVp === vp ? 'bg-[#087F7B] text-white' : 'bg-[#F4F7F3] text-[#526160]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" /> {lbl}
                  </button>
                ))}
                <button type="button" onClick={() => setPreviewTpl(null)} className="p-1.5 rounded hover:bg-[#F4F7F3]"><X className="w-5 h-5" /></button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 bg-[#0E1D1E]">
              <ScaledViewportFrame
                targetWidth={previewVp === 'mobile' ? 390 : previewVp === 'tablet' ? 768 : 1280}
                maxHeight={560}
                label={`${previewTpl.name} · ${previewVp.toUpperCase()}`}
              >
                <ComponentRenderer
                  viewport={previewVp}
                  component={{
                    id: 'tpl_preview',
                    category: previewTpl.category,
                    templateId: previewTpl.id,
                    name: previewTpl.name,
                    visible: true,
                    locked: false,
                    props: previewTpl.defaultProps,
                    style: { theme: previewTpl.defaultTheme, borderRadius: 'md', paddingY: 'lg', shadow: 'sm' },
                    animation: { preset: 'none', durationMs: 300, delayMs: 0, easing: 'ease', direction: 'up', trigger: 'onLoad', intensity: 50, repeat: false, staggerIntervalMs: 80, reducedMotionFallback: 'fade' },
                    threeD: { enabled: false, sceneType: 'device-mockup', deviceFrame: 'laptop', autoRotate: false, rotationSpeed: 0.5, floatingEffect: false, cursorInteraction: false, lightingIntensity: 1, backgroundColor: '#040C0D', mobileEnabled: false },
                    responsive: {},
                  }}
                />
              </ScaledViewportFrame>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
