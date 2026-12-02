import React, { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Archive,
  BarChart3,
  CheckCircle2,
  Copy,
  Download,
  FileSpreadsheet,
  FileText,
  Kanban,
  Mail,
  MessageCircle,
  Phone,
  Printer,
  RotateCcw,
  Search,
  Shield,
  Table,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { apiFetch, downloadAuthenticatedFile } from '../lib/api';
import { useFeedback } from '../components/FeedbackContext';

const LEAD_STATUSES = ['New', 'Contacted', 'Qualified', 'Proposal sent', 'Won', 'Lost', 'Closed'];

export const BusinessSecurityPage: React.FC<{ tab: 'crm' | 'analytics' | 'security' }> = ({ tab }) => {
  const qc = useQueryClient();
  const toast = useFeedback();

  // CRM State
  const [crmView, setCrmView] = useState<'kanban' | 'table'>('kanban');
  const [crmSearch, setCrmSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [includeTests, setIncludeTests] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [showDeleted, setShowDeleted] = useState(false);
  const [selectedLead, setSelectedLead] = useState<any>(null);
  const [noteInput, setNoteInput] = useState('');
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<string | null>(null);

  // Analytics & Reports State
  const [anaRange, setAnaRange] = useState('30d');
  const [anaIncludeTests, setAnaIncludeTests] = useState(false);
  const [anaTab, setAnaTab] = useState<'overview' | 'traffic' | 'products' | 'funnel' | 'events' | 'reports'>('overview');
  const [reportType, setReportType] = useState('management-summary');
  const [reportOrientation, setReportOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [reportDevice, setReportDevice] = useState('all');
  const [reportEnqStatus, setReportEnqStatus] = useState('all');
  const [reportFrom, setReportFrom] = useState('');
  const [reportTo, setReportTo] = useState('');
  const [reportSections, setReportSections] = useState({ website: true, products: true, projects: true, enquiries: true, crm: true, devices: true, admin: true });
  const [exportBusy, setExportBusy] = useState<string>('');
  const [exportMsg, setExportMsg] = useState<string>('');

  const { data: reportMetaRes, refetch: refetchReportMeta } = useQuery({
    queryKey: ['admin-report-meta'],
    queryFn: () => apiFetch('/api/admin/reports/meta'),
    enabled: tab === 'analytics',
  });

  const { data: reportPreviewRes } = useQuery({
    queryKey: ['admin-report-preview', anaRange, anaIncludeTests, reportDevice, reportEnqStatus, reportFrom, reportTo],
    queryFn: () =>
      apiFetch(
        `/api/admin/reports/preview?range=${anaRange}&includeTests=${anaIncludeTests ? 1 : 0}&device=${reportDevice}&enquiryStatus=${encodeURIComponent(reportEnqStatus)}&from=${reportFrom}&to=${reportTo}`
      ),
    enabled: tab === 'analytics' && anaTab === 'reports',
  });

  const triggerReportExport = async (format: 'pdf' | 'xlsx', overrideType?: string) => {
    setExportBusy(format);
    setExportMsg('');
    try {
      const rType = overrideType || reportType;
      const filters = {
        range: anaRange,
        includeTests: anaIncludeTests ? '1' : '0',
        device: reportDevice,
        enquiryStatus: reportEnqStatus,
        from: reportFrom,
        to: reportTo,
      };
      await downloadAuthenticatedFile(
        `/api/admin/reports/generate/${format}`,
        { reportType: rType, orientation: reportOrientation, filters, includeSections: reportSections },
        `ZENTRO_${rType}.${format}`
      );
      setExportMsg(`Downloaded ${format.toUpperCase()} report (${rType}).`);
      toast.success(`${format.toUpperCase()} Generated`, `Downloaded ZENTRO_${rType}.${format}`);
      refetchReportMeta();
    } catch (e: any) {
      setExportMsg(e.message || 'Export failed.');
      toast.error('Report Export Failed', e.message || 'Export failed.');
    } finally {
      setExportBusy('');
    }
  };

  // Security State
  const [invite, setInvite] = useState({ email: '', fullName: '', password: '', roleSlug: 'editor' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const { data: enqRes } = useQuery({
    queryKey: ['admin-enquiries', includeTests, showArchived, showDeleted],
    enabled: tab === 'crm',
    queryFn: () => apiFetch(`/api/admin/enquiries?includeTests=${includeTests}&archived=${showArchived}&deleted=${showDeleted}`),
  });

  const { data: anaRes } = useQuery({
    queryKey: ['admin-analytics', anaRange, anaIncludeTests],
    enabled: tab === 'analytics',
    queryFn: () => apiFetch(`/api/admin/analytics?range=${anaRange}&includeTests=${anaIncludeTests}`),
  });

  const { data: secRes } = useQuery({
    queryKey: ['admin-security'],
    enabled: tab === 'security',
    queryFn: () => apiFetch('/api/admin/security/overview'),
  });

  const enquiries: any[] = enqRes?.enquiries || [];
  const filteredEnquiries = useMemo(() => {
    const q = crmSearch.trim().toLowerCase();
    return enquiries.filter((e) => {
      const stOk = statusFilter === 'All' || e.lead_status === statusFilter;
      const qOk =
        !q ||
        e.name?.toLowerCase().includes(q) ||
        e.email?.toLowerCase().includes(q) ||
        e.service?.toLowerCase().includes(q) ||
        e.company?.toLowerCase().includes(q);
      return stOk && qOk;
    });
  }, [enquiries, crmSearch, statusFilter]);

  const updateLeadStatus = async (id: string, leadStatus: string) => {
    setErr('');
    try {
      await apiFetch(`/api/admin/enquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ leadStatus, isRead: true }),
      });
      setMsg(`Updated lead status to "${leadStatus}".`);
      qc.invalidateQueries({ queryKey: ['admin-enquiries'] });
      qc.invalidateQueries({ queryKey: ['admin-notifications'] });
      qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
      if (selectedLead?.id === id) setSelectedLead({ ...selectedLead, lead_status: leadStatus, is_read: 1 });
    } catch (e: any) {
      setErr(e.message || 'Failed to update status — reverted.');
      qc.invalidateQueries({ queryKey: ['admin-enquiries'] });
    }
  };

  const openLeadDetail = async (lead: any) => {
    setSelectedLead(lead);
    if (!lead.is_read) {
      await apiFetch(`/api/admin/enquiries/${lead.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isRead: true }),
      });
      qc.invalidateQueries({ queryKey: ['admin-enquiries'] });
      qc.invalidateQueries({ queryKey: ['admin-notifications'] });
    }
  };

  const addLeadNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead || !noteInput.trim()) return;
    await apiFetch(`/api/admin/enquiries/${selectedLead.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ note: noteInput.trim(), logAction: `Added note: ${noteInput.trim().slice(0, 60)}` }),
    });
    setNoteInput('');
    setMsg('Note added to enquiry.');
    const refreshed = await apiFetch(`/api/admin/enquiries?includeTests=${includeTests}&archived=${showArchived}&deleted=${showDeleted}`);
    qc.setQueryData(['admin-enquiries', includeTests, showArchived, showDeleted], refreshed);
    const updated = refreshed.enquiries.find((x: any) => x.id === selectedLead.id);
    if (updated) setSelectedLead(updated);
  };

  const copyText = (text: string, label: string) => {
    navigator.clipboard?.writeText(text);
    setMsg(`Copied ${label} to clipboard.`);
  };

  const exportCsv = () => {
    const headers = ['ID', 'Name', 'Email', 'Phone', 'Company', 'Service', 'Type', 'Budget', 'Status', 'Created'];
    const rows = filteredEnquiries.map((e) => [
      e.id, e.name, e.email, e.phone || '', e.company || '', e.service, e.enquiry_type, e.budget || '', e.lead_status, e.created_at,
    ]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zentro-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const inviteUser = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/api/admin/security/users', { method: 'POST', body: JSON.stringify(invite) });
    setMsg(`Invited administrator ${invite.email} (${invite.roleSlug}).`);
    setInvite({ email: '', fullName: '', password: '', roleSlug: 'editor' });
    qc.invalidateQueries({ queryKey: ['admin-security'] });
  };

  const downloadBackup = async () => {
    const res = await apiFetch('/api/admin/backup/export');
    const blob = new Blob([JSON.stringify(res.snapshot, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zentro-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Analytics derived metrics
  const typeCount = (t: string) => (anaRes?.byType || []).find((r: any) => r.event_type === t)?.count || 0;
  const totalPageViews = typeCount('page_view');
  const productViews = typeCount('product_view');
  const projectViews = typeCount('project_view');
  const demoStarts = typeCount('demo_start');
  const funnelTotal = (anaRes?.crmFunnel || []).reduce((acc: number, r: any) => acc + Number(r.count || 0), 0);
  const wonCount = (anaRes?.crmFunnel || []).find((r: any) => r.lead_status === 'Won')?.count || 0;
  const convRate = totalPageViews > 0 ? ((funnelTotal / totalPageViews) * 100).toFixed(1) : '0.0';

  return (
    <div className="space-y-6">
      {msg && <div className="p-3 rounded-lg bg-[#E6F6EC] text-[#006E2D] text-xs font-semibold flex items-center gap-2"><CheckCircle2 className="w-4 h-4" />{msg}</div>}
      {err && <div className="p-3 rounded-lg bg-[#FFEDEA] text-[#BA1A1A] text-xs font-semibold">{err}</div>}

      {/* ── CRM TAB ───────────────────────────────────────────────────────── */}
      {tab === 'crm' && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold">Enquiries CRM & Demo Requests</h1>
              <p className="text-sm text-[#526160]">Drag & drop leads across pipeline stages or click any card for full details & communication tools.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={exportCsv} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#D6E6E4] text-xs font-semibold">
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
              <button type="button" onClick={() => setCrmView('kanban')} className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold ${crmView === 'kanban' ? 'bg-[#087F7B] text-white' : 'bg-white border border-[#D6E6E4]'}`}>
                <Kanban className="w-3.5 h-3.5" /> Kanban Board
              </button>
              <button type="button" onClick={() => setCrmView('table')} className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold ${crmView === 'table' ? 'bg-[#087F7B] text-white' : 'bg-white border border-[#D6E6E4]'}`}>
                <Table className="w-3.5 h-3.5" /> Table
              </button>
            </div>
          </div>

          {/* Filters Bar */}
          <div className="rounded-xl bg-white border border-[#D6E6E4] p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#778581] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={crmSearch}
                  onChange={(e) => setCrmSearch(e.target.value)}
                  placeholder="Search leads..."
                  className="pl-8 pr-3 py-1.5 rounded border border-[#D6E6E4]"
                />
              </div>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-2.5 py-1.5 rounded border border-[#D6E6E4]">
                <option value="All">All Stages</option>
                {LEAD_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-1.5 font-medium">
                <input type="checkbox" checked={includeTests} onChange={(e) => setIncludeTests(e.target.checked)} />
                Include Test Enquiries
              </label>
              <button type="button" onClick={() => { setShowArchived((v) => !v); setShowDeleted(false); }} className={`px-2.5 py-1 rounded border ${showArchived ? 'bg-[#087F7B] text-white border-[#087F7B]' : 'border-[#D6E6E4]'}`}>
                Archived
              </button>
              <button type="button" onClick={() => { setShowDeleted((v) => !v); setShowArchived(false); }} className={`px-2.5 py-1 rounded border ${showDeleted ? 'bg-[#BA1A1A] text-white border-[#BA1A1A]' : 'border-[#D6E6E4]'}`}>
                Recycle Bin
              </button>
            </div>
          </div>

          {crmView === 'kanban' ? (
            <div className="overflow-x-auto pb-2">
              <div className="grid grid-cols-7 gap-3 min-w-[1120px]">
                {LEAD_STATUSES.map((st) => {
                  const colLeads = filteredEnquiries.filter((e) => e.lead_status === st);
                  const isOver = dragOverStage === st;
                  return (
                    <div
                      key={st}
                      data-kanban-stage={st}
                      onDragOver={(ev) => {
                        ev.preventDefault();
                        setDragOverStage(st);
                      }}
                      onDragLeave={() => setDragOverStage(null)}
                      onDrop={(ev) => {
                        ev.preventDefault();
                        setDragOverStage(null);
                        const id = ev.dataTransfer.getData('text/plain') || draggingId;
                        if (id) updateLeadStatus(id, st);
                        setDraggingId(null);
                      }}
                      className={`rounded-xl border p-3 space-y-2.5 min-h-[340px] transition-colors ${isOver ? 'bg-[#E6F6EC] border-[#00A99D] ring-2 ring-[#00A99D]/40' : 'bg-white border-[#D6E6E4]'
                        }`}
                    >
                      <div className="flex items-center justify-between pb-1.5 border-b border-[#EEF2EE]">
                        <span className="text-xs font-bold text-[#087F7B]">{st}</span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#F4F7F3]">{colLeads.length}</span>
                      </div>
                      {colLeads.map((e) => (
                        <div
                          key={e.id}
                          draggable
                          onDragStart={(ev) => {
                            setDraggingId(e.id);
                            ev.dataTransfer.setData('text/plain', e.id);
                          }}
                          onClick={() => openLeadDetail(e)}
                          className={`p-2.5 rounded-lg border text-xs space-y-1.5 cursor-grab active:cursor-grabbing hover:border-[#087F7B] transition-colors ${!e.is_read ? 'bg-[#FFFDF5] border-[#00A99D]' : 'bg-[#F4F7F3] border-[#D6E6E4]'
                            }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-bold truncate">{e.name}</span>
                            {!e.is_read && <span className="w-2 h-2 rounded-full bg-[#00A99D] shrink-0" title="Unread" />}
                          </div>
                          <div className="text-[11px] text-[#526160] truncate">{e.service}</div>
                          <div className="flex items-center justify-between text-[10px] font-mono text-[#778581]">
                            <span>{e.enquiry_type}</span>
                            <span>{String(e.created_at || '').slice(0, 10)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-white border border-[#D6E6E4] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F4F7F3] border-b border-[#D6E6E4] font-mono uppercase text-[#526160]">
                  <tr>
                    <th className="p-3">Lead</th>
                    <th className="p-3">Service / Product</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Source</th>
                    <th className="p-3">Stage</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2EE]">
                  {filteredEnquiries.map((e) => (
                    <tr key={e.id} className="hover:bg-[#F4F7F3]/60 cursor-pointer" onClick={() => openLeadDetail(e)}>
                      <td className="p-3">
                        <div className="font-bold flex items-center gap-1.5">
                          {!e.is_read && <span className="w-2 h-2 rounded-full bg-[#00A99D]" />}
                          {e.name}
                        </div>
                        <div className="text-[#526160]">{e.email} {e.phone ? `· ${e.phone}` : ''}</div>
                      </td>
                      <td className="p-3">{e.service}</td>
                      <td className="p-3 font-mono">{e.enquiry_type}</td>
                      <td className="p-3 font-mono text-[11px] text-[#526160]">{e.source_page || '/contact'}</td>
                      <td className="p-3" onClick={(ev) => ev.stopPropagation()}>
                        <select
                          value={e.lead_status}
                          onChange={(ev) => updateLeadStatus(e.id, ev.target.value)}
                          className="px-2 py-1 rounded border border-[#D6E6E4] bg-white"
                        >
                          {LEAD_STATUSES.map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      </td>
                      <td className="p-3" onClick={(ev) => ev.stopPropagation()}>
                        <button type="button" onClick={() => openLeadDetail(e)} className="px-2.5 py-1 rounded bg-[#087F7B] text-white font-semibold">
                          Open Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* FULL ENQUIRY DETAIL WORKSPACE MODAL */}
          {selectedLead && (
            <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden text-xs">
                <div className="p-4 border-b border-[#D6E6E4] flex items-center justify-between bg-[#F4F7F3]">
                  <div>
                    <span className="font-mono text-[10px] text-[#087F7B]">ENQUIRY ID: {selectedLead.id}</span>
                    <h2 className="font-bold text-base">{selectedLead.name} — {selectedLead.service}</h2>
                  </div>
                  <button type="button" onClick={() => setSelectedLead(null)} className="p-1 rounded hover:bg-white"><X className="w-4 h-4" /></button>
                </div>

                <div className="p-6 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 space-y-4">
                    {/* Direct Communication Actions */}
                    <div className="flex flex-wrap gap-2">
                      {selectedLead.phone && (
                        <>
                          <a href={`tel:${selectedLead.phone}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#087F7B] text-white font-semibold">
                            <Phone className="w-3.5 h-3.5" /> Call Client
                          </a>
                          <button type="button" onClick={() => copyText(selectedLead.phone, 'phone')} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#D6E6E4]">
                            <Copy className="w-3 h-3" /> Copy Phone
                          </button>
                        </>
                      )}
                      {selectedLead.email && (
                        <>
                          <a href={`mailto:${selectedLead.email}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#071415] text-white font-semibold">
                            <Mail className="w-3.5 h-3.5" /> Send Email
                          </a>
                          <button type="button" onClick={() => copyText(selectedLead.email, 'email')} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#D6E6E4]">
                            <Copy className="w-3 h-3" /> Copy Email
                          </button>
                        </>
                      )}
                      {selectedLead.whatsapp_url && (
                        <a href={selectedLead.whatsapp_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#006E2D] text-white font-semibold">
                          <MessageCircle className="w-3.5 h-3.5" /> Open WhatsApp
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => copyText(`${selectedLead.name}\n${selectedLead.email}\n${selectedLead.phone || ''}\n${selectedLead.service}\n${selectedLead.message}`, 'enquiry details')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#D6E6E4]"
                      >
                        <Copy className="w-3 h-3" /> Copy Details
                      </button>
                    </div>

                    <div className="rounded-xl bg-[#F4F7F3] border border-[#D6E6E4] p-4 grid grid-cols-2 gap-3">
                      <div><span className="text-[#778581] block">Email</span><span className="font-semibold">{selectedLead.email}</span></div>
                      <div><span className="text-[#778581] block">Phone</span><span className="font-semibold">{selectedLead.phone || '—'}</span></div>
                      <div><span className="text-[#778581] block">Company</span><span className="font-semibold">{selectedLead.company || '—'}</span></div>
                      <div><span className="text-[#778581] block">Budget</span><span className="font-semibold">{selectedLead.budget || 'Not specified'}</span></div>
                      <div><span className="text-[#778581] block">Enquiry Type</span><span className="font-mono font-semibold">{selectedLead.enquiry_type}</span></div>
                      <div><span className="text-[#778581] block">Source Page</span><span className="font-mono">{selectedLead.source_page || '/contact'}</span></div>
                      <div><span className="text-[#778581] block">Email Delivery</span><span className="font-mono">{selectedLead.email_status}</span></div>
                      <div><span className="text-[#778581] block">Submitted</span><span className="font-mono">{selectedLead.created_at}</span></div>
                      {selectedLead.preferred_date && (
                        <div className="col-span-2 p-2 rounded bg-[#FFF4E5] text-[#4D2600]">
                          <strong>Customer-Preferred Demo Time (Unconfirmed Request):</strong> {selectedLead.preferred_date} {selectedLead.preferred_time || ''}
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="font-bold">Complete Message / Requirements</div>
                      <div className="p-4 rounded-xl bg-white border border-[#D6E6E4] whitespace-pre-wrap leading-relaxed">
                        {selectedLead.message}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Status, Notes, History, Archive/Delete */}
                  <div className="lg:col-span-5 space-y-4">
                    <div>
                      <label className="block font-bold mb-1">Pipeline Stage</label>
                      <select
                        value={selectedLead.lead_status}
                        onChange={(e) => updateLeadStatus(selectedLead.id, e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-[#D6E6E4] font-semibold"
                      >
                        {LEAD_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                      </select>
                    </div>

                    <form onSubmit={addLeadNote} className="space-y-2">
                      <label className="block font-bold">Internal Notes</label>
                      <textarea rows={2} value={noteInput} onChange={(e) => setNoteInput(e.target.value)} placeholder="Add follow-up note..." className="w-full px-3 py-2 rounded-lg border border-[#D6E6E4]" />
                      <button type="submit" className="px-4 py-1.5 rounded-lg bg-[#087F7B] text-white font-semibold">Add Note</button>
                    </form>

                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {(selectedLead.notes || []).map((n: any) => (
                        <div key={n.id} className="p-2.5 rounded-lg bg-[#F4F7F3] border border-[#D6E6E4]">
                          <div className="font-semibold">{n.note}</div>
                          <div className="text-[10px] font-mono text-[#778581] mt-0.5">{n.author_name || 'Admin'} · {n.created_at}</div>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-[#EEF2EE]">
                      <div className="font-bold">Activity History</div>
                      <div className="max-h-32 overflow-y-auto space-y-1 text-[11px] text-[#526160]">
                        {(selectedLead.communicationHistory || []).map((h: any, idx: number) => (
                          <div key={idx}>{h.action} <span className="font-mono text-[10px]">({String(h.at).slice(0, 16)})</span></div>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2 border-t border-[#EEF2EE]">
                      <button
                        type="button"
                        onClick={async () => {
                          await apiFetch(`/api/admin/enquiries/${selectedLead.id}`, { method: 'PATCH', body: JSON.stringify({ isArchived: !selectedLead.is_archived }) });
                          setSelectedLead(null);
                          qc.invalidateQueries({ queryKey: ['admin-enquiries'] });
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-lg border border-[#D6E6E4] font-semibold"
                      >
                        <Archive className="w-3.5 h-3.5" /> {selectedLead.is_archived ? 'Unarchive' : 'Archive'}
                      </button>
                      {showDeleted ? (
                        <button
                          type="button"
                          onClick={async () => {
                            await apiFetch(`/api/admin/enquiries/${selectedLead.id}/restore`, { method: 'POST' });
                            setSelectedLead(null);
                            qc.invalidateQueries({ queryKey: ['admin-enquiries'] });
                          }}
                          className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-lg bg-[#087F7B] text-white font-semibold"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Restore
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={async () => {
                            if (!window.confirm('Move enquiry to Recycle Bin?')) return;
                            await apiFetch(`/api/admin/enquiries/${selectedLead.id}`, { method: 'DELETE' });
                            setSelectedLead(null);
                            qc.invalidateQueries({ queryKey: ['admin-enquiries'] });
                          }}
                          className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-lg bg-[#FFEDEA] text-[#BA1A1A] font-semibold"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* ── ADVANCED ANALYTICS & BI TAB ───────────────────────────────────── */}
      {tab === 'analytics' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2">
                <BarChart3 className="w-6 h-6 text-[#087F7B]" /> Business Intelligence & Analytics
              </h1>
              <p className="text-sm text-[#526160]">Privacy-conscious real database telemetry excluding automated test traffic by default.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select value={anaRange} onChange={(e) => setAnaRange(e.target.value)} className="px-3 py-1.5 rounded-lg bg-white border border-[#D6E6E4] font-semibold">
                <option value="today">Today</option>
                <option value="yesterday">Yesterday</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="this_month">This Month</option>
                <option value="last_month">Last Month</option>
                <option value="this_year">This Year</option>
                <option value="custom">Custom Range</option>
                <option value="all">All Time</option>
              </select>
              <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#D6E6E4]">
                <input type="checkbox" checked={anaIncludeTests} onChange={(e) => setAnaIncludeTests(e.target.checked)} />
                Include Test Traffic
              </label>
              <button type="button" onClick={() => triggerReportExport('pdf', 'management-summary')} disabled={Boolean(exportBusy)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#087F7B] text-white font-semibold">
                <FileText className="w-3.5 h-3.5" /> {exportBusy === 'pdf' ? 'Generating...' : 'Export PDF'}
              </button>
              <button type="button" onClick={() => triggerReportExport('xlsx', 'management-summary')} disabled={Boolean(exportBusy)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#071415] text-white font-semibold">
                <FileSpreadsheet className="w-3.5 h-3.5" /> {exportBusy === 'xlsx' ? 'Generating...' : 'Export Excel (.xlsx)'}
              </button>
              <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-[#D6E6E4] font-semibold">
                <Printer className="w-3.5 h-3.5" /> Print
              </button>
            </div>
          </div>

          {/* Analytics Navigation Tabs */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'overview', label: 'Overview & Trends' },
              { id: 'traffic', label: 'Pages & Devices' },
              { id: 'products', label: 'Products & Projects' },
              { id: 'funnel', label: 'CRM Conversion Funnel' },
              { id: 'events', label: 'Raw Events Log' },
              { id: 'reports', label: 'Reports & Downloads Centre (PDF / Excel)' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setAnaTab(t.id as any)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${anaTab === t.id ? 'bg-[#087F7B] text-white' : 'bg-white border border-[#D6E6E4]'
                  }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {[
              { label: 'Page Views', val: totalPageViews },
              { label: 'Sessions', val: anaRes?.uniqueSessions || 0 },
              { label: 'Product Views', val: productViews },
              { label: 'Project Views', val: projectViews },
              { label: 'Demo Starts', val: demoStarts },
              { label: 'Enquiries', val: funnelTotal },
              { label: 'Conversion %', val: `${convRate}%` },
            ].map((k) => (
              <div key={k.label} className="rounded-xl bg-white border border-[#D6E6E4] p-4">
                <div className="text-[10px] font-mono uppercase text-[#778581]">{k.label}</div>
                <div className="text-2xl font-extrabold tabular-nums mt-1 text-[#087F7B]">{k.val}</div>
              </div>
            ))}
          </div>

          {anaTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-3">
                <h2 className="font-bold text-sm">Daily Engagement Trend</h2>
                {(anaRes?.dailyTrend || []).length === 0 ? (
                  <p className="text-xs text-[#778581] py-6">No production events recorded in this date range.</p>
                ) : (
                  <div className="space-y-2">
                    {anaRes.dailyTrend.map((d: any) => (
                      <div key={d.day} className="flex items-center gap-3 text-xs">
                        <span className="font-mono w-24 text-[#526160]">{d.day}</span>
                        <div className="flex-1 h-4 bg-[#F4F7F3] rounded overflow-hidden">
                          <div className="h-full bg-[#087F7B]" style={{ width: `${Math.min(100, d.views * 10)}%` }} />
                        </div>
                        <span className="font-bold tabular-nums w-10 text-right">{d.views}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-3">
                <h2 className="font-bold text-sm">Device Distribution</h2>
                {(anaRes?.byDevice || []).length === 0 ? (
                  <p className="text-xs text-[#778581] py-6">No device events recorded yet.</p>
                ) : (
                  anaRes.byDevice.map((d: any) => (
                    <div key={d.device_category} className="flex justify-between text-xs py-2 border-b border-[#EEF2EE]">
                      <span className="font-mono capitalize">{d.device_category}</span>
                      <span className="font-bold tabular-nums">{d.count}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {anaTab === 'traffic' && (
            <div className="rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-3">
              <h2 className="font-bold text-sm">Most Visited Pages</h2>
              {(anaRes?.topPages || []).map((p: any) => (
                <div key={p.path} className="flex justify-between text-xs py-2 border-b border-[#EEF2EE]">
                  <span className="font-mono">{p.path}</span>
                  <span className="font-bold tabular-nums">{p.views}</span>
                </div>
              ))}
            </div>
          )}

          {anaTab === 'products' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-2">
                <h2 className="font-bold text-sm">Top Products</h2>
                {(anaRes?.topProducts || []).map((p: any) => (
                  <div key={p.entity_slug} className="flex justify-between text-xs py-1.5 border-b border-[#EEF2EE]">
                    <span className="font-mono">{p.entity_slug}</span>
                    <span className="font-bold tabular-nums">{p.views}</span>
                  </div>
                ))}
              </div>
              <div className="rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-2">
                <h2 className="font-bold text-sm">Top Projects</h2>
                {(anaRes?.topProjects || []).map((p: any) => (
                  <div key={p.entity_slug} className="flex justify-between text-xs py-1.5 border-b border-[#EEF2EE]">
                    <span className="font-mono">{p.entity_slug}</span>
                    <span className="font-bold tabular-nums">{p.views}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {anaTab === 'funnel' && (
            <div className="rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-3">
              <h2 className="font-bold text-sm">CRM Pipeline Breakdown (Won: {wonCount})</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                {LEAD_STATUSES.map((st) => {
                  const c = (anaRes?.crmFunnel || []).find((r: any) => r.lead_status === st)?.count || 0;
                  return (
                    <div key={st} className="p-3 rounded-lg bg-[#F4F7F3] border border-[#D6E6E4] text-center">
                      <div className="text-[11px] font-semibold text-[#526160]">{st}</div>
                      <div className="text-xl font-bold tabular-nums mt-1 text-[#087F7B]">{c}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {anaTab === 'reports' && (
            <div className="space-y-6">
              {exportMsg && (
                <div className="p-3 rounded-lg bg-[#E6F6EC] text-[#006E2D] text-xs font-semibold">{exportMsg}</div>
              )}
              <div className="rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-bold text-base">Reports & Downloads Centre</h2>
                    <p className="text-[#526160]">Generate branded ZENTRO PDF reports and formatted multi-sheet Excel (.xlsx) workbooks from live database records.</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => triggerReportExport('pdf')}
                      disabled={Boolean(exportBusy)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#087F7B] text-white font-semibold"
                    >
                      <FileText className="w-4 h-4" /> {exportBusy === 'pdf' ? 'Building PDF...' : 'Download Branded PDF'}
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerReportExport('xlsx')}
                      disabled={Boolean(exportBusy)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#071415] text-white font-semibold"
                    >
                      <FileSpreadsheet className="w-4 h-4" /> {exportBusy === 'xlsx' ? 'Building Excel...' : 'Download Excel (.xlsx)'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Report Type</label>
                    <select value={reportType} onChange={(e) => setReportType(e.target.value)} className="w-full px-3 py-2 rounded border border-[#D6E6E4]">
                      {(reportMetaRes?.reportTypes || []).map((rt: any) => (
                        <option key={rt.id} value={rt.id}>{rt.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Device Category</label>
                    <select value={reportDevice} onChange={(e) => setReportDevice(e.target.value)} className="w-full px-3 py-2 rounded border border-[#D6E6E4]">
                      <option value="all">All Devices</option>
                      <option value="desktop">Desktop</option>
                      <option value="tablet">Tablet</option>
                      <option value="mobile">Mobile</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Enquiry / Lead Status</label>
                    <select value={reportEnqStatus} onChange={(e) => setReportEnqStatus(e.target.value)} className="w-full px-3 py-2 rounded border border-[#D6E6E4]">
                      <option value="all">All Stages</option>
                      {LEAD_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">PDF Orientation</label>
                    <select value={reportOrientation} onChange={(e) => setReportOrientation(e.target.value as any)} className="w-full px-3 py-2 rounded border border-[#D6E6E4]">
                      <option value="portrait">Portrait (A4)</option>
                      <option value="landscape">Landscape (A4)</option>
                    </select>
                  </div>
                </div>

                {anaRange === 'custom' && (
                  <div className="grid grid-cols-2 gap-3 max-w-md">
                    <div>
                      <label className="block font-semibold mb-1">From Date</label>
                      <input type="date" value={reportFrom} onChange={(e) => setReportFrom(e.target.value)} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">To Date</label>
                      <input type="date" value={reportTo} onChange={(e) => setReportTo(e.target.value)} className="w-full px-3 py-1.5 rounded border border-[#D6E6E4]" />
                    </div>
                  </div>
                )}

                <div>
                  <div className="font-semibold mb-1.5">Included Workbook Sections</div>
                  <div className="flex flex-wrap gap-3">
                    {Object.entries(reportSections).map(([k, v]) => (
                      <label key={k} className="flex items-center gap-1.5 capitalize">
                        <input
                          type="checkbox"
                          checked={v}
                          onChange={(e) => setReportSections({ ...reportSections, [k]: e.target.checked })}
                        />
                        {k}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Live Report Preview */}
              {reportPreviewRes?.data && (
                <div className="rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-3 text-xs">
                  <div className="font-bold text-sm">Live Report Preview ({reportPreviewRes.data.periodLabel})</div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 rounded bg-[#F4F7F3] border border-[#D6E6E4]">
                      <div className="text-[#526160]">Page Views / Sessions / Visitors</div>
                      <div className="font-bold text-sm mt-1">
                        {reportPreviewRes.data.kpis.totalPageViews} / {reportPreviewRes.data.kpis.uniqueSessions} / {reportPreviewRes.data.kpis.uniqueVisitors}
                      </div>
                    </div>
                    <div className="p-3 rounded bg-[#F4F7F3] border border-[#D6E6E4]">
                      <div className="text-[#526160]">Enquiries / Demo Requests</div>
                      <div className="font-bold text-sm mt-1">
                        {reportPreviewRes.data.kpis.totalEnquiries} / {reportPreviewRes.data.kpis.demoRequests}
                      </div>
                    </div>
                    <div className="p-3 rounded bg-[#F4F7F3] border border-[#D6E6E4]">
                      <div className="text-[#526160]">PWA Installs</div>
                      <div className="font-bold text-sm mt-1">{reportPreviewRes.data.kpis.pwaInstalls}</div>
                    </div>
                    <div className="p-3 rounded bg-[#F4F7F3] border border-[#D6E6E4]">
                      <div className="text-[#526160]">Conversion Rate</div>
                      <div className="font-bold text-sm mt-1 text-[#087F7B]">{reportPreviewRes.data.kpis.conversionRate}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Report Generation History */}
              <div className="rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-2 text-xs">
                <div className="font-bold text-sm">Report Generation History</div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="border-b border-[#D6E6E4] text-[#526160]">
                      <tr>
                        <th className="py-1.5">Report ID</th>
                        <th className="py-1.5">Type</th>
                        <th className="py-1.5">Format</th>
                        <th className="py-1.5">Generated By</th>
                        <th className="py-1.5">Rows</th>
                        <th className="py-1.5">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF2EE]">
                      {(reportMetaRes?.history || []).map((h: any) => (
                        <tr key={h.id}>
                          <td className="py-1.5 font-mono">{h.id}</td>
                          <td className="py-1.5 font-semibold">{h.report_type}</td>
                          <td className="py-1.5 uppercase font-mono text-[#087F7B]">{h.format}</td>
                          <td className="py-1.5">{h.generated_by}</td>
                          <td className="py-1.5">{h.row_count}</td>
                          <td className="py-1.5 font-mono text-[#778581]">{h.created_at}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {anaTab === 'events' && (
            <div className="rounded-xl bg-white border border-[#D6E6E4] overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F4F7F3] border-b border-[#D6E6E4] font-mono uppercase text-[#526160]">
                  <tr><th className="p-3">Event</th><th className="p-3">Path</th><th className="p-3">Device</th><th className="p-3">Timestamp</th></tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2EE]">
                  {(anaRes?.recent || []).map((r: any) => (
                    <tr key={r.id}><td className="p-3 font-mono">{r.event_type}</td><td className="p-3">{r.path}</td><td className="p-3">{r.device_category}</td><td className="p-3 font-mono">{r.created_at}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── SECURITY, USERS, AUDIT & BACKUP TAB ───────────────────────────── */}
      {tab === 'security' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Shield className="w-6 h-6 text-[#087F7B]" /> Security, RBAC, Audit Logs & Backups
            </h1>
            <button type="button" onClick={downloadBackup} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#071415] text-white text-xs font-semibold">
              <Download className="w-4 h-4" /> Export Content Snapshot (JSON)
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-4 text-xs">
              <h2 className="font-bold text-sm flex items-center gap-1.5"><UserPlus className="w-4 h-4 text-[#087F7B]" /> Invite Administrator</h2>
              <form onSubmit={inviteUser} className="space-y-3">
                <input type="email" required placeholder="Admin Email" value={invite.email} onChange={(e) => setInvite({ ...invite, email: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
                <input type="text" required placeholder="Full Name" value={invite.fullName} onChange={(e) => setInvite({ ...invite, fullName: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
                <input type="password" required minLength={10} placeholder="Temporary Password (min 10 chars)" value={invite.password} onChange={(e) => setInvite({ ...invite, password: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]" />
                <select value={invite.roleSlug} onChange={(e) => setInvite({ ...invite, roleSlug: e.target.value })} className="w-full px-3 py-2 rounded border border-[#D6E6E4]">
                  {(secRes?.roles || []).map((r: any) => (
                    <option key={r.id} value={r.slug}>{r.name}</option>
                  ))}
                </select>
                <button type="submit" className="w-full py-2 rounded-lg bg-[#087F7B] text-white font-semibold">Create Invite-Only Account</button>
              </form>
            </div>

            <div className="lg:col-span-7 rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-3">
              <h2 className="font-bold text-sm">Administrator Accounts</h2>
              <div className="divide-y divide-[#EEF2EE] text-xs">
                {(secRes?.users || []).map((u: any) => (
                  <div key={u.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <div className="font-bold">{u.full_name}</div>
                      <div className="text-[#526160] font-mono">{u.email}</div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E6F6EC] text-[#006E2D] font-mono text-[10px]">{u.roles}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Audit Logs */}
          <div className="rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-3">
            <h2 className="font-bold text-sm">Immutable Audit Trail</h2>
            <div className="max-h-72 overflow-y-auto divide-y divide-[#EEF2EE] text-xs">
              {(secRes?.auditLogs || []).map((l: any) => (
                <div key={l.id} className="py-2 flex flex-wrap justify-between gap-2">
                  <div>
                    <span className="font-mono font-bold text-[#087F7B]">{l.action}</span>{' '}
                    <span className="text-[#526160]">({l.entity_type} {l.entity_id || ''})</span>
                  </div>
                  <div className="font-mono text-[#778581]">{l.actor_email} · {l.created_at}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
