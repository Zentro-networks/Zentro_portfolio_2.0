import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, History, Monitor, Rocket, ShieldAlert, Smartphone, Tablet } from 'lucide-react';
import { PageRenderer } from '@zentro/renderer';
import { apiFetch } from '../lib/api';
import { ScaledViewportFrame } from '../components/ScaledViewportFrame';
import { useFeedback } from '../components/FeedbackContext';

const PUBLIC_ORIGIN =
  (import.meta as any).env?.VITE_PUBLIC_APP_URL ||
  (typeof window !== 'undefined' && window.location.port === '5174'
    ? 'http://localhost:5173'
    : 'https://zentro-portfolio-public.vercel.app');

const SYSTEM_PUBLIC_ROUTES = [
  { key: 'route:/about', label: 'About Us (/about)', path: '/about' },
  { key: 'route:/products', label: 'Products Hub (/products)', path: '/products' },
  { key: 'route:/products/zentro-buildmart', label: 'ZENTRO BUILDMART (/products/zentro-buildmart)', path: '/products/zentro-buildmart' },
  { key: 'route:/products/zentro-fitness', label: 'ZENTRO FITNESS (/products/zentro-fitness)', path: '/products/zentro-fitness' },
  { key: 'route:/projects', label: 'Projects Hub (/projects)', path: '/projects' },
  { key: 'route:/services', label: 'Services (/services)', path: '/services' },
  { key: 'route:/expertise', label: 'Expertise & Team (/expertise)', path: '/expertise' },
  { key: 'route:/demo-theatre', label: 'Demo Theatre (/demo-theatre)', path: '/demo-theatre' },
  { key: 'route:/contact', label: 'Contact & Enquiry (/contact)', path: '/contact' },
];

