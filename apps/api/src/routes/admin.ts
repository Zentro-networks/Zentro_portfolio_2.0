import { Router } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import multer from 'multer';
import { queryAll, queryOne, execute } from '../db/pg.js';
import {
  getSupabaseStorageConfig,
  uploadToSupabaseBucket,
  createSignedUploadUrl,
  createSignedDownloadUrl,
  deleteFromSupabaseBucket,
} from '../utils/supabaseStorage.js';
import { requireAuth, requirePermission, writeAuditLog } from '../middleware/auth.js';
import { hashPassword, newId } from '../utils/crypto.js';
import { computeContentHash, slugify } from '@zentro/utilities';
import { RESERVED_PUBLIC_SLUGS } from '@zentro/schemas';

export const adminRouter = Router();
adminRouter.use(requireAuth);

const pStr = (v: string | string[] | undefined): string => (Array.isArray(v) ? v[0] || '' : v || '');

const useCloudStorage = () => getSupabaseStorageConfig().enabled || Boolean(process.env.VERCEL);

const uploadsDir = process.env.VERCEL
  ? '/tmp/zentro-uploads/media'
  : path.resolve(process.cwd(), 'uploads', 'media');

if (!process.env.VERCEL) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const upload = multer({
  storage: useCloudStorage()
    ? multer.memoryStorage()
    : multer.diskStorage({
        destination: (_req, _file, cb) => {
          fs.mkdirSync(uploadsDir, { recursive: true });
          cb(null, uploadsDir);
        },
        filename: (_req, file, cb) => {
          const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
          cb(null, `${Date.now()}_${safe}`);
        },
      }),
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = /^(image\/(png|jpeg|webp|svg\+xml|gif)|video\/(mp4|webm)|application\/pdf)$/;
    if (allowed.test(file.mimetype)) cb(null, true);
    else cb(new Error(`Unsupported file type: ${file.mimetype}`));
  },
});

function parseJson<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string') return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

// ── 1. DASHBOARD OVERVIEW ──────────────────────────────────────────────────
adminRouter.get('/dashboard', requirePermission('view'), async (_req, res) => {
  const count = async (sql: string) => ((await queryOne<any>(sql))?.c as number) || 0;

  const [
    publishedPages,
    draftPages,
    products,
    projects,
    services,
    pendingReviews,
    scheduledPublications,
    totalEnquiries,
    newEnquiries,
    mediaAssets,
    recentEnquiries,
    recentActivity,
  ] = await Promise.all([
    count(`SELECT COUNT(*)::int as c FROM pages WHERE status = 'published' AND is_deleted = 0`),
    count(`SELECT COUNT(*)::int as c FROM pages WHERE status != 'published' AND is_deleted = 0`),
    count(`SELECT COUNT(*)::int as c FROM products WHERE is_deleted = 0`),
    count(`SELECT COUNT(*)::int as c FROM projects WHERE is_deleted = 0`),
    count(`SELECT COUNT(*)::int as c FROM services WHERE is_deleted = 0`),
    count(`SELECT COUNT(*)::int as c FROM pages WHERE draft_revision_id != published_revision_id AND is_deleted = 0`),
    count(`SELECT COUNT(*)::int as c FROM publishing_jobs WHERE status = 'pending'`),
    count(`SELECT COUNT(*)::int as c FROM enquiries`),
    count(`SELECT COUNT(*)::int as c FROM enquiries WHERE lead_status = 'New'`),
    count(`SELECT COUNT(*)::int as c FROM media_assets WHERE is_deleted = 0`),
    queryAll(`SELECT id, name, email, service, enquiry_type, lead_status, created_at FROM enquiries ORDER BY created_at DESC LIMIT 5`),
    queryAll(`SELECT id, actor_email, action, entity_type, entity_id, created_at FROM audit_logs ORDER BY created_at DESC LIMIT 10`),
  ]);

  res.json({
    ok: true,
    stats: {
      publishedPages,
      draftPages,
      products,
      projects,
      services,
      pendingReviews,
      scheduledPublications,
      totalEnquiries,
      newEnquiries,
      mediaAssets,
    },
    recentEnquiries,
    recentActivity,
  });
});

// ── 2. PAGES & REVISIONS ───────────────────────────────────────────────────
adminRouter.get('/pages', requirePermission('view'), async (req, res) => {
  const includeDeleted = req.query.deleted === 'true';
  const rows = await queryAll<any>(
    `SELECT p.*,
      (SELECT content_hash FROM page_revisions WHERE id = p.draft_revision_id) as draft_hash,
      (SELECT content_json FROM page_revisions WHERE id = p.draft_revision_id) as draft_content_json,
      (SELECT content_json FROM page_revisions WHERE id = p.published_revision_id) as published_content_json
     FROM pages p
     WHERE p.is_deleted = ?
     ORDER BY p.is_system DESC, p.updated_at DESC`,
    [includeDeleted ? 1 : 0]
  );
  const pages = rows.map((p: any) => ({
    ...p,
    draftContent: parseJson(p.draft_content_json, { sections: [] }),
    publishedContent: parseJson(p.published_content_json, null),
  }));
  res.json({ ok: true, pages });
});

adminRouter.post('/pages', requirePermission('create'), async (req, res) => {
  const { title, slug, description, navPlacement, content } = req.body || {};
  const cleanSlug = slugify(slug || title || '');
  if (!title || !cleanSlug) {
    res.status(400).json({ ok: false, error: 'Title and valid URL slug are required.' });
    return;
  }
  if (RESERVED_PUBLIC_SLUGS.has(cleanSlug)) {
    res.status(400).json({ ok: false, error: `Slug '${cleanSlug}' is reserved by a system route.` });
    return;
  }
  const exists = await queryOne(`SELECT id FROM pages WHERE slug = ?`, [cleanSlug]);
  if (exists) {
    res.status(409).json({ ok: false, error: `A page with slug '${cleanSlug}' already exists.` });
    return;
  }

  const pageId = newId('page');
  const revId = newId('rev');
  const pageContent = content || { seo: { title, description: description || '', noIndex: false }, sections: [] };
  const hash = computeContentHash(pageContent);

  await execute(
    `INSERT INTO pages (id, slug, title, description, is_system, draft_revision_id, status, nav_placement, created_by)
     VALUES (?, ?, ?, ?, 0, ?, 'draft', ?, ?)`,
    [pageId, cleanSlug, title, description || '', revId, navPlacement || 'none', req.user!.id]
  );

  await execute(
    `INSERT INTO page_revisions (id, page_id, version_number, content_json, content_hash, status, created_by)
     VALUES (?, ?, 1, ?, ?, 'draft', ?)`,
    [revId, pageId, JSON.stringify(pageContent), hash, req.user!.id]
  );

  await writeAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    action: 'page_created',
    entityType: 'page',
    entityId: pageId,
    newRevision: revId,
  });

  res.status(201).json({ ok: true, id: pageId, slug: cleanSlug, draftRevisionId: revId, contentHash: hash });
});

