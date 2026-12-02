// ============================================================================
// ZENTRO NETWORKS 2.0 — INTELLIGENT COMPONENT TEMPLATE LIBRARY
// 25 Categories · 148 Configurable Template Variations
// ============================================================================

export interface TemplateVariation {
  id: string;
  category: string;
  categoryLabel: string;
  name: string;
  description: string;
  layoutVariant: string;
  defaultTheme: 'dark' | 'light' | 'teal' | 'glass';
  defaultProps: Record<string, any>;
}

export interface TemplateCategoryMeta {
  key: string;
  label: string;
  expectedCount: number;
  description: string;
}

export const TEMPLATE_CATEGORIES: TemplateCategoryMeta[] = [
  { key: 'hero-banners', label: 'Hero Banners', expectedCount: 8, description: 'Cinematic 3D, split, editorial, and product-led hero headers.' },
  { key: 'cards', label: 'Cards', expectedCount: 12, description: 'Standard, icon, image, service, product, project, team, pricing, stats, tech, testimonial, and expandable cards.' },
  { key: 'flowcharts', label: 'Flowcharts', expectedCount: 8, description: 'Vertical, horizontal, decision, branching, circular, hub-and-spoke, hierarchical, and swimlane diagrams.' },
  { key: 'timelines', label: 'Timelines', expectedCount: 6, description: 'Vertical milestones, horizontal roadmaps, alternating history, and release tracks.' },
  { key: 'architecture-diagrams', label: 'Architecture Diagrams', expectedCount: 6, description: 'Layered cloud, multi-tenant SaaS, microservices, and data-flow topologies.' },
  { key: 'image-galleries', label: 'Image Galleries', expectedCount: 6, description: 'Masonry, bento, lightbox carousel, before-after, and device frame galleries.' },
  { key: 'video-showcases', label: 'Video Showcases', expectedCount: 5, description: 'Theatre player, split walkthrough, background loop, chaptered reel, and modal demo.' },
  { key: 'feature-sections', label: 'Feature Sections', expectedCount: 8, description: 'Bento grids, alternating spotlights, sticky sidebar, and capability matrices.' },
  { key: 'statistics', label: 'Statistics', expectedCount: 6, description: 'KPI counters, radial rings, dark telemetry bar, and milestone callouts.' },
  { key: 'pricing-tables', label: 'Pricing Tables', expectedCount: 6, description: 'SaaS 3-tier, enterprise comparison, toggle billing, and custom quote cards.' },
  { key: 'comparison-tables', label: 'Comparison Tables', expectedCount: 4, description: 'Side-by-side product matrix, feature checklist, role matrix, and plan diff.' },
  { key: 'team-profiles', label: 'Team Profiles', expectedCount: 6, description: 'Leadership spotlight, grid roster, discipline cards, and bio drawers.' },
  { key: 'testimonials', label: 'Testimonials', expectedCount: 6, description: 'Editorial quote, multi-card carousel, case-study excerpt, and verified badge.' },
  { key: 'faq-sections', label: 'FAQ Sections', expectedCount: 4, description: 'Categorized accordion, two-column Q&A, searchable FAQ, and compact inline.' },
  { key: 'cta-banners', label: 'CTA Banners', expectedCount: 6, description: 'Obsidian split, luminous teal gradient, centered minimal, and floating bar.' },
  { key: 'contact-forms', label: 'Contact Forms', expectedCount: 4, description: 'Full enquiry centre, split form + map, compact quick-lead, and demo scheduler.' },
  { key: 'product-showcases', label: 'Product Showcases', expectedCount: 6, description: 'Flagship split, interactive 3D mockup, role explorer, and module spotlight.' },
  { key: 'project-showcases', label: 'Project Showcases', expectedCount: 6, description: 'Featured grid, editorial case list, filterable gallery, and live preview cards.' },
  { key: 'technology-stacks', label: 'Technology Stacks', expectedCount: 5, description: 'Ecosystem orbit, categorized badges, architecture layers, and stack matrix.' },
  { key: 'tabs-accordions', label: 'Tabs & Accordions', expectedCount: 5, description: 'Horizontal pill tabs, vertical sidebar tabs, step accordion, and nested panels.' },
  { key: 'organization-charts', label: 'Organization Charts', expectedCount: 4, description: 'Executive hierarchy, department tree, matrix pods, and compact reporting lines.' },
  { key: 'text-image-sections', label: 'Text & Image Sections', expectedCount: 8, description: '50/50 split, 60/40 editorial, overlapping frame, and sticky media prose.' },
  { key: 'logo-showcases', label: 'Logo Showcases', expectedCount: 4, description: 'ZENTRO brand strip, partner grid, dark monochrome bar, and badge wall.' },
  { key: 'process-workflow', label: 'Process & Workflow', expectedCount: 6, description: 'Numbered steps, connected pipeline, sprint cycle, and onboarding track.' },
  { key: 'download-sections', label: 'Download Sections', expectedCount: 3, description: 'PWA install card, brochure/spec sheet bar, and multi-platform release.' },
];

