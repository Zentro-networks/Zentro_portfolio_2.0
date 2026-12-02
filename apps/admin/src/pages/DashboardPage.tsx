import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Box, CheckCircle2, FileText, FolderKanban, Inbox, Layers, Paintbrush, Shield } from 'lucide-react';
import { apiFetch } from '../lib/api';

export const DashboardPage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => apiFetch('/api/admin/dashboard'),
  });

  if (isLoading) return <div className="p-6 text-sm text-[#526160]">Loading dashboard telemetry...</div>;

  const stats = data?.stats || {};
  const kpis = [
    { label: 'Published Pages', value: stats.publishedPages ?? 0, icon: FileText, to: '/pages' },
    { label: 'Drafts Pending Review', value: stats.pendingReviews ?? 0, icon: CheckCircle2, to: '/preview' },
    { label: 'Active Products', value: stats.products ?? 0, icon: Box, to: '/products' },
    { label: 'Portfolio Projects', value: stats.projects ?? 0, icon: FolderKanban, to: '/projects' },
    { label: 'Total Enquiries', value: stats.totalEnquiries ?? 0, icon: Inbox, to: '/crm' },
    { label: 'Media Assets', value: stats.mediaAssets ?? 0, icon: Layers, to: '/media' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Control Centre Dashboard</h1>
          <p className="text-sm text-[#526160]">Live database metrics across ZENTRO NETWORKS 2.0</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/builder" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#087F7B] text-white text-xs font-semibold">
            <Paintbrush className="w-4 h-4" /> Open Visual Builder
          </Link>
          <Link to="/pages" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-[#D6E6E4] text-xs font-semibold">
            + Create Page
          </Link>
        </div>
      </div>

      {/* Real Database KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <Link
              key={k.label}
              to={k.to}
              className="rounded-xl bg-white border border-[#D6E6E4] hover:border-[#087F7B] p-5 flex items-center justify-between transition-colors"
            >
              <div>
                <div className="text-xs font-mono text-[#778581] uppercase">{k.label}</div>
                <div className="text-3xl font-bold tabular-nums mt-1">{k.value}</div>
              </div>
              <div className="w-11 h-11 rounded-xl bg-[#087F7B]/10 text-[#087F7B] flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Enquiries */}
        <div className="rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-sm">Recent Enquiries</h2>
            <Link to="/crm" className="text-xs font-semibold text-[#087F7B]">Open CRM →</Link>
          </div>
          {(data?.recentEnquiries || []).length === 0 ? (
            <p className="text-xs text-[#778581] py-4">No enquiries submitted yet.</p>
          ) : (
            <div className="divide-y divide-[#EEF2EE]">
              {data.recentEnquiries.map((e: any) => (
                <div key={e.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-semibold">{e.name} · <span className="text-[#526160]">{e.service}</span></div>
                    <div className="text-[#778581]">{e.email}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#E6F6EC] text-[#006E2D] font-mono text-[10px]">
                    {e.lead_status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Audit Activity */}
        <div className="rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-sm flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-[#087F7B]" /> Recent Audit Activity
            </h2>
            <Link to="/security" className="text-xs font-semibold text-[#087F7B]">View Logs →</Link>
          </div>
          <div className="divide-y divide-[#EEF2EE]">
            {(data?.recentActivity || []).map((a: any) => (
              <div key={a.id} className="py-2 flex items-center justify-between text-xs">
                <div>
                  <span className="font-mono font-semibold text-[#087F7B]">{a.action}</span>
                  <span className="text-[#526160]"> · {a.entity_type}</span>
                </div>
                <span className="text-[11px] text-[#778581] font-mono">{a.actor_email}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