adminRouter.put('/pages/:id/draft', requirePermission('edit'), async (req, res) => {
  const page = await queryOne<any>(`SELECT * FROM pages WHERE id = ?`, [pStr(req.params.id)]);
  if (!page) {
    res.status(404).json({ ok: false, error: 'Page not found.' });
    return;
  }

  const { title, description, navPlacement, content } = req.body || {};
  const newHash = computeContentHash(content);
  const lastVerRow = await queryOne<{ v: number }>(
    `SELECT COALESCE(MAX(version_number), 0)::int as v FROM page_revisions WHERE page_id = ?`,
    [page.id]
  );
  const lastVer = lastVerRow?.v || 0;

  const revId = newId('rev');
  await execute(
    `INSERT INTO page_revisions (id, page_id, version_number, content_json, content_hash, status, created_by)
     VALUES (?, ?, ?, ?, ?, 'draft', ?)`,
    [revId, page.id, lastVer + 1, JSON.stringify(content), newHash, req.user!.id]
  );

  await execute(
    `UPDATE pages SET title = COALESCE(?, title), description = COALESCE(?, description),
     nav_placement = COALESCE(?, nav_placement), draft_revision_id = ?, updated_at = CURRENT_TIMESTAMP::TEXT
     WHERE id = ?`,
    [title || null, description ?? null, navPlacement || null, revId, page.id]
  );

  await execute(
    `DELETE FROM publishing_reviews WHERE entity_type = 'page' AND entity_id = ? AND content_hash != ?`,
    [page.id, newHash]
  );

  await writeAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    action: 'page_draft_saved',
    entityType: 'page',
    entityId: page.id,
    prevRevision: page.draft_revision_id,
    newRevision: revId,
  });

  res.json({ ok: true, draftRevisionId: revId, contentHash: newHash, versionNumber: lastVer + 1 });
});

adminRouter.delete('/pages/:id', requirePermission('delete'), async (req, res) => {
  const page = await queryOne<any>(`SELECT is_system FROM pages WHERE id = ?`, [pStr(req.params.id)]);
  if (!page) {
    res.status(404).json({ ok: false, error: 'Page not found.' });
    return;
  }
  if (page.is_system) {
    res.status(400).json({ ok: false, error: 'System pages cannot be deleted.' });
    return;
  }
  await execute(`UPDATE pages SET is_deleted = 1, deleted_at = CURRENT_TIMESTAMP::TEXT WHERE id = ?`, [pStr(req.params.id)]);
  await writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'page_soft_deleted', entityType: 'page', entityId: pStr(req.params.id) });
  res.json({ ok: true });
});

adminRouter.post('/pages/:id/restore', requirePermission('restore'), async (req, res) => {
  await execute(`UPDATE pages SET is_deleted = 0, deleted_at = NULL WHERE id = ?`, [pStr(req.params.id)]);
  await writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'page_restored', entityType: 'page', entityId: pStr(req.params.id) });
  res.json({ ok: true });
});

adminRouter.get('/pages/:id/revisions', requirePermission('view'), async (req, res) => {
  const rows = await queryAll<any>(
    `SELECT id, version_number, content_hash, status, created_at, content_json FROM page_revisions WHERE page_id = ? ORDER BY version_number DESC`,
    [pStr(req.params.id)]
  );
  res.json({ ok: true, revisions: rows.map((r: any) => ({ ...r, content: parseJson(r.content_json, {}) })) });
});

// ── 3. MANDATORY 3-DEVICE PUBLISHING GATE ──────────────────────────────────
adminRouter.get('/publishing/overview', requirePermission('view'), async (_req, res) => {
  const pageRows = await queryAll<any>(
    `SELECT p.id, p.slug, p.title, p.status, p.published_revision_id, p.draft_revision_id, p.updated_at,
      (SELECT content_hash FROM page_revisions WHERE id = p.draft_revision_id) as draft_hash
     FROM pages p WHERE p.is_deleted = 0 ORDER BY p.updated_at DESC`
  );
  const pages = await Promise.all(
    pageRows.map(async (p: any) => {
      const review = await queryOne<any>(
        `SELECT * FROM publishing_reviews WHERE entity_type = 'page' AND entity_id = ? AND revision_id = ?`,
        [p.id, p.draft_revision_id]
      );
      return { ...p, review: review || null };
    })
  );

  const jobs = await queryAll(`SELECT * FROM publishing_jobs ORDER BY created_at DESC LIMIT 20`);
  res.json({ ok: true, pages, jobs });
});

adminRouter.post('/publishing/review', requirePermission('review'), async (req, res) => {
  const { entityType = 'page', entityId, revisionId, contentHash, pcReviewed, tabletReviewed, mobileReviewed, validationPassed, notes } = req.body || {};
  if (!entityId || !revisionId || !contentHash) {
    res.status(400).json({ ok: false, error: 'entityId, revisionId, and contentHash are required.' });
    return;
  }

  if (entityType === 'page') {
    const rev = await queryOne<any>(`SELECT content_hash FROM page_revisions WHERE id = ? AND page_id = ?`, [revisionId, entityId]);
    if (!rev || rev.content_hash !== contentHash) {
      res.status(409).json({ ok: false, error: 'Draft has changed since preview. Reload latest draft before reviewing.' });
      return;
    }
  }

  await execute(
    `INSERT INTO publishing_reviews (id, entity_type, entity_id, revision_id, content_hash, pc_reviewed, tablet_reviewed, mobile_reviewed, validation_passed, reviewer_id, notes, reviewed_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP::TEXT)
     ON CONFLICT(entity_type, entity_id, revision_id) DO UPDATE SET
       content_hash = excluded.content_hash,
       pc_reviewed = excluded.pc_reviewed,
       tablet_reviewed = excluded.tablet_reviewed,
       mobile_reviewed = excluded.mobile_reviewed,
       validation_passed = excluded.validation_passed,
       reviewer_id = excluded.reviewer_id,
       notes = excluded.notes,
       reviewed_at = CURRENT_TIMESTAMP::TEXT`,
    [
      newId('revw'),
      entityType,
      entityId,
      revisionId,
      contentHash,
      pcReviewed ? 1 : 0,
      tabletReviewed ? 1 : 0,
      mobileReviewed ? 1 : 0,
      validationPassed ? 1 : 0,
      req.user!.id,
      notes || '',
    ]
  );

  await writeAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    action: 'responsive_review_recorded',
    entityType,
    entityId,
    newRevision: revisionId,
    details: { pcReviewed, tabletReviewed, mobileReviewed, validationPassed },
  });

  res.json({ ok: true });
});

adminRouter.post('/publishing/publish', requirePermission('publish'), async (req, res) => {
  const { entityType = 'page', entityId, revisionId } = req.body || {};

  if (entityType === 'page') {
    const page = await queryOne<any>(`SELECT * FROM pages WHERE id = ?`, [entityId]);
    if (!page) {
      res.status(404).json({ ok: false, error: 'Page not found.' });
      return;
    }
    const targetRevId = revisionId || page.draft_revision_id;
    const rev = await queryOne<any>(`SELECT * FROM page_revisions WHERE id = ? AND page_id = ?`, [targetRevId, entityId]);
    if (!rev) {
      res.status(404).json({ ok: false, error: 'Revision not found.' });
      return;
    }

    const review = await queryOne<any>(
      `SELECT * FROM publishing_reviews WHERE entity_type = 'page' AND entity_id = ? AND revision_id = ?`,
      [entityId, targetRevId]
    );

    if (
      !review ||
      review.content_hash !== rev.content_hash ||
      !review.pc_reviewed ||
      !review.tablet_reviewed ||
      !review.mobile_reviewed ||
      !review.validation_passed
    ) {
      res.status(400).json({
        ok: false,
        error: 'Publishing blocked: PC, Tablet, and Mobile responsive reviews plus content validation must be completed for this exact revision.',
      });
      return;
    }

    await execute(`UPDATE page_revisions SET status = 'published' WHERE id = ?`, [targetRevId]);
    await execute(
      `UPDATE pages SET published_revision_id = ?, status = 'published', updated_at = CURRENT_TIMESTAMP::TEXT WHERE id = ?`,
      [targetRevId, entityId]
    );

    await writeAuditLog({
      actorId: req.user!.id,
      actorEmail: req.user!.email,
      action: 'page_published',
      entityType: 'page',
      entityId,
      prevRevision: page.published_revision_id,
      newRevision: targetRevId,
    });

    res.json({ ok: true, publishedRevisionId: targetRevId });
    return;
  }

  res.status(400).json({ ok: false, error: 'Unsupported entityType for publishing gate.' });
});

