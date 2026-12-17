import React, { useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Clock,
  GripVertical,
  Languages,
  Monitor,
  Plus,
  Rocket,
  Save,
  Smartphone,
  Tablet,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { formatDuration } from '@zentro/utilities';
import { apiFetch } from '../lib/api';
import { MediaPicker } from './MediaPicker';
import { useFeedback } from './FeedbackContext';
import { ScaledViewportFrame } from './ScaledViewportFrame';

export const DemoTheatreStudio: React.FC<{ products: any[] }> = ({ products }) => {
  const qc = useQueryClient();
  const toast = useFeedback();

  const [selectedProdId, setSelectedProdId] = useState<string>(products[0]?.id || '');
  const activeProduct = products.find((p) => p.id === selectedProdId) || products[0];

  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newEnUrl, setNewEnUrl] = useState('');
  const [newTaUrl, setNewTaUrl] = useState('');
  const [newThumbUrl, setNewThumbUrl] = useState('/products/buildmart-cover.png');
  const [creating, setCreating] = useState(false);

  // Full Editor State
  const [editingDemo, setEditingDemo] = useState<any>(null);
  const [editLang, setEditLang] = useState<string>('en');
  const [extraLangCode, setExtraLangCode] = useState('');
  const [extraLangLabel, setExtraLangLabel] = useState('');
  const [dragChIdx, setDragChIdx] = useState<number | null>(null);
  const [savingDemo, setSavingDemo] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewVp, setPreviewVp] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [gateReviewed, setGateReviewed] = useState({ desktop: false, tablet: false, mobile: false });

  const editorVideoRef = useRef<HTMLVideoElement>(null);

  const openEditor = (d: any) => {
    const sources = JSON.parse(JSON.stringify(d.videoSources || {}));
    if (!sources.en && d.video_url) {
      sources.en = { url: d.video_url, durationSeconds: d.duration_seconds || 60, label: 'English' };
    }
    setEditingDemo({
      ...d,
      videoSources: sources,
      chapters: JSON.parse(JSON.stringify(d.chapters || [])),
      thumbnailUrl: d.thumbnail_url || '',
    });
    setEditLang('en');
    setGateReviewed({ desktop: false, tablet: false, mobile: false });
  };

  const handleCreateDemo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProduct || !newTitle.trim()) return;
    setCreating(true);
    try {
      const videoSources: Record<string, any> = {};
      if (newEnUrl.trim()) videoSources.en = { url: newEnUrl.trim(), durationSeconds: 60, label: 'English' };
      if (newTaUrl.trim()) videoSources.ta = { url: newTaUrl.trim(), durationSeconds: 60, label: 'தமிழ்' };
      await apiFetch('/api/admin/demonstrations', {
        method: 'POST',
        body: JSON.stringify({
          productId: activeProduct.id,
          title: newTitle.trim(),
          description: newDesc.trim(),
          videoUrl: newEnUrl.trim() || newTaUrl.trim() || null,
          videoSources,
          thumbnailUrl: newThumbUrl,
          status: 'draft',
        }),
      });
      toast.success('Demonstration Created', `"${newTitle.trim()}" saved as draft.`);
      setNewTitle('');
      setNewDesc('');
      setNewEnUrl('');
      setNewTaUrl('');
      qc.invalidateQueries({ queryKey: ['admin-products'] });
    } catch (err: any) {
      toast.error('Create Failed', err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleReorderDemo = async (demos: any[], idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= demos.length) return;
    const copy = [...demos];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    try {
      await apiFetch('/api/admin/demonstrations/reorder', {
        method: 'POST',
        body: JSON.stringify({ orderedIds: copy.map((x) => x.id) }),
      });
      toast.success('Order Updated', 'Demonstration sequence saved.');
      qc.invalidateQueries({ queryKey: ['admin-products'] });
    } catch (err: any) {
      toast.error('Reorder Failed', err.message);
    }
  };

  const handleSaveDemo = async (targetStatus?: 'draft' | 'published') => {
    if (!editingDemo) return;
    if (targetStatus === 'published' && (!gateReviewed.desktop || !gateReviewed.tablet || !gateReviewed.mobile)) {
      toast.error('3-Device Review Required', 'Review Desktop, Tablet, and Mobile previews before publishing.');
      setPreviewOpen(true);
      return;
    }
    setSavingDemo(true);
    try {
      await apiFetch(`/api/admin/demonstrations/${editingDemo.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: editingDemo.title,
          description: editingDemo.description,
          videoUrl: editingDemo.videoSources?.en?.url || editingDemo.video_url || null,
          videoSources: editingDemo.videoSources,
          thumbnailUrl: editingDemo.thumbnailUrl,
          status: targetStatus || editingDemo.status || 'published',
          chapters: editingDemo.chapters,
        }),
      });
      toast.success(
        targetStatus === 'published' ? 'Published to Theatre' : 'Demonstration Saved',
        `"${editingDemo.title}" persisted to Supabase.`
      );
      setEditingDemo((prev: any) => (prev ? { ...prev, status: targetStatus || prev.status } : null));
      qc.invalidateQueries({ queryKey: ['admin-products'] });
    } catch (err: any) {
      toast.error('Save Failed', err.message);
    } finally {
      setSavingDemo(false);
    }
  };

  const addChapterForLang = () => {
    if (!editingDemo) return;
    const nowSec = Math.floor(editorVideoRef.current?.currentTime || 0);
    const ch = {
      id: `tmp_ch_${Date.now()}`,
      chapter_key: `ch_${Date.now()}`,
      language: editLang,
      title: 'New Chapter',
      description: '',
      timestamp_seconds: nowSec,
      end_seconds: nowSec + 30,
      thumbnail_url: editingDemo.thumbnailUrl || '',
      role_key: '',
      module_key: '',
      sort_order: editingDemo.chapters.length,
    };
    setEditingDemo({ ...editingDemo, chapters: [...editingDemo.chapters, ch] });
  };

  const updateChapter = (chId: string, patch: Record<string, any>) => {
    setEditingDemo((prev: any) =>
      !prev
        ? null
        : {
            ...prev,
            chapters: prev.chapters.map((c: any) => (c.id === chId ? { ...c, ...patch } : c)),
          }
    );
  };

  const removeChapter = (chId: string) => {
    setEditingDemo((prev: any) =>
      !prev ? null : { ...prev, chapters: prev.chapters.filter((c: any) => c.id !== chId) }
    );
  };

  const langChapters = editingDemo
    ? editingDemo.chapters
        .filter((c: any) => (c.language || 'en') === editLang)
        .sort((a: any, b: any) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0))
    : [];

  const reorderLangChapters = (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= langChapters.length || !editingDemo) return;
    const copy = [...langChapters];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    const orderMap = new Map(copy.map((c, i) => [c.id, i]));
    setEditingDemo({
      ...editingDemo,
      chapters: editingDemo.chapters.map((c: any) =>
        orderMap.has(c.id) ? { ...c, sort_order: orderMap.get(c.id) } : c
      ),
    });
  };

  const langKeys = editingDemo
    ? Array.from(new Set(['en', 'ta', ...Object.keys(editingDemo.videoSources || {})]))
    : ['en', 'ta'];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Add New Bilingual Demo */}
        <div className="lg:col-span-5 rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-4">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Video className="w-5 h-5 text-[#087F7B]" /> Product Demonstration Theatre Studio
          </h1>
          <form onSubmit={handleCreateDemo} className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold mb-1">Target Product</label>
              <select
                value={activeProduct?.id || ''}
                onChange={(e) => setSelectedProdId(e.target.value)}
                className="w-full px-3 py-2 rounded border border-[#D6E6E4]"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Demonstration Title *</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full px-3 py-2 rounded border border-[#D6E6E4]"
                placeholder="e.g. Complete Platform Walkthrough (Tamil & English)"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Description</label>
              <textarea
                rows={2}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="w-full px-3 py-2 rounded border border-[#D6E6E4]"
              />
            </div>
            <MediaPicker label="English Video (MP4 / URL / Library)" accept="video" value={newEnUrl} onChange={setNewEnUrl} />
            <MediaPicker label="Tamil (தமிழ்) Video (MP4 / URL / Library)" accept="video" value={newTaUrl} onChange={setNewTaUrl} />
            <MediaPicker label="Poster Thumbnail" accept="image" value={newThumbUrl} onChange={setNewThumbUrl} />
            <button type="submit" disabled={creating} className="w-full py-2.5 rounded-lg bg-[#087F7B] text-white font-semibold disabled:opacity-60">
              {creating ? 'Creating Draft...' : 'Add Bilingual Demonstration (Draft)'}
            </button>
          </form>
        </div>

        {/* Right: Configured Demonstrations */}
        <div className="lg:col-span-7 rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-4">
          <h2 className="font-bold text-sm">Configured Demonstrations</h2>
          {products.map((p) => (
            <div key={p.id} className="space-y-2 pb-3 border-b border-[#EEF2EE]">
              <div className="text-xs font-mono font-bold text-[#087F7B]">
                {p.name} ({(p.demonstrations || []).length})
              </div>
              <div className="space-y-2">
                {(p.demonstrations || []).map((d: any, idx: number) => {
                  const hasTa = Boolean(d.videoSources?.ta?.url);
                  const hasEn = Boolean(d.videoSources?.en?.url || d.video_url);
                  return (
                    <div key={d.id} className="p-3 rounded-lg bg-[#F4F7F3] border border-[#D6E6E4] text-xs flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold truncate">{d.title}</span>
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${d.status === 'published' ? 'bg-[#E6F6EC] text-[#006E2D]' : 'bg-[#FFF4E5] text-[#904D00]'}`}>
                            {d.status || 'published'}
                          </span>
                        </div>
                        <div className="text-[10px] font-mono text-[#526160] mt-0.5">
                          {hasEn ? 'EN Video' : 'No EN'} · {hasTa ? 'தமிழ் Video' : 'No TA'} · {(d.chapters || []).length} chapters
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button type="button" onClick={() => handleReorderDemo(p.demonstrations, idx, -1)} disabled={idx === 0} className="p-1 rounded border border-[#D6E6E4] bg-white disabled:opacity-40" title="Move up">
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button type="button" onClick={() => handleReorderDemo(p.demonstrations, idx, 1)} disabled={idx === p.demonstrations.length - 1} className="p-1 rounded border border-[#D6E6E4] bg-white disabled:opacity-40" title="Move down">
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button type="button" onClick={() => openEditor(d)} className="px-2.5 py-1 rounded bg-[#087F7B] text-white font-semibold text-[11px]">
                          Edit Studio & Chapters
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const ok = await toast.confirm({
                              title: 'Delete Demonstration?',
                              message: `Permanently delete "${d.title}" and its chapters?`,
                              confirmLabel: 'Delete',
                              destructive: true,
                            });
                            if (!ok) return;
                            await apiFetch(`/api/admin/demonstrations/${d.id}`, { method: 'DELETE' });
                            toast.success('Deleted', `Removed "${d.title}".`);
                            qc.invalidateQueries({ queryKey: ['admin-products'] });
                          }}
                          className="p-1 text-[#BA1A1A]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Full Bilingual Timeline & Chapter Editor Modal */}
      {editingDemo && (
        <div className="fixed inset-0 z-[70] bg-black/75 flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-[#D6E6E4] flex flex-wrap items-center justify-between gap-3 bg-[#F4F7F3]">
              <div>
                <div className="text-[10px] font-mono uppercase text-[#087F7B]">Bilingual Timeline & Chapter Studio</div>
                <h3 className="font-bold text-base">{editingDemo.title}</h3>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button type="button" onClick={() => setPreviewOpen(true)} className="px-3 py-1.5 rounded-lg border border-[#087F7B] text-[#087F7B] font-semibold">
                  3-Device Preview & Gate
                </button>
                <button type="button" disabled={savingDemo} onClick={() => handleSaveDemo('draft')} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#071415] text-white font-semibold">
                  <Save className="w-3.5 h-3.5" /> Save Draft
                </button>
                <button type="button" disabled={savingDemo} onClick={() => handleSaveDemo('published')} className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#087F7B] text-white font-semibold">
                  <Rocket className="w-3.5 h-3.5" /> Publish
                </button>
                <button type="button" onClick={() => setEditingDemo(null)} className="p-1.5 rounded hover:bg-[#D6E6E4]/40"><X className="w-5 h-5" /></button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
              {/* Left: Metadata, Language Sources & Timeline Preview */}
              <div className="lg:col-span-5 space-y-4">
                <div>
                  <label className="block font-semibold mb-1">Demonstration Title</label>
                  <input type="text" value={editingDemo.title} onChange={(e) => setEditingDemo({ ...editingDemo, title: e.target.value })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Description</label>
                  <textarea rows={2} value={editingDemo.description || ''} onChange={(e) => setEditingDemo({ ...editingDemo, description: e.target.value })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
                </div>

                {/* Language Tab Selector + Add Language */}
                <div className="p-3 rounded-xl bg-[#F4F7F3] border border-[#D6E6E4] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold flex items-center gap-1 text-[#087F7B]">
                      <Languages className="w-3.5 h-3.5" /> Active Language Track
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {langKeys.map((k) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => setEditLang(k)}
                          className={`px-2.5 py-1 rounded font-semibold ${editLang === k ? 'bg-[#087F7B] text-white' : 'bg-white border border-[#D6E6E4]'}`}
                        >
                          {editingDemo.videoSources?.[k]?.label || (k === 'ta' ? 'தமிழ்' : k === 'en' ? 'English' : k.toUpperCase())}
                        </button>
                      ))}
                    </div>
                  </div>

                  <MediaPicker
                    label={`Video URL for "${editLang.toUpperCase()}"`}
                    accept="video"
                    value={editingDemo.videoSources?.[editLang]?.url || ''}
                    onChange={(url) =>
                      setEditingDemo({
                        ...editingDemo,
                        videoSources: {
                          ...editingDemo.videoSources,
                          [editLang]: {
                            ...(editingDemo.videoSources?.[editLang] || {}),
                            url,
                            label: editingDemo.videoSources?.[editLang]?.label || (editLang === 'ta' ? 'தமிழ்' : editLang === 'en' ? 'English' : editLang.toUpperCase()),
                          },
                        },
                      })
                    }
                  />

                  <div className="flex gap-1.5 pt-1">
                    <input type="text" placeholder="Code (e.g. hi)" value={extraLangCode} onChange={(e) => setExtraLangCode(e.target.value.toLowerCase())} className="w-24 px-2 py-1 rounded border border-[#D6E6E4] bg-white" />
                    <input type="text" placeholder="Label (e.g. हिन्दी)" value={extraLangLabel} onChange={(e) => setExtraLangLabel(e.target.value)} className="flex-1 px-2 py-1 rounded border border-[#D6E6E4] bg-white" />
                    <button
                      type="button"
                      onClick={() => {
                        if (!extraLangCode.trim()) return;
                        const code = extraLangCode.trim();
                        setEditingDemo({
                          ...editingDemo,
                          videoSources: { ...editingDemo.videoSources, [code]: { url: '', label: extraLangLabel.trim() || code.toUpperCase() } },
                        });
                        setEditLang(code);
                        setExtraLangCode('');
                        setExtraLangLabel('');
                      }}
                      className="px-2.5 py-1 rounded bg-[#071415] text-white font-semibold"
                    >
                      + Lang
                    </button>
                  </div>
                </div>

                {/* Live Video Scrub Player for "Use Current Time" */}
                {editingDemo.videoSources?.[editLang]?.url && (
                  <div className="rounded-xl overflow-hidden bg-black border border-[#D6E6E4]">
                    <video
                      ref={editorVideoRef}
                      key={editingDemo.videoSources[editLang].url}
                      src={editingDemo.videoSources[editLang].url}
                      controls
                      preload="metadata"
                      className="w-full aspect-video object-contain"
                    />
                  </div>
                )}
              </div>

              {/* Right: Language-Specific Chapter Timeline Editor */}
              <div className="lg:col-span-7 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm">
                    Chapters for "{editLang.toUpperCase()}" ({langChapters.length}) — Drag to Reorder
                  </h4>
                  <button type="button" onClick={addChapterForLang} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#087F7B] text-white font-semibold">
                    <Plus className="w-3.5 h-3.5" /> Add Chapter
                  </button>
                </div>

                <div className="space-y-3">
                  {langChapters.map((ch: any, idx: number) => (
                    <div
                      key={ch.id}
                      draggable
                      onDragStart={() => setDragChIdx(idx)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (dragChIdx !== null && dragChIdx !== idx) reorderLangChapters(dragChIdx, idx);
                        setDragChIdx(null);
                      }}
                      className="p-3.5 rounded-xl bg-[#F4F7F3] border border-[#D6E6E4] space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <GripVertical className="w-4 h-4 text-[#778581] cursor-grab" />
                          <span className="font-mono font-bold text-[#087F7B]">CH {String(idx + 1).padStart(2, '0')}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button type="button" onClick={() => reorderLangChapters(idx, idx - 1)} disabled={idx === 0} className="p-1 rounded bg-white border border-[#D6E6E4] disabled:opacity-40"><ArrowUp className="w-3 h-3" /></button>
                          <button type="button" onClick={() => reorderLangChapters(idx, idx + 1)} disabled={idx === langChapters.length - 1} className="p-1 rounded bg-white border border-[#D6E6E4] disabled:opacity-40"><ArrowDown className="w-3 h-3" /></button>
                          <button type="button" onClick={() => removeChapter(ch.id)} className="p-1 text-[#BA1A1A]"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={ch.title}
                          onChange={(e) => updateChapter(ch.id, { title: e.target.value })}
                          placeholder="Chapter title"
                          className="px-2.5 py-1.5 rounded border border-[#D6E6E4] bg-white font-semibold"
                        />
                        <input
                          type="text"
                          value={ch.chapter_key || ''}
                          onChange={(e) => updateChapter(ch.id, { chapter_key: e.target.value })}
                          placeholder="Shared chapter key (e.g. bm-intro)"
                          className="px-2.5 py-1.5 rounded border border-[#D6E6E4] bg-white font-mono"
                        />
                      </div>

                      <textarea
                        rows={2}
                        value={ch.description || ''}
                        onChange={(e) => updateChapter(ch.id, { description: e.target.value })}
                        placeholder="Chapter description..."
                        className="w-full px-2.5 py-1.5 rounded border border-[#D6E6E4] bg-white"
                      />

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-end">
                        <div>
                          <label className="block text-[10px] font-semibold mb-0.5">Start ({formatDuration(ch.timestamp_seconds || 0)})</label>
                          <div className="flex gap-1">
                            <input type="number" min={0} value={ch.timestamp_seconds ?? 0} onChange={(e) => updateChapter(ch.id, { timestamp_seconds: Number(e.target.value) })} className="w-full px-2 py-1 rounded border border-[#D6E6E4] bg-white font-mono" />
                            <button type="button" onClick={() => updateChapter(ch.id, { timestamp_seconds: Math.floor(editorVideoRef.current?.currentTime || 0) })} title="Use current video time" className="px-1.5 py-1 rounded bg-[#087F7B] text-white text-[10px] font-bold">
                              <Clock className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold mb-0.5">End ({formatDuration(ch.end_seconds || 0)})</label>
                          <div className="flex gap-1">
                            <input type="number" min={0} value={ch.end_seconds ?? 0} onChange={(e) => updateChapter(ch.id, { end_seconds: Number(e.target.value) })} className="w-full px-2 py-1 rounded border border-[#D6E6E4] bg-white font-mono" />
                            <button type="button" onClick={() => updateChapter(ch.id, { end_seconds: Math.floor(editorVideoRef.current?.currentTime || 0) })} title="Use current video time" className="px-1.5 py-1 rounded bg-[#071415] text-white text-[10px] font-bold">
                              <Clock className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold mb-0.5">Role Key</label>
                          <input type="text" value={ch.role_key || ''} onChange={(e) => updateChapter(ch.id, { role_key: e.target.value })} placeholder="e.g. trainer" className="w-full px-2 py-1 rounded border border-[#D6E6E4] bg-white" />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold mb-0.5">Module Key</label>
                          <input type="text" value={ch.module_key || ''} onChange={(e) => updateChapter(ch.id, { module_key: e.target.value })} placeholder="e.g. bm-catalogue" className="w-full px-2 py-1 rounded border border-[#D6E6E4] bg-white" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3-Device Preview & Gate Modal for Demo Theatre */}
      {previewOpen && editingDemo && (
        <div className="fixed inset-0 z-[80] bg-black/80 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="p-4 border-b border-[#D6E6E4] flex flex-wrap items-center justify-between gap-3">
              <div className="font-bold text-sm">3-Device Responsive Preview Gate · {editingDemo.title}</div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {([
                  ['desktop', Monitor, 'Desktop'],
                  ['tablet', Tablet, 'Tablet'],
                  ['mobile', Smartphone, 'Mobile'],
                ] as const).map(([vp, Icon, lbl]) => (
                  <button
                    key={vp}
                    type="button"
                    onClick={() => {
                      setPreviewVp(vp);
                      setGateReviewed((g) => ({ ...g, [vp]: true }));
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded font-semibold ${previewVp === vp ? 'bg-[#087F7B] text-white' : 'bg-[#F4F7F3]'}`}
                  >
                    <Icon className="w-3.5 h-3.5" /> {lbl} {gateReviewed[vp] && <CheckCircle2 className="w-3 h-3 text-emerald-300" />}
                  </button>
                ))}
                <button type="button" onClick={() => setPreviewOpen(false)} className="p-1"><X className="w-5 h-5" /></button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 bg-[#0E1D1E]">
              <ScaledViewportFrame targetWidth={previewVp === 'mobile' ? 390 : previewVp === 'tablet' ? 768 : 1280} maxHeight={520} label={`Theatre ${previewVp.toUpperCase()}`}>
                <div className="bg-[#040C0D] text-white p-4 space-y-3">
                  <div className="text-xs font-mono text-[#00A99D]">{editLang.toUpperCase()} PREVIEW</div>
                  {editingDemo.videoSources?.[editLang]?.url && (
                    <video src={editingDemo.videoSources[editLang].url} controls className="w-full aspect-video rounded-lg bg-black object-contain" />
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {langChapters.map((c: any, i: number) => (
                      <div key={c.id} className="p-2 rounded bg-[#071415] border border-white/10 text-xs">
                        <span className="font-mono text-[#00A99D]">{i + 1}. {formatDuration(c.timestamp_seconds || 0)}</span> — {c.title}
                      </div>
                    ))}
                  </div>
                </div>
              </ScaledViewportFrame>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
