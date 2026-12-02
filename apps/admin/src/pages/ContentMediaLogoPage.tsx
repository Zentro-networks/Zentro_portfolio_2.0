import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Edit3, Image as ImageIcon, Plus, Trash2, Upload, X } from 'lucide-react';
import { OFFICIAL_LOGOS, ZentroLogo, type OfficialLogoVariant } from '@zentro/ui';
import { apiFetch } from '../lib/api';
import { MediaPicker } from '../components/MediaPicker';
import { useFeedback } from '../components/FeedbackContext';

export const ContentMediaLogoPage: React.FC<{ tab: 'cms' | 'media' | 'brand-pwa' }> = ({ tab }) => {
  const qc = useQueryClient();
  const toast = useFeedback();
  const { data: settingsRes } = useQuery({ queryKey: ['admin-settings'], queryFn: () => apiFetch('/api/admin/settings') });
  const { data: mediaRes } = useQuery({ queryKey: ['admin-media'], queryFn: () => apiFetch('/api/admin/media') });
  const { data: svcRes } = useQuery({ queryKey: ['admin-services'], queryFn: () => apiFetch('/api/admin/services') });
  const { data: techRes } = useQuery({ queryKey: ['admin-tech'], queryFn: () => apiFetch('/api/admin/technologies') });

  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [editingSvc, setEditingSvc] = useState<any>(null);
  const [addingSvc, setAddingSvc] = useState<any>(null);
  const [editingTech, setEditingTech] = useState<any>(null);
  const [addingTech, setAddingTech] = useState<any>(null);

  const createService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addingSvc?.name) return;
    await apiFetch('/api/admin/services', {
      method: 'POST',
      body: JSON.stringify({
        name: addingSvc.name,
        icon: addingSvc.icon || 'Code2',
        short_description: addingSvc.short_description,
        full_description: addingSvc.full_description,
        deliverables: (addingSvc.deliverablesText || '').split('\n').map((s: string) => s.trim()).filter(Boolean),
        technologies: { suitableFor: addingSvc.suitableFor || '', businessValue: addingSvc.businessValue || '' },
      }),
    });
    setMsg(`Created service "${addingSvc.name}".`);
    toast.success('Service Created', `Created service "${addingSvc.name}".`);
    setAddingSvc(null);
    qc.invalidateQueries({ queryKey: ['admin-services'] });
  };

  const deleteService = async (s: any) => {
    const ok = await toast.confirm({ title: 'Delete Service?', message: `Delete service "${s.name}"?`, confirmLabel: 'Delete', destructive: true });
    if (!ok) return;
    await apiFetch(`/api/admin/services/${s.id}`, { method: 'DELETE' });
    setMsg(`Deleted service "${s.name}".`);
    toast.success('Service Deleted', `Deleted "${s.name}".`);
    qc.invalidateQueries({ queryKey: ['admin-services'] });
  };

  const createTech = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addingTech?.name) return;
    await apiFetch('/api/admin/technologies', {
      method: 'POST',
      body: JSON.stringify(addingTech),
    });
    setMsg(`Added technology "${addingTech.name}".`);
    toast.success('Technology Added', `Added "${addingTech.name}".`);
    setAddingTech(null);
    qc.invalidateQueries({ queryKey: ['admin-tech'] });
  };

  const deleteTech = async (t: any) => {
    const ok = await toast.confirm({ title: 'Delete Technology?', message: `Delete technology "${t.name}"?`, confirmLabel: 'Delete', destructive: true });
    if (!ok) return;
    await apiFetch(`/api/admin/technologies/${t.id}`, { method: 'DELETE' });
    toast.success('Technology Deleted', `Deleted "${t.name}".`);
    qc.invalidateQueries({ queryKey: ['admin-tech'] });
  };

  const saveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSvc) return;
    await apiFetch(`/api/admin/services/${editingSvc.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        name: editingSvc.name,
        short_description: editingSvc.short_description,
        full_description: editingSvc.full_description,
      }),
    });
    setMsg(`Updated service "${editingSvc.name}".`);
    toast.success('Service Updated', `Updated "${editingSvc.name}".`);
    setEditingSvc(null);
    qc.invalidateQueries({ queryKey: ['admin-services'] });
  };

  const saveTech = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTech) return;
    await apiFetch(`/api/admin/technologies/${editingTech.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        name: editingTech.name,
        category: editingTech.category,
        description: editingTech.description,
      }),
    });
    setMsg(`Updated technology "${editingTech.name}".`);
    toast.success('Technology Updated', `Updated "${editingTech.name}".`);
    setEditingTech(null);
    qc.invalidateQueries({ queryKey: ['admin-tech'] });
  };

  const brandDraft = settingsRes?.settings?.brand_settings?.draft || {};
  const pwaDraft = settingsRes?.settings?.pwa_settings?.draft || {};
  const [logoAssignments, setLogoAssignments] = useState<Record<string, OfficialLogoVariant>>({});

  const saveLogoPlacement = async (placement: string, variant: OfficialLogoVariant) => {
    const next = {
      ...brandDraft,
      logos: { ...(brandDraft.logos || {}), ...logoAssignments, [placement]: variant },
    };
    setLogoAssignments((prev) => ({ ...prev, [placement]: variant }));
    await apiFetch('/api/admin/settings/brand_settings', {
      method: 'PUT',
      body: JSON.stringify({ value: next, publishNow: true }),
    });
    setMsg(`Updated ${placement} logo assignment to ${variant}.`);
    toast.success('Brand Logo Updated', `Assigned ${variant} to ${placement}.`);
    qc.invalidateQueries({ queryKey: ['admin-settings'] });
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr('');
    setMsg('');
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'uploads');
    try {
      await apiFetch('/api/admin/media/upload', { method: 'POST', body: fd });
      setMsg(`Uploaded ${file.name} to Media Library.`);
      toast.success('File Uploaded', `${file.name} uploaded to Supabase Storage.`);
      qc.invalidateQueries({ queryKey: ['admin-media'] });
    } catch (error: any) {
      setErr(error.message);
      toast.error('Upload Failed', error.message);
    }
  };

  const deleteMedia = async (id: string) => {
    const ok = await toast.confirm({ title: 'Delete Media Asset?', message: 'Remove this file from Media Library?', confirmLabel: 'Delete', destructive: true });
    if (!ok) return;
    setErr('');
    try {
      await apiFetch(`/api/admin/media/${id}`, { method: 'DELETE' });
      toast.success('Media Deleted', 'Asset removed from Media Library.');
      qc.invalidateQueries({ queryKey: ['admin-media'] });
    } catch (error: any) {
      setErr(error.message);
      toast.error('Delete Failed', error.message);
    }
  };

  const savePwa = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = new FormData(e.target as HTMLFormElement);
    const next = {
      ...pwaDraft,
      appName: form.get('appName'),
      shortName: form.get('shortName'),
      headline: form.get('headline'),
      cooldownDays: Number(form.get('cooldownDays') || 7),
    };
    await apiFetch('/api/admin/settings/pwa_settings', {
      method: 'PUT',
      body: JSON.stringify({ value: next, publishNow: true }),
    });
    setMsg('PWA settings saved & published.');
    qc.invalidateQueries({ queryKey: ['admin-settings'] });
  };

  return (
    <div className="space-y-6">
      {msg && <div className="p-3 rounded-lg bg-[#E6F6EC] text-[#006E2D] text-xs font-semibold">{msg}</div>}
      {err && <div className="p-3 rounded-lg bg-[#FFEDEA] text-[#BA1A1A] text-xs font-semibold">{err}</div>}

      {tab === 'cms' && (
        <div className="space-y-6">
          <h1 className="text-2xl font-bold">Services, Company & Technology CMS</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-sm">Services ({(svcRes?.services || []).length})</h2>
                <button type="button" onClick={() => setAddingSvc({ name: '', icon: 'Code2', short_description: '', full_description: '', deliverablesText: '' })} className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#087F7B] text-white text-xs font-semibold">
                  <Plus className="w-3.5 h-3.5" /> Add Service
                </button>
              </div>
              {(svcRes?.services || []).map((s: any) => (
                <div key={s.id} className="p-3 rounded-lg bg-[#F4F7F3] text-xs flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold">{s.name}</div>
                    <div className="text-[#526160]">{s.short_description}</div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button type="button" onClick={() => setEditingSvc({ ...s })} className="px-2.5 py-1 rounded bg-[#087F7B] text-white font-semibold inline-flex items-center gap-1">
                      <Edit3 className="w-3 h-3" /> Edit
                    </button>
                    <button type="button" onClick={() => deleteService(s)} className="p-1 text-[#BA1A1A]" title="Delete">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-sm">Technologies ({(techRes?.technologies || []).length})</h2>
                <button type="button" onClick={() => setAddingTech({ name: '', category: 'Frontend', description: '', logo_url: '', website_url: '' })} className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#087F7B] text-white text-xs font-semibold">
                  <Plus className="w-3.5 h-3.5" /> Add Technology
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(techRes?.technologies || []).map((t: any) => (
                  <div key={t.id} className="p-3 rounded-lg bg-[#F4F7F3] text-xs flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-[#087F7B] text-[10px]">{t.category}</span>
                      <div className="font-bold">{t.name}</div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button type="button" onClick={() => setEditingTech({ ...t })} className="px-2 py-1 rounded border border-[#D6E6E4] bg-white text-[11px] font-semibold">
                        Edit
                      </button>
                      <button type="button" onClick={() => deleteTech(t)} className="p-1 text-[#BA1A1A]" title="Delete">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {addingSvc && (
            <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
              <form onSubmit={createService} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-3 text-xs">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-sm">Add New Service</h3>
                  <button type="button" onClick={() => setAddingSvc(null)}><X className="w-4 h-4" /></button>
                </div>
                <input type="text" required placeholder="Service Name" value={addingSvc.name} onChange={(e) => setAddingSvc({ ...addingSvc, name: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
                <input type="text" required placeholder="Short Description" value={addingSvc.short_description} onChange={(e) => setAddingSvc({ ...addingSvc, short_description: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
                <textarea rows={3} placeholder="Full Description" value={addingSvc.full_description} onChange={(e) => setAddingSvc({ ...addingSvc, full_description: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
                <textarea rows={2} placeholder="Deliverables (one per line)" value={addingSvc.deliverablesText} onChange={(e) => setAddingSvc({ ...addingSvc, deliverablesText: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
                <button type="submit" className="px-4 py-2 rounded bg-[#087F7B] text-white font-semibold">Create Service</button>
              </form>
            </div>
          )}

          {addingTech && (
            <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
              <form onSubmit={createTech} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3 text-xs">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-sm">Add New Technology</h3>
                  <button type="button" onClick={() => setAddingTech(null)}><X className="w-4 h-4" /></button>
                </div>
                <input type="text" required placeholder="Technology Name" value={addingTech.name} onChange={(e) => setAddingTech({ ...addingTech, name: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
                <select value={addingTech.category} onChange={(e) => setAddingTech({ ...addingTech, category: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]">
                  {['Frontend', 'Backend', 'Database', 'Cloud & DevOps', 'Mobile Development', 'Cybersecurity', 'API Integrations', 'Automation'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <textarea rows={2} placeholder="Description & Application" value={addingTech.description} onChange={(e) => setAddingTech({ ...addingTech, description: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
                <MediaPicker label="Technology Logo" value={addingTech.logo_url || ''} onChange={(url) => setAddingTech({ ...addingTech, logo_url: url })} />
                <button type="submit" className="px-4 py-2 rounded bg-[#087F7B] text-white font-semibold">Add Technology</button>
              </form>
            </div>
          )}

          {editingSvc && (
            <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
              <form onSubmit={saveService} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-3 text-xs">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-sm">Edit Service: {editingSvc.name}</h3>
                  <button type="button" onClick={() => setEditingSvc(null)}><X className="w-4 h-4" /></button>
                </div>
                <input type="text" required value={editingSvc.name} onChange={(e) => setEditingSvc({ ...editingSvc, name: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
                <input type="text" required value={editingSvc.short_description} onChange={(e) => setEditingSvc({ ...editingSvc, short_description: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
                <textarea rows={3} value={editingSvc.full_description} onChange={(e) => setEditingSvc({ ...editingSvc, full_description: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
                <button type="submit" className="px-4 py-2 rounded bg-[#087F7B] text-white font-semibold">Save Service</button>
              </form>
            </div>
          )}

          {editingTech && (
            <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
              <form onSubmit={saveTech} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-3 text-xs">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-sm">Edit Technology: {editingTech.name}</h3>
                  <button type="button" onClick={() => setEditingTech(null)}><X className="w-4 h-4" /></button>
                </div>
                <input type="text" required value={editingTech.name} onChange={(e) => setEditingTech({ ...editingTech, name: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
                <input type="text" required value={editingTech.category} onChange={(e) => setEditingTech({ ...editingTech, category: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
                <textarea rows={2} value={editingTech.description || ''} onChange={(e) => setEditingTech({ ...editingTech, description: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
                <button type="submit" className="px-4 py-2 rounded bg-[#087F7B] text-white font-semibold">Save Technology</button>
              </form>
            </div>
          )}
        </div>
      )}

      {tab === 'media' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">Media Library (DAM) & Official Logo Studio</h1>
              <p className="text-sm text-[#526160]">All 5 official 4K/HD ZENTRO logos + 68 portfolio assets with usage protection.</p>
            </div>
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#087F7B] text-white text-xs font-semibold cursor-pointer">
              <Upload className="w-4 h-4" /> Upload Media
              <input type="file" className="hidden" onChange={handleUpload} accept="image/*,video/mp4,video/webm,application/pdf" />
            </label>
          </div>

          {/* Advanced Logo Management Studio */}
          <div className="rounded-xl bg-[#071415] text-white border border-[#00A99D]/30 p-5 space-y-4">
            <h2 className="font-bold text-base text-[#95F2ED]">Official ZENTRO Brand Logos (5 Variations)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {(Object.keys(OFFICIAL_LOGOS) as OfficialLogoVariant[]).map((key) => {
                const meta = OFFICIAL_LOGOS[key];
                return (
                  <div key={key} className={`rounded-xl p-3 border border-white/15 space-y-2 ${meta.background === 'light' ? 'bg-[#F4F7F3] text-[#172524]' : 'bg-[#040C0D] text-white'}`}>
                    <div className="h-16 flex items-center justify-center">
                      <ZentroLogo variant={key} size="sm" />
                    </div>
                    <div className="text-xs font-bold">{meta.label}</div>
                    <div className="text-[10px] opacity-75">{meta.description}</div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-white/10 text-xs">
              {['desktopNavDark', 'hero', 'footer', 'adminLogin', 'adminSidebar', 'pwaBadge'].map((placement) => (
                <div key={placement}>
                  <label className="block font-mono text-[#00A99D] mb-1">{placement}</label>
                  <select
                    value={logoAssignments[placement] || brandDraft?.logos?.[placement] || 'logo_1'}
                    onChange={(e) => saveLogoPlacement(placement, e.target.value as OfficialLogoVariant)}
                    className="w-full px-2.5 py-1.5 rounded bg-[#040C0D] border border-white/20 text-white"
                  >
                    {(Object.keys(OFFICIAL_LOGOS) as OfficialLogoVariant[]).map((k) => (
                      <option key={k} value={k}>{OFFICIAL_LOGOS[k].label}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>

          {/* Media Assets Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
            {(mediaRes?.assets || []).slice(0, 36).map((a: any) => (
              <div key={a.id} className="rounded-xl bg-white border border-[#D6E6E4] overflow-hidden flex flex-col justify-between">
                <div className="aspect-video bg-[#040C0D] flex items-center justify-center overflow-hidden">
                  <img src={a.webp_url || a.url} alt={a.alt_text} loading="lazy" className="w-full h-full object-cover" />
                </div>
                <div className="p-2 flex items-center justify-between gap-1 text-[11px]">
                  <span className="truncate font-mono">{a.filename}</span>
                  <button type="button" onClick={() => deleteMedia(a.id)} className="text-[#BA1A1A]" title="Delete">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'brand-pwa' && (
        <div className="space-y-6">
          <h1 className="text-2xl font-bold">Global Brand, SEO, Legal & PWA Installation Manager</h1>
          <form onSubmit={savePwa} className="rounded-xl bg-white border border-[#D6E6E4] p-6 space-y-4 max-w-2xl text-xs">
            <h2 className="font-bold text-sm flex items-center gap-2"><ImageIcon className="w-4 h-4 text-[#087F7B]" /> PWA App & Prompt Settings</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1">App Name</label>
                <input name="appName" defaultValue={pwaDraft.appName || 'ZENTRO NETWORKS'} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Short Name</label>
                <input name="shortName" defaultValue={pwaDraft.shortName || 'ZENTRO'} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Install Prompt Headline</label>
                <input name="headline" defaultValue={pwaDraft.headline || 'Install ZENTRO NETWORKS'} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Dismiss Cooldown (Days)</label>
                <input name="cooldownDays" type="number" defaultValue={pwaDraft.cooldownDays || 7} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
              </div>
            </div>
            <button type="submit" className="px-5 py-2 rounded-lg bg-[#087F7B] text-white font-semibold">
              Save & Publish PWA Configuration
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
