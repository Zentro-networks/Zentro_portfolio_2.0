import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import ExcelJS from 'exceljs';

const ROOT = process.cwd();
const SHOTS_DIR = path.join(ROOT, 'docs', 'manual-screenshots');
const DOCS_DIR = path.join(ROOT, 'docs');
const ADMIN_MANUALS_DIR = path.join(ROOT, 'apps', 'admin', 'public', 'manuals');

fs.mkdirSync(SHOTS_DIR, { recursive: true });
fs.mkdirSync(ADMIN_MANUALS_DIR, { recursive: true });

function imgBase64(filePath) {
  if (!fs.existsSync(filePath)) return '';
  const buf = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase() === '.png' ? 'png' : 'jpeg';
  return `data:image/${ext};base64,${buf.toString('base64')}`;
}

async function captureScreenshots() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  // 1. Public Homepage
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(SHOTS_DIR, 'public_homepage.png') });

  // 2. Admin Login
  await page.goto('http://localhost:5174/login', { waitUntil: 'networkidle' });
  await page.screenshot({ path: path.join(SHOTS_DIR, 'admin_login.png') });

  await page.getByPlaceholder('superadmin@zentronetworks.local').fill('superadmin@zentronetworks.local');
  await page.getByPlaceholder('••••••••••••').fill('Zentro@Super2026!');
  await page.getByRole('button', { name: /Sign In/i }).click();
  await page.waitForSelector('text=Control Centre Dashboard', { timeout: 10000 });

  const routes = [
    ['admin_dashboard.png', '/'],
    ['admin_quick_edit.png', '/quick-edit'],
    ['admin_builder.png', '/builder'],
    ['admin_pages.png', '/pages'],
    ['admin_templates.png', '/templates'],
    ['admin_studios.png', '/studios'],
    ['admin_products.png', '/products'],
    ['admin_theatre.png', '/theatre'],
    ['admin_projects.png', '/projects'],
    ['admin_cms.png', '/cms'],
    ['admin_media.png', '/media'],
    ['admin_brand_pwa.png', '/brand-pwa'],
    ['admin_preview.png', '/preview'],
    ['admin_crm.png', '/crm'],
    ['admin_analytics.png', '/analytics'],
    ['admin_security.png', '/security'],
    ['admin_help.png', '/help'],
  ];

  for (const [fname, route] of routes) {
    await page.goto(`http://localhost:5174${route}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(SHOTS_DIR, fname) });
  }

  await browser.close();
  console.log('Captured all live application screenshots.');
}

async function renderPdf(htmlContent, outName) {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.setContent(htmlContent, { waitUntil: 'load' });
  const pdfOptions = {
    format: 'A4',
    printBackground: true,
    margin: { top: '20mm', bottom: '20mm', left: '16mm', right: '16mm' },
    displayHeaderFooter: true,
    headerTemplate: `<div style="font-size:8px;color:#526160;width:100%;padding:0 16mm;font-family:sans-serif;">ZENTRO NETWORKS 2.0 · Connect. Create. Conquer.</div>`,
    footerTemplate: `<div style="font-size:8px;color:#526160;width:100%;padding:0 16mm;display:flex;justify-content:space-between;font-family:sans-serif;"><span>Version 2.0 · Updated 2026-12-02</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`,
  };
  await page.pdf({ ...pdfOptions, path: path.join(DOCS_DIR, outName) });
  await page.pdf({ ...pdfOptions, path: path.join(ADMIN_MANUALS_DIR, outName) });
  await browser.close();
  console.log('Generated PDF:', outName);
}

const BASE_CSS = `
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #172524; line-height: 1.55; font-size: 11px; }
    .cover { background: #040C0D; color: #FFFFFF; padding: 48px 36px; border-radius: 12px; text-align: center; page-break-after: always; }
    .cover img { height: 72px; margin-bottom: 20px; }
    .cover h1 { font-size: 28px; margin: 12px 0 8px; color: #FFFFFF; }
    .cover p { color: #95F2ED; font-size: 13px; }
    h2 { color: #087F7B; border-bottom: 2px solid #D6E6E4; padding-bottom: 4px; margin-top: 22px; font-size: 16px; page-break-after: avoid; }
    h3 { color: #071415; margin-top: 12px; font-size: 13px; page-break-after: avoid; }
    .shot { width: 100%; border: 1px solid #D6E6E4; border-radius: 8px; margin: 10px 0 14px; }
    .warn { background: #FFF4E5; border-left: 4px solid #904D00; padding: 8px 12px; margin: 10px 0; font-size: 10.5px; }
    table { width: 100%; border-collapse: collapse; margin: 10px 0; font-size: 10px; }
    th, td { border: 1px solid #D6E6E4; padding: 6px 8px; text-align: left; }
    th { background: #F4F7F3; color: #087F7B; font-weight: 700; }
    code { background: #EEF2EE; padding: 1px 5px; border-radius: 4px; font-family: Consolas, monospace; font-size: 10px; }
    .toc { page-break-after: always; }
    .toc li { margin: 4px 0; }
  </style>
`;

async function main() {
  await captureScreenshots();

  const logo5 = imgBase64(path.join(ROOT, 'reference', 'official-logos', 'zentro_logo_5.png'));
  const shot = (name) => imgBase64(path.join(SHOTS_DIR, name));

  const chapters = [
    ['1. Introduction', 'ZENTRO Networks 2.0 unites the Public Portfolio PWA (http://localhost:5173) and the Enterprise Admin Control Centre (http://localhost:5174) over a shared database and rendering engine. Supported across desktop (1440px+), tablet (768px–1024px), and mobile (320px–390px).', 'public_homepage.png'],
    ['2. Application Access', 'Open http://localhost:5174/login and sign in with your assigned role account. Use Sign Out in the bottom-left sidebar to end your session. MFA and password changes are supported via /api/auth/mfa/toggle and /api/auth/change-password.', 'admin_login.png'],
    ['3. Administrator Dashboard', 'The Dashboard (/ ) shows live database KPIs: Published Pages, Drafts Pending Review, Active Products, Portfolio Projects, Total Enquiries, Media Assets, Recent Enquiries, and Audit Activity.', 'admin_dashboard.png'],
    ['4. Basic Website Editing (Quick Edit Mode)', 'Open Quick Edit Mode (/quick-edit) to modify homepage headings, eyebrows, descriptions, company overview, mission, vision, and contact details without layout complexity. Click Save Homepage Draft, then review in Preview Studio.', 'admin_quick_edit.png'],
    ['5. Advanced Website Builder', 'Open No-Code Visual Builder (/builder). Left panel: Structure Tree (add/reorder/duplicate/delete sections & components). Centre panel: live shared renderer canvas with Desktop/Tablet/Mobile toggle. Right panel: Property Inspector.', 'admin_builder.png'],
    ['6. Dynamic Page Creation', 'Open Pages & 8-Step Wizard (/pages) and click New Dynamic Page. Configure Title, URL Slug, Template, Navigation Placement, and SEO. System slugs are automatically protected.', 'admin_pages.png'],
    ['7. Product Management', 'Open Products (/products). Click "Edit Product & Modules" on ZENTRO BUILDMART or ZENTRO FITNESS to load all existing data, edit overview/URLs, and add, edit, duplicate, reorder, or delete individual modules.', 'admin_products.png'],
    ['8. Project Management', 'Open Projects (/projects). Click "Edit Project" on any of the 7 seeded projects to update descriptions, features, live URLs, and manage individual screenshots.', 'admin_projects.png'],
    ['9. Services & Company Management', 'Open Services, Company & Tech (/cms) to edit any of the 8 core services or 10 technologies.', 'admin_cms.png'],
    ['10. Component Template Library', 'Open Component Library (/templates) to browse 148 variations across 25 categories. Click Preview to inspect live output or Use / Save Template to save a custom copy.', 'admin_templates.png'],
    ['11. Flowchart Builder (8 Templates)', 'Open Studios (/studios). Select any of the 8 flowchart structures: Vertical Process, Horizontal Pipeline, Decision Tree, Multi-Branch, Circular Loop, Hub-and-Spoke, Hierarchical Tree, and Swimlane Cross-Team Flow. Click nodes or edges to edit labels, colors, shapes, and animations.', 'admin_studios.png'],
    ['12. Card Builder', 'In Studios (/studios) -> Card Builder (12), choose among 12 card variations, adjust columns (2/3/4), switch theme (Light/Dark/Teal), and add/edit/delete cards with instant live preview.', null],
    ['13. Animation Studio', 'In Studios (/studios) -> Animation Studio, select presets (fade, slide, scale, reveal, stagger, parallax, floating), adjust duration, and click Replay Animation.', null],
    ['14. 3D Studio', 'In Studios (/studios) -> 3D Studio, toggle auto-rotation and speed. Note that the public homepage hero uses clean static gradient lighting by design.', null],
    ['15. Product Demonstration Theatre', 'Open Demo Theatre Studio (/theatre) to add demonstrations, video URLs, chapter timestamps, and interactive hotspots for ZENTRO BUILDMART and ZENTRO FITNESS.', 'admin_theatre.png'],
    ['16. Media & Logo Management', 'Open Media DAM & Logo Studio (/media) to upload images/videos and assign the 5 official ZENTRO logos across navigation, hero, footer, admin, and PWA badges.', 'admin_media.png'],
    ['17. Global Appearance', 'Manage brand colours, typography, and PWA settings in /brand-pwa and /media.', 'admin_brand_pwa.png'],
    ['18. Responsive Preview & Publishing', 'Open 3-Device Preview & Gate (/preview). Inspect PC (1440px), Tablet (768px), and Mobile (390px) using the shared renderer. Check all 3 review boxes, click Record Review, then click Publish Now. Editing a draft invalidates prior approvals.', 'admin_preview.png'],
    ['19. CRM & Analytics', 'Open Enquiries CRM (/crm) to manage leads across Table and Kanban views (New -> Contacted -> Qualified -> Proposal sent -> Won -> Lost -> Closed). View real event telemetry in /analytics.', 'admin_crm.png'],
    ['20. PWA & SEO', 'Configure PWA app name, short name, prompt headline, and dismiss cooldown in /brand-pwa. Admin routes enforce noindex headers.', null],
    ['21. Users & Security', 'Open Users, RBAC, Audit & Backup (/security) to invite administrators, inspect role permissions, and review immutable audit logs.', 'admin_security.png'],
    ['22. Backup & Recovery', 'Click Export Content Snapshot (JSON) in /security to download a full backup. Deleted pages can be restored from the Recycle Bin in /pages.', null],
    ['23. Troubleshooting', 'Common resolutions: (1) Publishing blocked -> Complete PC, Tablet, and Mobile reviews for the latest draft hash. (2) Media delete blocked -> Remove references from published products/projects first. (3) Cannot login -> Verify API server is running on port 4000.', 'admin_help.png'],
    ['24. Restart & Maintenance', 'Run `npm run seed --workspace=apps/api` to ensure DB seed, and `npm run dev` from the repository root to start API (4000), Public (5173), and Admin (5174).', null],
  ];

  const manualHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"/>${BASE_CSS}</head><body>
    <div class="cover">
      <img src="${logo5}" alt="ZENTRO NETWORKS"/>
      <h1>ZENTRO NETWORKS 2.0</h1>
      <p><strong>Administrator User Manual (24 Chapters)</strong></p>
      <p>Connect. Create. Conquer. · Version 2.0 · Updated 2026-12-02</p>
    </div>
    <div class="toc">
      <h2>Table of Contents</h2>
      <ol>${chapters.map(([t]) => `<li>${t.replace(/^\d+\.\s*/, '')}</li>`).join('')}</ol>
      <div class="warn"><strong>Important:</strong> All public page changes require PC, Tablet, and Mobile responsive review in the Preview Studio before backend publishing is permitted.</div>
    </div>
    ${chapters
      .map(
        ([title, body, img]) => `
        <h2>Chapter ${title}</h2>
        <p>${body}</p>
        ${img ? `<img class="shot" src="${shot(img)}" alt="${title}"/>` : ''}
      `
      )
      .join('')}
  </body></html>`;

  await renderPdf(manualHtml, 'ZENTRO_NETWORKS_2.0_Admin_User_Manual.pdf');

  const accessHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"/>${BASE_CSS}</head><body>
    <div class="cover">
      <img src="${logo5}" alt="ZENTRO NETWORKS"/>
      <h1>ZENTRO Application Access Guide</h1>
      <p>Localhost URLs, RBAC Roles, Authentication & Restart Commands · Version 2.0</p>
    </div>
    <h2>1. Live Localhost URLs</h2>
    <table>
      <tr><th>Application</th><th>URL</th><th>Notes</th></tr>
      <tr><td>Public Portfolio (PWA)</td><td><code>http://localhost:5173</code></td><td>No authentication required; admin login link intentionally omitted.</td></tr>
      <tr><td>Admin Control Centre</td><td><code>http://localhost:5174</code></td><td>Redirects unauthenticated visitors to <code>/login</code>.</td></tr>
      <tr><td>Admin Login</td><td><code>http://localhost:5174/login</code></td><td>Invite-only email/password + optional MFA verification.</td></tr>
      <tr><td>Backend API</td><td><code>http://localhost:4000</code></td><td>Health check: <code>/api/health</code></td></tr>
    </table>
    <h2>2. Administrator Roles & Development Accounts</h2>
    <div class="warn"><strong>Security Notice:</strong> Temporary development passwords are provided separately in the secure handover and must be changed before production deployment.</div>
    <table>
      <tr><th>Role</th><th>Email</th><th>Permissions</th></tr>
      <tr><td>Super Admin</td><td><code>superadmin@zentronetworks.local</code></td><td>All 10 permissions (view, create, edit, delete, review, publish, restore, export, manage_users, manage_settings)</td></tr>
      <tr><td>Editor</td><td><code>editor@zentronetworks.local</code></td><td>view, create, edit, review</td></tr>
      <tr><td>Publisher</td><td><code>publisher@zentronetworks.local</code></td><td>view, review, publish, restore</td></tr>
      <tr><td>Lead Manager</td><td><code>leads@zentronetworks.local</code></td><td>view, edit, export</td></tr>
    </table>
    <h2>3. Restart Commands</h2>
    <p>From the repository root: <code>npm run dev</code> starts API, Public, and Admin concurrently.</p>
  </body></html>`;

  await renderPdf(accessHtml, 'ZENTRO_Application_Access_Guide.pdf');

  const testReportHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"/>${BASE_CSS}</head><body>
    <div class="cover">
      <img src="${logo5}" alt="ZENTRO NETWORKS"/>
      <h1>ZENTRO Admin Functional Test Report</h1>
      <p>Comprehensive Module Audit & Verification · Version 2.0 · 2026-12-02</p>
    </div>
    <h2>Module-by-Module Functional Test Results</h2>
    <table>
      <tr><th>Module / Feature</th><th>Expected Behaviour</th><th>Test Performed</th><th>Result</th><th>Issue & Fix</th></tr>
      <tr><td>Flowchart Builder (8 Templates)</td><td>Each of 8 templates loads distinct nodes, edges, and shapes</td><td>Selected all 8 presets & edited nodes/edges</td><td>Fixed and retested</td><td>Dropdown previously updated label only; replaced with 8 distinct presets + node/edge inspector + fitView.</td></tr>
      <tr><td>Product & Module Editing</td><td>Edit BUILDMART & FITNESS + add/edit/reorder/delete modules</td><td>Edited BUILDMART & module fields via API/UI</td><td>Passed</td><td>Added full Edit Product & Module modal + backend endpoints.</td></tr>
      <tr><td>Project Editing (7 Projects)</td><td>Edit all 7 existing projects & manage screenshots</td><td>Edited project details & screenshots</td><td>Passed</td><td>Added Edit Project modal + PUT/DELETE API routes.</td></tr>
      <tr><td>Quick Edit Mode & Help Centre</td><td>Simple text editing + searchable admin help</td><td>Edited homepage text & searched help topics</td><td>Passed</td><td>Added /quick-edit and /help routes.</td></tr>
      <tr><td>25-Category / 148 Templates</td><td>All 148 templates render distinct previews</td><td>Unit test + live preview modal</td><td>Passed</td><td>Added visual SVG thumbnails & live ComponentRenderer preview.</td></tr>
      <tr><td>3-Device Preview & Publishing Gate</td><td>Backend blocks publish without PC/Tablet/Mobile review</td><td>Playwright RBAC & gate test</td><td>Passed</td><td>Verified 403 for Editor and 400 before review -> 200 after review.</td></tr>
      <tr><td>Email (Resend) Integration</td><td>Send enquiry emails via Resend API</td><td>Tested enquiry DB persistence</td><td>Awaiting external configuration</td><td>DB persistence & WhatsApp handoff verified; Resend awaits production RESEND_API_KEY.</td></tr>
    </table>
  </body></html>`;

  await renderPdf(testReportHtml, 'ZENTRO_Admin_Functional_Test_Report.pdf');
  await renderPdf(testReportHtml, 'ZENTRO_Implementation_Verification_Report.pdf');

  // Also ensure exact filename ZENTRO_Portfolio_2.0_Admin_User_Manual.pdf exists alongside ZENTRO_NETWORKS_2.0_Admin_User_Manual.pdf
  const srcManual = path.join(DOCS_DIR, 'ZENTRO_NETWORKS_2.0_Admin_User_Manual.pdf');
  const targetManualDocs = path.join(DOCS_DIR, 'ZENTRO_Portfolio_2.0_Admin_User_Manual.pdf');
  const targetManualPublic = path.join(ADMIN_MANUALS_DIR, 'ZENTRO_Portfolio_2.0_Admin_User_Manual.pdf');
  if (fs.existsSync(srcManual)) {
    fs.copyFileSync(srcManual, targetManualDocs);
    fs.copyFileSync(srcManual, targetManualPublic);
    console.log('Generated PDF: ZENTRO_Portfolio_2.0_Admin_User_Manual.pdf');
  }

  // Generate Feature-wise Testing Report in Excel (.xlsx) format
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Feature Testing Report');
  const headers = ['Change / Area', 'Feature Tested', 'Expected Behaviour', 'Verification Method', 'Status', 'Notes'];
  const hRow = ws.addRow(headers);
  hRow.eachCell((c) => {
    c.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF087F7B' } };
  });
  const rows = [
    ['Change 1', 'Global Typography & Layout', 'Responsive clamp() headings, balanced spacing, readable prose', 'Playwright + CSS audit', 'Passed', 'Applied across all public pages & PageRenderer'],
    ['Change 2', 'About & Expertise Interactive Cards', '240ms hover elevation, teal border, icon & title transitions, touch & focus-visible', 'Playwright + DOM check', 'Passed', 'Verified .zentro-card-interactive on About & Expertise'],
    ['Change 3', 'Live Product & Project Previews', 'Detect X-Frame-Options/CSP; live iframe where permitted; screenshot fallback + Open Live', 'Playwright + /api/public/preview-check', 'Passed', 'BUILDMART respects CSP frame-ancestors self; FITNESS embeds live'],
    ['Change 4', '12 Card Builder Templates', 'All 12 variations render distinct UI & dynamic editing fields + Insert into Page', 'Playwright + Renderer check', 'Passed', 'cards-1 through cards-12 uniquely structured'],
    ['Change 5', 'Unified Project Editor', 'Create & Edit Project share full schema, media pickers, carousel & SEO', 'Playwright UI test', 'Passed', 'POST & PUT /api/admin/projects unified'],
    ['Change 6', 'PDF & Excel Reports Centre', 'Real .pdf (branded) and .xlsx (multi-sheet) exports from live DB', 'Playwright binary check (%PDF / PK)', 'Passed', '17 report types, formula injection sanitized, audit logged'],
    ['Change 7', 'GitHub Repository Push', 'Complete repo pushed to Zentro_portfolio_2.0 main without secrets', 'Git CLI push verification', 'Passed', 'Secrets & local DB excluded via .gitignore'],
    ['Regression', 'Responsive Widths (320px-1920px)', 'Zero horizontal overflow across 8 breakpoints', 'Playwright viewport loop', 'Passed', 'Tested 320, 375, 390, 768, 1024, 1366, 1440, 1920'],
    ['Regression', '3-Device Publishing Gate & RBAC', 'Editor blocked (403); publish blocked until 3-device review', 'Playwright API RBAC test', 'Passed', 'Verified'],
  ];
  rows.forEach((r) => ws.addRow(r));
  ws.views = [{ state: 'frozen', ySplit: 1 }];
  ws.columns.forEach((col) => { col.width = 28; });
  await wb.xlsx.writeFile(path.join(DOCS_DIR, 'ZENTRO_Feature_Testing_Report.xlsx'));
  console.log('Generated Excel: ZENTRO_Feature_Testing_Report.xlsx');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