adminRouter.post('/publishing/schedule', requirePermission('publish'), async (req, res) => {
  const { entityType = 'page', entityId, revisionId, scheduledFor } = req.body || {};
  if (!entityId || !revisionId || !scheduledFor) {
    res.status(400).json({ ok: false, error: 'entityId, revisionId, and scheduledFor are required.' });
    return;
  }
  const jobId = newId('job');
  await execute(
    `INSERT INTO publishing_jobs (id, entity_type, entity_id, revision_id, scheduled_for, status, created_by)
     VALUES (?, ?, ?, ?, ?, 'pending', ?)`,
    [jobId, entityType, entityId, revisionId, scheduledFor, req.user!.id]
  );

  await writeAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    action: 'publication_scheduled',
    entityType,
    entityId,
    newRevision: revisionId,
    details: { scheduledFor },
  });

  res.status(201).json({ ok: true, jobId });
});

adminRouter.post('/publishing/rollback', requirePermission('publish'), async (req, res) => {
  const { pageId, targetRevisionId } = req.body || {};
  const rev = await queryOne<any>(`SELECT * FROM page_revisions WHERE id = ? AND page_id = ?`, [targetRevisionId, pageId]);
  if (!rev) {
    res.status(404).json({ ok: false, error: 'Target revision not found.' });
    return;
  }
  await execute(
    `UPDATE pages SET published_revision_id = ?, draft_revision_id = ?, status = 'published', updated_at = CURRENT_TIMESTAMP::TEXT WHERE id = ?`,
    [targetRevisionId, targetRevisionId, pageId]
  );
  await writeAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    action: 'page_rolled_back',
    entityType: 'page',
    entityId: pageId,
    newRevision: targetRevisionId,
  });
  res.json({ ok: true, publishedRevisionId: targetRevisionId });
});

// ── 4. PRODUCTS & DEMONSTRATION THEATRE ────────────────────────────────────
adminRouter.get('/products', requirePermission('view'), async (_req, res) => {
  const rows = await queryAll<any>(`SELECT * FROM products WHERE is_deleted = 0 ORDER BY sort_order ASC`);
  const products = await Promise.all(
    rows.map(async (row: any) => {
      const [roles, modules, workflow, demoRows] = await Promise.all([
        queryAll(`SELECT * FROM product_roles WHERE product_id = ? ORDER BY sort_order ASC`, [row.id]),
        queryAll(`SELECT * FROM product_modules WHERE product_id = ? ORDER BY sort_order ASC`, [row.id]),
        queryAll(`SELECT * FROM product_workflows WHERE product_id = ? ORDER BY sort_order ASC`, [row.id]),
        queryAll(`SELECT * FROM product_demonstrations WHERE product_id = ? ORDER BY sort_order ASC`, [row.id]),
      ]);
      const demonstrations = await Promise.all(
        demoRows.map(async (d: any) => {
          const rawChapters = await queryAll<any>(`SELECT * FROM demo_chapters WHERE demo_id = ?`, [d.id]);
          const chapters = rawChapters
            .slice()
            .sort((a: any, b: any) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0) || (a.timestamp_seconds || 0) - (b.timestamp_seconds || 0));
          const parsedSources = parseJson<Record<string, any>>(d.video_sources_json, {});
          if (!parsedSources.en && d.video_url) {
            parsedSources.en = { url: d.video_url, durationSeconds: d.duration_seconds || 0, label: 'English' };
          }
          return { ...d, videoSources: parsedSources, chapters };
        })
      );
      return {
        ...row,
        highlights: parseJson(row.highlights_json, []),
        problem: parseJson(row.problem_json, {}),
        solution: parseJson(row.solution_json, {}),
        benefits: parseJson(row.benefits_json, []),
        roles,
        modules,
        workflow,
        demonstrations,
      };
    })
  );
  res.json({ ok: true, products });
});

adminRouter.post('/products', requirePermission('create'), async (req, res) => {
  const p = req.body || {};
  const slug = slugify(p.slug || p.name || '');
  if (!p.name || !slug) {
    res.status(400).json({ ok: false, error: 'Product name and slug are required.' });
    return;
  }
  const id = newId('prod');
  await execute(
    `INSERT INTO products (id, slug, name, badge, category, tagline, live_url, demo_url, demo_label, hero_image, short_summary, intro, highlights_json, problem_json, solution_json, benefits_json, status, content_hash)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      slug,
      p.name,
      p.badge || 'New Product',
      p.category || 'SaaS Platform',
      p.tagline || '',
      p.liveUrl || '',
      p.demoUrl || '',
      p.demoLabel || 'Explore Live',
      p.heroImage || '/products/buildmart-cover.png',
      p.shortSummary || '',
      p.intro || '',
      JSON.stringify(p.highlights || []),
      JSON.stringify(p.problem || {}),
      JSON.stringify(p.solution || {}),
      JSON.stringify(p.benefits || []),
      p.status || 'published',
      computeContentHash(p),
    ]
  );

  for (let idx = 0; idx < (p.roles || []).length; idx++) {
    const r = p.roles[idx];
    await execute(
      `INSERT INTO product_roles (id, product_id, role_key, badge, title, subtitle, description, capabilities_json, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [newId('pr'), id, r.id || slugify(r.title), r.badge || '', r.title, r.subtitle || '', r.description || '', JSON.stringify(r.capabilities || []), idx]
    );
  }

  for (let idx = 0; idx < (p.modules || []).length; idx++) {
    const m = p.modules[idx];
    await execute(
      `INSERT INTO product_modules (id, product_id, module_key, icon, name, summary, capabilities_json, interaction, solves, value_prop, preview_image, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [newId('pm'), id, m.id || slugify(m.name), m.icon || 'Layers', m.name, m.summary || '', JSON.stringify(m.capabilities || []), m.interaction || '', m.solves || '', m.value || '', m.previewImage || '', idx]
    );
  }

  await writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'product_created', entityType: 'product', entityId: id });
  res.status(201).json({ ok: true, id, slug });
});

adminRouter.put('/products/:id', requirePermission('edit'), async (req, res) => {
  const p = req.body || {};
  const id = pStr(req.params.id);
  await execute(
    `UPDATE products SET
      name = COALESCE(?, name),
      badge = COALESCE(?, badge),
      category = COALESCE(?, category),
      tagline = COALESCE(?, tagline),
      live_url = COALESCE(?, live_url),
      demo_url = COALESCE(?, demo_url),
      demo_label = COALESCE(?, demo_label),
      hero_image = COALESCE(?, hero_image),
      short_summary = COALESCE(?, short_summary),
      intro = COALESCE(?, intro),
      intended_audience_summary = COALESCE(?, intended_audience_summary),
      highlights_json = COALESCE(?, highlights_json),
      problem_json = COALESCE(?, problem_json),
      solution_json = COALESCE(?, solution_json),
      architecture_json = COALESCE(?, architecture_json),
      benefits_json = COALESCE(?, benefits_json),
      specs_json = COALESCE(?, specs_json),
      plans_json = COALESCE(?, plans_json),
      faq_json = COALESCE(?, faq_json),
      preview_settings_json = COALESCE(?, preview_settings_json),
      status = COALESCE(?, status),
      content_hash = ?,
      updated_at = CURRENT_TIMESTAMP::TEXT
     WHERE id = ?`,
    [
      p.name ?? null, p.badge ?? null, p.category ?? null, p.tagline ?? null,
      p.liveUrl ?? null, p.demoUrl ?? null, p.demoLabel ?? null, p.heroImage ?? null,
      p.shortSummary ?? null, p.intro ?? null, p.intendedAudienceSummary ?? null,
      p.highlights ? JSON.stringify(p.highlights) : null,
      p.problem ? JSON.stringify(p.problem) : null,
      p.solution ? JSON.stringify(p.solution) : null,
      p.architecture ? JSON.stringify(p.architecture) : null,
      p.benefits ? JSON.stringify(p.benefits) : null,
      p.specifications ? JSON.stringify(p.specifications) : null,
      p.plans ? JSON.stringify(p.plans) : null,
      p.faq ? JSON.stringify(p.faq) : null,
      p.previewSettings ? JSON.stringify(p.previewSettings) : null,
      p.status ?? null,
      computeContentHash(p),
      id,
    ]
  );

  await writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'product_updated', entityType: 'product', entityId: id });
  res.json({ ok: true });
});

adminRouter.post('/products/:id/modules', requirePermission('edit'), async (req, res) => {
  const m = req.body || {};
  const productId = pStr(req.params.id);
  if (!m.name) {
    res.status(400).json({ ok: false, error: 'Module name is required.' });
    return;
  }
  const maxRow = await queryOne<{ s: number }>(`SELECT COALESCE(MAX(sort_order), -1)::int as s FROM product_modules WHERE product_id = ?`, [productId]);
  const maxOrder = maxRow?.s ?? -1;
  const modId = newId('pm');
  await execute(
    `INSERT INTO product_modules (id, product_id, module_key, icon, name, summary, capabilities_json, interaction, solves, value_prop, preview_image, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      modId, productId, m.module_key || slugify(m.name), m.icon || 'Layers', m.name,
      m.summary || '', JSON.stringify(m.capabilities || []), m.interaction || '',
      m.solves || '', m.value_prop || '', m.preview_image || '', maxOrder + 1,
    ]
  );
  await writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'product_module_added', entityType: 'product_module', entityId: modId });
  res.status(201).json({ ok: true, id: modId });
});

