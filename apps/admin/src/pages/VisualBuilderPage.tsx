import React, { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  Lock,
  Monitor,
  Plus,
  Redo2,
  Save,
  Smartphone,
  Tablet,
  Trash2,
  Undo2,
  Unlock,
} from 'lucide-react';
import { PageRenderer } from '@zentro/renderer';
import { COMPONENT_TEMPLATES, TEMPLATE_CATEGORIES, getTemplatesByCategory } from '@zentro/templates';
import type { ComponentInstance, PageContent, PageSection } from '@zentro/schemas';
import { apiFetch } from '../lib/api';
import { ScaledViewportFrame } from '../components/ScaledViewportFrame';
import { MediaPicker } from '../components/MediaPicker';
import { useFeedback } from '../components/FeedbackContext';

export const VisualBuilderPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const qc = useQueryClient();
  const toast = useFeedback();

  const { data: pagesRes } = useQuery({ queryKey: ['admin-pages'], queryFn: () => apiFetch('/api/admin/pages') });
  const { data: pubRes } = useQuery({ queryKey: ['public-bootstrap-admin'], queryFn: () => apiFetch('/api/public/bootstrap') });

  const pages: any[] = pagesRes?.pages || [];
  const selectedSlug = searchParams.get('page') || pages[0]?.slug || 'home';
  const activePage = pages.find((p) => p.slug === selectedSlug) || pages[0];

  const [draft, setDraft] = useState<PageContent>({ sections: [], seo: { noIndex: false } });
  const [history, setHistory] = useState<PageContent[]>([]);
  const [future, setFuture] = useState<PageContent[]>([]);
  const [selectedCompId, setSelectedCompId] = useState<string | null>(null);
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  // Intelligent Component Picker state
  const [pickerSectionId, setPickerSectionId] = useState<string | null>(null);
  const [pickerCategory, setPickerCategory] = useState<string>(TEMPLATE_CATEGORIES[0].key);

  useEffect(() => {
    if (activePage?.draftContent) {
      setDraft(activePage.draftContent);
      setHistory([]);
      setFuture([]);
      const firstComp = activePage.draftContent.sections?.[0]?.components?.[0]?.id || null;
      setSelectedCompId(firstComp);
    }
  }, [activePage?.id]);

  const commitDraft = (next: PageContent) => {
    setHistory((h) => [...h.slice(-19), draft]);
    setFuture([]);
    setDraft(next);
  };

  const undo = () => {
    if (!history.length) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setFuture((f) => [draft, ...f]);
    setDraft(prev);
  };

  const redo = () => {
    if (!future.length) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setHistory((h) => [...h, draft]);
    setDraft(next);
  };

  const saveDraft = async () => {
    if (!activePage) return;
    setSaving(true);
    setSaveMsg('');
    try {
      const res = await apiFetch(`/api/admin/pages/${activePage.id}/draft`, {
        method: 'PUT',
        body: JSON.stringify({ content: draft }),
      });
      setSaveMsg(`Saved v${res.versionNumber} (${res.contentHash})`);
      toast.success('Draft Saved', `Saved ${activePage.title} v${res.versionNumber}`);
      qc.invalidateQueries({ queryKey: ['admin-pages'] });
    } catch (err: any) {
      setSaveMsg(`Error: ${err.message}`);
      toast.error('Save Failed', err.message);
    } finally {
      setSaving(false);
    }
  };

  const addSection = () => {
    const newSec: PageSection = {
      id: `sec_${Date.now()}`,
      name: `Section ${draft.sections.length + 1}`,
      visible: true,
      locked: false,
      order: draft.sections.length,
      components: [],
    };
    commitDraft({ ...draft, sections: [...draft.sections, newSec] });
    setPickerSectionId(newSec.id);
  };

  const insertComponentFromTemplate = (sectionId: string, templateId: string) => {
    const tpl = COMPONENT_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    const newComp: ComponentInstance = {
      id: `cmp_${Date.now()}`,
      category: tpl.category,
      templateId: tpl.id,
      name: tpl.name,
      visible: true,
      locked: false,
      props: { ...tpl.defaultProps },
      style: { theme: tpl.defaultTheme, borderRadius: 'md', paddingY: 'lg', shadow: 'none' },
      animation: { preset: 'fade', durationMs: 450, delayMs: 0, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', direction: 'up', trigger: 'onScroll', intensity: 50, repeat: false, staggerIntervalMs: 80, reducedMotionFallback: 'fade' },
      threeD: { enabled: tpl.category === 'hero-banners', sceneType: 'network-hero', deviceFrame: 'laptop', autoRotate: true, rotationSpeed: 0.5, floatingEffect: true, cursorInteraction: true, lightingIntensity: 1.2, backgroundColor: '#040C0D', mobileEnabled: false },
      responsive: {},
    };
    const nextSections = draft.sections.map((s) =>
      s.id === sectionId ? { ...s, components: [...s.components, newComp] } : s
    );
    commitDraft({ ...draft, sections: nextSections });
    setSelectedCompId(newComp.id);
    setPickerSectionId(null);
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= draft.sections.length) return;
    const arr = [...draft.sections];
    [arr[idx], arr[target]] = [arr[target], arr[idx]];
    commitDraft({ ...draft, sections: arr.map((s, i) => ({ ...s, order: i })) });
  };

  const updateSelectedComponent = (updater: (c: ComponentInstance) => ComponentInstance) => {
    if (!selectedCompId) return;
    const nextSections = draft.sections.map((s) => ({
      ...s,
      components: s.components.map((c) => (c.id === selectedCompId ? updater(c) : c)),
    }));
    commitDraft({ ...draft, sections: nextSections });
  };

  const deleteComponent = (compId: string) => {
    const nextSections = draft.sections.map((s) => ({
      ...s,
      components: s.components.filter((c) => c.id !== compId),
    }));
    commitDraft({ ...draft, sections: nextSections });
    if (selectedCompId === compId) setSelectedCompId(null);
  };

  const duplicateComponent = (sectionId: string, comp: ComponentInstance) => {
    const clone: ComponentInstance = { ...JSON.parse(JSON.stringify(comp)), id: `cmp_${Date.now()}`, name: `${comp.name} (Copy)` };
    const nextSections = draft.sections.map((s) =>
      s.id === sectionId ? { ...s, components: [...s.components, clone] } : s
    );
    commitDraft({ ...draft, sections: nextSections });
    setSelectedCompId(clone.id);
  };

  const selectedComp: ComponentInstance | undefined = draft.sections
    .flatMap((s) => s.components)
    .find((c) => c.id === selectedCompId);

  const canvasWidth =
    viewport === 'mobile' ? 'max-w-[390px]' : viewport === 'tablet' ? 'max-w-[768px]' : 'w-full';

  return (
    <div className="space-y-4">
      {/* Top Builder Toolbar */}
      <div className="rounded-xl bg-white border border-[#D6E6E4] p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <select
            value={selectedSlug}
            onChange={(e) => setSearchParams({ page: e.target.value })}
            aria-label="Select page to edit"
            className="px-3 py-1.5 rounded-lg border border-[#D6E6E4] text-xs font-bold bg-[#F4F7F3]"
          >
            {pages.map((p) => (
              <option key={p.id} value={p.slug}>
                {p.title} (/{p.slug})
              </option>
            ))}
          </select>
          <div className="flex items-center gap-1">
            <button type="button" onClick={undo} disabled={!history.length} title="Undo" className="p-1.5 rounded hover:bg-[#EEF2EE] disabled:opacity-40">
              <Undo2 className="w-4 h-4" />
            </button>
            <button type="button" onClick={redo} disabled={!future.length} title="Redo" className="p-1.5 rounded hover:bg-[#EEF2EE] disabled:opacity-40">
              <Redo2 className="w-4 h-4" />
            </button>
          </div>
          {saveMsg && <span className="text-xs font-mono text-[#006E2D]">{saveMsg}</span>}
        </div>

        {/* Viewport Switcher */}
        <div className="flex items-center gap-1 bg-[#F4F7F3] p-1 rounded-lg border border-[#D6E6E4]">
          {[
            { id: 'desktop', icon: Monitor, label: 'Desktop' },
            { id: 'tablet', icon: Tablet, label: 'Tablet' },
            { id: 'mobile', icon: Smartphone, label: 'Mobile' },
          ].map((v) => {
            const Icon = v.icon;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => setViewport(v.id as any)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold ${
                  viewport === v.id ? 'bg-[#087F7B] text-white' : 'text-[#526160]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {v.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={saveDraft}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#087F7B] hover:bg-[#00A99D] text-white text-xs font-semibold"
          >
            <Save className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save Draft'}
          </button>
          <Link
            to={`/preview?page=${selectedSlug}`}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg border border-[#087F7B] text-[#087F7B] text-xs font-semibold"
          >
            3-Device Preview & Publish
          </Link>
        </div>
      </div>

      {/* 3-Panel Visual Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT PANEL: Section & Component Tree */}
        <div className="lg:col-span-3 rounded-xl bg-white border border-[#D6E6E4] p-3 space-y-3 max-h-[78vh] overflow-y-auto">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-mono uppercase tracking-wider text-[#087F7B] font-bold">Structure Tree</h2>
            <button
              type="button"
              onClick={addSection}
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#087F7B] text-white text-[11px] font-semibold"
            >
              <Plus className="w-3 h-3" /> Section
            </button>
          </div>

          <div className="space-y-2">
            {draft.sections.map((sec, idx) => (
              <div key={sec.id} className="rounded-lg border border-[#D6E6E4] bg-[#F4F7F3] p-2 space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold truncate">{sec.name}</span>
                  <div className="flex items-center gap-0.5">
                    <button type="button" onClick={() => moveSection(idx, -1)} className="p-1 hover:bg-white rounded" title="Move Up">
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button type="button" onClick={() => moveSection(idx, 1)} className="p-1 hover:bg-white rounded" title="Move Down">
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPickerSectionId(sec.id)}
                      className="p-1 text-[#087F7B] hover:bg-white rounded"
                      title="Add Component"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {sec.components.map((comp) => (
                  <div
                    key={comp.id}
                    onClick={() => setSelectedCompId(comp.id)}
                    className={`flex items-center justify-between px-2 py-1.5 rounded text-xs cursor-pointer ${
                      selectedCompId === comp.id ? 'bg-[#087F7B] text-white' : 'bg-white text-[#172524] hover:border-[#087F7B]'
                    }`}
                  >
                    <span className="truncate font-medium">{comp.name}</span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          duplicateComponent(sec.id, comp);
                        }}
                        title="Duplicate"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteComponent(comp.id);
                        }}
                        title="Delete"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* CENTRE PANEL: Actual Shared Public Renderer Canvas (Exact Scaled Viewport) */}
        <div className="lg:col-span-6 rounded-xl bg-[#0E1D1E] border border-[#D6E6E4] p-3">
          <ScaledViewportFrame
            targetWidth={viewport === 'mobile' ? 390 : viewport === 'tablet' ? 768 : 1440}
            maxHeight={650}
            label={viewport === 'mobile' ? 'Mobile (390px)' : viewport === 'tablet' ? 'Tablet (768px)' : 'Desktop (1440px)'}
          >
            <PageRenderer
              content={draft}
              viewport={viewport}
              selectedComponentId={selectedCompId}
              onSelectComponent={setSelectedCompId}
              data={{
                products: pubRes?.products || [],
                projects: pubRes?.projects || [],
                services: pubRes?.services || [],
                technologies: pubRes?.technologies || [],
                onNavigate: () => {},
              }}
            />
          </ScaledViewportFrame>
        </div>

        {/* RIGHT PANEL: Property Inspector */}
        <div className="lg:col-span-3 rounded-xl bg-white border border-[#D6E6E4] p-4 space-y-4 max-h-[78vh] overflow-y-auto">
          <h2 className="text-xs font-mono uppercase tracking-wider text-[#087F7B] font-bold">Property Inspector</h2>
          {!selectedComp ? (
            <p className="text-xs text-[#778581]">Click any component on the canvas or tree to edit its properties.</p>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-[#EEF2EE]">
                <span className="font-bold truncate">{selectedComp.name}</span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => updateSelectedComponent((c) => ({ ...c, visible: !c.visible }))}
                    className="p-1 rounded border border-[#D6E6E4]"
                    title="Toggle visibility"
                  >
                    {selectedComp.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSelectedComponent((c) => ({ ...c, locked: !c.locked }))}
                    className="p-1 rounded border border-[#D6E6E4]"
                    title="Toggle lock"
                  >
                    {selectedComp.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Content Props */}
              <div>
                <label className="block font-semibold mb-1">Eyebrow</label>
                <input
                  type="text"
                  value={selectedComp.props?.eyebrow || ''}
                  onChange={(e) =>
                    updateSelectedComponent((c) => ({ ...c, props: { ...c.props, eyebrow: e.target.value } }))
                  }
                  className="w-full px-2.5 py-1.5 rounded border border-[#D6E6E4]"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Headline</label>
                <input
                  type="text"
                  value={selectedComp.props?.headline || ''}
                  onChange={(e) =>
                    updateSelectedComponent((c) => ({ ...c, props: { ...c.props, headline: e.target.value } }))
                  }
                  className="w-full px-2.5 py-1.5 rounded border border-[#D6E6E4]"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Subheadline / Description</label>
                <textarea
                  rows={3}
                  value={selectedComp.props?.subheadline || selectedComp.props?.description || ''}
                  onChange={(e) =>
                    updateSelectedComponent((c) => ({
                      ...c,
                      props: { ...c.props, subheadline: e.target.value, description: e.target.value },
                    }))
                  }
                  className="w-full px-2.5 py-1.5 rounded border border-[#D6E6E4]"
                />
              </div>

              <MediaPicker
                label="Section / Component Image"
                value={selectedComp.props?.imageUrl || ''}
                onChange={(url) =>
                  updateSelectedComponent((c) => ({ ...c, props: { ...c.props, imageUrl: url } }))
                }
              />

              {/* Style & Theme */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold mb-1">Theme</label>
                  <select
                    value={selectedComp.style?.theme || 'dark'}
                    onChange={(e) =>
                      updateSelectedComponent((c) => ({ ...c, style: { ...c.style, theme: e.target.value as any } }))
                    }
                    className="w-full px-2 py-1.5 rounded border border-[#D6E6E4]"
                  >
                    <option value="dark">Obsidian Dark</option>
                    <option value="light">Editorial Light</option>
                    <option value="teal">Teal Gradient</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Padding Y</label>
                  <select
                    value={selectedComp.style?.paddingY || 'lg'}
                    onChange={(e) =>
                      updateSelectedComponent((c) => ({ ...c, style: { ...c.style, paddingY: e.target.value as any } }))
                    }
                    className="w-full px-2 py-1.5 rounded border border-[#D6E6E4]"
                  >
                    <option value="sm">Small</option>
                    <option value="md">Medium</option>
                    <option value="lg">Large</option>
                    <option value="xl">Extra Large</option>
                  </select>
                </div>
              </div>

              {/* Animation & 3D */}
              <div>
                <label className="block font-semibold mb-1">Animation Preset</label>
                <select
                  value={selectedComp.animation?.preset || 'fade'}
                  onChange={(e) =>
                    updateSelectedComponent((c) => ({
                      ...c,
                      animation: { ...c.animation, preset: e.target.value as any },
                    }))
                  }
                  className="w-full px-2 py-1.5 rounded border border-[#D6E6E4]"
                >
                  <option value="none">None</option>
                  <option value="fade">Fade</option>
                  <option value="slide">Slide</option>
                  <option value="reveal">Hero Reveal</option>
                  <option value="stagger">Stagger</option>
                </select>
              </div>
              <label className="flex items-center gap-2 font-semibold">
                <input
                  type="checkbox"
                  checked={selectedComp.threeD?.enabled ?? false}
                  onChange={(e) =>
                    updateSelectedComponent((c) => ({
                      ...c,
                      threeD: { ...c.threeD, enabled: e.target.checked },
                    }))
                  }
                />
                Enable 3D Scene (with WebGL/Reduced-Motion fallback)
              </label>
            </div>
          )}
        </div>
      </div>

      {/* Intelligent Category-Scoped Component Picker Modal */}
      {pickerSectionId && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[82vh] flex flex-col overflow-hidden">
            <div className="p-4 border-b border-[#D6E6E4] flex items-center justify-between">
              <h3 className="font-bold text-base">Insert Component — Select Category & Template</h3>
              <button type="button" onClick={() => setPickerSectionId(null)} className="text-xs font-mono text-[#526160]">
                Close
              </button>
            </div>
            <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
              <div className="md:col-span-4 border-r border-[#D6E6E4] overflow-y-auto p-2 space-y-1 bg-[#F4F7F3]">
                {TEMPLATE_CATEGORIES.map((cat) => (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setPickerCategory(cat.key)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between ${
                      pickerCategory === cat.key ? 'bg-[#087F7B] text-white' : 'hover:bg-white'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span className="font-mono text-[10px] opacity-75">{cat.expectedCount}</span>
                  </button>
                ))}
              </div>
              <div className="md:col-span-8 p-4 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3 content-start">
                {getTemplatesByCategory(pickerCategory).map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => insertComponentFromTemplate(pickerSectionId, tpl.id)}
                    className="text-left p-4 rounded-xl border border-[#D6E6E4] hover:border-[#087F7B] hover:bg-[#F4F7F3] transition-colors space-y-1"
                  >
                    <div className="text-xs font-mono text-[#087F7B]">{tpl.categoryLabel}</div>
                    <div className="font-bold text-sm">{tpl.name}</div>
                    <p className="text-xs text-[#526160]">{tpl.description}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
