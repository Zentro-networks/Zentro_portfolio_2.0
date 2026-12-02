import React, { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { CheckCircle2, MonitorSmartphone, Save, Zap } from 'lucide-react';
import { apiFetch } from '../lib/api';

export const QuickEditPage: React.FC = () => {
  const qc = useQueryClient();
  const { data: pagesRes } = useQuery({ queryKey: ['admin-pages'], queryFn: () => apiFetch('/api/admin/pages') });
  const { data: settingsRes } = useQuery({ queryKey: ['admin-settings'], queryFn: () => apiFetch('/api/admin/settings') });

  const homePage = (pagesRes?.pages || []).find((p: any) => p.slug === 'home');
  const companyDraft = settingsRes?.settings?.company_info?.draft || {};

  const [sections, setSections] = useState<any[]>([]);
  const [company, setCompany] = useState<any>({});
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (homePage?.draftContent?.sections) {
      setSections(JSON.parse(JSON.stringify(homePage.draftContent.sections)));
    }
  }, [homePage?.id]);

  useEffect(() => {
    if (companyDraft?.name) {
      setCompany(JSON.parse(JSON.stringify(companyDraft)));
    }
  }, [companyDraft?.name]);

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

  const saveHomepageDraft = async () => {
    if (!homePage) return;
    const res = await apiFetch(`/api/admin/pages/${homePage.id}/draft`, {
      method: 'PUT',
      body: JSON.stringify({
        content: { ...homePage.draftContent, sections },
      }),
    });
    setMsg(`Homepage draft saved (v${res.versionNumber}). Open 3-Device Preview Studio to review & publish.`);
    qc.invalidateQueries({ queryKey: ['admin-pages'] });
  };

  const saveCompanyInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/settings/company_info', {
      method: 'PUT',
      body: JSON.stringify({ value: company, publishNow: true }),
    });
    setMsg('Company, About, and Contact information updated.');
    qc.invalidateQueries({ queryKey: ['admin-settings'] });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Zap className="w-6 h-6 text-[#087F7B]" /> Quick Edit Mode
          </h1>
          <p className="text-sm text-[#526160]">
            Simple, form-based editing for everyday text, headings, buttons, and company details — no layout tools required.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/builder" className="px-3.5 py-2 rounded-lg border border-[#D6E6E4] bg-white text-xs font-semibold">
            Switch to Advanced Builder
          </Link>
          <Link to="/preview?page=home" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#087F7B] text-white text-xs font-semibold">
            <MonitorSmartphone className="w-4 h-4" /> Preview & Publish
          </Link>
        </div>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-[#E6F6EC] text-[#006E2D] text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {msg}
        </div>
      )}

      {/* Homepage Quick Text Editor */}
      <div className="rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-base">Homepage Sections (Draft)</h2>
          <button
            type="button"
            onClick={saveHomepageDraft}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#087F7B] text-white text-xs font-semibold"
          >
            <Save className="w-3.5 h-3.5" /> Save Homepage Draft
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

      {/* Company & Contact Quick Editor */}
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
    </div>
  );
};