adminRouter.put('/products/:id/modules/:moduleId', requirePermission('edit'), async (req, res) => {
  const m = req.body || {};
  const moduleId = pStr(req.params.moduleId);
  await execute(
    `UPDATE product_modules SET
      name = COALESCE(?, name),
      icon = COALESCE(?, icon),
      summary = COALESCE(?, summary),
      capabilities_json = COALESCE(?, capabilities_json),
      interaction = COALESCE(?, interaction),
      solves = COALESCE(?, solves),
      value_prop = COALESCE(?, value_prop),
      preview_image = COALESCE(?, preview_image)
     WHERE id = ? AND product_id = ?`,
    [
      m.name ?? null, m.icon ?? null, m.summary ?? null,
      m.capabilities ? JSON.stringify(m.capabilities) : null,
      m.interaction ?? null, m.solves ?? null, m.value_prop ?? null, m.preview_image ?? null,
      moduleId, pStr(req.params.id),
    ]
  );
  await writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'product_module_updated', entityType: 'product_module', entityId: moduleId });
  res.json({ ok: true });
});

adminRouter.delete('/products/:id/modules/:moduleId', requirePermission('delete'), async (req, res) => {
  const moduleId = pStr(req.params.moduleId);
  await execute(`DELETE FROM product_modules WHERE id = ? AND product_id = ?`, [moduleId, pStr(req.params.id)]);
  await writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'product_module_deleted', entityType: 'product_module', entityId: moduleId });
  res.json({ ok: true });
});

adminRouter.post('/products/:id/modules/reorder', requirePermission('edit'), async (req, res) => {
  const { orderedIds } = req.body || {};
  if (!Array.isArray(orderedIds)) {
    res.status(400).json({ ok: false, error: 'orderedIds array required.' });
    return;
  }
  const prodId = pStr(req.params.id);
  for (let idx = 0; idx < orderedIds.length; idx++) {
    await execute(`UPDATE product_modules SET sort_order = ? WHERE id = ? AND product_id = ?`, [idx, orderedIds[idx], prodId]);
  }
  res.json({ ok: true });
});

adminRouter.post('/demonstrations', requirePermission('create'), async (req, res) => {
  const d = req.body || {};
  if (!d.productId || !d.title) {
    res.status(400).json({ ok: false, error: 'productId and title are required.' });
    return;
  }
  const id = newId('demo');
  const videoSourcesJson = JSON.stringify(d.videoSources || (d.videoUrl ? { en: { url: d.videoUrl, durationSeconds: Number(d.durationSeconds || 60), label: 'English' } } : {}));
  await execute(
    `INSERT INTO product_demonstrations (id, product_id, title, description, video_url, video_sources_json, thumbnail_url, duration_seconds, role_key, module_key, device_frame, sort_order, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      d.productId,
      d.title,
      d.description || '',
      d.videoUrl || d.videoSources?.en?.url || null,
      videoSourcesJson,
      d.thumbnailUrl || null,
      Number(d.durationSeconds || d.videoSources?.en?.durationSeconds || 60),
      d.roleKey || null,
      d.moduleKey || null,
      d.deviceFrame || 'desktop',
      Number(d.sortOrder ?? 10),
      d.status || 'published',
    ]
  );

  for (let idx = 0; idx < (d.chapters || []).length; idx++) {
    const c = d.chapters[idx];
    await execute(
      `INSERT INTO demo_chapters (id, demo_id, chapter_key, language, title, description, timestamp_seconds, end_seconds, thumbnail_url, role_key, module_key, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        newId('ch'),
        id,
        c.chapterKey || c.chapter_key || `ch_${idx + 1}`,
        c.language || 'en',
        c.title,
        c.description || '',
        Number(c.timestampSeconds ?? c.timestamp_seconds ?? 0),
        c.endSeconds !== undefined ? Number(c.endSeconds) : c.end_seconds !== undefined ? Number(c.end_seconds) : null,
        c.thumbnailUrl || c.thumbnail_url || null,
        c.roleKey || c.role_key || null,
        c.moduleKey || c.module_key || null,
        idx,
      ]
    );
  }

  for (const h of d.hotspots || []) {
    await execute(`INSERT INTO demo_hotspots (id, demo_id, label, detail, x_percent, y_percent, timestamp_seconds, linked_module_key) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [
      newId('hs'), id, h.label, h.detail || '', Number(h.xPercent || 50), Number(h.yPercent || 50), Number(h.timestampSeconds || 0), h.linkedModuleKey || null,
    ]);
  }

  await writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'demo_created', entityType: 'demonstration', entityId: id });
  res.status(201).json({ ok: true, id });
});

adminRouter.put('/demonstrations/:id', requirePermission('edit'), async (req, res) => {
  const d = req.body || {};
  const id = pStr(req.params.id);
  const videoSourcesJson = d.videoSources !== undefined ? JSON.stringify(d.videoSources) : null;
  const primaryVideoUrl = d.videoUrl ?? d.videoSources?.en?.url ?? null;
  await execute(
    `UPDATE product_demonstrations SET
      title = COALESCE(?, title),
      description = COALESCE(?, description),
      video_url = COALESCE(?, video_url),
      video_sources_json = COALESCE(?, video_sources_json),
      thumbnail_url = COALESCE(?, thumbnail_url),
      captions_url = COALESCE(?, captions_url),
      duration_seconds = COALESCE(?, duration_seconds),
      role_key = COALESCE(?, role_key),
      module_key = COALESCE(?, module_key),
      device_frame = COALESCE(?, device_frame),
      sort_order = COALESCE(?, sort_order),
      status = COALESCE(?, status)
     WHERE id = ?`,
    [
      d.title ?? null, d.description ?? null, primaryVideoUrl, videoSourcesJson, d.thumbnailUrl ?? null,
      d.captionsUrl ?? null, d.durationSeconds !== undefined ? Number(d.durationSeconds) : null,
      d.roleKey ?? null, d.moduleKey ?? null, d.deviceFrame ?? null,
      d.sortOrder !== undefined ? Number(d.sortOrder) : null, d.status ?? null, id,
    ]
  );
  if (Array.isArray(d.chapters)) {
    await execute(`DELETE FROM demo_chapters WHERE demo_id = ?`, [id]);
    for (let idx = 0; idx < d.chapters.length; idx++) {
      const c = d.chapters[idx];
      await execute(
        `INSERT INTO demo_chapters (id, demo_id, chapter_key, language, title, description, timestamp_seconds, end_seconds, thumbnail_url, role_key, module_key, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          newId('ch'),
          id,
          c.chapterKey || c.chapter_key || `ch_${idx + 1}`,
          c.language || 'en',
          c.title,
          c.description || '',
          Number(c.timestampSeconds ?? c.timestamp_seconds ?? 0),
          c.endSeconds !== undefined && c.endSeconds !== null ? Number(c.endSeconds) : c.end_seconds !== undefined && c.end_seconds !== null ? Number(c.end_seconds) : null,
          c.thumbnailUrl || c.thumbnail_url || null,
          c.roleKey || c.role_key || null,
          c.moduleKey || c.module_key || null,
          Number(c.sortOrder ?? c.sort_order ?? idx),
        ]
      );
    }
  }
  await writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'demo_updated', entityType: 'demonstration', entityId: id });
  res.json({ ok: true });
});