const VARIATION_NAMES: Record<string, string[]> = {
  'hero-banners': [
    '3D Network Hero', 'Split Product Spotlight', 'Editorial Minimal Hero', 'Obsidian Glow Hero',
    'Video Backdrop Hero', 'Centered Architectural Hero', 'Compact Inner Page Hero', 'Interactive Telemetry Hero',
  ],
  'cards': [
    'Standard Grid Cards', 'Icon Feature Cards', 'Image Showcase Cards', 'Services Grid Cards',
    'Product Flagship Cards', 'Project Case Cards', 'Team Profile Cards', 'Pricing Tier Cards',
    'Statistics Metric Cards', 'Technology Stack Cards', 'Testimonial Quote Cards', 'Expandable Custom Cards',
  ],
  'flowcharts': [
    'Vertical Process Flowchart', 'Horizontal Pipeline Flowchart', 'Decision Tree Flowchart', 'Multi-Branch Workflow',
    'Circular Loop Flowchart', 'Hub-and-Spoke Topology', 'Hierarchical Architecture Tree', 'Swimlane Cross-Team Flow',
  ],
  'timelines': [
    'Vertical Milestone Timeline', 'Horizontal Roadmap', 'Alternating Company History', 'Product Release Track',
    'Compact Sprint Timeline', 'Sticky Chapter Timeline',
  ],
  'architecture-diagrams': [
    'Multi-Tenant Cloud Topology', 'Three-Tier Web Architecture', 'Event-Driven Microservices', 'Edge & CDN Routing Map',
    'Data Sync & POS Pipeline', 'Zero-Trust Security Boundary',
  ],
  'image-galleries': [
    'Responsive Bento Gallery', 'Masonry Screenshot Grid', 'Interactive Lightbox Carousel', 'Device Frame Showcase',
    'Before & After Comparison', 'Full-Bleed Strip Gallery',
  ],
  'video-showcases': [
    'Theatre Chapter Player', 'Split Walkthrough Showcase', 'Ambient Loop Frame', 'Multi-Clip Playlist',
    'Modal Video Trigger',
  ],
  'feature-sections': [
    'Bento Feature Matrix', 'Alternating Feature Rows', 'Sticky Sidebar Features', '3-Column Icon Capabilities',
    'Dark Glass Feature Grid', 'Numbered Pillar List', 'Interactive Tabbed Features', 'Compact Checklist Band',
  ],
  'statistics': [
    '4-Column KPI Strip', 'Dark Telemetry Counters', 'Radial Progress Rings', 'Split Prose + Metrics',
    'Highlight Stat Banner', 'Tabular Comparison Stats',
  ],
  'pricing-tables': [
    '3-Tier SaaS Pricing', 'Enterprise Custom Quote', 'Monthly/Annual Toggle Grid', 'Compact Feature Matrix',
    'Single Flagship Plan', 'Add-On Module Pricing',
  ],
  'comparison-tables': [
    'Side-by-Side Product Matrix', 'Plan Feature Checklist', 'Role Capability Matrix', 'Legacy vs ZENTRO Diff',
  ],
  'team-profiles': [
    'Leadership Spotlight Grid', 'Discipline Pod Cards', 'Compact Avatar Strip', 'Detailed Bio Cards',
    'Department Grouped Roster', 'Advisory & Engineering Grid',
  ],
  'testimonials': [
    'Editorial Single Quote', '3-Column Quote Grid', 'Case Study Outcome Card', 'Dark Glass Quote Slider',
    'Verified Badge Strip', 'Video + Quote Split',
  ],
  'faq-sections': [
    'Categorized Accordion FAQ', 'Two-Column Q&A Grid', 'Searchable Knowledge FAQ', 'Compact Product FAQ',
  ],
  'cta-banners': [
    'Obsidian Split CTA', 'Luminous Teal Banner', 'Centered Minimal CTA', 'Floating Action Bar',
    'Demo Request Banner', 'Dual-Action Consultation CTA',
  ],
  'contact-forms': [
    'Full Business Enquiry Centre', 'Split Form + Contact Details', 'Compact Quick-Lead Bar', 'Product Demo Scheduler',
  ],
  'product-showcases': [
    'Flagship Split Showcase', 'Interactive 3D Device Showcase', 'Role-Based Experience Tabs', 'Module Deep-Dive Grid',
    'Live Showroom Preview', 'Dual Product Comparison',
  ],
  'project-showcases': [
    'Featured Projects Grid', 'Editorial Case Study List', 'Filterable Category Gallery', 'Live Demo Preview Cards',
    'Compact Portfolio Strip', 'Spotlight Project Hero',
  ],
  'technology-stacks': [
    'Ecosystem Orbit Diagram', 'Categorized Stack Grid', 'Layered Architecture Stack', 'Minimal Icon Strip',
    'Capability-Mapped Tech Matrix',
  ],
  'tabs-accordions': [
    'Horizontal Pill Tabs', 'Vertical Sidebar Tabs', 'Numbered Step Accordion', 'Dark Glass Tabbed Panel',
    'Nested Specification Accordion',
  ],
  'organization-charts': [
    'Executive Hierarchy Tree', 'Department Matrix Chart', 'Engineering Pod Structure', 'Compact Reporting Lines',
  ],
  'text-image-sections': [
    '50/50 Split Right Image', '50/50 Split Left Image', '60/40 Editorial Asymmetric', 'Overlapping Device Frame',
    'Sticky Media + Scroll Prose', 'Dark Glass Inset Prose', 'Full-Width Quote + Visual', 'Compact Callout Split',
  ],
  'logo-showcases': [
    'Official ZENTRO Brand Strip', 'Partner Logo Grid', 'Dark Monochrome Bar', 'Pill Badge Showcase',
  ],
  'process-workflow': [
    '6-Step Numbered Pipeline', 'Connected Card Workflow', 'Iterative Sprint Cycle', 'Customer Onboarding Track',
    'Deployment Gate Flow', 'Split Step-by-Step Guide',
  ],
  'download-sections': [
    'PWA Install Prompt Card', 'Product Brochure & Spec Sheet', 'Multi-Platform App Release',
  ],
};

