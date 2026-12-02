import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { initPgSchema, queryOne, execute } from './schema.js';
import { hashPassword } from '../utils/crypto.js';
import { computeContentHash, slugify } from '@zentro/utilities';

const DEFAULT_DEV_PASSWORDS = {
  super_admin: process.env.SEED_SUPERADMIN_PASSWORD || 'Zentro@Super2026!',
  editor: process.env.SEED_EDITOR_PASSWORD || 'Zentro@Editor2026!',
  publisher: process.env.SEED_PUBLISHER_PASSWORD || 'Zentro@Publish2026!',
  lead_manager: process.env.SEED_LEADS_PASSWORD || 'Zentro@Leads2026!',
};

const SERVICE_DETAILS: Record<
  string,
  { suitableFor: string; deliverables: string[]; approach: string; businessValue: string }
> = {
  'Custom Software Development': {
    suitableFor: 'Internal tools, customer portals and operational platforms',
    deliverables: ['Workflow discovery', 'Requirements and architecture', 'Application development', 'Testing and handover'],
    approach: 'Discover the requirements, agree on scope, design the solution, implement the agreed deliverables and review the result before handover.',
    businessValue: 'Replace fragmented manual tasks with software organized around your business processes.',
  },
  'Website Development': {
    suitableFor: 'Corporate websites, product showcases and business portals',
    deliverables: ['Information architecture', 'Responsive design', 'Development', 'Accessibility and deployment review'],
    approach: 'Discover the requirements, agree on scope, design the solution, implement the agreed deliverables and review the result before handover.',
    businessValue: 'Present your business clearly and make it easier for visitors to discover services and enquire.',
  },
  'Mobile Application Development': {
    suitableFor: 'Customer and staff applications for Android and iOS',
    deliverables: ['User journey mapping', 'Interface design', 'App development', 'Testing and release preparation'],
    approach: 'Discover the requirements, agree on scope, design the solution, implement the agreed deliverables and review the result before handover.',
    businessValue: 'Make important workflows accessible on mobile devices.',
  },
  'UI/UX Design': {
    suitableFor: 'New products and existing interface improvements',
    deliverables: ['User flows', 'Wireframes', 'Visual design system', 'Interactive prototypes', 'Developer handover'],
    approach: 'Discover the requirements, agree on scope, design the solution, implement the agreed deliverables and review the result before handover.',
    businessValue: 'Make complex functionality easier to understand and use.',
  },
  'Cloud Solutions': {
    suitableFor: 'Web applications and connected business systems',
    deliverables: ['Hosting and deployment planning', 'Environment configuration', 'Monitoring and scaling recommendations'],
    approach: 'Discover the requirements, agree on scope, design the solution, implement the agreed deliverables and review the result before handover.',
    businessValue: 'Establish a maintainable application environment suited to expected usage.',
  },
  'IT Consulting': {
    suitableFor: 'Businesses planning a new system or modernization',
    deliverables: ['Requirements review', 'Technology evaluation', 'Architecture recommendations', 'Delivery roadmap'],
    approach: 'Discover the requirements, agree on scope, design the solution, implement the agreed deliverables and review the result before handover.',
    businessValue: 'Make informed decisions before committing to development.',
  },
  'Software Maintenance and Support': {
    suitableFor: 'Existing websites and software applications',
    deliverables: ['Issue investigation', 'Bug fixes', 'Updates', 'Monitoring and agreed improvements'],
    approach: 'Discover the requirements, agree on scope, design the solution, implement the agreed deliverables and review the result before handover.',
    businessValue: 'Keep software useful as requirements and dependencies evolve.',
  },
  'Digital Transformation': {
    suitableFor: 'Businesses relying on manual or disconnected processes',
    deliverables: ['Workflow mapping', 'Digitization planning', 'Integration design', 'Implementation and adoption support'],
    approach: 'Discover the requirements, agree on scope, design the solution, implement the agreed deliverables and review the result before handover.',
    businessValue: 'Connect information and operational tasks in a more consistent digital workflow.',
  },
};

const TECH_DESCRIPTIONS: Record<string, string> = {
  React: 'Component-based user interfaces for responsive web applications.',
  Java: 'Structured application development and backend programming.',
  Python: 'Automation, data processing and application development.',
  JavaScript: 'Interactive web experiences and application logic.',
  'Node.js': 'Server-side JavaScript and API development.',
  MongoDB: 'Document-oriented storage for flexible data structures.',
  SQL: 'Relational data modeling and structured queries.',
  AWS: 'Cloud infrastructure and deployment services.',
  Git: 'Version control and collaborative source management.',
  Docker: 'Consistent containerized development and deployment environments.',
};