export const PreviewPublishingPage: React.FC<{ mode?: 'preview' | 'publishing' }> = ({ mode = 'preview' }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const qc = useQueryClient();
  const toast = useFeedback();

  const { data: pagesRes } = useQuery({ queryKey: ['admin-pages'], queryFn: () => apiFetch('/api/admin/pages') });
  const { data: pubRes } = useQuery({ queryKey: ['public-bootstrap-admin'], queryFn: () => apiFetch('/api/public/bootstrap') });
  const { data: overviewRes } = useQuery({ queryKey: ['publishing-overview'], queryFn: () => apiFetch('/api/admin/publishing/overview') });

  const pages: any[] = pagesRes?.pages || [];
  const selectedSlug = searchParams.get('page') || pages[0]?.slug || 'home';
  const systemRoute = SYSTEM_PUBLIC_ROUTES.find((r) => r.key === selectedSlug);
  const activePage = systemRoute ? undefined : pages.find((p) => p.slug === selectedSlug) || pages[0];
  const overviewItem = (overviewRes?.pages || []).find((p: any) => p.id === activePage?.id);

  const { data: revRes } = useQuery({
    queryKey: ['page-revisions', activePage?.id],
    enabled: Boolean(activePage?.id),
    queryFn: () => apiFetch(`/api/admin/pages/${activePage.id}/revisions`),
  });

  const [deviceTab, setDeviceTab] = useState<'all' | 'desktop' | 'tablet' | 'mobile' | 'compare'>('desktop');
  const [desktopWidth, setDesktopWidth] = useState<1920 | 1440 | 1366>(1440);
  const [pcReviewed, setPcReviewed] = useState(false);
  const [tabletReviewed, setTabletReviewed] = useState(false);
  const [mobileReviewed, setMobileReviewed] = useState(false);
  const [validationPassed, setValidationPassed] = useState(true);
  const [scheduleDate, setScheduleDate] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const recordReview = async () => {
    if (!activePage) return;
    setFeedback(null);
    try {
      await apiFetch('/api/admin/publishing/review', {
        method: 'POST',
        body: JSON.stringify({
          entityType: 'page',
          entityId: activePage.id,
          revisionId: activePage.draft_revision_id,
          contentHash: activePage.draft_hash,
          pcReviewed,
          tabletReviewed,
          mobileReviewed,
          validationPassed,
        }),
      });
      const okText = '3-Device responsive review recorded for current draft revision.';
      setFeedback({ type: 'ok', text: okText });
      toast.success('3-Device Review Recorded', okText);
      qc.invalidateQueries({ queryKey: ['publishing-overview'] });
    } catch (err: any) {
      setFeedback({ type: 'err', text: err.message });
      toast.error('Review Failed', err.message);
    }
  };

  const publishNow = async () => {
    if (!activePage) return;
    setFeedback(null);
    try {
      await apiFetch('/api/admin/publishing/publish', {
        method: 'POST',
        body: JSON.stringify({
          entityType: 'page',
          entityId: activePage.id,
          revisionId: activePage.draft_revision_id,
        }),
      });
      const okText = `Published "${activePage.title}" to the live public portfolio.`;
      setFeedback({ type: 'ok', text: okText });
      toast.success('Published Live', okText);
      qc.invalidateQueries({ queryKey: ['admin-pages'] });
      qc.invalidateQueries({ queryKey: ['publishing-overview'] });
    } catch (err: any) {
      setFeedback({ type: 'err', text: err.message });
      toast.error('Publish Blocked', err.message);
    }
  };

  const schedulePublish = async () => {
    if (!activePage || !scheduleDate) return;
    await apiFetch('/api/admin/publishing/schedule', {
      method: 'POST',
      body: JSON.stringify({
        entityType: 'page',
        entityId: activePage.id,
        revisionId: activePage.draft_revision_id,
        scheduledFor: scheduleDate,
      }),
    });
    setFeedback({ type: 'ok', text: `Scheduled publication for ${scheduleDate}.` });
    qc.invalidateQueries({ queryKey: ['publishing-overview'] });
  };

  const rollback = async (targetRevisionId: string) => {
    if (!activePage) return;
    const confirmed = await toast.confirm({
      title: 'Rollback Page Revision?',
      message: `Restore "${activePage.title}" to revision ${targetRevisionId}?`,
      confirmLabel: 'Rollback',
      destructive: true,
    });
    if (!confirmed) return;
    await apiFetch('/api/admin/publishing/rollback', {
      method: 'POST',
      body: JSON.stringify({ pageId: activePage.id, targetRevisionId }),
    });
    setFeedback({ type: 'ok', text: `Rolled back to revision ${targetRevisionId}.` });
    toast.success('Rollback Complete', `Restored revision ${targetRevisionId}.`);
    qc.invalidateQueries({ queryKey: ['admin-pages'] });
    qc.invalidateQueries({ queryKey: ['publishing-overview'] });
  };

  const rendererData = {
    products: pubRes?.products || [],
    projects: pubRes?.projects || [],
    services: pubRes?.services || [],
    technologies: pubRes?.technologies || [],
    onNavigate: () => {},
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">
            {mode === 'publishing' ? 'Publishing Centre & Version History' : 'Responsive Preview Studio & 3-Device Gate'}
          </h1>
          <p className="text-sm text-[#526160]">
            Drafts must be reviewed across PC, Tablet, and Mobile using the shared renderer before backend publication succeeds.
          </p>
        </div>
        <select
          value={selectedSlug}
          onChange={(e) => setSearchParams({ page: e.target.value })}
          aria-label="Select page to preview"
          className="px-3 py-2 rounded-lg bg-white border border-[#D6E6E4] text-xs font-bold"
        >
          <optgroup label="CMS Pages (3-Device Gate)">
            {pages.map((p) => (
              <option key={p.id} value={p.slug}>
                {p.title} (/{p.slug})
              </option>
            ))}
          </optgroup>
          <optgroup label="Live System Pages">
            {SYSTEM_PUBLIC_ROUTES.map((r) => (
              <option key={r.key} value={r.key}>
                {r.label}
              </option>
            ))}
          </optgroup>
        </select>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
            feedback.type === 'ok' ? 'bg-[#E6F6EC] text-[#006E2D]' : 'bg-[#FFEDEA] text-[#BA1A1A]'
          }`}
        >
          {feedback.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Mandatory 3-Device Gate Controls */}
      <div className="rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs space-y-1">
            <div className="font-bold text-[#172524]">
              {systemRoute ? systemRoute.label : `${activePage?.title || 'Homepage'} (/${activePage?.slug || 'home'})`}
            </div>
            <div className="font-mono text-[#087F7B]">
              STATUS: {activePage?.status || 'published'} · DRAFT REV: {activePage?.draft_revision_id || 'live'} · PUB REV: {activePage?.published_revision_id || 'live'} · UPDATED: {activePage?.updated_at ? String(activePage.updated_at).slice(0, 16) : 'live'}
            </div>
            <div className="text-[#526160]">
              Backend Gate Status:{' '}
              {overviewItem?.review?.pc_reviewed && overviewItem?.review?.tablet_reviewed && overviewItem?.review?.mobile_reviewed
                ? 'Ready to Publish'
                : 'Awaiting 3-Device Review'}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={pcReviewed} onChange={(e) => setPcReviewed(e.target.checked)} />
              PC (1440px) Reviewed
            </label>
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={tabletReviewed} onChange={(e) => setTabletReviewed(e.target.checked)} />
              Tablet (768px) Reviewed
            </label>
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={mobileReviewed} onChange={(e) => setMobileReviewed(e.target.checked)} />
              Mobile (390px) Reviewed
            </label>
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={validationPassed} onChange={(e) => setValidationPassed(e.target.checked)} />
              Validation Passed
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={recordReview}
              className="px-4 py-2 rounded-lg border border-[#087F7B] text-[#087F7B] text-xs font-semibold hover:bg-[#F4F7F3]"
            >
              Record Review
            </button>
            <button
              type="button"
              onClick={publishNow}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#087F7B] hover:bg-[#00A99D] text-white text-xs font-semibold"
            >
              <Rocket className="w-3.5 h-3.5" /> Publish Now
            </button>
          </div>
        </div>

        {/* Schedule Row */}
        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-[#EEF2EE] text-xs">
          <Clock className="w-4 h-4 text-[#087F7B]" />
          <span className="font-semibold">Schedule Publication:</span>
          <input
            type="datetime-local"
            value={scheduleDate}
            onChange={(e) => setScheduleDate(e.target.value)}
            className="px-2.5 py-1 rounded border border-[#D6E6E4]"
          />
          <button type="button" onClick={schedulePublish} className="px-3 py-1 rounded bg-[#071415] text-white font-semibold">
            Schedule
          </button>
        </div>
      </div>

      {/* Device Preview Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'desktop', label: `PC (${desktopWidth}px)`, icon: Monitor },
            { id: 'tablet', label: 'Tablet (768px)', icon: Tablet },
            { id: 'mobile', label: 'Mobile (390px)', icon: Smartphone },
            { id: 'all', label: 'Simultaneous 3-Device View', icon: Monitor },
            { id: 'compare', label: 'Before & After (Published vs Draft)', icon: History },
          ].map((d) => {
            const Icon = d.icon;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setDeviceTab(d.id as any)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold ${
                  deviceTab === d.id ? 'bg-[#087F7B] text-white' : 'bg-white border border-[#D6E6E4]'
                }`}
              >
                <Icon className="w-4 h-4" /> {d.label}
              </button>
            );
          })}
        </div>
        {deviceTab === 'desktop' && (
          <select
            value={desktopWidth}
            onChange={(e) => setDesktopWidth(Number(e.target.value) as any)}
            className="px-2.5 py-1.5 rounded-lg bg-white border border-[#D6E6E4] text-xs font-mono"
          >
            <option value={1920}>1920 × 1080</option>
            <option value={1440}>1440 × 900</option>
            <option value={1366}>1366 × 768</option>
          </select>
        )}
      </div>

      {/* Actual Shared Renderer Preview Frames OR Live System Route Frames */}
      {systemRoute ? (
        <div className="rounded-2xl bg-[#0E1D1E] p-4 overflow-x-auto">
          {deviceTab === 'all' ? (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
              {([
                ['desktop', desktopWidth],
                ['tablet', 768],
                ['mobile', 390],
              ] as const).map(([vp, w]) => (
                <ScaledViewportFrame key={vp} targetWidth={w} maxHeight={520} label={`${vp.toUpperCase()} (${w}px)`}>
                  <iframe
                    src={`${PUBLIC_ORIGIN}${systemRoute.path}`}
                    title={`${systemRoute.label} ${vp}`}
                    style={{ width: w, height: 760 }}
                    className="border-0 bg-white block"
                  />
                </ScaledViewportFrame>
              ))}
            </div>
          ) : (
            <ScaledViewportFrame
              targetWidth={deviceTab === 'mobile' ? 390 : deviceTab === 'tablet' ? 768 : desktopWidth}
              maxHeight={640}
              label={`${systemRoute.label} · ${deviceTab.toUpperCase()}`}
            >
              <iframe
                src={`${PUBLIC_ORIGIN}${systemRoute.path}`}
                title={`${systemRoute.label} ${deviceTab}`}
                style={{
                  width: deviceTab === 'mobile' ? 390 : deviceTab === 'tablet' ? 768 : desktopWidth,
                  height: 780,
                }}
                className="border-0 bg-white block"
              />
            </ScaledViewportFrame>
          )}
        </div>
      ) : activePage?.draftContent && (
        <div className="rounded-2xl bg-[#0E1D1E] p-4 overflow-x-auto">
          {deviceTab === 'all' ? (
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
              {([
                ['desktop', desktopWidth],
                ['tablet', 768],
                ['mobile', 390],
              ] as const).map(([vp, w]) => (
                <ScaledViewportFrame key={vp} targetWidth={w} maxHeight={520} label={`${vp.toUpperCase()} (${w}px)`}>
                  <PageRenderer content={activePage.draftContent} viewport={vp} data={rendererData} />
                </ScaledViewportFrame>
              ))}
            </div>
          ) : deviceTab === 'compare' ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              <ScaledViewportFrame targetWidth={1440} maxHeight={560} label="LIVE PUBLISHED">
                <PageRenderer content={activePage.publishedContent || activePage.draftContent} viewport="desktop" data={rendererData} />
              </ScaledViewportFrame>
              <ScaledViewportFrame targetWidth={1440} maxHeight={560} label="CURRENT DRAFT">
                <PageRenderer content={activePage.draftContent} viewport="desktop" data={rendererData} />
              </ScaledViewportFrame>
            </div>
          ) : (
            <ScaledViewportFrame
              targetWidth={deviceTab === 'mobile' ? 390 : deviceTab === 'tablet' ? 768 : desktopWidth}
              maxHeight={640}
              label={`${deviceTab.toUpperCase()} Preview`}
            >
              <PageRenderer content={activePage.draftContent} viewport={deviceTab} data={rendererData} />
            </ScaledViewportFrame>
          )}
        </div>
      )}

      {/* Version History & Rollback */}
      <div className="rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-3">
        <h2 className="font-bold text-sm flex items-center gap-2">
          <History className="w-4 h-4 text-[#087F7B]" /> Revision History & Rollback
        </h2>
        <div className="divide-y divide-[#EEF2EE] text-xs">
          {(revRes?.revisions || []).map((r: any) => (
            <div key={r.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-bold">v{r.version_number}</span>{' '}
                <span className="font-mono text-[#526160]">({r.content_hash})</span>{' '}
                <span className="px-2 py-0.5 rounded bg-[#EEF2EE] font-mono text-[10px]">{r.status}</span>
              </div>
              <button
                type="button"
                onClick={() => rollback(r.id)}
                className="px-3 py-1 rounded border border-[#087F7B] text-[#087F7B] font-semibold hover:bg-[#F4F7F3]"
              >
                Rollback to v{r.version_number}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
