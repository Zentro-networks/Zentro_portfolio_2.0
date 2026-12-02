import React, { useMemo, useState } from 'react';
import { Eye, Layers, Search, Star, X } from 'lucide-react';
import { COMPONENT_TEMPLATES, TEMPLATE_CATEGORIES, type TemplateVariation } from '@zentro/templates';
import { ComponentRenderer } from '@zentro/renderer';
import { apiFetch } from '../lib/api';

function TemplateThumbnail({ category }: { category: string }) {
  if (category === 'flowcharts' || category === 'process-workflow') {
    return (
      <svg viewBox="0 0 120 56" className="w-full h-16 rounded bg-[#071415] p-1.5" aria-hidden="true">
        <rect x="8" y="18" width="26" height="20" rx="4" fill="#087F7B" />
        <line x1="34" y1="28" x2="46" y2="28" stroke="#00A99D" strokeWidth="2" />
        <rect x="46" y="18" width="26" height="20" rx="4" fill="#0E1D1E" stroke="#00A99D" />
        <line x1="72" y1="28" x2="84" y2="28" stroke="#00A99D" strokeWidth="2" />
        <rect x="84" y="18" width="28" height="20" rx="4" fill="#087F7B" />
      </svg>
    );
  }
  if (category === 'cards' || category === 'project-showcases' || category === 'product-showcases') {
    return (
      <svg viewBox="0 0 120 56" className="w-full h-16 rounded bg-[#F4F7F3] border border-[#D6E6E4] p-1.5" aria-hidden="true">
        <rect x="6" y="8" width="32" height="40" rx="4" fill="#FFFFFF" stroke="#087F7B" />
        <rect x="44" y="8" width="32" height="40" rx="4" fill="#FFFFFF" stroke="#087F7B" />
        <rect x="82" y="8" width="32" height="40" rx="4" fill="#FFFFFF" stroke="#087F7B" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 56" className="w-full h-16 rounded bg-[#040C0D] p-1.5" aria-hidden="true">
      <rect x="10" y="12" width="55" height="8" rx="2" fill="#00A99D" />
      <rect x="10" y="25" width="90" height="6" rx="2" fill="#526160" />
      <rect x="10" y="36" width="32" height="10" rx="3" fill="#087F7B" />
    </svg>
  );
}

export const TemplateLibraryPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [savedMsg, setSavedMsg] = useState('');
  const [previewTpl, setPreviewTpl] = useState<TemplateVariation | null>(null);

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
                  <TemplateThumbnail category={tpl.category} />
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
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[88vh] flex flex-col overflow-hidden">
            <div className="p-4 border-b border-[#D6E6E4] flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase text-[#087F7B]">{previewTpl.categoryLabel}</span>
                <h3 className="font-bold text-base">{previewTpl.name}</h3>
              </div>
              <button type="button" onClick={() => setPreviewTpl(null)} className="p-1"><X className="w-5 h-5" /></button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <ComponentRenderer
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
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