adminRouter.post('/demonstrations/reorder', requirePermission('edit'), async (req, res) => {
  const { orderedIds = [] } = req.body || {};
  for (let i = 0; i < orderedIds.length; i++) {
    await execute(`UPDATE product_demonstrations SET sort_order = ? WHERE id = ?`, [i, orderedIds[i]]);
  }
  res.json({ ok: true });
});

adminRouter.delete('/demonstrations/:id', requirePermission('delete'), async (req, res) => {
  const id = pStr(req.params.id);
  await execute(`DELETE FROM product_demonstrations WHERE id = ?`, [id]);
  await writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'demo_deleted', entityType: 'demonstration', entityId: id });
  res.json({ ok: true });
});

// ── 5. PROJECTS, SERVICES, TECH, TEAM ──────────────────────────────────────
adminRouter.get('/projects', requirePermission('view'), async (_req, res) => {
  const rows = await queryAll<any>(`SELECT * FROM projects WHERE is_deleted = 0 ORDER BY sort_order ASC`);
  const projects = rows.map((p: any) => ({
    ...p,
    features: parseJson(p.features_json, []),
    tech: parseJson(p.tech_json, []),
    shots: parseJson(p.shots_json, []),
  }));
  res.json({ ok: true, projects });
});

adminRouter.post('/projects', requirePermission('create'), async (req, res) => {
  const p = req.body || {};
  const slug = slugify(p.slug || p.name || '');
  if (!p.name || !slug) {
    res.status(400).json({ ok: false, error: 'Project name and slug are required.' });
    return;
  }
  const id = newId('proj');
  await execute(
    `INSERT INTO projects (
      id, slug, name, category, industry, classification, status_label, image, live_url, repo_url,
      description, overview, problem, solution, target_audience, features_json, benefits_json, tech_json,
      shots_json, demo_video_url, preview_settings_json, carousel_settings_json,
      seo_title, seo_description, is_featured, sort_order, publish_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id, slug, p.name, p.category || 'Web Platform', p.industry || '', p.classification || 'Completed sample / Live demo',
      p.status || 'Completed sample / Live demo', p.image || '/projects/servora.png', p.live || '#deployment-url-pending', p.repoUrl || '',
      p.description || '', p.overview || '', p.problem || '', p.solution || '', p.targetAudience || '',
      JSON.stringify(p.features || []), JSON.stringify(p.benefits || []), JSON.stringify(p.tech || []),
      JSON.stringify(p.shots || []), p.demoVideoUrl || '',
      JSON.stringify(p.previewSettings || { enabled: true, defaultDevice: 'desktop', showExternalButton: true }),
      JSON.stringify(p.carouselSettings || { autoplay: true, durationMs: 5000, imageFit: 'contain' }),
      p.seoTitle || '', p.seoDescription || '', p.isFeatured ? 1 : 0, Number(p.sortOrder || 0), p.publishStatus || 'published',
    ]
  );
  await writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'project_created', entityType: 'project', entityId: id });
  res.status(201).json({ ok: true, id, slug });
});

adminRouter.put('/projects/:id', requirePermission('edit'), async (req, res) => {
  const p = req.body || {};
  const id = pStr(req.params.id);
  await execute(
    `UPDATE projects SET
      name = COALESCE(?, name), slug = COALESCE(?, slug), category = COALESCE(?, category),
      industry = COALESCE(?, industry), classification = COALESCE(?, classification), status_label = COALESCE(?, status_label),
      image = COALESCE(?, image), live_url = COALESCE(?, live_url), repo_url = COALESCE(?, repo_url),
      description = COALESCE(?, description), overview = COALESCE(?, overview), problem = COALESCE(?, problem),
      solution = COALESCE(?, solution), target_audience = COALESCE(?, target_audience),
      features_json = COALESCE(?, features_json), benefits_json = COALESCE(?, benefits_json),
      tech_json = COALESCE(?, tech_json), shots_json = COALESCE(?, shots_json), demo_video_url = COALESCE(?, demo_video_url),
      preview_settings_json = COALESCE(?, preview_settings_json), carousel_settings_json = COALESCE(?, carousel_settings_json),
      seo_title = COALESCE(?, seo_title), seo_description = COALESCE(?, seo_description),
      is_featured = COALESCE(?, is_featured), sort_order = COALESCE(?, sort_order),
      publish_status = COALESCE(?, publish_status), updated_at = CURRENT_TIMESTAMP::TEXT
     WHERE id = ?`,
    [
      p.name ?? null, p.slug ? slugify(p.slug) : null, p.category ?? null, p.industry ?? null,
      p.classification ?? null, p.status ?? null, p.image ?? null, p.live ?? null, p.repoUrl ?? null,
      p.description ?? null, p.overview ?? null, p.problem ?? null, p.solution ?? null, p.targetAudience ?? null,
      p.features ? JSON.stringify(p.features) : null, p.benefits ? JSON.stringify(p.benefits) : null,
      p.tech ? JSON.stringify(p.tech) : null, p.shots ? JSON.stringify(p.shots) : null, p.demoVideoUrl ?? null,
      p.previewSettings ? JSON.stringify(p.previewSettings) : null, p.carouselSettings ? JSON.stringify(p.carouselSettings) : null,
      p.seoTitle ?? null, p.seoDescription ?? null, p.isFeatured !== undefined ? (p.isFeatured ? 1 : 0) : null,
      p.sortOrder !== undefined ? Number(p.sortOrder) : null, p.publishStatus ?? null, id,
    ]
  );
  await writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'project_updated', entityType: 'project', entityId: id });
  res.json({ ok: true });
});

adminRouter.delete('/projects/:id', requirePermission('delete'), async (req, res) => {
  const id = pStr(req.params.id);
  await execute(`UPDATE projects SET is_deleted = 1 WHERE id = ?`, [id]);
  await writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'project_deleted', entityType: 'project', entityId: id });
  res.json({ ok: true });
});

adminRouter.get('/services', requirePermission('view'), async (_req, res) => {
  const services = await queryAll(`SELECT * FROM services WHERE is_deleted = 0 ORDER BY sort_order ASC`);
  res.json({ ok: true, services });
});

adminRouter.post('/services', requirePermission('create'), async (req, res) => {
  const s = req.body || {};
  if (!s.name) { res.status(400).json({ ok: false, error: 'Service name required' }); return; }
  const id = newId('svc');
  await execute(
    `INSERT INTO services (id, slug, icon, name, short_description, full_description, deliverables_json, technologies_json, publish_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'published')`,
    [id, slugify(s.name), s.icon || 'Code2', s.name, s.short_description || '', s.full_description || '', JSON.stringify(s.deliverables || []), JSON.stringify(s.technologies || {})]
  );
  res.status(201).json({ ok: true, id });
});

adminRouter.put('/services/:id', requirePermission('edit'), async (req, res) => {
  const s = req.body || {};
  const id = pStr(req.params.id);
  await execute(
    `UPDATE services SET name = COALESCE(?, name), icon = COALESCE(?, icon), short_description = COALESCE(?, short_description),
     full_description = COALESCE(?, full_description), deliverables_json = COALESCE(?, deliverables_json),
     technologies_json = COALESCE(?, technologies_json) WHERE id = ?`,
    [s.name ?? null, s.icon ?? null, s.short_description ?? null, s.full_description ?? null, s.deliverables ? JSON.stringify(s.deliverables) : null, s.technologies ? JSON.stringify(s.technologies) : null, id]
  );
  await writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'service_updated', entityType: 'service', entityId: id });
  res.json({ ok: true });
});

adminRouter.delete('/services/:id', requirePermission('delete'), async (req, res) => {
  const id = pStr(req.params.id);
  await execute(`UPDATE services SET is_deleted = 1 WHERE id = ?`, [id]);
  await writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'service_deleted', entityType: 'service', entityId: id });
  res.json({ ok: true });
});

adminRouter.get('/technologies', requirePermission('view'), async (_req, res) => {
  const technologies = await queryAll(`SELECT * FROM technologies ORDER BY sort_order ASC`);
  res.json({ ok: true, technologies });
});

adminRouter.post('/technologies', requirePermission('create'), async (req, res) => {
  const t = req.body || {};
  if (!t.name) { res.status(400).json({ ok: false, error: 'Technology name required' }); return; }
  const id = newId('tech');
  await execute(
    `INSERT INTO technologies (id, name, slug, category, description, logo_url, website_url)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, t.name, slugify(t.name), t.category || 'Core Stack', t.description || '', t.logo_url || null, t.website_url || null]
  );
  await writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'technology_created', entityType: 'technology', entityId: id });
  res.status(201).json({ ok: true, id });
});