function buildDefaultProps(catKey: string, name: string): Record<string, any> {
  if (catKey === 'hero-banners') {
    return {
      eyebrow: 'ZENTRO NETWORKS · CONNECT. CREATE. CONQUER.',
      headline: "Building Digital Solutions. Creating What's Next.",
      subheadline: 'Enterprise software platforms and bespoke engineering.',
      primaryCtaLabel: 'Explore Products',
      primaryCtaHref: '/products',
      secondaryCtaLabel: 'Contact Us',
      secondaryCtaHref: '/contact',
    };
  }
  if (catKey === 'flowcharts') {
    return {
      title: name,
      direction: name.toLowerCase().includes('horizontal') ? 'horizontal' : 'vertical',
      nodes: [
        { id: 'n1', label: 'Discovery & Scope', description: 'Requirements & architecture', shape: 'rounded', color: '#087F7B', x: 60, y: 40 },
        { id: 'n2', label: 'System Design', description: 'Database & UI tokens', shape: 'rounded', color: '#00A99D', x: 280, y: 40 },
        { id: 'n3', label: 'Build & Verify', description: 'Type-safe delivery', shape: 'rounded', color: '#087F7B', x: 500, y: 40 },
      ],
      edges: [
        { id: 'e1', source: 'n1', target: 'n2', label: 'Approved', animated: true },
        { id: 'e2', source: 'n2', target: 'n3', label: 'Validated', animated: true },
      ],
    };
  }
  if (catKey === 'cards') {
    return {
      eyebrow: 'ZENTRO CAPABILITIES',
      headline: name,
      columns: 3,
      cards: [
        { title: 'Precision Engineering', description: 'Type-safe, scalable software built around real workflows.', icon: 'Code2', ctaLabel: 'Learn more', ctaHref: '/services' },
        { title: 'Cloud & Reliability', description: 'Production deployments with security and observability.', icon: 'Cloud', ctaLabel: 'Explore', ctaHref: '/expertise' },
        { title: 'Product Innovation', description: 'Proprietary platforms like BUILDMART and FITNESS.', icon: 'Layers', ctaLabel: 'View products', ctaHref: '/products' },
      ],
    };
  }
  return {
    eyebrow: 'ZENTRO NETWORKS',
    headline: name,
    description: `Configurable ${name} section powered by the ZENTRO 2.0 shared renderer.`,
    ctaLabel: 'Learn More',
    ctaHref: '/contact',
  };
}

export const COMPONENT_TEMPLATES: TemplateVariation[] = TEMPLATE_CATEGORIES.flatMap((cat) => {
  const names = VARIATION_NAMES[cat.key] || [];
  return names.map((name, idx) => {
    const slug = `${cat.key}-${idx + 1}`;
    return {
      id: idx === 0 && cat.key === 'hero-banners' ? 'hero-3d-network' : slug,
      category: cat.key,
      categoryLabel: cat.label,
      name,
      description: `${cat.label} variation: ${name}`,
      layoutVariant: slug,
      defaultTheme: ['hero-banners', 'video-showcases', 'technology-stacks', 'product-showcases'].includes(cat.key)
        ? 'dark'
        : 'light',
      defaultProps: buildDefaultProps(cat.key, name),
    };
  });
});

export function getTemplatesByCategory(categoryKey: string): TemplateVariation[] {
  return COMPONENT_TEMPLATES.filter((t) => t.category === categoryKey);
}

export function findTemplateById(templateId: string): TemplateVariation | undefined {
  return COMPONENT_TEMPLATES.find((t) => t.id === templateId);
}
