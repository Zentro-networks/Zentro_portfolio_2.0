import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, FilePlus2, RotateCcw, Trash2 } from 'lucide-react';
import { slugify } from '@zentro/utilities';
import { apiFetch } from '../lib/api';

const WIZARD_STEPS = [
  '1. Identity',
  '2. Method',
  '3. Components',
  '4. Visuals',
  '5. Navigation',
  '6. SEO',
  '7. Preview',
  '8. Publish Gate',
];

export const PagesWizardPage: React.FC = () => {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [showDeleted, setShowDeleted] = useState(false);
  const { data } = useQuery({
    queryKey: ['admin-pages', showDeleted],
    queryFn: () => apiFetch(`/api/admin/pages?deleted=${showDeleted}`),
  });

  const [wizardOpen, setWizardOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    title: '',
    slug: '',
    description: '',
    method: 'blank',
    navPlacement: 'header',
    seoTitle: '',
    seoDescription: '',
    initialHeadline: '',
  });
  const [error, setError] = useState('');

  const createPage = async () => {
    setError('');
    try {
      const slug = form.slug || slugify(form.title);
      const content = {
        seo: {
          title: form.seoTitle || form.title,
          description: form.seoDescription || form.description,
          noIndex: false,
        },
        sections:
          form.method === 'blank'
            ? []
            : [
                {
                  id: `sec_${Date.now()}`,
                  name: 'Hero Section',
                  visible: true,
                  locked: false,
                  order: 0,
                  components: [
                    {
                      id: `cmp_${Date.now()}`,
                      category: 'hero-banners',
                      templateId: 'hero-3d-network',
                      name: 'Hero Banner',
                      visible: true,
                      locked: false,
                      style: { theme: 'dark', borderRadius: 'none', paddingY: 'xl', shadow: 'none' },
                      animation: { preset: 'fade', durationMs: 450, delayMs: 0, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', direction: 'up', trigger: 'onLoad', intensity: 50, repeat: false, staggerIntervalMs: 80, reducedMotionFallback: 'fade' },
                      threeD: { enabled: true, sceneType: 'network-hero', deviceFrame: 'laptop', autoRotate: true, rotationSpeed: 0.5, floatingEffect: true, cursorInteraction: true, lightingIntensity: 1.2, backgroundColor: '#040C0D', mobileEnabled: false },
                      responsive: {},
                      props: {
                        eyebrow: 'ZENTRO NETWORKS',
                        headline: form.initialHeadline || form.title,
                        subheadline: form.description,
                      },
                    },
                  ],
                },
              ],
      };

      await apiFetch('/api/admin/pages', {
        method: 'POST',
        body: JSON.stringify({
          title: form.title,
          slug,
          description: form.description,
          navPlacement: form.navPlacement,
          content,
        }),
      });
      qc.invalidateQueries({ queryKey: ['admin-pages'] });
      setWizardOpen(false);
      navigate(`/builder?page=${slug}`);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const softDelete = async (id: string) => {
    await apiFetch(`/api/admin/pages/${id}`, { method: 'DELETE' });
    qc.invalidateQueries({ queryKey: ['admin-pages'] });
  };

  const restore = async (id: string) => {
    await apiFetch(`/api/admin/pages/${id}/restore`, { method: 'POST' });
    qc.invalidateQueries({ queryKey: ['admin-pages'] });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Page Management & 8-Step Creation Wizard</h1>
          <p className="text-sm text-[#526160]">Create, edit, and publish dynamic public pages without code changes.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowDeleted((d) => !d)}
            className="px-3 py-2 rounded-lg bg-white border border-[#D6E6E4] text-xs font-semibold"
          >
            {showDeleted ? 'View Active Pages' : 'Recycle Bin'}
          </button>
          <button
            type="button"
            onClick={() => {
              setWizardOpen(true);
              setStep(0);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#087F7B] text-white text-xs font-semibold"
          >
            <FilePlus2 className="w-4 h-4" /> New Dynamic Page
          </button>
        </div>
      </div>

      {/* Pages Table */}
      <div className="rounded-xl bg-white border border-[#D6E6E4] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F4F7F3] border-b border-[#D6E6E4] font-mono uppercase text-[#526160]">
            <tr>
              <th className="p-3.5">Page Title</th>
              <th className="p-3.5">URL Slug</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Navigation</th>
              <th className="p-3.5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF2EE]">
            {(data?.pages || []).map((p: any) => (
              <tr key={p.id}>
                <td className="p-3.5 font-bold">{p.title}</td>
                <td className="p-3.5 font-mono text-[#087F7B]">/{p.slug}</td>
                <td className="p-3.5">
                  <span className={`px-2 py-0.5 rounded-full font-mono text-[10px] ${p.status === 'published' ? 'bg-[#E6F6EC] text-[#006E2D]' : 'bg-[#FFF4E5] text-[#904D00]'}`}>
                    {p.status}
                  </span>
                </td>
                <td className="p-3.5 font-mono">{p.nav_placement}</td>
                <td className="p-3.5 flex items-center gap-2">
                  {!showDeleted ? (
                    <>
                      <Link to={`/builder?page=${p.slug}`} className="px-2.5 py-1 rounded bg-[#087F7B] text-white font-semibold">
                        Edit in Builder
                      </Link>
                      <Link to={`/preview?page=${p.slug}`} className="px-2.5 py-1 rounded border border-[#D6E6E4] font-semibold">
                        Preview
                      </Link>
                      {!p.is_system && (
                        <button type="button" onClick={() => softDelete(p.id)} className="p-1 text-[#BA1A1A]" title="Move to Recycle Bin">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </>
                  ) : (
                    <button type="button" onClick={() => restore(p.id)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#087F7B] text-white">
                      <RotateCcw className="w-3.5 h-3.5" /> Restore
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 8-Step Page Creation Wizard */}
      {wizardOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg">8-Step Dynamic Page Wizard</h2>
              <button type="button" onClick={() => setWizardOpen(false)} className="text-xs font-mono text-[#526160]">Close</button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {WIZARD_STEPS.map((s, idx) => (
                <span
                  key={s}
                  className={`px-2 py-1 rounded text-[10px] font-mono ${
                    idx === step ? 'bg-[#087F7B] text-white' : idx < step ? 'bg-[#E6F6EC] text-[#006E2D]' : 'bg-[#EEF2EE] text-[#526160]'
                  }`}
                >
                  {s}
                </span>
              ))}
            </div>
            {error && <div className="p-3 rounded-lg bg-[#FFEDEA] text-[#BA1A1A] text-xs">{error}</div>}

            {step === 0 && (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold mb-1">Page Title *</label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value, slug: slugify(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D6E6E4]"
                    placeholder="e.g. Cloud Migration Case Study"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">URL Slug *</label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D6E6E4] font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D6E6E4]"
                  />
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="grid grid-cols-2 gap-3 text-xs">
                {[
                  { id: 'template', label: 'Start with Hero Template' },
                  { id: 'blank', label: 'Blank Canvas' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setForm({ ...form, method: m.id })}
                    className={`p-4 rounded-xl border text-left font-semibold ${form.method === m.id ? 'border-[#087F7B] bg-[#F4F7F3]' : 'border-[#D6E6E4]'}`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            )}

            {(step === 2 || step === 3) && (
              <div className="space-y-3 text-xs">
                <label className="block font-semibold">Initial Hero Headline</label>
                <input
                  type="text"
                  value={form.initialHeadline}
                  onChange={(e) => setForm({ ...form, initialHeadline: e.target.value })}
                  placeholder={form.title || 'Headline'}
                  className="w-full px-3 py-2 rounded-lg border border-[#D6E6E4]"
                />
              </div>
            )}

            {step === 4 && (
              <div className="space-y-2 text-xs">
                <label className="block font-semibold">Navigation Placement</label>
                <select
                  value={form.navPlacement}
                  onChange={(e) => setForm({ ...form, navPlacement: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#D6E6E4]"
                >
                  <option value="header">Header Navigation</option>
                  <option value="footer">Footer Only</option>
                  <option value="none">Direct Link Only</option>
                </select>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold mb-1">SEO Title</label>
                  <input
                    type="text"
                    value={form.seoTitle}
                    onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D6E6E4]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">SEO Meta Description</label>
                  <textarea
                    rows={2}
                    value={form.seoDescription}
                    onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D6E6E4]"
                  />
                </div>
              </div>
            )}

            {(step === 6 || step === 7) && (
              <div className="p-4 rounded-xl bg-[#F4F7F3] border border-[#D6E6E4] text-xs space-y-2">
                <div className="flex items-center gap-2 font-bold text-[#087F7B]">
                  <CheckCircle2 className="w-4 h-4" /> Ready to Create Draft Page
                </div>
                <p>After creation, you will be taken to the Visual Builder, and then the 3-Device Preview Studio to approve & publish.</p>
              </div>
            )}

            <div className="flex justify-between pt-2 border-t border-[#EEF2EE]">
              <button
                type="button"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="px-4 py-2 rounded-lg border border-[#D6E6E4] text-xs font-semibold disabled:opacity-40"
              >
                Back
              </button>
              {step < WIZARD_STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => s + 1)}
                  className="px-4 py-2 rounded-lg bg-[#087F7B] text-white text-xs font-semibold"
                >
                  Next Step
                </button>
              ) : (
                <button
                  type="button"
                  onClick={createPage}
                  className="px-5 py-2 rounded-lg bg-[#087F7B] text-white text-xs font-semibold"
                >
                  Create Draft Page
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