adminRouter.put('/technologies/:id', requirePermission('edit'), async (req, res) => {
  const t = req.body || {};
  await execute(
    `UPDATE technologies SET name = COALESCE(?, name), category = COALESCE(?, category), description = COALESCE(?, description), logo_url = COALESCE(?, logo_url), website_url = COALESCE(?, website_url) WHERE id = ?`,
    [t.name ?? null, t.category ?? null, t.description ?? null, t.logo_url ?? null, t.website_url ?? null, pStr(req.params.id)]
  );
  res.json({ ok: true });
});

adminRouter.delete('/technologies/:id', requirePermission('delete'), async (req, res) => {
  await execute(`DELETE FROM technologies WHERE id = ?`, [pStr(req.params.id)]);
  res.json({ ok: true });
});

adminRouter.get('/team', requirePermission('view'), async (_req, res) => {
  const team = await queryAll(`SELECT * FROM team_members ORDER BY sort_order ASC`);
  res.json({ ok: true, team });
});

// ── 6. SYSTEM SETTINGS (BRAND, LOGOS, NAV, FOOTER, SEO, PWA, LEGAL) ────────
adminRouter.get('/settings', requirePermission('view'), async (_req, res) => {
  const rows = await queryAll<any>(`SELECT * FROM system_settings`);
  const out: Record<string, any> = {};
  for (const r of rows) {
    out[r.key] = {
      published: parseJson(r.value_json, {}),
      draft: parseJson(r.draft_json, {}),
      contentHash: r.content_hash,
      updatedAt: r.updated_at,
    };
  }
  res.json({ ok: true, settings: out });
});

adminRouter.put('/settings/:key', requirePermission('edit'), async (req, res) => {
  const { value, publishNow } = req.body || {};
  const json = JSON.stringify(value || {});
  const hash = computeContentHash(value || {});
  if (publishNow && (req.user!.roles.includes('super_admin') || req.user!.permissions.includes('publish'))) {
    await execute(
      `INSERT INTO system_settings (key, value_json, draft_json, content_hash, updated_at)
       VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP::TEXT)
       ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, draft_json = excluded.draft_json, content_hash = excluded.content_hash, updated_at = CURRENT_TIMESTAMP::TEXT`,
      [pStr(req.params.key), json, json, hash]
    );
  } else {
    await execute(
      `INSERT INTO system_settings (key, value_json, draft_json, content_hash, updated_at)
       VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP::TEXT)
       ON CONFLICT(key) DO UPDATE SET draft_json = excluded.draft_json, content_hash = excluded.content_hash, updated_at = CURRENT_TIMESTAMP::TEXT`,
      [pStr(req.params.key), json, json, hash]
    );
  }
  await writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'settings_updated', entityType: 'settings', entityId: pStr(req.params.key) });
  res.json({ ok: true, contentHash: hash });
});

// ── 7. MEDIA LIBRARY (DAM + SUPABASE STORAGE) ──────────────────────────────
adminRouter.get('/media', requirePermission('view'), async (req, res) => {
  const includeDeleted = req.query.deleted === 'true';
  const assets = await queryAll(`SELECT * FROM media_assets WHERE is_deleted = ? ORDER BY created_at DESC`, [includeDeleted ? 1 : 0]);
  res.json({ ok: true, assets });
});

adminRouter.post('/media/signed-upload', requirePermission('create'), async (req, res) => {
  try {
    const { filename, folder = 'general', category = 'video', mimeType = 'video/mp4', sizeBytes = 0 } = req.body || {};
    if (!filename) {
      res.status(400).json({ ok: false, error: 'filename is required.' });
      return;
    }
    const cfg = getSupabaseStorageConfig();
    if (!cfg.enabled) {
      res.status(400).json({ ok: false, error: 'Supabase Storage is not configured.' });
      return;
    }
    const safeName = `${Date.now()}_${String(filename).replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const objectPath = `${folder}/${safeName}`;
    const bucket = folder === 'private' ? cfg.privateBucket : cfg.mediaBucket;
    const signed = await createSignedUploadUrl(bucket, objectPath);
    const id = newId('med');
    await execute(
      `INSERT INTO media_assets (id, filename, url, webp_url, mime_type, size_bytes, folder, category, alt_text)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, filename, signed.publicUrl, signed.publicUrl, mimeType, Number(sizeBytes), folder, category, filename]
    );
    res.status(201).json({ ok: true, id, ...signed });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || 'Failed to create signed upload URL.' });
  }
});

adminRouter.post('/media/upload', requirePermission('create'), upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      res.status(400).json({ ok: false, error: 'No file uploaded.' });
      return;
    }
    const id = newId('med');
    const safeName = `${Date.now()}_${req.file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    const folder = String(req.body?.folder || 'general');
    const category = String(req.body?.category || 'image');
    const altText = String(req.body?.altText || req.file.originalname);
    const stCfg = getSupabaseStorageConfig();

    let url = `/uploads/media/${req.file.filename || safeName}`;
    if (req.file.buffer) {
      if (stCfg.enabled) {
        const targetBucket = folder === 'private' ? stCfg.privateBucket : stCfg.mediaBucket;
        url = await uploadToSupabaseBucket(targetBucket, req.file.buffer, `${folder}/${safeName}`, req.file.mimetype);
      } else {
        fs.mkdirSync(uploadsDir, { recursive: true });
        fs.writeFileSync(path.join(uploadsDir, safeName), req.file.buffer);
        url = `/uploads/media/${safeName}`;
      }
    }

    await execute(
      `INSERT INTO media_assets (id, filename, url, webp_url, mime_type, size_bytes, folder, category, alt_text)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, req.file.originalname, url, url, req.file.mimetype, req.file.size, folder, category, altText]
    );

    await writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'media_uploaded', entityType: 'media', entityId: id });
    res.status(201).json({ ok: true, id, url, filename: req.file.originalname });
  } catch (err: any) {
    res.status(500).json({ ok: false, error: err?.message || 'Media upload failed.' });
  }
});