const PRODUCT_ENRICHMENTS: Record<string, any> = {
  'zentro-buildmart': {
    specs: [
      { label: 'Product Positioning', value: 'Smart QR Retail & Digital Showroom Platform (Multi-Store SaaS)' },
      { label: 'Access Portals', value: 'Guest QR Storefront (/store/...), Store Owner & Staff (/owner/login), Super Admin (/admin/login)' },
      { label: 'Customer Access Method', value: 'Mobile & desktop browser via QR code with installable PWA option — no mandatory app download' },
      { label: 'Language Support', value: 'Bilingual English & Tamil storefront verified in live showroom' },
      { label: 'Payment Workflows', value: 'Pay-at-counter Cash confirmation & Online Payments (Razorpay UPI / Cards listed on live plans)' },
      { label: 'Planning & Discovery Tools', value: 'Tile Calculator, Side-by-Side Compare (up to 4 items), House Project Planner, AI Room Visualizer' },
      { label: 'Commercial Tiers', value: 'Starter, Growth, and Enterprise subscription plans with multi-store tenant isolation' },
      { label: 'Deployment & Access', value: 'Cloud web application deployed on Vercel · Direct enquiries via +91 63813 37271' },
    ],
    plans: [
      { name: 'Tile, Marble & Flooring Showrooms', summary: 'Vitrified, ceramic, porcelain, mosaic, marble, and granite showrooms managing size variants, shade batches, and box coverage calculations.' },
      { name: 'Sanitaryware & Bathroom Stores', summary: 'Retailers presenting EWCs, wash basins, cisterns, urinals, mirrors, dispensers, and bathroom accessories with detailed specs.' },
      { name: 'Steel Door & Interior Dealers', summary: 'Dealers showcasing security doors, wood-grain finishes, fire-rated doors, wood, and interior finish supplies.' },
      { name: 'Plumbing, Faucets & Hardware', summary: 'Suppliers of taps, mixers, showers, pipes, hardware fittings, fasteners, adhesives, and waterproofing materials.' },
      { name: 'Paints, Finishes & Electrical Retailers', summary: 'Showrooms stocking architectural paints, surface coatings, lighting fixtures, and electrical fittings across brands.' },
      { name: 'Multi-Category Home Improvement Chains', summary: 'Construction supply and home improvement businesses unifying multiple departments across one or more showrooms.' },
    ],
    faq: [
      { q: 'Can I explore the platform before deciding?', a: 'Yes. Use the live product link or request a guided demonstration to discuss your business requirements.' },
      { q: 'How can I learn about plans and onboarding?', a: 'Contact ZENTRO Networks to discuss available plans, configuration and onboarding requirements.' },
      { q: 'Do showroom visitors need to install a mobile app?', a: 'No. Visitors scan the showroom QR code and browse immediately in their smartphone browser in English or Tamil.' },
    ],
  },
  'zentro-fitness': {
    specs: [
      { label: 'Product Positioning', value: 'Complete Multi-Gym Management SaaS Platform (Multi-Tenant Cloud)' },
      { label: 'User Portals', value: 'Gym Administrator, Personal Trainer, Gym Member, and ZENTRO HQ Platform Operator' },
      { label: 'Supported Devices', value: 'Cloud browser application accessible across laptop, tablet, and smartphone (zero hardware installs)' },
      { label: 'Tenant Isolation & Security', value: 'Database-level Postgres Row Level Security (RLS) per gym tenant with continuous backups' },
      { label: 'Attendance Technology', value: 'Contactless dynamic mobile QR code check-in & check-out with anti-passback protection' },
      { label: 'Payment Integrations', value: 'Razorpay (Cards, UPI, Netbanking) + offline cash/POS payment reconciliation' },
      { label: 'Commercial Tiers', value: 'Starter (up to 50 members), Growth (250), Professional (1,000), Enterprise (Unlimited & Multi-Branch HQ)' },
      { label: 'Trial & Onboarding', value: '14-day free trial listed on live portal (/app/#/register/gym) · No upfront credit card required' },
    ],
    plans: [
      { name: 'Individual Commercial Gyms', summary: 'Independent fitness centres replacing front-desk spreadsheets and standalone billing software with unified cloud management.' },
      { name: 'Boutique Fitness & Training Studios', summary: 'Focused studios seeking custom branding, structured trainer assignments, workout builders, and sleek member portals.' },
      { name: 'Multi-Branch Operators & Gym Chains', summary: 'Growing brands running multiple city branches under one umbrella needing live cross-branch analytics and unified staff controls.' },
      { name: 'Fitness Franchises & Platform Operators', summary: 'Franchise groups leveraging ZENTRO HQ to manage gym applications, commercial subscription tiers, and per-tenant feature limits.' },
    ],
    faq: [
      { q: 'Can I explore the platform before deciding?', a: 'Yes. Use the live product link or request a guided demonstration to discuss your business requirements.' },
      { q: 'How can I learn about plans and onboarding?', a: 'Contact ZENTRO Networks to discuss available plans, configuration and onboarding requirements.' },
      { q: 'Does ZENTRO FITNESS require biometric fingerprint hardware?', a: 'No. Members check in and out using contactless smartphone QR passes with anti-passback protection.' },
    ],
  },
};

