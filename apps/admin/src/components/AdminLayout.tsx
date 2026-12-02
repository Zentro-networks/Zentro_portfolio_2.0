import React, { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart3,
  Bell,
  Box,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  FilePlus2,
  FolderKanban,
  GitBranch,
  HelpCircle,
  Image as ImageIcon,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  MonitorSmartphone,
  Palette,
  Paintbrush,
  Shield,
  Sparkles,
  Users,
  Video,
  X,
  Zap,
} from 'lucide-react';
import { ZentroLogo } from '@zentro/ui';
import { apiFetch, setToken } from '../lib/api';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { to: '/', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/quick-edit', label: 'Quick Edit Mode', icon: Zap },
      { to: '/preview', label: '3-Device Preview & Gate', icon: MonitorSmartphone },
      { to: '/publishing', label: 'Publishing & Versions', icon: CheckCircle2 },
    ],
  },
  {
    label: 'Website Builder',
    items: [
      { to: '/builder', label: 'No-Code Visual Builder', icon: Paintbrush },
      { to: '/pages', label: 'Pages & 8-Step Wizard', icon: FilePlus2 },
      { to: '/templates', label: 'Component Library (148)', icon: Layers },
      { to: '/studios', label: 'Flowchart, Card & 3D Studios', icon: GitBranch },
    ],
  },
  {
    label: 'Products & Projects',
    items: [
      { to: '/products', label: 'Products & 19-Stage Wizard', icon: Box },
      { to: '/theatre', label: 'Demo Theatre Studio', icon: Video },
      { to: '/projects', label: 'Projects & Custom Fields', icon: FolderKanban },
    ],
  },
  {
    label: 'Content, Media & Brand',
    items: [
      { to: '/cms', label: 'Services, Company & Tech', icon: Compass },
      { to: '/media', label: 'Media DAM & Logo Studio', icon: ImageIcon },
      { to: '/brand-pwa', label: 'Brand, SEO, Legal & PWA', icon: Palette },
    ],
  },
  {
    label: 'Business & Security',
    items: [
      { to: '/crm', label: 'Enquiries CRM & Demos', icon: Users },
      { to: '/analytics', label: 'Analytics & Telemetry', icon: BarChart3 },
      { to: '/security', label: 'Users, RBAC, Audit & Backup', icon: Shield },
      { to: '/help', label: 'Help Centre & Manuals', icon: HelpCircle },
    ],
  },
];

export const AdminLayout: React.FC<{ user: any; onLogout: () => void }> = ({ user, onLogout }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: notifData } = useQuery({
    queryKey: ['admin-notifications'],
    queryFn: () => apiFetch('/api/admin/enquiries/notifications'),
    refetchInterval: 15000,
  });
  const unreadCount = notifData?.unread || 0;

  const handleLogout = async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {}
    setToken(null);
    onLogout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#071415] text-white border-r border-[#00A99D]/20">
      <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
        {collapsed ? (
          <ZentroLogo placement="admin-sidebar-collapsed" size="sm" />
        ) : (
          <ZentroLogo placement="admin-sidebar" theme="dark" size="xs" />
        )}
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label="Toggle sidebar"
          className="hidden lg:inline-flex p-1.5 rounded-lg text-[#9FAEAD] hover:text-white hover:bg-white/10"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-5">
        {NAV_GROUPS.map((grp) => (
          <div key={grp.label} className="space-y-1">
            {!collapsed && (
              <div className="px-2.5 text-[10px] font-mono uppercase tracking-widest text-[#00A99D]">
                {grp.label}
              </div>
            )}
            {grp.items.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  title={item.label}
                  className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#087F7B] text-white'
                      : 'text-[#9FAEAD] hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-2">
        {!collapsed && (
          <div className="px-2 py-1.5 rounded-lg bg-[#040C0D] border border-white/10">
            <div className="text-xs font-bold truncate">{user?.fullName}</div>
            <div className="text-[10px] font-mono text-[#00A99D] truncate">{(user?.roles || []).join(', ')}</div>
          </div>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-rose-300 hover:bg-rose-500/10"
        >
          <LogOut className="w-4 h-4" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F7F3] text-[#172524]">
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:block shrink-0 transition-all ${collapsed ? 'w-16' : 'w-64'}`}>
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full">{sidebarContent}</div>
          <div className="flex-1 bg-black/50" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 bg-white border-b border-[#D6E6E4] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Open admin menu"
              className="lg:hidden p-1.5 rounded-lg hover:bg-[#EEF2EE]"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <span className="font-mono text-xs text-[#526160]">
              ADMIN CONTROL CENTRE · <span className="text-[#087F7B] font-semibold">{location.pathname}</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/crm"
              title={`${unreadCount} unread enquiries`}
              className="relative p-2 rounded-lg border border-[#D6E6E4] hover:border-[#087F7B] text-[#172524]"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#BA1A1A] text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </Link>
            <Link
              to="/preview"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#087F7B] hover:bg-[#00A99D] text-white text-xs font-semibold"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Open Preview Studio
            </Link>
            <a
              href="http://localhost:5173"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex px-3 py-1.5 rounded-lg border border-[#D6E6E4] text-xs font-semibold hover:border-[#087F7B]"
            >
              View Public Site
            </a>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