adminRouter.delete('/media/:id', requirePermission('delete'), async (req, res) => {
  const asset = await queryOne<any>(`SELECT url, folder FROM media_assets WHERE id = ?`, [pStr(req.params.id)]);
  if (!asset) {
    res.status(404).json({ ok: false, error: 'Asset not found.' });
    return;
  }
  const inProd = await queryOne(`SELECT id FROM products WHERE hero_image = ? AND is_deleted = 0`, [asset.url]);
  const inProj = await queryOne(`SELECT id FROM projects WHERE image = ? AND is_deleted = 0`, [asset.url]);
  if (inProd || inProj) {
    res.status(409).json({ ok: false, error: 'Cannot delete media asset currently referenced by published products or projects.' });
    return;
  }
  await execute(`UPDATE media_assets SET is_deleted = 1 WHERE id = ?`, [pStr(req.params.id)]);
  const stCfg = getSupabaseStorageConfig();
  if (stCfg.enabled && String(asset.url).includes('/storage/v1/object/')) {
    await deleteFromSupabaseBucket(asset.folder === 'private' ? stCfg.privateBucket : stCfg.mediaBucket, asset.url);
  }
  res.json({ ok: true });
});

// ── 8. CUSTOM TEMPLATES & CUSTOM FIELDS ────────────────────────────────────
adminRouter.get('/templates', requirePermission('view'), async (_req, res) => {
  const rows = await queryAll<any>(`SELECT * FROM custom_templates ORDER BY updated_at DESC`);
  res.json({ ok: true, templates: rows.map((t: any) => ({ ...t, config: parseJson(t.config_json, {}) })) });
});

adminRouter.post('/templates', requirePermission('create'), async (req, res) => {
  const { name, category, scope = 'component', config, isGlobal = false } = req.body || {};
  if (!name || !category) {
    res.status(400).json({ ok: false, error: 'Template name and category are required.' });
    return;
  }
  const id = newId('tpl');
  await execute(`INSERT INTO custom_templates (id, name, category, scope, config_json, is_global) VALUES (?, ?, ?, ?, ?, ?)`, [
    id, name, category, scope, JSON.stringify(config || {}), isGlobal ? 1 : 0,
  ]);
  res.status(201).json({ ok: true, id });
});

adminRouter.put('/templates/:id', requirePermission('edit'), async (req, res) => {
  const { id } = req.params;
  const { name, category, scope, config, isGlobal } = req.body || {};
  const existing = await queryOne<any>(`SELECT * FROM custom_templates WHERE id = ?`, [id]);
  if (!existing) {
    res.status(404).json({ ok: false, error: 'Saved template not found.' });
    return;
  }
  await execute(
    `UPDATE custom_templates
     SET name = ?, category = ?, scope = ?, config_json = ?, is_global = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [
      name ?? existing.name,
      category ?? existing.category,
      scope ?? existing.scope,
      config !== undefined ? JSON.stringify(config) : existing.config_json,
      isGlobal !== undefined ? (isGlobal ? 1 : 0) : existing.is_global,
      id,
    ]
  );
  res.json({ ok: true, id });
});

adminRouter.delete('/templates/:id', requirePermission('delete'), async (req, res) => {
  const { id } = req.params;
  await execute(`DELETE FROM custom_templates WHERE id = ?`, [id]);
  res.json({ ok: true, deleted: id });
});

adminRouter.get('/custom-fields', requirePermission('view'), async (_req, res) => {
  const fields = await queryAll(`SELECT * FROM custom_field_definitions ORDER BY sort_order ASC`);
  res.json({ ok: true, fields });
});

adminRouter.post('/custom-fields', requirePermission('create'), async (req, res) => {
  const { entityType, fieldKey, label, fieldType, description, placeholder, required } = req.body || {};
  if (!entityType || !fieldKey || !label || !fieldType) {
    res.status(400).json({ ok: false, error: 'entityType, fieldKey, label, and fieldType are required.' });
    return;
  }
  const id = newId('cf');
  await execute(
    `INSERT INTO custom_field_definitions (id, entity_type, field_key, label, field_type, description, placeholder, required)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, entityType, slugify(fieldKey), label, fieldType, description || '', placeholder || '', required ? 1 : 0]
  );
  res.status(201).json({ ok: true, id });
});

// ── 9. CRM ENQUIRIES & ANALYTICS ───────────────────────────────────────────
adminRouter.get('/enquiries/notifications', requirePermission('view'), async (_req, res) => {
  const [unreadRow, demoRow, recent] = await Promise.all([
    queryOne<any>(`SELECT COUNT(*)::int as c FROM enquiries WHERE is_read = 0 AND is_deleted = 0 AND is_test = 0`),
    queryOne<any>(`SELECT COUNT(*)::int as c FROM enquiries WHERE enquiry_type = 'demo' AND is_read = 0 AND is_deleted = 0 AND is_test = 0`),
    queryAll(`SELECT id, name, service, enquiry_type, created_at FROM enquiries WHERE is_read = 0 AND is_deleted = 0 AND is_test = 0 ORDER BY created_at DESC LIMIT 8`),
  ]);
  res.json({ ok: true, unread: unreadRow?.c || 0, newDemos: demoRow?.c || 0, recent });
});

adminRouter.get('/enquiries', requirePermission('view'), async (req, res) => {
  const includeTests = req.query.includeTests === 'true';
  const showArchived = req.query.archived === 'true';
  const showDeleted = req.query.deleted === 'true';
  const rows = await queryAll<any>(
    `SELECT * FROM enquiries
     WHERE is_deleted = ? AND is_archived = ? ${includeTests ? '' : 'AND is_test = 0'}
     ORDER BY created_at DESC`,
    [showDeleted ? 1 : 0, showArchived ? 1 : 0]
  );
  const enquiries = await Promise.all(
    rows.map(async (e: any) => {
      const notes = await queryAll(
        `SELECT n.*, u.full_name as author_name FROM lead_notes n LEFT JOIN admin_users u ON u.id = n.author_id WHERE n.enquiry_id = ? ORDER BY n.created_at DESC`,
        [e.id]
      );
      return {
        ...e,
        communicationHistory: parseJson(e.communication_history_json, []),
        notes,
      };
    })
  );
  res.json({ ok: true, enquiries });
});

adminRouter.patch('/enquiries/:id', requirePermission('edit'), async (req, res) => {
  const { leadStatus, assignedTo, note, isRead, isArchived, followUpDate, logAction } = req.body || {};
  const id = pStr(req.params.id);
  const existing = await queryOne<any>(`SELECT * FROM enquiries WHERE id = ?`, [id]);
  if (!existing) {
    res.status(404).json({ ok: false, error: 'Enquiry not found.' });
    return;
  }

  const history = parseJson<any[]>(existing.communication_history_json, []);
  if (leadStatus && leadStatus !== existing.lead_status) {
    history.unshift({ at: new Date().toISOString(), actor: req.user!.email, action: `Status changed: ${existing.lead_status} → ${leadStatus}` });
  }
  if (logAction) {
    history.unshift({ at: new Date().toISOString(), actor: req.user!.email, action: String(logAction) });
  }

  await execute(
    `UPDATE enquiries SET
      lead_status = COALESCE(?, lead_status),
      assigned_to = COALESCE(?, assigned_to),
      is_read = COALESCE(?, is_read),
      is_archived = COALESCE(?, is_archived),
      follow_up_date = COALESCE(?, follow_up_date),
      communication_history_json = ?,
      updated_at = CURRENT_TIMESTAMP::TEXT
     WHERE id = ?`,
    [
      leadStatus || null,
      assignedTo !== undefined ? assignedTo : null,
      isRead !== undefined ? (isRead ? 1 : 0) : null,
      isArchived !== undefined ? (isArchived ? 1 : 0) : null,
      followUpDate !== undefined ? followUpDate : null,
      JSON.stringify(history.slice(0, 50)),
      id,
    ]
  );

  if (note) {
    await execute(`INSERT INTO lead_notes (id, enquiry_id, author_id, note) VALUES (?, ?, ?, ?)`, [
      newId('note'), id, req.user!.id, note,
    ]);
  }
  res.json({ ok: true });
});