export async function runSeed(forceRefresh = false): Promise<void> {
  await initPgSchema();
  if (!forceRefresh) {
    const existing = await queryOne<{ c: number }>(`SELECT COUNT(*)::int AS c FROM products`);
    if ((existing?.c || 0) >= 2) {
      return;
    }
  }

  // Provide an async-queued PostgreSQL compatibility wrapper for initial fresh-DB seeding
  const pending: Promise<any>[] = [];
  const db = {
    prepare(sql: string) {
      const normalized = sql.trim().startsWith('INSERT OR IGNORE')
        ? sql.replace(/INSERT OR IGNORE INTO/i, 'INSERT INTO') + ' ON CONFLICT DO NOTHING'
        : sql.trim().startsWith('INSERT OR REPLACE')
        ? sql.replace(/INSERT OR REPLACE INTO/i, 'INSERT INTO') + ' ON CONFLICT DO NOTHING'
        : sql;
      return {
        run(...args: any[]) {
          pending.push(execute(normalized, args));
        },
      };
    },
  };

  const rootDir = path.resolve(process.cwd(), '..', '..');
  const contentPath = path.join(rootDir, 'reference', 'baseline-source', 'Zentro_Networks_Portfolio-main', 'src', 'data', 'content.js');
  const productsPath = path.join(rootDir, 'reference', 'baseline-source', 'Zentro_Networks_Portfolio-main', 'src', 'data', 'products.js');
  if (!fs.existsSync(contentPath) || !fs.existsSync(productsPath)) {
    return;
  }

  const contentMod = await import(pathToFileURL(contentPath).href);
  const productsMod = await import(pathToFileURL(productsPath).href);

  // 1. Roles & Permissions
  const roles = [
    { id: 'role_super_admin', slug: 'super_admin', name: 'Super Admin', description: 'Full unrestricted access to all modules, users, security, and publishing.', perms: ['view', 'create', 'edit', 'delete', 'review', 'publish', 'restore', 'export', 'manage_users', 'manage_settings'] },
    { id: 'role_editor', slug: 'editor', name: 'Editor', description: 'Create and edit pages, products, projects, media, and drafts.', perms: ['view', 'create', 'edit', 'review'] },
    { id: 'role_publisher', slug: 'publisher', name: 'Publisher', description: 'Review 3-device previews, approve revisions, publish, schedule, and rollback.', perms: ['view', 'review', 'publish', 'restore'] },
    { id: 'role_lead_manager', slug: 'lead_manager', name: 'Lead Manager', description: 'Manage enquiries, CRM pipeline, demo requests, and analytics.', perms: ['view', 'edit', 'export'] },
  ];

  const insertRole = db.prepare(`INSERT OR IGNORE INTO roles (id, slug, name, description, is_system) VALUES (?, ?, ?, ?, 1)`);
  const insertRolePerm = db.prepare(`INSERT OR IGNORE INTO role_permissions (role_id, permission_key) VALUES (?, ?)`);
  for (const r of roles) {
    insertRole.run(r.id, r.slug, r.name, r.description);
    for (const p of r.perms) insertRolePerm.run(r.id, p);
  }

  // 2. 4 Admin Accounts
  const devAdmins = [
    { id: 'usr_super_admin', email: 'superadmin@zentronetworks.local', fullName: 'ZENTRO Super Admin', password: DEFAULT_DEV_PASSWORDS.super_admin, roleId: 'role_super_admin' },
    { id: 'usr_editor', email: 'editor@zentronetworks.local', fullName: 'ZENTRO Content Editor', password: DEFAULT_DEV_PASSWORDS.editor, roleId: 'role_editor' },
    { id: 'usr_publisher', email: 'publisher@zentronetworks.local', fullName: 'ZENTRO Release Publisher', password: DEFAULT_DEV_PASSWORDS.publisher, roleId: 'role_publisher' },
    { id: 'usr_lead_manager', email: 'leads@zentronetworks.local', fullName: 'ZENTRO Lead Manager', password: DEFAULT_DEV_PASSWORDS.lead_manager, roleId: 'role_lead_manager' },
  ];

  const insertUser = db.prepare(`INSERT OR IGNORE INTO admin_users (id, email, full_name, password_hash, mfa_enabled, is_active, must_change_password) VALUES (?, ?, ?, ?, 0, 1, 1)`);
  const insertUserRole = db.prepare(`INSERT OR IGNORE INTO admin_user_roles (user_id, role_id) VALUES (?, ?)`);
  for (const u of devAdmins) {
    insertUser.run(u.id, u.email, u.fullName, hashPassword(u.password));
    insertUserRole.run(u.id, u.roleId);
  }

  // 3. 8 Services (enriched with Master Content PDF)
  const stmtService = db.prepare(`
    INSERT INTO services (id, slug, icon, name, short_description, full_description, deliverables_json, technologies_json, sort_order, publish_status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'published')
    ON CONFLICT(id) DO UPDATE SET
      short_description = excluded.short_description,
      full_description = excluded.full_description,
      deliverables_json = excluded.deliverables_json,
      technologies_json = excluded.technologies_json
  `);
  contentMod.services.forEach((s: [string, string, string, string], idx: number) => {
    const [icon, name, shortDesc, fullDesc] = s;
    const det = SERVICE_DETAILS[name];
    stmtService.run(
      `svc_${idx + 1}`,
      slugify(name),
      icon,
      name,
      shortDesc,
      fullDesc,
      JSON.stringify(det?.deliverables || ['Discovery', 'Design & Build', 'Testing & Handover']),
      JSON.stringify({ suitableFor: det?.suitableFor || '', approach: det?.approach || '', businessValue: det?.businessValue || '', stack: ['React', 'Node.js', 'SQL', 'AWS'] }),
      idx
    );
  });

  // 4. 10 Technologies
  const stmtTech = db.prepare(`
    INSERT INTO technologies (id, name, slug, category, description, sort_order)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET description = excluded.description, category = excluded.category
  `);
  contentMod.tech.forEach((name: string, idx: number) => {
    const slug = contentMod.techSlug[name] || slugify(name);
    const cat = ['React', 'JavaScript'].includes(name)
      ? 'Frontend'
      : ['Java', 'Python', 'Node.js'].includes(name)
      ? 'Backend'
      : ['MongoDB', 'SQL'].includes(name)
      ? 'Database'
      : 'Cloud & DevOps';
    stmtTech.run(`tech_${idx + 1}`, name, slug, cat, TECH_DESCRIPTIONS[name] || `${name} engineering capability.`, idx);
  });

  // 5. 7 Projects
  const insertProject = db.prepare(`
    INSERT OR IGNORE INTO projects (
      id, slug, name, category, classification, status_label, image, img_pos, live_url,
      description, overview, problem, solution, features_json, tech_json, shots_json,
      featured, sort_order, publish_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 'published')
  `);
  contentMod.projects.forEach((p: any, idx: number) => {
    insertProject.run(
      `proj_${idx + 1}`, p.slug, p.name, p.category, p.status, p.status, p.image, p.imgPos || 'center',
      p.live, p.description, p.overview, p.problem, p.solution,
      JSON.stringify(p.features || []), JSON.stringify(p.tech || []), JSON.stringify(p.shots || []), idx
    );
  });

  // 6. Both Flagship Products (BUILDMART & FITNESS)
  const insertProduct = db.prepare(`
    INSERT OR IGNORE INTO products (
      id, slug, name, badge, category, tagline, live_url, demo_url, demo_label, hero_image,
      cta_text, short_summary, intro, intended_audience_summary, highlights_json, problem_json,
      solution_json, architecture_json, roles_heading, roles_intro, modules_intro,
      extra_modules_json, workflow_title, workflow_intro, benefits_json, specs_json,
      plans_json, faq_json, featured, sort_order, status, content_hash
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 'published', ?)
  `);
  const updateProductMeta = db.prepare(`
    UPDATE products SET specs_json = ?, plans_json = ?, faq_json = ?, benefits_json = ? WHERE id = ?
  `);

  const insertRoleRow = db.prepare(`INSERT OR IGNORE INTO product_roles (id, product_id, role_key, badge, title, subtitle, description, capabilities_json, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  const insertModuleRow = db.prepare(`INSERT OR IGNORE INTO product_modules (id, product_id, module_key, icon, name, summary, capabilities_json, interaction, solves, value_prop, preview_image, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  const insertWorkflowRow = db.prepare(`INSERT OR IGNORE INTO product_workflows (id, product_id, step_number, title, description, outcome, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)`);
  const insertDemo = db.prepare(`INSERT OR IGNORE INTO product_demonstrations (id, product_id, title, description, thumbnail_url, duration_seconds, role_key, module_key, device_frame, status, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'desktop', 'published', ?)`);
  const insertChapter = db.prepare(`INSERT OR IGNORE INTO demo_chapters (id, demo_id, title, description, timestamp_seconds, sort_order) VALUES (?, ?, ?, ?, ?, ?)`);
  const insertHotspot = db.prepare(`INSERT OR IGNORE INTO demo_hotspots (id, demo_id, label, detail, x_percent, y_percent, timestamp_seconds, linked_module_key) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);

  productsMod.products.forEach((prod: any, idx: number) => {
    const pid = `prod_${prod.slug}`;
    const enrich = PRODUCT_ENRICHMENTS[prod.slug] || { specs: [], plans: [], faq: [] };
    insertProduct.run(
      pid, prod.slug, prod.name, prod.badge || '', prod.category, prod.tagline,
      prod.liveUrl || '', prod.demoUrl || '', prod.demoLabel || 'Explore Live', prod.heroImage || '',
      prod.ctaText || 'Explore Product', prod.shortSummary || '', prod.intro || '', prod.intendedAudienceSummary || '',
      JSON.stringify(prod.highlights || []), JSON.stringify(prod.problem || {}), JSON.stringify(prod.solution || {}),
      JSON.stringify(prod.solution?.diagram || {}), prod.rolesHeading || '', prod.rolesIntro || '',
      prod.modulesIntro || '', JSON.stringify(prod.extraModules || []), prod.workflowTitle || '',
      prod.workflowIntro || '', JSON.stringify(prod.benefits || []), JSON.stringify(enrich.specs),
      JSON.stringify(enrich.plans), JSON.stringify(enrich.faq), idx, computeContentHash(prod)
    );
    updateProductMeta.run(JSON.stringify(enrich.specs), JSON.stringify(enrich.plans), JSON.stringify(enrich.faq), JSON.stringify(prod.benefits || []), pid);

    (prod.roles || []).forEach((r: any, rIdx: number) => {
      insertRoleRow.run(`${pid}_role_${r.id}`, pid, r.id, r.badge || '', r.title, r.subtitle || '', r.description || '', JSON.stringify(r.capabilities || []), rIdx);
    });
    (prod.modules || []).forEach((m: any, mIdx: number) => {
      insertModuleRow.run(`${pid}_mod_${m.id}`, pid, m.id, m.icon || 'Layers', m.name, m.summary || '', JSON.stringify(m.capabilities || []), m.interaction || '', m.solves || '', m.value || '', m.previewImage || '', mIdx);
      const demoId = `${pid}_demo_${mIdx + 1}`;
      insertDemo.run(demoId, pid, `${prod.name} — ${m.name}`, m.summary || '', m.previewImage || prod.heroImage, 90, prod.roles?.[0]?.id || 'overview', m.id, mIdx);
      insertChapter.run(`${demoId}_ch1`, demoId, 'Overview & Problem Context', m.solves || m.summary, 0, 0);
      insertChapter.run(`${demoId}_ch2`, demoId, 'Interactive Workflow', m.interaction || '', 30, 1);
      insertChapter.run(`${demoId}_ch3`, demoId, 'Business Value', m.value || '', 60, 2);
      insertHotspot.run(`${demoId}_hs1`, demoId, m.name, m.summary, 38, 42, 10, m.id);
    });
    (prod.workflow || []).forEach((w: any, wIdx: number) => {
      insertWorkflowRow.run(`${pid}_wf_${wIdx + 1}`, pid, w.step || String(wIdx + 1).padStart(2, '0'), w.title, w.description || '', w.outcome || '', wIdx);
    });
  });

  // 7. System Settings
  const settingsEntries: Array<[string, any]> = [
    [
      'company_info',
      {
        name: 'ZENTRO NETWORKS',
        tagline: 'Connect. Create. Conquer.',
        positioning: 'Technology with a clear business purpose',
        aboutTitle: 'Engineering meaningful digital experiences',
        aboutOverview:
          'ZENTRO Networks is a technology-focused company committed to building innovative, reliable and scalable digital solutions. We combine custom software development with in-house product engineering, creating systems that address practical business needs rather than technology for its own sake. Our work spans web applications, mobile experiences, interface design, cloud deployment and ongoing software support. Through ZENTRO BUILDMART and ZENTRO FITNESS, we explore how connected platforms can simplify retail and fitness operations. Our sample projects demonstrate approaches to digital workflows in education, healthcare, construction, hospitality and retail. We aim to make technology approachable, useful and adaptable, with clear communication from the initial discussion through implementation and improvement.',
        mission: 'To empower businesses through meaningful technology solutions that simplify processes, improve efficiency and create opportunities for growth.',
        vision: 'To become a trusted technology partner recognized for innovation, quality and meaningful digital impact.',
        engineeringPhilosophy: 'We bring software engineering, product design and cloud infrastructure together to help businesses move beyond disconnected tools and manual workflows. Our approach starts with understanding how an organization operates, then shaping a solution around its people, customers and operational needs.',
        contact: contentMod.contact,
        values: [
          { title: 'Innovation', description: 'Explore better ways to solve practical problems.' },
          { title: 'Integrity', description: 'Communicate clearly and act responsibly.' },
          { title: 'Quality', description: 'Prioritize reliable, maintainable software.' },
          { title: 'Collaboration', description: 'Work together across design, engineering and business needs.' },
          { title: 'Customer Commitment', description: 'Keep customer requirements central to decisions.' },
          { title: 'Continuous Improvement', description: 'Learn from feedback and refine solutions over time.' },
        ],
        why: contentMod.why,
        process: [
          { step: '01', title: 'Discover', description: 'Understand the business, users, constraints and expected outcomes.' },
          { step: '02', title: 'Design', description: 'Map workflows and create clear interface prototypes.' },
          { step: '03', title: 'Build', description: 'Develop the agreed functionality with maintainable components.' },
          { step: '04', title: 'Validate', description: 'Review usability, functionality and deployment readiness.' },
          { step: '05', title: 'Improve', description: 'Plan ongoing support and refinements as needs evolve.' },
        ],
        disciplines: contentMod.disciplines,
        expertise: contentMod.expertise,
        social: contentMod.social,
      },
    ],
    [
      'brand_settings',
      {
        colors: { primary: '#087F7B', accent: '#00A99D', deepBg: '#040C0D', darkBg: '#071415', lightBg: '#F4F7F3', lightBgAlt: '#F4F6F3', bodyText: '#172524', mutedText: '#778581' },
        typography: { displayFont: 'Manrope', bodyFont: 'Manrope', monoFont: 'Fira Code' },
        logos: { desktopNavDark: 'logo_1', desktopNavLight: 'logo_3', mobileNav: 'logo_1', hero: 'logo_5', footer: 'logo_1', adminLogin: 'logo_5', adminSidebar: 'logo_1', adminSidebarCollapsed: 'logo_2', pwaBadge: 'logo_4', favicon: 'logo_2', loading: 'logo_5' },
      },
    ],
    [
      'navigation_menu',
      {
        items: [
          { id: 'nav_home', label: 'Home', path: '/', type: 'link' },
          {
            id: 'nav_products', label: 'Products', path: '/products', type: 'mega',
            children: [
              { label: 'ZENTRO BUILDMART', path: '/products/zentro-buildmart', badge: 'Live' },
              { label: 'ZENTRO FITNESS', path: '/products/zentro-fitness', badge: 'Live' },
              { label: 'Demonstration Theatre', path: '/demo-theatre', badge: '7 Modes' },
              { label: 'Architecture Studio', path: '/architecture', badge: 'Interactive' },
            ],
          },
          { id: 'nav_projects', label: 'Projects', path: '/projects', type: 'link' },
          { id: 'nav_services', label: 'Services', path: '/services', type: 'link' },
          { id: 'nav_about', label: 'About', path: '/about', type: 'link' },
          { id: 'nav_expertise', label: 'Expertise', path: '/expertise', type: 'link' },
          { id: 'nav_contact', label: 'Contact', path: '/contact', type: 'cta' },
        ],
      },
    ],
    [
      'footer_config',
      {
        tagline: 'ZENTRO Networks builds proprietary software platforms and tailored digital solutions for modern businesses. Connect. Create. Conquer.',
        copyright: '© 2026 ZENTRO NETWORKS. All rights reserved.',
        columns: [
          { title: 'Products', links: [{ label: 'Product Experience Centre', path: '/products' }, { label: 'ZENTRO BUILDMART', path: '/products/zentro-buildmart' }, { label: 'ZENTRO FITNESS', path: '/products/zentro-fitness' }, { label: 'Demonstration Theatre', path: '/demo-theatre' }] },
          { title: 'Company', links: [{ label: 'About ZENTRO', path: '/about' }, { label: 'Services', path: '/services' }, { label: 'Projects', path: '/projects' }, { label: 'Expertise', path: '/expertise' }, { label: 'Contact Us', path: '/contact' }] },
          { title: 'Legal & App', links: [{ label: 'Privacy Policy', path: '/privacy-policy' }, { label: 'Terms & Conditions', path: '/terms' }, { label: 'Search Portfolio', path: '/search' }] },
        ],
      },
    ],
    [
      'pwa_settings',
      {
        appName: 'ZENTRO NETWORKS', shortName: 'ZENTRO',
        description: 'Install ZENTRO Networks for convenient access to our portfolio and product experiences on supported devices.',
        themeColor: '#087F7B', backgroundColor: '#040C0D', promptEnabled: true, promptDelayMs: 2500, cooldownDays: 7,
        headline: 'Install ZENTRO NETWORKS',
        body: 'Install ZENTRO Networks for convenient access to our portfolio and product experiences on supported devices.',
        installButtonText: 'Install App', continueButtonText: 'Continue to Website',
        offlineMessage: 'You are currently offline. Reconnect to access the latest content and live demonstrations.',
      },
    ],
    [
      'legal_documents',
      {
        privacyPolicy: { title: 'Privacy Policy', version: '1.0', updatedAt: '2026-12-01', content: 'ZENTRO NETWORKS collects only the contact details voluntarily submitted through our enquiry forms (name, email, phone, company, service interest, budget, and project description) to respond to business enquiries. We do not sell personal data to third parties.' },
        terms: { title: 'Terms and Conditions', version: '1.0', updatedAt: '2026-12-01', content: 'All proprietary software platforms including ZENTRO BUILDMART and ZENTRO FITNESS are owned by ZENTRO NETWORKS. Sample projects showcased on this portfolio represent live demonstrations and completed engineering samples.' },
      },
    ],
  ];

  const insertSetting = db.prepare(
    forceRefresh
      ? `INSERT INTO system_settings (key, value_json, draft_json, content_hash) VALUES (?, ?, ?, ?) ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, draft_json = excluded.draft_json, content_hash = excluded.content_hash`
      : `INSERT OR IGNORE INTO system_settings (key, value_json, draft_json, content_hash) VALUES (?, ?, ?, ?)`
  );
  for (const [key, val] of settingsEntries) {
    const json = JSON.stringify(val);
    insertSetting.run(key, json, json, computeContentHash(val));
  }

  // 8. Enriched Homepage Content (Clean dark hero WITHOUT network animation + Master Content PDF sections)
  const homeContent = {
    seo: {
      title: 'ZENTRO NETWORKS — Connect. Create. Conquer.',
      description: 'ZENTRO Networks builds proprietary software platforms and custom digital solutions that connect people, processes and technology.',
      noIndex: false,
    },
    sections: [
      {
        id: 'sec_hero',
        name: 'Clean Obsidian Hero',
        visible: true,
        locked: false,
        order: 0,
        components: [
          {
            id: 'cmp_hero_1',
            category: 'hero-banners',
            templateId: 'hero-3d-network',
            name: 'ZENTRO Brand Hero',
            visible: true,
            locked: false,
            style: { theme: 'dark', borderRadius: 'none', paddingY: 'lg', shadow: 'none' },
            animation: { preset: 'reveal', durationMs: 500, trigger: 'onLoad' },
            threeD: { enabled: false, sceneType: 'network-hero', autoRotate: false },
            props: {
              eyebrow: 'ZENTRO NETWORKS · CONNECT. CREATE. CONQUER.',
              headline: "Building Digital Solutions. Creating What's Next.",
              subheadline:
                'ZENTRO Networks builds proprietary software platforms and custom digital solutions that connect people, processes and technology. From business websites and mobile applications to connected retail and fitness management systems, we focus on practical software that makes everyday operations simpler and creates a foundation for future growth.',
              primaryCtaLabel: 'Explore Products',
              primaryCtaHref: '/products',
              secondaryCtaLabel: 'Start a Project',
              secondaryCtaHref: '/contact',
            },
          },
        ],
      },
      {
        id: 'sec_company_purpose',
        name: 'Company Purpose & Approach',
        visible: true,
        locked: false,
        order: 1,
        components: [
          {
            id: 'cmp_purpose_1',
            category: 'text-image-sections',
            templateId: 'text-image-sections-1',
            name: 'Technology with a Clear Business Purpose',
            visible: true,
            locked: false,
            style: { theme: 'light', borderRadius: 'lg', paddingY: 'md', shadow: 'sm' },
            props: {
              eyebrow: 'OUR PURPOSE & APPROACH',
              headline: 'Technology with a clear business purpose',
              description:
                'We bring software engineering, product design and cloud infrastructure together to help businesses move beyond disconnected tools and manual workflows. Our approach starts with understanding how an organization operates, then shaping a solution around its people, customers and operational needs.',
              imageUrl: '/products/buildmart-landing.png',
              ctaLabel: 'About ZENTRO Networks',
              ctaHref: '/about',
            },
          },
        ],
      },
      {
        id: 'sec_products',
        name: 'Flagship Products Showcase',
        visible: true,
        locked: false,
        order: 2,
        components: [
          {
            id: 'cmp_products_1',
            category: 'product-showcases',
            templateId: 'product-flagship-split',
            name: 'Flagship Platforms',
            visible: true,
            locked: false,
            style: { theme: 'dark', borderRadius: 'lg', paddingY: 'lg', shadow: 'glow' },
            props: {
              eyebrow: 'PROPRIETARY SOFTWARE PRODUCTS',
              headline: 'Technology Built to Make Businesses Better.',
              description:
                'Our in-house products turn recurring business challenges into focused software platforms. ZENTRO BUILDMART connects physical showrooms with digital commerce, while ZENTRO FITNESS brings gym operations, coaching and member experiences into one connected workspace.',
            },
          },
        ],
      },
      {
        id: 'sec_services',
        name: 'Eight Core Services',
        visible: true,
        locked: false,
        order: 3,
        components: [
          {
            id: 'cmp_services_1',
            category: 'cards',
            templateId: 'cards-services-grid',
            name: 'From an Idea to a Working Digital Solution',
            visible: true,
            locked: false,
            style: { theme: 'light', borderRadius: 'md', paddingY: 'lg', shadow: 'sm' },
            props: {
              eyebrow: 'CUSTOM SOFTWARE & DIGITAL CAPABILITIES',
              headline: 'From an idea to a working digital solution',
              description:
                'Our services cover the complete digital product journey: planning, interface design, development, deployment and ongoing improvement. Whether you need a new customer-facing website or a tailored operational system, we help define a practical path from requirements to delivery.',
              columns: 4,
            },
          },
        ],
      },
      {
        id: 'sec_projects',
        name: 'Featured Projects',
        visible: true,
        locked: false,
        order: 4,
        components: [
          {
            id: 'cmp_projects_1',
            category: 'project-showcases',
            templateId: 'project-featured-grid',
            name: 'Explore Our Work in Action',
            visible: true,
            locked: false,
            style: { theme: 'light', borderRadius: 'md', paddingY: 'lg', shadow: 'sm' },
            props: {
              eyebrow: 'INDUSTRIES WE SERVE · SAMPLE PROJECTS',
              headline: 'Explore our work in action',
              description:
                'Explore sample solutions across construction, fitness, healthcare, education, hospitality and retail. Each demonstration illustrates how a specific business workflow can be translated into a structured digital experience.',
            },
          },
        ],
      },
      {
        id: 'sec_why_zentro',
        name: 'Why Choose ZENTRO Networks',
        visible: true,
        locked: false,
        order: 5,
        components: [
          {
            id: 'cmp_why_1',
            category: 'cards',
            templateId: 'cards-2',
            name: 'Built Around Your Business',
            visible: true,
            locked: false,
            style: { theme: 'dark', borderRadius: 'md', paddingY: 'lg', shadow: 'none' },
            props: {
              eyebrow: 'WHY ZENTRO NETWORKS',
              headline: 'Built around your business, not just technology',
              columns: 3,
              cards: [
                { title: 'Client-focused development', description: 'We start from your goals, not our tooling.', icon: 'Compass' },
                { title: 'Scalable solutions', description: 'Foundations that grow with your users and data.', icon: 'Layers' },
                { title: 'Modern technologies', description: 'Current, well-supported stacks.', icon: 'Code2' },
                { title: 'Quality-driven engineering', description: 'Reviewed, tested and documented work.', icon: 'CheckCircle2' },
                { title: 'Transparent communication', description: 'Clear progress updates and honest timelines.', icon: 'Globe' },
                { title: 'Continuous support', description: 'We stay available after launch.', icon: 'LifeBuoy' },
              ],
            },
          },
        ],
      },
      {
        id: 'sec_process',
        name: 'Development Methodology',
        visible: true,
        locked: false,
        order: 6,
        components: [
          {
            id: 'cmp_process_1',
            category: 'process-workflow',
            templateId: 'process-workflow-1',
            name: 'A Clear Path from Discovery to Delivery',
            visible: true,
            locked: false,
            style: { theme: 'light', borderRadius: 'md', paddingY: 'lg', shadow: 'sm' },
            props: {
              eyebrow: 'DEVELOPMENT METHODOLOGY',
              headline: 'A clear path from discovery to delivery',
              steps: [
                { id: 'p1', label: 'Discover', description: 'Understand the business, users, constraints and expected outcomes.' },
                { id: 'p2', label: 'Design', description: 'Map workflows and create clear interface prototypes.' },
                { id: 'p3', label: 'Build', description: 'Develop the agreed functionality with maintainable components.' },
                { id: 'p4', label: 'Validate', description: 'Review usability, functionality and deployment readiness.' },
                { id: 'p5', label: 'Improve', description: 'Plan ongoing support and refinements as needs evolve.' },
              ],
            },
          },
        ],
      },
      {
        id: 'sec_tech',
        name: 'Technology Ecosystem',
        visible: true,
        locked: false,
        order: 7,
        components: [
          {
            id: 'cmp_tech_1',
            category: 'technology-stacks',
            templateId: 'tech-ecosystem-orbit',
            name: 'Core Technology Stack',
            visible: true,
            locked: false,
            style: { theme: 'dark', borderRadius: 'lg', paddingY: 'lg', shadow: 'none' },
            props: {
              eyebrow: 'TECHNOLOGY & ENGINEERING CAPABILITIES',
              headline: 'Engineering, design and technology working together',
            },
          },
        ],
      },
      {
        id: 'sec_cta',
        name: 'Contact CTA Banner',
        visible: true,
        locked: false,
        order: 8,
        components: [
          {
            id: 'cmp_cta_1',
            category: 'cta-banners',
            templateId: 'cta-obsidian-split',
            name: 'Start a Project CTA',
            visible: true,
            locked: false,
            style: { theme: 'teal', borderRadius: 'xl', paddingY: 'lg', shadow: 'glow' },
            props: {
              headline: "Let's build what your business needs next.",
              subheadline: 'Tell us about your requirements and explore a suitable digital solution with ZENTRO Networks.',
              ctaLabel: 'Request Consultation',
              ctaHref: '/contact',
            },
          },
        ],
      },
    ],
  };

  const homeJson = JSON.stringify(homeContent);
  const homeHash = computeContentHash(homeContent);

  if (forceRefresh) {
    db.prepare(`INSERT OR REPLACE INTO pages (id, slug, title, description, is_system, published_revision_id, draft_revision_id, status, nav_placement, created_by) VALUES ('page_home', 'home', 'Homepage', 'ZENTRO NETWORKS 2.0 Public Homepage', 1, 'rev_home_v2', 'rev_home_v2', 'published', 'header', 'usr_super_admin')`).run();
    db.prepare(`INSERT OR REPLACE INTO page_revisions (id, page_id, version_number, content_json, content_hash, status, created_by) VALUES ('rev_home_v2', 'page_home', 2, ?, ?, 'published', 'usr_super_admin')`).run(homeJson, homeHash);
  } else {
    db.prepare(`INSERT OR IGNORE INTO pages (id, slug, title, description, is_system, published_revision_id, draft_revision_id, status, nav_placement, created_by) VALUES ('page_home', 'home', 'Homepage', 'ZENTRO NETWORKS 2.0 Public Homepage', 1, 'rev_home_v1', 'rev_home_v1', 'published', 'header', 'usr_super_admin')`).run();
    db.prepare(`INSERT OR IGNORE INTO page_revisions (id, page_id, version_number, content_json, content_hash, status, created_by) VALUES ('rev_home_v1', 'page_home', 1, ?, ?, 'published', 'usr_super_admin')`).run(homeJson, homeHash);
  }

  // 9. Media Assets
  const seedUploadsDir = path.resolve(process.cwd(), 'uploads', 'seed');
  if (fs.existsSync(seedUploadsDir)) {
    const insertMedia = db.prepare(`INSERT OR IGNORE INTO media_assets (id, filename, url, webp_url, mime_type, size_bytes, folder, category, alt_text) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else {
          const ext = path.extname(entry.name).toLowerCase();
          if (!['.png', '.jpg', '.jpeg'].includes(ext)) continue;
          const rel = '/' + path.relative(seedUploadsDir, full).replace(/\\/g, '/');
          const webpRel = rel.replace(/\.(png|jpe?g)$/i, '.webp');
          const folder = rel.includes('/logos/') ? 'logos' : rel.includes('/products/') ? 'products' : rel.includes('/projects/') ? 'projects' : rel.includes('/icons/') ? 'icons' : 'brand';
          insertMedia.run(`med_${slugify(rel)}`, entry.name, rel, webpRel, ext === '.png' ? 'image/png' : 'image/jpeg', fs.statSync(full).size, folder, folder === 'logos' ? 'logo' : 'image', entry.name.replace(/[-_]/g, ' ').replace(/\.\w+$/, ''));
        }
      }
    };
    walk(seedUploadsDir);
  }

  await Promise.all(pending);
  console.log('ZENTRO NETWORKS 2.0 PostgreSQL database seed complete.');
}

const isDirect = process.argv[1] && process.argv[1].endsWith('seed.ts');
if (isDirect) {
  const force = process.argv.includes('--force');
  runSeed(force).catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}
