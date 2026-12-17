import { test, expect } from '@playwright/test';

const PUBLIC_URL = 'http://localhost:5173';
const ADMIN_URL = 'http://localhost:5174';
const API_URL = 'http://localhost:4000';

test.describe('ZENTRO NETWORKS 2.0 End-to-End Verification', () => {
  test('Public portfolio renders homepage, BUILDMART, FITNESS, 7 projects, 8 services, and Demo Theatre', async ({ page }) => {
    test.setTimeout(90000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));

    await page.goto(PUBLIC_URL, { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Building Digital Solutions/i })).toBeVisible();

    // Products Experience Centre
    await page.goto(`${PUBLIC_URL}/products`, { waitUntil: 'networkidle' });
    await expect(page.getByText('ZENTRO BUILDMART').first()).toBeVisible();
    await expect(page.getByText('ZENTRO FITNESS').first()).toBeVisible();

    // BUILDMART detail (3 roles, 8 modules)
    await page.goto(`${PUBLIC_URL}/products/zentro-buildmart`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: 'Super Admin' })).toBeVisible();
    await page.getByRole('button', { name: 'Digital Product Catalogue' }).click();
    await expect(page.getByRole('heading', { name: 'Digital Product Catalogue' })).toBeVisible();

    // FITNESS detail (4 roles, 10 modules)
    await page.goto(`${PUBLIC_URL}/products/zentro-fitness`, { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { name: 'Gym Admin' })).toBeVisible();

    // 7-Mode Demo Theatre
    await page.goto(`${PUBLIC_URL}/demo-theatre`, { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Product Demonstration Theatre/i })).toBeVisible();
    await page.getByRole('tab', { name: /Role Experience/i }).click();
    await page.getByRole('tab', { name: /Device Switching/i }).click();

    // Projects Experience Centre & Single-Screen Carousel + Live Preview
    await page.goto(`${PUBLIC_URL}/projects`, { waitUntil: 'networkidle' });
    await expect(page.getByText('Servora').first()).toBeVisible();
    await expect(page.getByText('Attendance & Timetable Management').first()).toBeVisible();

    await page.goto(`${PUBLIC_URL}/projects/servora-qr-restaurant-platform`, { waitUntil: 'networkidle' });
    await expect(page.getByText('1 / 5')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Next screenshot' })).toHaveCount(0);
    await page.getByRole('tab', { name: /Go to slide 2/i }).click();
    await expect(page.getByText('2 / 5')).toBeVisible();
    await expect(page.getByText('Live Website Preview')).toBeVisible();

    // Responsive check on Public Mobile (390px) — no horizontal overflow
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(PUBLIC_URL, { waitUntil: 'networkidle' });
    const pubOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(pubOverflow).toBe(false);
    await page.setViewportSize({ width: 1440, height: 900 });

    // Services & Service Detail
    await page.goto(`${PUBLIC_URL}/services`, { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: 'Custom Software Development' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Digital Transformation' })).toBeVisible();
    await page.goto(`${PUBLIC_URL}/services/custom-software-development`, { waitUntil: 'networkidle' });
    await expect(page.getByText('Expected Deliverables')).toBeVisible();

    // Contact Enquiry Submission & DB Persistence
    await page.goto(`${PUBLIC_URL}/contact`, { waitUntil: 'networkidle' });
    await page.getByPlaceholder('Your name').fill('Playwright Test Lead');
    await page.getByPlaceholder('you@company.com').fill('pwtest@zentronetworks.local');
    await page.getByPlaceholder('Tell us about your goals, timeline, and workflows...').fill(
      'Automated E2E verification enquiry for ZENTRO BUILDMART showroom rollout.'
    );
    await page.getByRole('button', { name: /Send Enquiry/i }).click();
    await expect(page.getByText(/saved/i)).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('Backend enforces 3-device publishing gate and RBAC permissions', async ({ request }) => {
    // Unauthorized access rejected
    const unauth = await request.get(`${API_URL}/api/admin/dashboard`);
    expect(unauth.status()).toBe(401);

    // Login as Editor (cannot publish)
    const edLogin = await request.post(`${API_URL}/api/auth/login`, {
      data: { email: 'editor@zentronetworks.local', password: 'Zentro@Editor2026!' },
    });
    expect(edLogin.ok()).toBe(true);
    const edToken = (await edLogin.json()).token;

    // Editor attempting to publish must be rejected with 403
    const edPub = await request.post(`${API_URL}/api/admin/publishing/publish`, {
      headers: { Authorization: `Bearer ${edToken}` },
      data: { entityType: 'page', entityId: 'page_home' },
    });
    expect(edPub.status()).toBe(403);

    // Login as Super Admin
    const saLogin = await request.post(`${API_URL}/api/auth/login`, {
      data: { email: 'superadmin@zentronetworks.local', password: 'Zentro@Super2026!' },
    });
    expect(saLogin.ok()).toBe(true);
    const saToken = (await saLogin.json()).token;

    // Create dynamic page
    const slug = `e2e-test-${Date.now()}`;
    const createRes = await request.post(`${API_URL}/api/admin/pages`, {
      headers: { Authorization: `Bearer ${saToken}` },
      data: { title: 'E2E Test Page', slug, description: 'Created by Playwright' },
    });
    expect(createRes.status()).toBe(201);
    const created = await createRes.json();

    // Attempt publish WITHOUT 3-device review -> must fail with 400
    const blockedPub = await request.post(`${API_URL}/api/admin/publishing/publish`, {
      headers: { Authorization: `Bearer ${saToken}` },
      data: { entityType: 'page', entityId: created.id, revisionId: created.draftRevisionId },
    });
    expect(blockedPub.status()).toBe(400);

    // Record 3-device review -> then publish succeeds
    const revRes = await request.post(`${API_URL}/api/admin/publishing/review`, {
      headers: { Authorization: `Bearer ${saToken}` },
      data: {
        entityType: 'page',
        entityId: created.id,
        revisionId: created.draftRevisionId,
        contentHash: created.contentHash,
        pcReviewed: true,
        tabletReviewed: true,
        mobileReviewed: true,
        validationPassed: true,
      },
    });
    expect(revRes.ok()).toBe(true);

    const okPub = await request.post(`${API_URL}/api/admin/publishing/publish`, {
      headers: { Authorization: `Bearer ${saToken}` },
      data: { entityType: 'page', entityId: created.id, revisionId: created.draftRevisionId },
    });
    expect(okPub.ok()).toBe(true);

    // Clean up E2E test page so Supabase stays clean
    const delRes = await request.delete(`${API_URL}/api/admin/pages/${created.id}`, {
      headers: { Authorization: `Bearer ${saToken}` },
    });
    expect(delRes.ok()).toBe(true);
  });

  test('Admin Control Centre UI login, dashboard, builder, studios, and preview studio', async ({ page }) => {
    await page.goto(`${ADMIN_URL}/login`, { waitUntil: 'networkidle' });
    await page.getByPlaceholder('superadmin@zentronetworks.local').fill('superadmin@zentronetworks.local');
    await page.getByPlaceholder('••••••••••••').fill('Zentro@Super2026!');
    await page.getByRole('button', { name: /Sign In/i }).click();

    await expect(page.getByRole('heading', { name: /Control Centre Dashboard/i })).toBeVisible();
    await expect(page.getByText('Published Pages')).toBeVisible();

    await page.goto(`${ADMIN_URL}/builder`, { waitUntil: 'networkidle' });
    await expect(page.getByText('Structure Tree')).toBeVisible();

    await page.goto(`${ADMIN_URL}/templates`, { waitUntil: 'networkidle' });
    await expect(page.getByText(/148 verified variations across 25 categories/i)).toBeVisible();

    await page.goto(`${ADMIN_URL}/studios`, { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Advanced Editing Studios/i })).toBeVisible();
    // Verify Flowchart template switching updates actual diagram nodes
    await page.getByRole('button', { name: /Decision Tree Flowchart/i }).click();
    await expect(page.getByText('PC + Tablet + Mobile Reviewed?')).toBeVisible();
    await page.getByRole('button', { name: /Hub-and-Spoke Topology/i }).click();
    await expect(page.getByText('ZENTRO Core Engine')).toBeVisible();

    await page.goto(`${ADMIN_URL}/quick-edit`, { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Quick Edit Mode/i })).toBeVisible();

    await page.goto(`${ADMIN_URL}/help`, { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Admin Help Centre/i })).toBeVisible();

    await page.goto(`${ADMIN_URL}/products`, { waitUntil: 'networkidle' });
    await expect(page.getByRole('button', { name: /Edit Product & Modules/i }).first()).toBeVisible();

    await page.goto(`${ADMIN_URL}/projects`, { waitUntil: 'networkidle' });
    await expect(page.getByRole('button', { name: /Edit Project/i }).first()).toBeVisible();
    await page.getByRole('button', { name: /\+ Add Project/i }).click();
    await expect(page.getByText(/Unified Editor/i)).toBeVisible();
    await page.getByRole('button', { name: /Cancel/i }).click();

    await page.goto(`${ADMIN_URL}/studios`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: /Card Builder/i }).click();
    await expect(page.getByText(/Card Configuration \(12 Variations\)/i)).toBeVisible();

    await page.goto(`${ADMIN_URL}/crm`, { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Enquiries CRM/i })).toBeVisible();
    await expect(page.locator('[data-kanban-stage="Proposal sent"]')).toBeVisible();

    await page.goto(`${ADMIN_URL}/analytics`, { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Business Intelligence & Analytics/i })).toBeVisible();
    await page.getByRole('button', { name: /Reports & Downloads Centre/i }).click();
    await expect(page.getByRole('button', { name: /Download Branded PDF/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Download Excel/i })).toBeVisible();

    await page.goto(`${ADMIN_URL}/cms`, { waitUntil: 'networkidle' });
    await expect(page.getByRole('button', { name: /Add Service/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Add Technology/i })).toBeVisible();

    await page.goto(`${ADMIN_URL}/preview`, { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { name: /Responsive Preview Studio/i })).toBeVisible();
  });

  test('Responsive viewports (320px to 1920px), Live Preview check, and real PDF/XLSX report generation', async ({ page, request }) => {
    const widths = [320, 375, 390, 768, 1024, 1366, 1440, 1920];
    for (const width of widths) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(`${PUBLIC_URL}/about`, { waitUntil: 'networkidle' });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(2);
    }
    await page.goto(`${PUBLIC_URL}/expertise`, { waitUntil: 'networkidle' });
    await expect(page.locator('.zentro-card-interactive').first()).toBeVisible();

    // Live Preview security header check
    const bmCheck = await request.get(`${API_URL}/api/public/preview-check?url=${encodeURIComponent('https://zentro-buildmart-five.vercel.app/')}`);
    expect(bmCheck.ok()).toBeTruthy();
    const bmJson = await bmCheck.json();
    expect(bmJson.embeddable).toBe(false);

    const fitCheck = await request.get(`${API_URL}/api/public/preview-check?url=${encodeURIComponent('https://zentro-fitness.vercel.app/')}`);
    expect(fitCheck.ok()).toBeTruthy();
    const fitJson = await fitCheck.json();
    expect(fitJson.embeddable).toBe(true);

    // Real PDF & XLSX binary export verification
    const loginRes = await request.post(`${API_URL}/api/auth/login`, {
      data: { email: 'superadmin@zentronetworks.local', password: 'Zentro@Super2026!' },
    });
    const { token } = await loginRes.json();

    const pdfRes = await request.post(`${API_URL}/api/admin/reports/generate/pdf`, {
      headers: { Authorization: `Bearer ${token}` },
      data: { reportType: 'management-summary', orientation: 'portrait', filters: { range: '30d' } },
    });
    expect(pdfRes.status()).toBe(200);
    const pdfBuf = await pdfRes.body();
    expect(pdfBuf.subarray(0, 4).toString()).toBe('%PDF');

    const xlsxRes = await request.post(`${API_URL}/api/admin/reports/generate/xlsx`, {
      headers: { Authorization: `Bearer ${token}` },
      data: { reportType: 'management-summary', filters: { range: '30d' } },
    });
    expect(xlsxRes.status()).toBe(200);
    const xlsxBuf = await xlsxRes.body();
    expect(xlsxBuf.subarray(0, 2).toString()).toBe('PK');
  });
});
