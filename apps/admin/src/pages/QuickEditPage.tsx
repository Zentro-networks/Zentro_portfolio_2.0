import React, { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { CheckCircle2, Loader2, MonitorSmartphone, Save, Zap } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useFeedback } from '../components/FeedbackContext';

type QuickScope =
  | `page:${string}`
  | 'system:about'
  | 'system:products'
  | 'system:projects'
  | 'system:services';

export const QuickEditPage: React.FC = () => {
  const qc = useQueryClient();
  const toast = useFeedback();
  const { data: pagesRes } = useQuery({ queryKey: ['admin-pages'], queryFn: () => apiFetch('/api/admin/pages') });
  const { data: settingsRes } = useQuery({ queryKey: ['admin-settings'], queryFn: () => apiFetch('/api/admin/settings') });
  const { data: productsRes } = useQuery({ queryKey: ['admin-products'], queryFn: () => apiFetch('/api/admin/products') });
  const { data: projectsRes } = useQuery({ queryKey: ['admin-projects'], queryFn: () => apiFetch('/api/admin/projects') });
  const { data: servicesRes } = useQuery({ queryKey: ['admin-services'], queryFn: () => apiFetch('/api/admin/services') });

  const pages: any[] = pagesRes?.pages || [];
  const [scope, setScope] = useState<QuickScope>('page:home');
  const selectedSlug = scope.startsWith('page:') ? scope.slice(5) : 'home';
  const activePage = pages.find((p: any) => p.slug === selectedSlug) || pages[0];
  const companyDraft = settingsRes?.settings?.company_info?.draft || {};

  const [sections, setSections] = useState<any[]>([]);
  const [company, setCompany] = useState<any>({});
  const [products, setProducts] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (activePage?.draftContent?.sections) {
      setSections(JSON.parse(JSON.stringify(activePage.draftContent.sections)));
    } else {
      setSections([]);
    }
  }, [activePage?.id]);

  useEffect(() => {
    if (companyDraft?.name) setCompany(JSON.parse(JSON.stringify(companyDraft)));
  }, [companyDraft?.name]);

  useEffect(() => {
    if (productsRes?.products) setProducts(JSON.parse(JSON.stringify(productsRes.products)));
  }, [productsRes?.products]);

  useEffect(() => {
    if (projectsRes?.projects) setProjects(JSON.parse(JSON.stringify(projectsRes.projects)));
  }, [projectsRes?.projects]);

  useEffect(() => {
    if (servicesRes?.services) setServices(JSON.parse(JSON.stringify(servicesRes.services)));
  }, [servicesRes?.services]);

  const updateComponentProp = (secIdx: number, compIdx: number, key: string, val: string) => {
    setSections((prev) =>
      prev.map((s, si) =>
        si !== secIdx
          ? s
          : {
              ...s,
              components: s.components.map((c: any, ci: number) =>
                ci !== compIdx ? c : { ...c, props: { ...c.props, [key]: val } }
              ),
            }
      )
    );
  };

  const savePageDraft = async () => {
    if (!activePage) return;
    setSaving(true);
    try {
      const res = await apiFetch(`/api/admin/pages/${activePage.id}/draft`, {
        method: 'PUT',
        body: JSON.stringify({
          content: { ...activePage.draftContent, sections },
        }),
      });
      const text = `"${activePage.title}" draft saved (v${res.versionNumber}). Open 3-Device Preview Studio to review & publish.`;
      setMsg(text);
      toast.success('Page Draft Saved', text);
      qc.invalidateQueries({ queryKey: ['admin-pages'] });
    } catch (err: any) {
      toast.error('Save Failed', err.message);
    } finally {
      setSaving(false);
    }
  };

  const saveCompanyInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/api/admin/settings/company_info', {
        method: 'PUT',
        body: JSON.stringify({ value: company, publishNow: true }),
      });
      const text = 'Company, About, and Contact information published.';
      setMsg(text);
      toast.success('Company Info Saved', text);
      qc.invalidateQueries({ queryKey: ['admin-settings'] });
    } catch (err: any) {
      toast.error('Save Failed', err.message);
    } finally {
      setSaving(false);
    }
  };

  const saveProductQuick = async (prod: any) => {
    setSaving(true);
    try {
      await apiFetch(`/api/admin/products/${prod.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          name: prod.name,
          tagline: prod.tagline,
          shortSummary: prod.shortSummary,
          intro: prod.intro,
          liveUrl: prod.liveUrl,
          demoUrl: prod.demoUrl,
          publishNow: true,
        }),
      });
      toast.success('Product Updated', `${prod.name} changes are live.`);
      qc.invalidateQueries({ queryKey: ['admin-products'] });
    } catch (err: any) {
      toast.error('Product Update Failed', err.message);
    } finally {
      setSaving(false);
    }
  };

  const saveProjectQuick = async (proj: any) => {
    setSaving(true);
    try {
      await apiFetch(`/api/admin/projects/${proj.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          name: proj.name,
          category: proj.category,
          status: proj.status,
          description: proj.description,
          live: proj.live,
          publishNow: true,
        }),
      });
      toast.success('Project Updated', `${proj.name} changes are live.`);
      qc.invalidateQueries({ queryKey: ['admin-projects'] });
    } catch (err: any) {
      toast.error('Project Update Failed', err.message);
    } finally {
      setSaving(false);
    }
  };

  const saveServiceQuick = async (svc: any) => {
    setSaving(true);
    try {
      await apiFetch(`/api/admin/services/${svc.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: svc.title,
          shortSummary: svc.short_summary,
          description: svc.description,
        }),
      });
      toast.success('Service Updated', `${svc.title} saved.`);
      qc.invalidateQueries({ queryKey: ['admin-services'] });
    } catch (err: any) {
      toast.error('Service Update Failed', err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Zap className="w-6 h-6 text-[#087F7B]" /> Quick Edit Mode (All Pages)
          </h1>
          <p className="text-sm text-[#526160]">
            Simple, form-based editing across Homepage, About, Products, Projects, Services, and custom CMS pages.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={scope}
            onChange={(e) => setScope(e.target.value as QuickScope)}
            aria-label="Select page to quick edit"
            className="px-3 py-2 rounded-lg bg-white border border-[#D6E6E4] text-xs font-bold"
          >
            <optgroup label="CMS Builder Pages">
              {pages.map((p: any) => (
                <option key={p.id} value={`page:${p.slug}`}>
                  {p.title} (/{p.slug})
                </option>
              ))}
            </optgroup>
            <optgroup label="System Pages">
              <option value="system:about">About, Company & Contact</option>
              <option value="system:products">Products (BUILDMART & FITNESS)</option>
              <option value="system:projects">Projects Showcase</option>
              <option value="system:services">Services & Capabilities</option>
            </optgroup>
          </select>
          <Link to="/builder" className="px-3.5 py-2 rounded-lg border border-[#D6E6E4] bg-white text-xs font-semibold">
            Advanced Builder
          </Link>
          <Link to={`/preview?page=${selectedSlug}`} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#087F7B] text-white text-xs font-semibold">
            <MonitorSmartphone className="w-4 h-4" /> Preview & Publish
          </Link>
        </div>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-[#E6F6EC] text-[#006E2D] text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {msg}
        </div>
      )}

      {/* CMS Page Quick Text Editor */}
      {scope.startsWith('page:') && activePage && (
        <div className="rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base">{activePage.title} Sections (Draft)</h2>
            <button
              type="button"
              disabled={saving}
              onClick={savePageDraft}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#087F7B] text-white text-xs font-semibold disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              Save {activePage.title} Draft
            </button>
          </div>

        <div className="space-y-4">
          {sections.map((sec, sIdx) =>
            (sec.components || []).map((comp: any, cIdx: number) => (
              <div key={comp.id} className="p-4 rounded-xl bg-[#F4F7F3] border border-[#D6E6E4] space-y-3 text-xs">
                <div className="font-mono font-bold text-[#087F7B]">{sec.name} · {comp.name}</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Eyebrow / Label</label>
                    <input
                      type="text"
                      value={comp.props?.eyebrow || ''}
                      onChange={(e) => updateComponentProp(sIdx, cIdx, 'eyebrow', e.target.value)}
                      className="w-full px-3 py-1.5 rounded border border-[#D6E6E4] bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Headline</label>
                    <input
                      type="text"
                      value={comp.props?.headline || ''}
                      onChange={(e) => updateComponentProp(sIdx, cIdx, 'headline', e.target.value)}
                      className="w-full px-3 py-1.5 rounded border border-[#D6E6E4] bg-white"
                    />
                  </div>
                </div>
                {(comp.props?.subheadline !== undefined || comp.props?.description !== undefined) && (
                  <div>
                    <label className="block font-semibold mb-1">Description / Subheadline</label>
                    <textarea
                      rows={2}
                      value={comp.props?.subheadline ?? comp.props?.description ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (comp.props?.subheadline !== undefined) updateComponentProp(sIdx, cIdx, 'subheadline', val);
                        else updateComponentProp(sIdx, cIdx, 'description', val);
                      }}
                      className="w-full px-3 py-1.5 rounded border border-[#D6E6E4] bg-white"
                    />
                  </div>
                )}
              </div>
            ))
          )}
        </div>
        </div>
      )}

      {/* Products Quick Editor */}
      {scope === 'system:products' && (
        <div className="space-y-4">
          {products.map((prod, idx) => (
            <div key={prod.id} className="rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-base">{prod.name}</h2>
                <button type="button" disabled={saving} onClick={() => saveProductQuick(prod)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#087F7B] text-white font-semibold">
                  <Save className="w-3.5 h-3.5" /> Save & Publish
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Tagline</label>
                  <input type="text" value={prod.tagline || ''} onChange={(e) => setProducts((p) => p.map((x, i) => (i === idx ? { ...x, tagline: e.target.value } : x)))} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Live Website URL</label>
                  <input type="text" value={prod.liveUrl || ''} onChange={(e) => setProducts((p) => p.map((x, i) => (i === idx ? { ...x, liveUrl: e.target.value } : x)))} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">Introduction</label>
                <textarea rows={2} value={prod.intro || ''} onChange={(e) => setProducts((p) => p.map((x, i) => (i === idx ? { ...x, intro: e.target.value } : x)))} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Projects Quick Editor */}
      {scope === 'system:projects' && (
        <div className="space-y-4">
          {projects.map((proj, idx) => (
            <div key={proj.id} className="rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-base">{proj.name}</h2>
                <button type="button" disabled={saving} onClick={() => saveProjectQuick(proj)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#087F7B] text-white font-semibold">
                  <Save className="w-3.5 h-3.5" /> Save & Publish
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Category</label>
                  <input type="text" value={proj.category || ''} onChange={(e) => setProjects((p) => p.map((x, i) => (i === idx ? { ...x, category: e.target.value } : x)))} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Live URL</label>
                  <input type="text" value={proj.live || ''} onChange={(e) => setProjects((p) => p.map((x, i) => (i === idx ? { ...x, live: e.target.value } : x)))} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">Description</label>
                <textarea rows={2} value={proj.description || ''} onChange={(e) => setProjects((p) => p.map((x, i) => (i === idx ? { ...x, description: e.target.value } : x)))} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Services Quick Editor */}
      {scope === 'system:services' && (
        <div className="space-y-4">
          {services.map((svc, idx) => (
            <div key={svc.id} className="rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-base">{svc.title}</h2>
                <button type="button" disabled={saving} onClick={() => saveServiceQuick(svc)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#087F7B] text-white font-semibold">
                  <Save className="w-3.5 h-3.5" /> Save Service
                </button>
              </div>
              <div>
                <label className="block font-semibold mb-1">Description</label>
                <textarea rows={2} value={svc.description || ''} onChange={(e) => setServices((p) => p.map((x, i) => (i === idx ? { ...x, description: e.target.value } : x)))} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Company & Contact Quick Editor */}
      {(scope === 'system:about' || scope === 'page:home') && (
        <form onSubmit={saveCompanyInfo} className="rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-4 text-xs">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-base">Company, About & Contact Information</h2>
          <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#071415] text-white font-semibold">
            <Save className="w-3.5 h-3.5" /> Save Company Info
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block font-semibold mb-1">Email</label>
            <input type="email" value={company.contact?.email || ''} onChange={(e) => setCompany({ ...company, contact: { ...company.contact, email: e.target.value } })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
          </div>
          <div>
            <label className="block font-semibold mb-1">Phone</label>
            <input type="text" value={company.contact?.phone || ''} onChange={(e) => setCompany({ ...company, contact: { ...company.contact, phone: e.target.value } })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
          </div>
          <div>
            <label className="block font-semibold mb-1">Location</label>
            <input type="text" value={company.contact?.location || ''} onChange={(e) => setCompany({ ...company, contact: { ...company.contact, location: e.target.value } })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
          </div>
        </div>
        <div>
          <label className="block font-semibold mb-1">About Page Overview</label>
          <textarea rows={3} value={company.aboutOverview || ''} onChange={(e) => setCompany({ ...company, aboutOverview: e.target.value })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold mb-1">Mission</label>
            <textarea rows={2} value={company.mission || ''} onChange={(e) => setCompany({ ...company, mission: e.target.value })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
          </div>
          <div>
            <label className="block font-semibold mb-1">Vision</label>
            <textarea rows={2} value={company.vision || ''} onChange={(e) => setCompany({ ...company, vision: e.target.value })} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
          </div>
          </div>
        </form>
      )}
    </div>
  );
};
