import React, { useMemo, useState } from 'react';
import { BookOpen, Download, HelpCircle, Search } from 'lucide-react';

const HELP_TOPICS = [
  { id: 'getting-started', title: 'Getting Started & Dashboard Overview', body: 'Sign in at /login using your assigned role account. The Dashboard displays live database metrics for published pages, drafts pending review, products, projects, enquiries, and recent audit activity.' },
  { id: 'quick-vs-advanced', title: 'Quick Edit Mode vs Advanced Visual Builder', body: 'Use Quick Edit Mode (/quick-edit) for everyday heading, description, button, and contact updates. Use the 3-panel No-Code Visual Builder (/builder) to add sections, reorder components, switch templates, or configure responsive visibility.' },
  { id: 'products', title: 'Product & Module Management (BUILDMART & FITNESS)', body: 'Open Products (/products) and click "Edit Product & Modules" on ZENTRO BUILDMART or ZENTRO FITNESS. All existing data loads automatically. You can edit product details or add, edit, duplicate, reorder, and delete individual modules.' },
  { id: 'projects', title: 'Project Management & Screenshots', body: 'Open Projects (/projects) and click "Edit Project" on any of the 7 existing projects to update descriptions, features, live URLs, or add/remove/reorder screenshots.' },
  { id: 'services', title: 'Services, Company & Technology CMS', body: 'Open Services, Company & Tech (/cms) to edit any of the 8 core services or 10 technologies.' },
  { id: 'templates', title: 'Component Template Library (25 Categories / 148 Variations)', body: 'Browse all 148 variations in /templates. Click Preview to inspect a live rendered component before saving or inserting it.' },
  { id: 'flowchart', title: 'Flowchart Builder (8 Distinct Templates)', body: 'In Studios (/studios), select any of the 8 flowchart templates (Vertical, Horizontal, Decision Tree, Multi-Branch, Circular Loop, Hub-and-Spoke, Hierarchical Tree, Swimlane). Click any node or edge to edit labels, shapes, colors, or animations.' },
  { id: 'cards-anim-3d', title: 'Card Builder, Animation Studio & 3D Studio', body: 'Configure 12 card variations, test animation presets with Replay, and adjust 3D scene rotation speed with automatic reduced-motion fallbacks.' },
  { id: 'media-logos', title: 'Media DAM & Official Logo Management Studio', body: 'Upload images/videos in /media. The Logo Studio manages all 5 official ZENTRO logos and their placement across navigation, hero, footer, admin, and PWA icons. Media referenced by published products/projects is protected from accidental deletion.' },
  { id: 'preview-publishing', title: '3-Device Preview & Mandatory Publishing Gate', body: 'Every page edit saves as a draft revision. Open Preview Studio (/preview) to inspect PC (1440px), Tablet (768px), and Mobile (390px) using the shared renderer, check all 3 review boxes, click Record Review, and then click Publish Now. Editing a draft automatically invalidates prior approvals.' },
  { id: 'crm-security', title: 'Enquiries CRM, RBAC Users & Troubleshooting', body: 'Manage customer leads in /crm (Table or Kanban). Manage invite-only admin users, roles, audit logs, and JSON backups in /security.' },
];

export const HelpCentrePage: React.FC = () => {
  const [q, setQ] = useState('');
  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return HELP_TOPICS;
    return HELP_TOPICS.filter((t) => t.title.toLowerCase().includes(term) || t.body.toLowerCase().includes(term));
  }, [q]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <HelpCircle className="w-6 h-6 text-[#087F7B]" /> Admin Help Centre & User Manual
          </h1>
          <p className="text-sm text-[#526160]">Step-by-step guidance for operating ZENTRO NETWORKS 2.0 without coding.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="/manuals/ZENTRO_NETWORKS_2.0_Admin_User_Manual.pdf"
            download
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#087F7B] hover:bg-[#00A99D] text-white text-xs font-semibold"
          >
            <Download className="w-4 h-4" /> Download Admin User Manual (PDF)
          </a>
          <a
            href="/manuals/ZENTRO_Application_Access_Guide.pdf"
            download
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D6E6E4] bg-white text-xs font-semibold"
          >
            <BookOpen className="w-4 h-4" /> Access Guide (PDF)
          </a>
        </div>
      </div>

      <div className="relative max-w-xl">
        <Search className="w-4 h-4 text-[#778581] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search help topics (e.g. flowchart, publish, buildmart)..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#D6E6E4] text-sm"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((t) => (
          <div key={t.id} className="rounded-xl bg-white border border-[#D6E6E4] p-5 space-y-2">
            <h2 className="font-bold text-sm text-[#087F7B]">{t.title}</h2>
            <p className="text-xs text-[#526160] leading-relaxed">{t.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