adminRouter.delete('/enquiries/:id', requirePermission('delete'), async (req, res) => {
  const id = pStr(req.params.id);
  await execute(`UPDATE enquiries SET is_deleted = 1 WHERE id = ?`, [id]);
  await writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'enquiry_deleted', entityType: 'enquiry', entityId: id });
  res.json({ ok: true });
});

adminRouter.post('/enquiries/:id/restore', requirePermission('restore'), async (req, res) => {
  const id = pStr(req.params.id);
  await execute(`UPDATE enquiries SET is_deleted = 0, is_archived = 0 WHERE id = ?`, [id]);
  res.json({ ok: true });
});

adminRouter.get('/analytics', requirePermission('view'), async (req, res) => {
  const range = String(req.query.range || '30d');
  const includeTests = req.query.includeTests === 'true';
  const days = range === 'today' ? 1 : range === '7d' ? 7 : range === '90d' ? 90 : range === 'all' ? 3650 : 30;
  const dateFilter = `(created_at::timestamptz) >= NOW() - INTERVAL '${days} days'`;
  const testFilter = includeTests ? '1=1' : 'is_test = 0';

  const [byType, byDevice, dailyTrend, topPages, topProducts, topProjects, recent, crmFunnel, sessRow] = await Promise.all([
    queryAll(`SELECT event_type, COUNT(*)::int as count FROM analytics_events WHERE ${dateFilter} AND ${testFilter} GROUP BY event_type`),
    queryAll(`SELECT COALESCE(device_category, 'desktop') as device_category, COUNT(*)::int as count FROM analytics_events WHERE ${dateFilter} AND ${testFilter} GROUP BY device_category`),
    queryAll(`SELECT substr(created_at, 1, 10) as day, COUNT(*)::int as views FROM analytics_events WHERE ${dateFilter} AND ${testFilter} GROUP BY day ORDER BY day ASC`),
    queryAll(`SELECT path, COUNT(*)::int as views FROM analytics_events WHERE event_type = 'page_view' AND ${dateFilter} AND ${testFilter} GROUP BY path ORDER BY views DESC LIMIT 10`),
    queryAll(`SELECT entity_slug, COUNT(*)::int as views FROM analytics_events WHERE event_type = 'product_view' AND entity_slug IS NOT NULL AND ${dateFilter} AND ${testFilter} GROUP BY entity_slug ORDER BY views DESC`),
    queryAll(`SELECT entity_slug, COUNT(*)::int as views FROM analytics_events WHERE event_type = 'project_view' AND entity_slug IS NOT NULL AND ${dateFilter} AND ${testFilter} GROUP BY entity_slug ORDER BY views DESC`),
    queryAll(`SELECT * FROM analytics_events WHERE ${dateFilter} AND ${testFilter} ORDER BY created_at DESC LIMIT 30`),
    queryAll(`SELECT lead_status, COUNT(*)::int as count FROM enquiries WHERE is_deleted = 0 ${includeTests ? '' : 'AND is_test = 0'} GROUP BY lead_status`),
    queryOne<any>(`SELECT COUNT(DISTINCT COALESCE(session_id, id))::int as c FROM analytics_events WHERE ${dateFilter} AND ${testFilter}`),
  ]);

  res.json({ ok: true, range, uniqueSessions: sessRow?.c || 0, byType, byDevice, dailyTrend, topPages, topProducts, topProjects, crmFunnel, recent });
});

// ── 10. SECURITY, USERS, AUDIT LOGS & BACKUP ───────────────────────────────
adminRouter.get('/security/overview', requirePermission('manage_users'), async (_req, res) => {
  const [users, roles, auditLogs] = await Promise.all([
    queryAll(
      `SELECT u.id, u.email, u.full_name, u.mfa_enabled, u.is_active, u.last_login_at, u.created_at,
       STRING_AGG(r.slug, ',') as roles
       FROM admin_users u
       LEFT JOIN admin_user_roles aur ON aur.user_id = u.id
       LEFT JOIN roles r ON r.id = aur.role_id
       GROUP BY u.id`
    ),
    queryAll(`SELECT * FROM roles`),
    queryAll(`SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 50`),
  ]);
  const st = getSupabaseStorageConfig();
  const integrations = {
    database: { provider: 'Supabase PostgreSQL', configured: Boolean(process.env.DATABASE_URL) },
    resendEmail: { configured: Boolean(process.env.RESEND_API_KEY), from: process.env.CONTACT_EMAIL_FROM || 'Not configured' },
    whatsapp: { configured: Boolean(process.env.WHATSAPP_NUMBERS || '916381337271'), masked: '91******7271' },
    supabaseStorage: { configured: st.enabled, mediaBucket: st.mediaBucket, privateBucket: st.privateBucket },
  };
  res.json({ ok: true, users, roles, auditLogs, integrations });
});

adminRouter.post('/security/users', requirePermission('manage_users'), async (req, res) => {
  const { email, fullName, password, roleSlug } = req.body || {};
  if (!email || !fullName || !password || !roleSlug) {
    res.status(400).json({ ok: false, error: 'email, fullName, password, and roleSlug are required.' });
    return;
  }
  const role = await queryOne<any>(`SELECT id FROM roles WHERE slug = ?`, [roleSlug]);
  if (!role) {
    res.status(400).json({ ok: false, error: 'Invalid role.' });
    return;
  }
  const userId = newId('usr');
  await execute(`INSERT INTO admin_users (id, email, full_name, password_hash, is_active) VALUES (?, ?, ?, ?, 1)`, [
    userId, email.trim().toLowerCase(), fullName.trim(), hashPassword(password),
  ]);
  await execute(`INSERT INTO admin_user_roles (user_id, role_id) VALUES (?, ?)`, [userId, role.id]);
  await writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'admin_user_invited', entityType: 'user', entityId: userId });
  res.status(201).json({ ok: true, id: userId });
});

adminRouter.get('/backup/export', requirePermission('export'), async (req, res) => {
  const [pages, products, projects, services, settings] = await Promise.all([
    queryAll(`SELECT * FROM pages`),
    queryAll(`SELECT * FROM products`),
    queryAll(`SELECT * FROM projects`),
    queryAll(`SELECT * FROM services`),
    queryAll(`SELECT * FROM system_settings`),
  ]);
  const snapshot = { exportedAt: new Date().toISOString(), pages, products, projects, services, settings };
  const st = getSupabaseStorageConfig();
  let signedUrl: string | undefined;
  if (st.enabled) {
    const objectPath = `backups/zentro-backup-${Date.now()}.json`;
    await uploadToSupabaseBucket(st.privateBucket, Buffer.from(JSON.stringify(snapshot, null, 2)), objectPath, 'application/json');
    signedUrl = await createSignedDownloadUrl(st.privateBucket, objectPath, 3600);
  }
  await writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'backup_exported', entityType: 'backup' });
  res.json({ ok: true, snapshot, signedUrl });
});
