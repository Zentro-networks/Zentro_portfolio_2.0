import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, Box, Copy, Edit3, FolderKanban, Plus, Save, Trash2, Video, X } from 'lucide-react';
import { slugify } from '@zentro/utilities';
import { apiFetch } from '../lib/api';
import { MediaPicker } from '../components/MediaPicker';
import { useFeedback } from '../components/FeedbackContext';

const PRODUCT_19_STAGES = [
  '1. Identity & URL', '2. Branding & Hero', '3. Problem & Solution', '4. Architecture',
  '5. User Roles', '6. Modules', '7. Workflows', '8. Demo Theatre',
  '9. Device Previews', '10. Benefits & Industries', '11. Media Galleries', '12. Tech Specs',
  '13. Commercial Plans', '14. Onboarding', '15. FAQ', '16. Custom Fields',
  '17. SEO & Links', '18. Responsive Preview', '19. Publishing',
];

const CUSTOM_FIELD_TYPES = [
  'short_text', 'long_text', 'rich_text', 'number', 'currency', 'percentage',
  'boolean', 'date', 'url', 'email', 'image', 'video', 'document',
  'dropdown', 'multi_select', 'repeatable_list', 'key_value_table',
  'content_relationship', 'icon_selector', 'colour_selector',
];

export const ProductsProjectsPage: React.FC<{ tab: 'products' | 'theatre' | 'projects' }> = ({ tab }) => {
  const qc = useQueryClient();
  const toast = useFeedback();
  const { data: prodRes } = useQuery({ queryKey: ['admin-products'], queryFn: () => apiFetch('/api/admin/products') });
  const { data: projRes } = useQuery({ queryKey: ['admin-projects'], queryFn: () => apiFetch('/api/admin/projects') });
  const { data: cfRes } = useQuery({ queryKey: ['admin-custom-fields'], queryFn: () => apiFetch('/api/admin/custom-fields') });

  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  // Edit Existing Product Drawer State
  const [editingProd, setEditingProd] = useState<any>(null);
  const [editingMod, setEditingMod] = useState<any>(null);
  const [newModForm, setNewModForm] = useState<any>(null);

  // Edit Existing Demo State
  const [editingDemo, setEditingDemo] = useState<any>(null);

  // New Product 19-Stage Wizard
  const [prodWizardOpen, setProdWizardOpen] = useState(false);
  const [prodStage, setProdStage] = useState(0);
  const [newProd, setNewProd] = useState({ name: '', slug: '', category: 'SaaS Platform', tagline: '', shortSummary: '', liveUrl: '' });

  // Theatre Studio form
  const [demoForm, setDemoForm] = useState({
    productId: '',
    title: '',
    description: '',
    videoUrl: '',
    thumbnailUrl: '/products/buildmart-cover.png',
    durationSeconds: 90,
    chapterTitle: 'Platform Overview',
    hotspotLabel: 'Key Control',
  });

  // Unified Project Editor State (Create & Edit share identical schema)
  const [editingProj, setEditingProj] = useState<any>(null);

  // Custom Field form
  const [cfForm, setCfForm] = useState({ entityType: 'project', label: '', fieldKey: '', fieldType: 'short_text' });

  const openEditProduct = (p: any) => {
    setEditingProd({
      ...p,
      liveUrl: p.live_url || '',
      demoUrl: p.demo_url || '',
      demoLabel: p.demo_label || '',
      heroImage: p.hero_image || '',
      shortSummary: p.short_summary || '',
      previewSettings: JSON.parse(p.preview_settings_json || '{"enabled":true,"defaultDevice":"desktop","showExternalButton":true}'),
    });
    setEditingMod(null);
    setNewModForm(null);
  };

  const saveExistingProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProd) return;
    setErr('');
    try {
      await apiFetch(`/api/admin/products/${editingProd.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          name: editingProd.name,
          badge: editingProd.badge,
          category: editingProd.category,
          tagline: editingProd.tagline,
          liveUrl: editingProd.liveUrl,
          demoUrl: editingProd.demoUrl,
          demoLabel: editingProd.demoLabel,
          heroImage: editingProd.heroImage,
          shortSummary: editingProd.shortSummary,
          intro: editingProd.intro,
          previewSettings: editingProd.previewSettings,
          status: editingProd.status,
        }),
      });
      setMsg(`Saved updates to "${editingProd.name}".`);
      toast.success('Product Saved', `Updated "${editingProd.name}".`);
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      setEditingProd(null);
    } catch (error: any) {
      setErr(error.message);
    }
  };

  const saveModuleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProd || !editingMod) return;
    await apiFetch(`/api/admin/products/${editingProd.id}/modules/${editingMod.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        name: editingMod.name,
        summary: editingMod.summary,
        interaction: editingMod.interaction,
        solves: editingMod.solves,
        value_prop: editingMod.value_prop,
        preview_image: editingMod.preview_image,
        capabilities: typeof editingMod.capabilitiesText === 'string'
          ? editingMod.capabilitiesText.split('\n').map((s: string) => s.trim()).filter(Boolean)
          : undefined,
      }),
    });
    setMsg(`Updated module "${editingMod.name}".`);
    setEditingMod(null);
    const refreshed = await apiFetch('/api/admin/products');
    qc.setQueryData(['admin-products'], refreshed);
    const updatedProd = refreshed.products.find((x: any) => x.id === editingProd.id);
    if (updatedProd) openEditProduct(updatedProd);
  };

  const addNewModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProd || !newModForm?.name) return;
    await apiFetch(`/api/admin/products/${editingProd.id}/modules`, {
      method: 'POST',
      body: JSON.stringify({
        name: newModForm.name,
        summary: newModForm.summary || '',
        solves: newModForm.solves || '',
        value_prop: newModForm.value_prop || '',
        preview_image: newModForm.preview_image || '/products/buildmart-cover.png',
        capabilities: (newModForm.capabilitiesText || '').split('\n').map((s: string) => s.trim()).filter(Boolean),
      }),
    });
    setMsg(`Added module "${newModForm.name}" to ${editingProd.name}.`);
    setNewModForm(null);
    const refreshed = await apiFetch('/api/admin/products');
    qc.setQueryData(['admin-products'], refreshed);
    const updatedProd = refreshed.products.find((x: any) => x.id === editingProd.id);
    if (updatedProd) openEditProduct(updatedProd);
  };

  const duplicateModule = async (m: any) => {
    if (!editingProd) return;
    await apiFetch(`/api/admin/products/${editingProd.id}/modules`, {
      method: 'POST',
      body: JSON.stringify({
        name: `${m.name} (Copy)`,
        summary: m.summary,
        solves: m.solves,
        value_prop: m.value_prop,
        preview_image: m.preview_image,
        capabilities: JSON.parse(m.capabilities_json || '[]'),
      }),
    });
    const refreshed = await apiFetch('/api/admin/products');
    qc.setQueryData(['admin-products'], refreshed);
    const updatedProd = refreshed.products.find((x: any) => x.id === editingProd.id);
    if (updatedProd) openEditProduct(updatedProd);
  };

  const deleteModule = async (m: any) => {
    if (!editingProd || !window.confirm(`Delete module "${m.name}"?`)) return;
    await apiFetch(`/api/admin/products/${editingProd.id}/modules/${m.id}`, { method: 'DELETE' });
    const refreshed = await apiFetch('/api/admin/products');
    qc.setQueryData(['admin-products'], refreshed);
    const updatedProd = refreshed.products.find((x: any) => x.id === editingProd.id);
    if (updatedProd) openEditProduct(updatedProd);
  };

  const moveModule = async (idx: number, dir: -1 | 1) => {
    if (!editingProd) return;
    const mods = [...(editingProd.modules || [])];
    const target = idx + dir;
    if (target < 0 || target >= mods.length) return;
    [mods[idx], mods[target]] = [mods[target], mods[idx]];
    await apiFetch(`/api/admin/products/${editingProd.id}/modules/reorder`, {
      method: 'POST',
      body: JSON.stringify({ orderedIds: mods.map((m) => m.id) }),
    });
    setEditingProd({ ...editingProd, modules: mods });
    qc.invalidateQueries({ queryKey: ['admin-products'] });
  };

  const createProduct = async () => {
    await apiFetch('/api/admin/products', {
      method: 'POST',
      body: JSON.stringify({ ...newProd, slug: newProd.slug || slugify(newProd.name) }),
    });
    setProdWizardOpen(false);
    setMsg(`Created product "${newProd.name}".`);
    qc.invalidateQueries({ queryKey: ['admin-products'] });
  };

  const createDemo = async (e: React.FormEvent) => {
    e.preventDefault();
    const pid = demoForm.productId || prodRes?.products?.[0]?.id;
    if (!pid) return;
    await apiFetch('/api/admin/demonstrations', {
      method: 'POST',
      body: JSON.stringify({
        productId: pid,
        title: demoForm.title,
        description: demoForm.description,
        videoUrl: demoForm.videoUrl || undefined,
        thumbnailUrl: demoForm.thumbnailUrl,
        durationSeconds: demoForm.durationSeconds,
        chapters: [{ title: demoForm.chapterTitle, timestampSeconds: 0, description: demoForm.description }],
        hotspots: [{ label: demoForm.hotspotLabel, detail: demoForm.description, xPercent: 45, yPercent: 45, timestampSeconds: 5 }],
      }),
    });
    setMsg(`Added demonstration "${demoForm.title}" to Theatre.`);
    qc.invalidateQueries({ queryKey: ['admin-products'] });
  };

  const openCreateProject = () => {
    setEditingProj({
      _mode: 'create',
      name: '',
      slug: '',
      category: 'Web Application',
      industry: '',
      classification: 'Completed sample / Live demo',
      status: 'Completed sample / Live demo',
      publishStatus: 'published',
      isFeatured: false,
      sortOrder: (projRes?.projects?.length || 0) + 1,
      image: '/projects/servora.png',
      live: '#deployment-url-pending',
      repoUrl: '',
      demoVideoUrl: '',
      description: '',
      overview: '',
      problem: '',
      solution: '',
      targetAudience: '',
      featuresText: '',
      benefitsText: '',
      techText: 'React, TypeScript, Node.js, Tailwind CSS',
      shots: [],
      previewSettings: { enabled: true, defaultDevice: 'desktop', showExternalButton: true },
      carouselSettings: { autoplay: true, durationMs: 5000, imageFit: 'contain', showArrows: true, showDots: true, showCaptions: true },
      seoTitle: '',
      seoDescription: '',
    });
  };

  const openEditProject = (proj: any) => {
    setEditingProj({
      ...proj,
      _mode: 'edit',
      live: proj.live_url || '',
      repoUrl: proj.repo_url || '',
      demoVideoUrl: proj.demo_video_url || '',
      industry: proj.industry || '',
      targetAudience: proj.target_audience || '',
      status: proj.status_label || 'Completed sample / Live demo',
      publishStatus: proj.publish_status || 'published',
      isFeatured: Boolean(proj.is_featured),
      sortOrder: proj.sort_order || 0,
      featuresText: (proj.features || []).join('\n'),
      benefitsText: (() => { try { return JSON.parse(proj.benefits_json || '[]').join('\n'); } catch { return ''; } })(),
      techText: (proj.tech || []).join(', '),
      shots: proj.shots || [],
      previewSettings: JSON.parse(proj.preview_settings_json || '{"enabled":true,"defaultDevice":"desktop","showExternalButton":true}'),
      carouselSettings: JSON.parse(proj.carousel_settings_json || '{"autoplay":true,"durationMs":5000,"imageFit":"contain","showArrows":true,"showDots":true,"showCaptions":true}'),
      seoTitle: proj.seo_title || '',
      seoDescription: proj.seo_description || '',
    });
  };

  const saveProjectUnified = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProj) return;
    const payload = {
      name: editingProj.name,
      slug: editingProj.slug || slugify(editingProj.name),
      category: editingProj.category,
      industry: editingProj.industry,
      classification: editingProj.classification,
      status: editingProj.status,
      publishStatus: editingProj.publishStatus,
      isFeatured: editingProj.isFeatured,
      sortOrder: Number(editingProj.sortOrder || 0),
      image: editingProj.image,
      live: editingProj.live,
      repoUrl: editingProj.repoUrl,
      demoVideoUrl: editingProj.demoVideoUrl,
      description: editingProj.description,
      overview: editingProj.overview,
      problem: editingProj.problem,
      solution: editingProj.solution,
      targetAudience: editingProj.targetAudience,
      features: editingProj.featuresText.split('\n').map((s: string) => s.trim()).filter(Boolean),
      benefits: editingProj.benefitsText.split('\n').map((s: string) => s.trim()).filter(Boolean),
      tech: editingProj.techText.split(',').map((s: string) => s.trim()).filter(Boolean),
      shots: editingProj.shots,
      previewSettings: editingProj.previewSettings,
      carouselSettings: editingProj.carouselSettings,
      seoTitle: editingProj.seoTitle,
      seoDescription: editingProj.seoDescription,
    };

    if (editingProj._mode === 'create') {
      await apiFetch('/api/admin/projects', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setMsg(`Created project "${editingProj.name}" with full configuration.`);
    } else {
      await apiFetch(`/api/admin/projects/${editingProj.id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      setMsg(`Saved updates to project "${editingProj.name}".`);
    }
    setEditingProj(null);
    qc.invalidateQueries({ queryKey: ['admin-projects'] });
  };

  const deleteProject = async (proj: any) => {
    if (!window.confirm(`Move project "${proj.name}" to Recycle Bin?`)) return;
    await apiFetch(`/api/admin/projects/${proj.id}`, { method: 'DELETE' });
    setMsg(`Moved "${proj.name}" to Recycle Bin.`);
    qc.invalidateQueries({ queryKey: ['admin-projects'] });
  };

  const createCustomField = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/custom-fields', {
      method: 'POST',
      body: JSON.stringify({ ...cfForm, fieldKey: cfForm.fieldKey || slugify(cfForm.label) }),
    });
    setMsg(`Added custom field "${cfForm.label}" (${cfForm.fieldType}).`);
    qc.invalidateQueries({ queryKey: ['admin-custom-fields'] });
  };

  return (
    <div className="space-y-6">
      {msg && <div className="p-3 rounded-lg bg-[#E6F6EC] text-[#006E2D] text-xs font-semibold">{msg}</div>}
      {err && <div className="p-3 rounded-lg bg-[#FFEDEA] text-[#BA1A1A] text-xs font-semibold">{err}</div>}

      {/* PRODUCTS TAB */}
      {tab === 'products' && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">Product Management Centre</h1>
              <p className="text-sm text-[#526160]">Edit ZENTRO BUILDMART, ZENTRO FITNESS, and their individual modules, or create new products.</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setProdWizardOpen(true);
                setProdStage(0);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#087F7B] text-white text-xs font-semibold"
            >
              <Plus className="w-4 h-4" /> New Product (19-Stage Wizard)
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {(prodRes?.products || []).map((p: any) => (
              <div key={p.id} className="rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-[#087F7B]">{p.badge}</span>
                    <Box className="w-4 h-4 text-[#087F7B]" />
                  </div>
                  <h2 className="text-lg font-bold">{p.name}</h2>
                  <p className="text-xs text-[#526160]">{p.tagline}</p>
                  <div className="flex flex-wrap gap-2 text-[11px] font-mono">
                    <span className="px-2 py-0.5 rounded bg-[#F4F7F3]">{(p.roles || []).length} Roles</span>
                    <span className="px-2 py-0.5 rounded bg-[#F4F7F3]">{(p.modules || []).length} Modules</span>
                    <span className="px-2 py-0.5 rounded bg-[#F4F7F3]">{(p.demonstrations || []).length} Demos</span>
                  </div>
                </div>
                <div className="pt-3 border-t border-[#EEF2EE] flex justify-end">
                  <button
                    type="button"
                    onClick={() => openEditProduct(p)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#087F7B] hover:bg-[#00A99D] text-white text-xs font-semibold"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit Product & Modules
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* EDIT EXISTING PRODUCT & MODULES MODAL */}
          {editingProd && (
            <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden">
                <div className="p-4 border-b border-[#D6E6E4] flex items-center justify-between bg-[#F4F7F3]">
                  <h2 className="font-bold text-base">Edit Product: {editingProd.name}</h2>
                  <button type="button" onClick={() => setEditingProd(null)} className="p-1 rounded hover:bg-white">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-6 overflow-y-auto space-y-6 text-xs">
                  <form onSubmit={saveExistingProduct} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold mb-1">Product Name</label>
                        <input type="text" required value={editingProd.name} onChange={(e) => setEditingProd({ ...editingProd, name: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Badge</label>
                        <input type="text" value={editingProd.badge || ''} onChange={(e) => setEditingProd({ ...editingProd, badge: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Category</label>
                        <input type="text" value={editingProd.category || ''} onChange={(e) => setEditingProd({ ...editingProd, category: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
                      </div>
                      <div className="sm:col-span-2">
                        <MediaPicker
                          label="Product Hero Screenshot"
                          value={editingProd.heroImage || ''}
                          onChange={(url) => setEditingProd({ ...editingProd, heroImage: url })}
                        />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Live URL</label>
                        <input type="text" value={editingProd.liveUrl || ''} onChange={(e) => setEditingProd({ ...editingProd, liveUrl: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4] font-mono" />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Demo / Showroom URL</label>
                        <input type="text" value={editingProd.demoUrl || ''} onChange={(e) => setEditingProd({ ...editingProd, demoUrl: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4] font-mono" />
                      </div>
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">Tagline</label>
                      <input type="text" value={editingProd.tagline || ''} onChange={(e) => setEditingProd({ ...editingProd, tagline: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">Short Summary</label>
                      <textarea rows={2} value={editingProd.shortSummary || ''} onChange={(e) => setEditingProd({ ...editingProd, shortSummary: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">Full Product Overview / Intro</label>
                      <textarea rows={3} value={editingProd.intro || ''} onChange={(e) => setEditingProd({ ...editingProd, intro: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
                    </div>
                    <div className="p-3 rounded-xl bg-[#F4F7F3] border border-[#D6E6E4] flex flex-wrap gap-4 items-center">
                      <span className="font-bold">Live Preview Settings:</span>
                      <label className="flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={editingProd.previewSettings?.enabled !== false}
                          onChange={(e) => setEditingProd({ ...editingProd, previewSettings: { ...editingProd.previewSettings, enabled: e.target.checked } })}
                        />
                        Enable Live Website Preview
                      </label>
                      <select
                        value={editingProd.previewSettings?.defaultDevice || 'desktop'}
                        onChange={(e) => setEditingProd({ ...editingProd, previewSettings: { ...editingProd.previewSettings, defaultDevice: e.target.value } })}
                        className="px-2 py-1 rounded border border-[#D6E6E4] bg-white"
                      >
                        <option value="desktop">Default: Desktop</option>
                        <option value="tablet-portrait">Default: Tablet</option>
                        <option value="mobile-portrait">Default: Mobile</option>
                      </select>
                    </div>
                    <button type="submit" className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#087F7B] text-white font-semibold">
                      <Save className="w-3.5 h-3.5" /> Save Product Changes
                    </button>
                  </form>

                  {/* INDIVIDUAL MODULE MANAGEMENT */}
                  <div className="pt-4 border-t border-[#D6E6E4] space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-sm">Product Modules ({(editingProd.modules || []).length})</h3>
                      <button
                        type="button"
                        onClick={() => setNewModForm({ name: '', summary: '', solves: '', value_prop: '', preview_image: '', capabilitiesText: '' })}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#071415] text-white font-semibold"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add New Module
                      </button>
                    </div>

                    {newModForm && (
                      <form onSubmit={addNewModule} className="p-4 rounded-xl bg-[#F4F7F3] border border-[#087F7B] space-y-2">
                        <div className="font-bold">New Module</div>
                        <input type="text" required placeholder="Module Name" value={newModForm.name} onChange={(e) => setNewModForm({ ...newModForm, name: e.target.value })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4] bg-white" />
                        <textarea rows={2} placeholder="Module Summary" value={newModForm.summary} onChange={(e) => setNewModForm({ ...newModForm, summary: e.target.value })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4] bg-white" />
                        <input type="text" placeholder="Screenshot URL" value={newModForm.preview_image} onChange={(e) => setNewModForm({ ...newModForm, preview_image: e.target.value })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4] bg-white font-mono" />
                        <div className="flex gap-2">
                          <button type="submit" className="px-3 py-1.5 rounded bg-[#087F7B] text-white font-semibold">Create Module</button>
                          <button type="button" onClick={() => setNewModForm(null)} className="px-3 py-1.5 rounded border border-[#D6E6E4]">Cancel</button>
                        </div>
                      </form>
                    )}

                    <div className="space-y-2">
                      {(editingProd.modules || []).map((m: any, idx: number) => (
                        <div key={m.id} className="p-3 rounded-xl border border-[#D6E6E4] bg-[#F4F7F3] flex flex-wrap items-center justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="font-bold">{m.name}</div>
                            <div className="text-[#526160] truncate">{m.summary}</div>
                          </div>
                          <div className="flex items-center gap-1">
                            <button type="button" onClick={() => moveModule(idx, -1)} className="p-1.5 rounded bg-white border border-[#D6E6E4]" title="Move Up"><ArrowUp className="w-3.5 h-3.5" /></button>
                            <button type="button" onClick={() => moveModule(idx, 1)} className="p-1.5 rounded bg-white border border-[#D6E6E4]" title="Move Down"><ArrowDown className="w-3.5 h-3.5" /></button>
                            <button
                              type="button"
                              onClick={() => setEditingMod({ ...m, capabilitiesText: (JSON.parse(m.capabilities_json || '[]') as string[]).join('\n') })}
                              className="px-2.5 py-1.5 rounded bg-[#087F7B] text-white font-semibold"
                            >
                              Edit
                            </button>
                            <button type="button" onClick={() => duplicateModule(m)} className="p-1.5 rounded bg-white border border-[#D6E6E4]" title="Duplicate"><Copy className="w-3.5 h-3.5" /></button>
                            <button type="button" onClick={() => deleteModule(m)} className="p-1.5 rounded bg-white border border-[#D6E6E4] text-[#BA1A1A]" title="Delete"><Trash2 className="w-3.5 h-3.5" /></button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* SEPARATE DEDICATED MODULE EDITING POPUP */}
                    {editingMod && (
                      <div className="fixed inset-0 z-[60] bg-black/65 flex items-center justify-center p-4">
                        <form onSubmit={saveModuleEdit} className="bg-white rounded-2xl max-w-2xl w-full max-h-[88vh] flex flex-col overflow-hidden text-xs shadow-2xl">
                          <div className="p-4 border-b border-[#D6E6E4] flex justify-between items-center bg-[#F4F7F3]">
                            <span className="font-bold text-sm">Edit Module: {editingMod.name}</span>
                            <button type="button" onClick={() => setEditingMod(null)} className="p-1 rounded hover:bg-white"><X className="w-4 h-4" /></button>
                          </div>
                          <div className="p-5 overflow-y-auto space-y-3">
                            <div>
                              <label className="block font-semibold mb-1">Module Name</label>
                              <input type="text" required value={editingMod.name} onChange={(e) => setEditingMod({ ...editingMod, name: e.target.value })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
                            </div>
                            <MediaPicker
                              label="Module Screenshot"
                              value={editingMod.preview_image || ''}
                              onChange={(url) => setEditingMod({ ...editingMod, preview_image: url })}
                            />
                            <div>
                              <label className="block font-semibold mb-1">Summary</label>
                              <textarea rows={2} value={editingMod.summary || ''} onChange={(e) => setEditingMod({ ...editingMod, summary: e.target.value })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label className="block font-semibold mb-1">Problem Solved</label>
                                <input type="text" value={editingMod.solves || ''} onChange={(e) => setEditingMod({ ...editingMod, solves: e.target.value })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
                              </div>
                              <div>
                                <label className="block font-semibold mb-1">Business Value</label>
                                <input type="text" value={editingMod.value_prop || ''} onChange={(e) => setEditingMod({ ...editingMod, value_prop: e.target.value })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
                              </div>
                            </div>
                            <div>
                              <label className="block font-semibold mb-1">Capabilities (one per line)</label>
                              <textarea rows={3} value={editingMod.capabilitiesText || ''} onChange={(e) => setEditingMod({ ...editingMod, capabilitiesText: e.target.value })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
                            </div>
                          </div>
                          <div className="p-4 border-t border-[#D6E6E4] flex justify-end gap-2 bg-[#F4F7F3]">
                            <button type="button" onClick={() => setEditingMod(null)} className="px-4 py-2 rounded border border-[#D6E6E4]">Cancel</button>
                            <button type="submit" className="px-5 py-2 rounded bg-[#087F7B] text-white font-semibold">Save Module</button>
                          </div>
                        </form>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {prodWizardOpen && (
            <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="font-bold">19-Stage Product Creation Wizard</h2>
                  <button type="button" onClick={() => setProdWizardOpen(false)} className="text-xs font-mono">Close</button>
                </div>
                <div className="flex flex-wrap gap-1">
                  {PRODUCT_19_STAGES.map((st, idx) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setProdStage(idx)}
                      className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                        idx === prodStage ? 'bg-[#087F7B] text-white' : 'bg-[#EEF2EE] text-[#526160]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block font-semibold mb-1">Product Name *</label>
                    <input type="text" value={newProd.name} onChange={(e) => setNewProd({ ...newProd, name: e.target.value, slug: slugify(e.target.value) })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" placeholder="e.g. ZENTRO LOGISTICS" />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Tagline</label>
                    <input type="text" value={newProd.tagline} onChange={(e) => setNewProd({ ...newProd, tagline: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Short Summary</label>
                    <textarea rows={2} value={newProd.shortSummary} onChange={(e) => setNewProd({ ...newProd, shortSummary: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
                  </div>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#EEF2EE]">
                  <button type="button" onClick={() => setProdStage((s) => Math.max(0, s - 1))} className="px-3 py-1.5 rounded border border-[#D6E6E4] text-xs">Prev Stage</button>
                  {prodStage < 18 ? (
                    <button type="button" onClick={() => setProdStage((s) => s + 1)} className="px-4 py-1.5 rounded bg-[#087F7B] text-white text-xs font-semibold">Next Stage</button>
                  ) : (
                    <button type="button" onClick={createProduct} className="px-4 py-1.5 rounded bg-[#087F7B] text-white text-xs font-semibold">Create & Publish Product</button>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* THEATRE STUDIO TAB */}
      {tab === 'theatre' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-4">
            <h1 className="text-xl font-bold flex items-center gap-2">
              <Video className="w-5 h-5 text-[#087F7B]" /> Product Demonstration Theatre Studio
            </h1>
            <form onSubmit={createDemo} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Target Product</label>
                <select
                  value={demoForm.productId}
                  onChange={(e) => setDemoForm({ ...demoForm, productId: e.target.value })}
                  className="w-full px-3 py-2 rounded border border-[#D6E6E4]"
                >
                  {(prodRes?.products || []).map((p: any) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Demonstration Title *</label>
                <input type="text" required value={demoForm.title} onChange={(e) => setDemoForm({ ...demoForm, title: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" placeholder="e.g. POS Billing & Held Bills Walkthrough" />
              </div>
              <MediaPicker
                label="Demonstration Video (Upload MP4/WebM, Library, or URL)"
                accept="video"
                value={demoForm.videoUrl}
                onChange={(url) => setDemoForm({ ...demoForm, videoUrl: url })}
              />
              <MediaPicker
                label="Demonstration Thumbnail"
                accept="image"
                value={demoForm.thumbnailUrl}
                onChange={(url) => setDemoForm({ ...demoForm, thumbnailUrl: url })}
              />
              <div>
                <label className="block font-semibold mb-1">Initial Chapter Title</label>
                <input type="text" value={demoForm.chapterTitle} onChange={(e) => setDemoForm({ ...demoForm, chapterTitle: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Interactive Hotspot Label</label>
                <input type="text" value={demoForm.hotspotLabel} onChange={(e) => setDemoForm({ ...demoForm, hotspotLabel: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
              </div>
              <button type="submit" className="w-full py-2.5 rounded-lg bg-[#087F7B] text-white font-semibold">
                Add Demonstration to Theatre
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-3">
            <h2 className="font-bold text-sm">Configured Demonstrations</h2>
            {(prodRes?.products || []).map((p: any) => (
              <div key={p.id} className="space-y-2 pb-3 border-b border-[#EEF2EE]">
                <div className="text-xs font-mono font-bold text-[#087F7B]">{p.name} ({(p.demonstrations || []).length})</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(p.demonstrations || []).map((d: any) => (
                    <div key={d.id} className="p-2.5 rounded-lg bg-[#F4F7F3] border border-[#D6E6E4] text-xs flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-semibold truncate">{d.title}</div>
                        <div className="text-[10px] font-mono text-[#526160]">{d.video_url ? 'Video attached' : 'Screenshot stage'}</div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEditingDemo({ ...d, videoUrl: d.video_url || '', thumbnailUrl: d.thumbnail_url || '' })}
                          className="px-2 py-1 rounded bg-[#087F7B] text-white font-semibold text-[11px]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!window.confirm(`Delete demonstration "${d.title}"?`)) return;
                            await apiFetch(`/api/admin/demonstrations/${d.id}`, { method: 'DELETE' });
                            qc.invalidateQueries({ queryKey: ['admin-products'] });
                          }}
                          className="p-1 text-[#BA1A1A]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {editingDemo && (
            <div className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center p-4">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await apiFetch(`/api/admin/demonstrations/${editingDemo.id}`, {
                    method: 'PUT',
                    body: JSON.stringify({
                      title: editingDemo.title,
                      description: editingDemo.description,
                      videoUrl: editingDemo.videoUrl || null,
                      thumbnailUrl: editingDemo.thumbnailUrl || null,
                    }),
                  });
                  setMsg(`Updated demonstration "${editingDemo.title}".`);
                  setEditingDemo(null);
                  qc.invalidateQueries({ queryKey: ['admin-products'] });
                }}
                className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-3 text-xs"
              >
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-sm">Edit Demonstration Video</h3>
                  <button type="button" onClick={() => setEditingDemo(null)}><X className="w-4 h-4" /></button>
                </div>
                <input type="text" required value={editingDemo.title} onChange={(e) => setEditingDemo({ ...editingDemo, title: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
                <textarea rows={2} value={editingDemo.description || ''} onChange={(e) => setEditingDemo({ ...editingDemo, description: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
                <MediaPicker label="Video (Upload MP4/WebM, Library, or URL)" accept="video" value={editingDemo.videoUrl || ''} onChange={(url) => setEditingDemo({ ...editingDemo, videoUrl: url })} />
                <MediaPicker label="Thumbnail Image" accept="image" value={editingDemo.thumbnailUrl || ''} onChange={(url) => setEditingDemo({ ...editingDemo, thumbnailUrl: url })} />
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setEditingDemo(null)} className="px-4 py-2 rounded border border-[#D6E6E4]">Cancel</button>
                  <button type="submit" className="px-5 py-2 rounded bg-[#087F7B] text-white font-semibold">Save Video</button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}

      {/* PROJECTS & CUSTOM FIELDS TAB */}
      {tab === 'projects' && (
        <div className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">Project Management & Custom Fields</h1>
              <p className="text-sm text-[#526160]">Edit all 7 existing projects, manage screenshots, or add new projects & custom fields.</p>
            </div>
            <button
              type="button"
              onClick={openCreateProject}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#087F7B] text-white text-xs font-semibold"
            >
              <FolderKanban className="w-4 h-4" /> + Add Project
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(projRes?.projects || []).map((proj: any) => (
              <div key={proj.id} className="rounded-xl bg-white border border-[#D6E6E4] p-4 space-y-3 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <div className="text-[11px] font-mono text-[#087F7B]">{proj.category}</div>
                  <div className="font-bold text-sm">{proj.name}</div>
                  <div className="text-xs text-[#526160] line-clamp-2">{proj.description}</div>
                  <div className="text-[11px] font-mono text-[#778581]">{proj.status_label}</div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#EEF2EE]">
                  <button
                    type="button"
                    onClick={() => openEditProject(proj)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#087F7B] text-white text-xs font-semibold"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit Project
                  </button>
                  <button type="button" onClick={() => deleteProject(proj)} className="p-1.5 text-[#BA1A1A]" title="Delete">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* UNIFIED PROJECT EDITOR MODAL (CREATE & EDIT) */}
          {editingProj && (
            <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
              <form onSubmit={saveProjectUnified} className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden text-xs">
                <div className="p-4 border-b border-[#D6E6E4] flex items-center justify-between bg-[#F4F7F3]">
                  <h2 className="font-bold text-base">
                    {editingProj._mode === 'create' ? 'Create New Project (Unified Editor)' : `Edit Project: ${editingProj.name}`}
                  </h2>
                  <button type="button" onClick={() => setEditingProj(null)}><X className="w-4 h-4" /></button>
                </div>
                <div className="p-6 overflow-y-auto space-y-5">
                  {/* Basic Information */}
                  <div className="space-y-3">
                    <div className="font-bold text-xs uppercase tracking-wider text-[#087F7B]">1. Basic Information</div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block font-semibold mb-1">Project Name *</label>
                        <input type="text" required value={editingProj.name} onChange={(e) => setEditingProj({ ...editingProj, name: e.target.value, ...(editingProj._mode === 'create' ? { slug: slugify(e.target.value) } : {}) })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">URL Slug *</label>
                        <input type="text" required value={editingProj.slug || ''} onChange={(e) => setEditingProj({ ...editingProj, slug: slugify(e.target.value) })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4] font-mono" />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Category</label>
                        <input type="text" value={editingProj.category || ''} onChange={(e) => setEditingProj({ ...editingProj, category: e.target.value })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Industry</label>
                        <input type="text" value={editingProj.industry || ''} onChange={(e) => setEditingProj({ ...editingProj, industry: e.target.value })} placeholder="e.g. Retail, Fitness, Education" className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Classification</label>
                        <input type="text" value={editingProj.classification || ''} onChange={(e) => setEditingProj({ ...editingProj, classification: e.target.value })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Development Status Label</label>
                        <input type="text" value={editingProj.status || ''} onChange={(e) => setEditingProj({ ...editingProj, status: e.target.value })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Publish Status</label>
                        <select value={editingProj.publishStatus || 'published'} onChange={(e) => setEditingProj({ ...editingProj, publishStatus: e.target.value })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]">
                          <option value="published">Published (Live)</option>
                          <option value="draft">Draft (Hidden)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Display Order</label>
                        <input type="number" value={editingProj.sortOrder || 0} onChange={(e) => setEditingProj({ ...editingProj, sortOrder: Number(e.target.value) })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
                      </div>
                      <label className="flex items-center gap-2 font-semibold pt-5">
                        <input type="checkbox" checked={Boolean(editingProj.isFeatured)} onChange={(e) => setEditingProj({ ...editingProj, isFeatured: e.target.checked })} />
                        Featured Project
                      </label>
                    </div>
                  </div>

                  {/* Business Information */}
                  <div className="space-y-3 pt-3 border-t border-[#EEF2EE]">
                    <div className="font-bold text-xs uppercase tracking-wider text-[#087F7B]">2. Business & Technical Information</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold mb-1">Short Description</label>
                        <textarea rows={2} value={editingProj.description || ''} onChange={(e) => setEditingProj({ ...editingProj, description: e.target.value })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Full Project Overview</label>
                        <textarea rows={2} value={editingProj.overview || ''} onChange={(e) => setEditingProj({ ...editingProj, overview: e.target.value })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Business Problem</label>
                        <textarea rows={2} value={editingProj.problem || ''} onChange={(e) => setEditingProj({ ...editingProj, problem: e.target.value })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Proposed Solution</label>
                        <textarea rows={2} value={editingProj.solution || ''} onChange={(e) => setEditingProj({ ...editingProj, solution: e.target.value })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Key Features (one per line)</label>
                        <textarea rows={3} value={editingProj.featuresText || ''} onChange={(e) => setEditingProj({ ...editingProj, featuresText: e.target.value })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Business Benefits (one per line)</label>
                        <textarea rows={3} value={editingProj.benefitsText || ''} onChange={(e) => setEditingProj({ ...editingProj, benefitsText: e.target.value })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold mb-1">Target Audience</label>
                        <input type="text" value={editingProj.targetAudience || ''} onChange={(e) => setEditingProj({ ...editingProj, targetAudience: e.target.value })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Technology Stack (comma separated)</label>
                        <input type="text" value={editingProj.techText || ''} onChange={(e) => setEditingProj({ ...editingProj, techText: e.target.value })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
                      </div>
                    </div>
                  </div>

                  {/* Media, URLs & Live Preview */}
                  <div className="space-y-3 pt-3 border-t border-[#EEF2EE]">
                    <div className="font-bold text-xs uppercase tracking-wider text-[#087F7B]">3. Media, Live URLs & Preview Settings</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold mb-1">Live Website URL (or #deployment-url-pending)</label>
                        <input type="text" value={editingProj.live || ''} onChange={(e) => setEditingProj({ ...editingProj, live: e.target.value })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4] font-mono" />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Optional GitHub Repository URL</label>
                        <input type="text" value={editingProj.repoUrl || ''} onChange={(e) => setEditingProj({ ...editingProj, repoUrl: e.target.value })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4] font-mono" />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <MediaPicker
                        label="Project Cover Image"
                        value={editingProj.image || ''}
                        onChange={(url) => setEditingProj({ ...editingProj, image: url })}
                      />
                      <MediaPicker
                        label="Project Demonstration Video (Optional)"
                        accept="video"
                        value={editingProj.demoVideoUrl || ''}
                        onChange={(url) => setEditingProj({ ...editingProj, demoVideoUrl: url })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2 pt-2 border-t border-[#EEF2EE]">
                    <div className="flex justify-between items-center">
                      <span className="font-bold">Project Screenshots ({editingProj.shots.length})</span>
                      <button
                        type="button"
                        onClick={() => setEditingProj({ ...editingProj, shots: [...editingProj.shots, { src: '/projects/servora.png', label: 'New screenshot' }] })}
                        className="px-2.5 py-1 rounded bg-[#071415] text-white font-semibold"
                      >
                        + Add Screenshot
                      </button>
                    </div>
                    {editingProj.shots.map((sh: any, i: number) => (
                      <div key={i} className="p-3 rounded-xl bg-[#F4F7F3] border border-[#D6E6E4] space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold">Screenshot #{i + 1}</span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={i === 0}
                              onClick={() => {
                                const next = [...editingProj.shots];
                                [next[i - 1], next[i]] = [next[i], next[i - 1]];
                                setEditingProj({ ...editingProj, shots: next });
                              }}
                              className="p-1 rounded bg-white border border-[#D6E6E4] disabled:opacity-40"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              disabled={i === editingProj.shots.length - 1}
                              onClick={() => {
                                const next = [...editingProj.shots];
                                [next[i + 1], next[i]] = [next[i], next[i + 1]];
                                setEditingProj({ ...editingProj, shots: next });
                              }}
                              className="p-1 rounded bg-white border border-[#D6E6E4] disabled:opacity-40"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingProj({ ...editingProj, image: sh.src })}
                              className="px-2 py-1 rounded bg-white border border-[#D6E6E4] text-[10px] font-semibold"
                            >
                              Set as Cover
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingProj({ ...editingProj, shots: editingProj.shots.filter((_: any, idx: number) => idx !== i) })}
                              className="px-2 py-1 rounded bg-white border border-[#D6E6E4] text-[#BA1A1A] font-semibold text-[10px]"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                        <MediaPicker
                          label=""
                          value={sh.src}
                          onChange={(url) => {
                            const next = [...editingProj.shots];
                            next[i] = { ...next[i], src: url };
                            setEditingProj({ ...editingProj, shots: next });
                          }}
                        />
                        <input
                          type="text"
                          placeholder="Screenshot caption"
                          value={sh.label}
                          onChange={(e) => {
                            const next = [...editingProj.shots];
                            next[i] = { ...next[i], label: e.target.value };
                            setEditingProj({ ...editingProj, shots: next });
                          }}
                          className="w-full px-2.5 py-1.5 rounded border border-[#D6E6E4] bg-white"
                        />
                      </div>
                    ))}

                    {/* Screenshot Carousel Settings */}
                    <div className="p-3 rounded-xl bg-[#F4F7F3] border border-[#D6E6E4] space-y-2">
                      <div className="font-bold">Screenshot Carousel Settings</div>
                      <div className="flex flex-wrap gap-4 items-center">
                        <label className="flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={editingProj.carouselSettings?.autoplay !== false}
                            onChange={(e) => setEditingProj({ ...editingProj, carouselSettings: { ...editingProj.carouselSettings, autoplay: e.target.checked } })}
                          />
                          Autoplay
                        </label>
                        <label className="flex items-center gap-1.5">
                          <span>Duration (ms):</span>
                          <input
                            type="number"
                            min={2000}
                            max={15000}
                            step={500}
                            value={editingProj.carouselSettings?.durationMs || 5000}
                            onChange={(e) => setEditingProj({ ...editingProj, carouselSettings: { ...editingProj.carouselSettings, durationMs: Number(e.target.value) } })}
                            className="w-20 px-2 py-1 rounded border border-[#D6E6E4] bg-white"
                          />
                        </label>
                        <select
                          value={editingProj.carouselSettings?.imageFit || 'contain'}
                          onChange={(e) => setEditingProj({ ...editingProj, carouselSettings: { ...editingProj.carouselSettings, imageFit: e.target.value } })}
                          className="px-2 py-1 rounded border border-[#D6E6E4] bg-white"
                        >
                          <option value="contain">Fit: Contain (Preserve Full View)</option>
                          <option value="cover">Fit: Cover</option>
                        </select>
                      </div>
                    </div>
                    {/* SEO & Metadata */}
                    <div className="pt-3 border-t border-[#EEF2EE] space-y-2">
                      <div className="font-bold text-xs uppercase tracking-wider text-[#087F7B]">5. SEO & Advanced</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input type="text" placeholder="SEO Title" value={editingProj.seoTitle || ''} onChange={(e) => setEditingProj({ ...editingProj, seoTitle: e.target.value })} className="px-3 py-1.5 rounded border border-[#D6E6E4]" />
                        <input type="text" placeholder="SEO Description" value={editingProj.seoDescription || ''} onChange={(e) => setEditingProj({ ...editingProj, seoDescription: e.target.value })} className="px-3 py-1.5 rounded border border-[#D6E6E4]" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="p-4 border-t border-[#D6E6E4] flex justify-end gap-2 bg-[#F4F7F3]">
                  <button type="button" onClick={() => setEditingProj(null)} className="px-4 py-2 rounded border border-[#D6E6E4]">Cancel</button>
                  <button type="submit" className="px-5 py-2 rounded bg-[#087F7B] text-white font-semibold">
                    {editingProj._mode === 'create' ? 'Create & Publish Project' : 'Save Project'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Custom Field Builder (20 Field Types) */}
          <div className="rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-4">
            <h2 className="font-bold text-base">Custom Field Definitions (20 Supported Types)</h2>
            <form onSubmit={createCustomField} className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
              <select value={cfForm.entityType} onChange={(e) => setCfForm({ ...cfForm, entityType: e.target.value })} className="px-3 py-2 rounded border border-[#D6E6E4]">
                <option value="project">Project</option>
                <option value="product">Product</option>
                <option value="service">Service</option>
                <option value="page">Page</option>
              </select>
              <input type="text" required placeholder="Field Label" value={cfForm.label} onChange={(e) => setCfForm({ ...cfForm, label: e.target.value, fieldKey: slugify(e.target.value) })} className="px-3 py-2 rounded border border-[#D6E6E4]" />
              <select value={cfForm.fieldType} onChange={(e) => setCfForm({ ...cfForm, fieldType: e.target.value })} className="px-3 py-2 rounded border border-[#D6E6E4]">
                {CUSTOM_FIELD_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <button type="submit" className="px-4 py-2 rounded bg-[#087F7B] text-white font-semibold">Add Custom Field</button>
            </form>
            <div className="flex flex-wrap gap-2">
              {(cfRes?.fields || []).map((f: any) => (
                <span key={f.id} className="px-3 py-1 rounded-full bg-[#F4F7F3] border border-[#D6E6E4] text-xs font-mono">
                  {f.entity_type}.{f.field_key} ({f.field_type})
                </span>
              ))}
            </div>
          </div>

        </div>
      )}
    </div>
  );
};
