import { Router } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import multer from 'multer';
import { getDb } from '../db/schema.js';
import { getSupabaseConfig, uploadToSupabaseStorage } from '../db/cloudSync.js';
import { requireAuth, requirePermission, writeAuditLog } from '../middleware/auth.js';
import { hashPassword, newId } from '../utils/crypto.js';
import { computeContentHash, slugify } from '@zentro/utilities';
import { RESERVED_PUBLIC_SLUGS } from '@zentro/schemas';

export const adminRouter = Router();
adminRouter.use(requireAuth);

const pStr = (v: string | string[] | undefined): string => (Array.isArray(v) ? v[0] || '' : v || '');

const useCloudStorage = () => getSupabaseConfig().enabled || Boolean(process.env.VERCEL);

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
adminRouter.get('/dashboard', requirePermission('view'), (_req, res) => {
  const db = getDb();
  const count = (sql: string) => ((db.prepare(sql).get() as any)?.c as number) || 0;

  const stats = {
    publishedPages: count(`SELECT COUNT(*) as c FROM pages WHERE status = 'published' AND is_deleted = 0`),
    draftPages: count(`SELECT COUNT(*) as c FROM pages WHERE status != 'published' AND is_deleted = 0`),
    products: count(`SELECT COUNT(*) as c FROM products WHERE is_deleted = 0`),
    projects: count(`SELECT COUNT(*) as c FROM projects WHERE is_deleted = 0`),
    services: count(`SELECT COUNT(*) as c FROM services WHERE is_deleted = 0`),
    pendingReviews: count(`SELECT COUNT(*) as c FROM pages WHERE draft_revision_id != published_revision_id AND is_deleted = 0`),
    scheduledPublications: count(`SELECT COUNT(*) as c FROM publishing_jobs WHERE status = 'pending'`),
    totalEnquiries: count(`SELECT COUNT(*) as c FROM enquiries`),
    newEnquiries: count(`SELECT COUNT(*) as c FROM enquiries WHERE lead_status = 'New'`),
    mediaAssets: count(`SELECT COUNT(*) as c FROM media_assets WHERE is_deleted = 0`),
  };

  const recentEnquiries = db
    .prepare(`SELECT id, name, email, service, enquiry_type, lead_status, created_at FROM enquiries ORDER BY created_at DESC LIMIT 5`)
    .all();

  const recentActivity = db
    .prepare(`SELECT id, actor_email, action, entity_type, entity_id, created_at FROM audit_logs ORDER BY created_at DESC LIMIT 10`)
    .all();

  res.json({ ok: true, stats, recentEnquiries, recentActivity });
});

// ── 2. PAGES & REVISIONS ───────────────────────────────────────────────────
adminRouter.get('/pages', requirePermission('view'), (req, res) => {
  const includeDeleted = req.query.deleted === 'true';
  const db = getDb();
  const pages = db
    .prepare(
      `SELECT p.*,
        (SELECT content_hash FROM page_revisions WHERE id = p.draft_revision_id) as draft_hash,
        (SELECT content_json FROM page_revisions WHERE id = p.draft_revision_id) as draft_content_json,
        (SELECT content_json FROM page_revisions WHERE id = p.published_revision_id) as published_content_json
       FROM pages p
       WHERE p.is_deleted = ?
       ORDER BY p.is_system DESC, p.updated_at DESC`
    )
    .all(includeDeleted ? 1 : 0)
    .map((p: any) => ({
      ...p,
      draftContent: parseJson(p.draft_content_json, { sections: [] }),
      publishedContent: parseJson(p.published_content_json, null),
    }));
  res.json({ ok: true, pages });
});

adminRouter.post('/pages', requirePermission('create'), (req, res) => {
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
  const db = getDb();
  const exists = db.prepare(`SELECT id FROM pages WHERE slug = ?`).get(cleanSlug);
  if (exists) {
    res.status(409).json({ ok: false, error: `A page with slug '${cleanSlug}' already exists.` });
    return;
  }

  const pageId = newId('page');
  const revId = newId('rev');
  const pageContent = content || { seo: { title, description: description || '', noIndex: false }, sections: [] };
  const hash = computeContentHash(pageContent);

  db.prepare(
    `INSERT INTO pages (id, slug, title, description, is_system, draft_revision_id, status, nav_placement, created_by)
     VALUES (?, ?, ?, ?, 0, ?, 'draft', ?, ?)`
  ).run(pageId, cleanSlug, title, description || '', revId, navPlacement || 'none', req.user!.id);

  db.prepare(
    `INSERT INTO page_revisions (id, page_id, version_number, content_json, content_hash, status, created_by)
     VALUES (?, ?, 1, ?, ?, 'draft', ?)`
  ).run(revId, pageId, JSON.stringify(pageContent), hash, req.user!.id);

  writeAuditLog({
    actorId: req.user!.id,
    actorEmail: req.user!.email,
    action: 'page_created',
    entityType: 'page',
    entityId: pageId,
    newRevision: revId,
  });

  res.status(201).json({ ok: true, id: pageId, slug: cleanSlug, draftRevisionId: revId, contentHash: hash });
});

adminRouter.put('/pages/:id/draft', requirePermission('edit'), (req, res) => {
  const db = getDb();
  const page = db.prepare(`SELECT * FROM pages WHERE id = ?`).get(pStr(req.params.id)) as any;
  if (!page) {
    res.status(404).json({ ok: false, error: 'Page not found.' });
    return;
  }

  const { title, description, navPlacement, content } = req.body || {};
  const newHash = computeContentHash(content);
  const lastVer =
    ((db.prepare(`SELECT MAX(version_number) as v FROM page_revisions WHERE page_id = ?`).get(page.id) as any)?.v as number) || 0;

  const revId = newId('rev');
  db.prepare(
    `INSERT INTO page_revisions (id, page_id, version_number, content_json, content_hash, status, created_by)
     VALUES (?, ?, ?, ?, ?, 'draft', ?)`
  ).run(revId, page.id, lastVer + 1, JSON.stringify(content), newHash, req.user!.id);

  db.prepare(
    `UPDATE pages SET title = COALESCE(?, title), description = COALESCE(?, description),
     nav_placement = COALESCE(?, nav_placement), draft_revision_id = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(title || null, description ?? null, navPlacement || null, revId, page.id);

  // Invalidate any prior publishing reviews for older hashes on this page
  db.prepare(
    `DELETE FROM publishing_reviews WHERE entity_type = 'page' AND entity_id = ? AND content_hash != ?`
  ).run(page.id, newHash);

  writeAuditLog({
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

adminRouter.delete('/pages/:id', requirePermission('delete'), (req, res) => {
  const db = getDb();
  const page = db.prepare(`SELECT is_system FROM pages WHERE id = ?`).get(pStr(req.params.id)) as any;
  if (!page) {
    res.status(404).json({ ok: false, error: 'Page not found.' });
    return;
  }
  if (page.is_system) {
    res.status(400).json({ ok: false, error: 'System pages cannot be deleted.' });
    return;
  }
  db.prepare(`UPDATE pages SET is_deleted = 1, deleted_at = datetime('now') WHERE id = ?`).run(pStr(req.params.id));
  writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'page_soft_deleted', entityType: 'page', entityId: pStr(req.params.id) });
  res.json({ ok: true });
});

adminRouter.post('/pages/:id/restore', requirePermission('restore'), (req, res) => {
  const db = getDb();
  db.prepare(`UPDATE pages SET is_deleted = 0, deleted_at = NULL WHERE id = ?`).run(pStr(req.params.id));
  writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'page_restored', entityType: 'page', entityId: pStr(req.params.id) });
  res.json({ ok: true });
});

adminRouter.get('/pages/:id/revisions', requirePermission('view'), (req, res) => {
  const db = getDb();
  const revisions = db
    .prepare(`SELECT id, version_number, content_hash, status, created_at, content_json FROM page_revisions WHERE page_id = ? ORDER BY version_number DESC`)
    .all(pStr(req.params.id))
    .map((r: any) => ({ ...r, content: parseJson(r.content_json, {}) }));
  res.json({ ok: true, revisions });
});

// ── 3. MANDATORY 3-DEVICE PUBLISHING GATE ──────────────────────────────────
adminRouter.get('/publishing/overview', requirePermission('view'), (_req, res) => {
  const db = getDb();
  const pages = db
    .prepare(
      `SELECT p.id, p.slug, p.title, p.status, p.published_revision_id, p.draft_revision_id, p.updated_at,
        (SELECT content_hash FROM page_revisions WHERE id = p.draft_revision_id) as draft_hash
       FROM pages p WHERE p.is_deleted = 0 ORDER BY p.updated_at DESC`
    )
    .all()
    .map((p: any) => {
      const review = db
        .prepare(`SELECT * FROM publishing_reviews WHERE entity_type = 'page' AND entity_id = ? AND revision_id = ?`)
        .get(p.id, p.draft_revision_id) as any;
      return { ...p, review: review || null };
    });

  const jobs = db.prepare(`SELECT * FROM publishing_jobs ORDER BY created_at DESC LIMIT 20`).all();
  res.json({ ok: true, pages, jobs });
});

adminRouter.post('/publishing/review', requirePermission('review'), (req, res) => {
  const { entityType = 'page', entityId, revisionId, contentHash, pcReviewed, tabletReviewed, mobileReviewed, validationPassed, notes } = req.body || {};
  if (!entityId || !revisionId || !contentHash) {
    res.status(400).json({ ok: false, error: 'entityId, revisionId, and contentHash are required.' });
    return;
  }

  const db = getDb();
  // Verify exact revision & hash match
  if (entityType === 'page') {
    const rev = db.prepare(`SELECT content_hash FROM page_revisions WHERE id = ? AND page_id = ?`).get(revisionId, entityId) as any;
    if (!rev || rev.content_hash !== contentHash) {
      res.status(409).json({ ok: false, error: 'Draft has changed since preview. Reload latest draft before reviewing.' });
      return;
    }
  }

  db.prepare(
    `INSERT INTO publishing_reviews (id, entity_type, entity_id, revision_id, content_hash, pc_reviewed, tablet_reviewed, mobile_reviewed, validation_passed, reviewer_id, notes, reviewed_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(entity_type, entity_id, revision_id) DO UPDATE SET
       content_hash = excluded.content_hash,
       pc_reviewed = excluded.pc_reviewed,
       tablet_reviewed = excluded.tablet_reviewed,
       mobile_reviewed = excluded.mobile_reviewed,
       validation_passed = excluded.validation_passed,
       reviewer_id = excluded.reviewer_id,
       notes = excluded.notes,
       reviewed_at = datetime('now')`
  ).run(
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
    notes || ''
  );

  writeAuditLog({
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

adminRouter.post('/publishing/publish', requirePermission('publish'), (req, res) => {
  const { entityType = 'page', entityId, revisionId } = req.body || {};
  const db = getDb();

  if (entityType === 'page') {
    const page = db.prepare(`SELECT * FROM pages WHERE id = ?`).get(entityId) as any;
    if (!page) {
      res.status(404).json({ ok: false, error: 'Page not found.' });
      return;
    }
    const targetRevId = revisionId || page.draft_revision_id;
    const rev = db.prepare(`SELECT * FROM page_revisions WHERE id = ? AND page_id = ?`).get(targetRevId, entityId) as any;
    if (!rev) {
      res.status(404).json({ ok: false, error: 'Revision not found.' });
      return;
    }

    const review = db
      .prepare(`SELECT * FROM publishing_reviews WHERE entity_type = 'page' AND entity_id = ? AND revision_id = ?`)
      .get(entityId, targetRevId) as any;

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

    db.prepare(`UPDATE page_revisions SET status = 'published' WHERE id = ?`).run(targetRevId);
    db.prepare(
      `UPDATE pages SET published_revision_id = ?, status = 'published', updated_at = datetime('now') WHERE id = ?`
    ).run(targetRevId, entityId);

    writeAuditLog({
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

adminRouter.post('/publishing/schedule', requirePermission('publish'), (req, res) => {
  const { entityType = 'page', entityId, revisionId, scheduledFor } = req.body || {};
  if (!entityId || !revisionId || !scheduledFor) {
    res.status(400).json({ ok: false, error: 'entityId, revisionId, and scheduledFor are required.' });
    return;
  }
  const db = getDb();
  const jobId = newId('job');
  db.prepare(
    `INSERT INTO publishing_jobs (id, entity_type, entity_id, revision_id, scheduled_for, status, created_by)
     VALUES (?, ?, ?, ?, ?, 'pending', ?)`
  ).run(jobId, entityType, entityId, revisionId, scheduledFor, req.user!.id);

  writeAuditLog({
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

adminRouter.post('/publishing/rollback', requirePermission('publish'), (req, res) => {
  const { pageId, targetRevisionId } = req.body || {};
  const db = getDb();
  const rev = db.prepare(`SELECT * FROM page_revisions WHERE id = ? AND page_id = ?`).get(targetRevisionId, pageId) as any;
  if (!rev) {
    res.status(404).json({ ok: false, error: 'Target revision not found.' });
    return;
  }
  db.prepare(`UPDATE pages SET published_revision_id = ?, draft_revision_id = ?, status = 'published', updated_at = datetime('now') WHERE id = ?`).run(
    targetRevisionId,
    targetRevisionId,
    pageId
  );
  writeAuditLog({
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
adminRouter.get('/products', requirePermission('view'), (_req, res) => {
  const db = getDb();
  const rows = db.prepare(`SELECT * FROM products WHERE is_deleted = 0 ORDER BY sort_order ASC`).all();
  const products = rows.map((row: any) => ({
    ...row,
    highlights: parseJson(row.highlights_json, []),
    problem: parseJson(row.problem_json, {}),
    solution: parseJson(row.solution_json, {}),
    benefits: parseJson(row.benefits_json, []),
    roles: db.prepare(`SELECT * FROM product_roles WHERE product_id = ? ORDER BY sort_order ASC`).all(row.id),
    modules: db.prepare(`SELECT * FROM product_modules WHERE product_id = ? ORDER BY sort_order ASC`).all(row.id),
    workflow: db.prepare(`SELECT * FROM product_workflows WHERE product_id = ? ORDER BY sort_order ASC`).all(row.id),
    demonstrations: db.prepare(`SELECT * FROM product_demonstrations WHERE product_id = ? ORDER BY sort_order ASC`).all(row.id),
  }));
  res.json({ ok: true, products });
});

adminRouter.post('/products', requirePermission('create'), (req, res) => {
  const p = req.body || {};
  const slug = slugify(p.slug || p.name || '');
  if (!p.name || !slug) {
    res.status(400).json({ ok: false, error: 'Product name and slug are required.' });
    return;
  }
  const db = getDb();
  const id = newId('prod');
  db.prepare(
    `INSERT INTO products (id, slug, name, badge, category, tagline, live_url, demo_url, demo_label, hero_image, short_summary, intro, highlights_json, problem_json, solution_json, benefits_json, status, content_hash)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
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
    computeContentHash(p)
  );

  (p.roles || []).forEach((r: any, idx: number) => {
    db.prepare(
      `INSERT INTO product_roles (id, product_id, role_key, badge, title, subtitle, description, capabilities_json, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(newId('pr'), id, r.id || slugify(r.title), r.badge || '', r.title, r.subtitle || '', r.description || '', JSON.stringify(r.capabilities || []), idx);
  });

  (p.modules || []).forEach((m: any, idx: number) => {
    db.prepare(
      `INSERT INTO product_modules (id, product_id, module_key, icon, name, summary, capabilities_json, interaction, solves, value_prop, preview_image, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(newId('pm'), id, m.id || slugify(m.name), m.icon || 'Layers', m.name, m.summary || '', JSON.stringify(m.capabilities || []), m.interaction || '', m.solves || '', m.value || '', m.previewImage || '', idx);
  });

  writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'product_created', entityType: 'product', entityId: id });
  res.status(201).json({ ok: true, id, slug });
});

adminRouter.put('/products/:id', requirePermission('edit'), (req, res) => {
  const p = req.body || {};
  const db = getDb();
  const id = pStr(req.params.id);
  db.prepare(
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
      updated_at = datetime('now')
     WHERE id = ?`
  ).run(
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
    id
  );

  writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'product_updated', entityType: 'product', entityId: id });
  res.json({ ok: true });
});

adminRouter.post('/products/:id/modules', requirePermission('edit'), (req, res) => {
  const m = req.body || {};
  const productId = pStr(req.params.id);
  if (!m.name) {
    res.status(400).json({ ok: false, error: 'Module name is required.' });
    return;
  }
  const db = getDb();
  const maxOrder = ((db.prepare(`SELECT MAX(sort_order) as s FROM product_modules WHERE product_id = ?`).get(productId) as any)?.s as number) ?? -1;
  const modId = newId('pm');
  db.prepare(
    `INSERT INTO product_modules (id, product_id, module_key, icon, name, summary, capabilities_json, interaction, solves, value_prop, preview_image, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    modId, productId, m.module_key || slugify(m.name), m.icon || 'Layers', m.name,
    m.summary || '', JSON.stringify(m.capabilities || []), m.interaction || '',
    m.solves || '', m.value_prop || '', m.preview_image || '', maxOrder + 1
  );
  writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'product_module_added', entityType: 'product_module', entityId: modId });
  res.status(201).json({ ok: true, id: modId });
});

adminRouter.put('/products/:id/modules/:moduleId', requirePermission('edit'), (req, res) => {
  const m = req.body || {};
  const moduleId = pStr(req.params.moduleId);
  const db = getDb();
  db.prepare(
    `UPDATE product_modules SET
      name = COALESCE(?, name),
      icon = COALESCE(?, icon),
      summary = COALESCE(?, summary),
      capabilities_json = COALESCE(?, capabilities_json),
      interaction = COALESCE(?, interaction),
      solves = COALESCE(?, solves),
      value_prop = COALESCE(?, value_prop),
      preview_image = COALESCE(?, preview_image)
     WHERE id = ? AND product_id = ?`
  ).run(
    m.name ?? null, m.icon ?? null, m.summary ?? null,
    m.capabilities ? JSON.stringify(m.capabilities) : null,
    m.interaction ?? null, m.solves ?? null, m.value_prop ?? null, m.preview_image ?? null,
    moduleId, pStr(req.params.id)
  );
  writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'product_module_updated', entityType: 'product_module', entityId: moduleId });
  res.json({ ok: true });
});

adminRouter.delete('/products/:id/modules/:moduleId', requirePermission('delete'), (req, res) => {
  const db = getDb();
  const moduleId = pStr(req.params.moduleId);
  db.prepare(`DELETE FROM product_modules WHERE id = ? AND product_id = ?`).run(moduleId, pStr(req.params.id));
  writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'product_module_deleted', entityType: 'product_module', entityId: moduleId });
  res.json({ ok: true });
});

adminRouter.post('/products/:id/modules/reorder', requirePermission('edit'), (req, res) => {
  const { orderedIds } = req.body || {};
  if (!Array.isArray(orderedIds)) {
    res.status(400).json({ ok: false, error: 'orderedIds array required.' });
    return;
  }
  const db = getDb();
  const stmt = db.prepare(`UPDATE product_modules SET sort_order = ? WHERE id = ? AND product_id = ?`);
  orderedIds.forEach((id: string, idx: number) => stmt.run(idx, id, pStr(req.params.id)));
  res.json({ ok: true });
});

adminRouter.post('/demonstrations', requirePermission('create'), (req, res) => {
  const d = req.body || {};
  if (!d.productId || !d.title) {
    res.status(400).json({ ok: false, error: 'productId and title are required.' });
    return;
  }
  const db = getDb();
  const id = newId('demo');
  db.prepare(
    `INSERT INTO product_demonstrations (id, product_id, title, description, video_url, thumbnail_url, duration_seconds, role_key, module_key, device_frame, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published')`
  ).run(id, d.productId, d.title, d.description || '', d.videoUrl || null, d.thumbnailUrl || null, Number(d.durationSeconds || 60), d.roleKey || null, d.moduleKey || null, d.deviceFrame || 'desktop');

  (d.chapters || []).forEach((c: any, idx: number) => {
    db.prepare(`INSERT INTO demo_chapters (id, demo_id, title, description, timestamp_seconds, sort_order) VALUES (?, ?, ?, ?, ?, ?)`).run(
      newId('ch'),
      id,
      c.title,
      c.description || '',
      Number(c.timestampSeconds || 0),
      idx
    );
  });

  (d.hotspots || []).forEach((h: any) => {
    db.prepare(`INSERT INTO demo_hotspots (id, demo_id, label, detail, x_percent, y_percent, timestamp_seconds, linked_module_key) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(
      newId('hs'),
      id,
      h.label,
      h.detail || '',
      Number(h.xPercent || 50),
      Number(h.yPercent || 50),
      Number(h.timestampSeconds || 0),
      h.linkedModuleKey || null
    );
  });

  writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'demo_created', entityType: 'demonstration', entityId: id });
  res.status(201).json({ ok: true, id });
});

adminRouter.put('/demonstrations/:id', requirePermission('edit'), (req, res) => {
  const d = req.body || {};
  const id = pStr(req.params.id);
  const db = getDb();
  db.prepare(
    `UPDATE product_demonstrations SET
      title = COALESCE(?, title),
      description = COALESCE(?, description),
      video_url = COALESCE(?, video_url),
      thumbnail_url = COALESCE(?, thumbnail_url),
      captions_url = COALESCE(?, captions_url),
      duration_seconds = COALESCE(?, duration_seconds),
      role_key = COALESCE(?, role_key),
      module_key = COALESCE(?, module_key),
      device_frame = COALESCE(?, device_frame),
      status = COALESCE(?, status)
     WHERE id = ?`
  ).run(
    d.title ?? null, d.description ?? null, d.videoUrl ?? null, d.thumbnailUrl ?? null,
    d.captionsUrl ?? null, d.durationSeconds !== undefined ? Number(d.durationSeconds) : null,
    d.roleKey ?? null, d.moduleKey ?? null, d.deviceFrame ?? null, d.status ?? null, id
  );
  if (Array.isArray(d.chapters)) {
    db.prepare(`DELETE FROM demo_chapters WHERE demo_id = ?`).run(id);
    d.chapters.forEach((c: any, idx: number) => {
      db.prepare(`INSERT INTO demo_chapters (id, demo_id, title, description, timestamp_seconds, sort_order) VALUES (?, ?, ?, ?, ?, ?)`).run(
        newId('ch'), id, c.title, c.description || '', Number(c.timestampSeconds || 0), idx
      );
    });
  }
  writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'demo_updated', entityType: 'demonstration', entityId: id });
  res.json({ ok: true });
});

adminRouter.delete('/demonstrations/:id', requirePermission('delete'), (req, res) => {
  const id = pStr(req.params.id);
  getDb().prepare(`DELETE FROM product_demonstrations WHERE id = ?`).run(id);
  writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'demo_deleted', entityType: 'demonstration', entityId: id });
  res.json({ ok: true });
});

// ── 5. PROJECTS, SERVICES, TECH, TEAM ──────────────────────────────────────
adminRouter.get('/projects', requirePermission('view'), (_req, res) => {
  const db = getDb();
  const projects = db.prepare(`SELECT * FROM projects WHERE is_deleted = 0 ORDER BY sort_order ASC`).all().map((p: any) => ({
    ...p,
    features: parseJson(p.features_json, []),
    tech: parseJson(p.tech_json, []),
    shots: parseJson(p.shots_json, []),
  }));
  res.json({ ok: true, projects });
});

adminRouter.post('/projects', requirePermission('create'), (req, res) => {
  const p = req.body || {};
  const slug = slugify(p.slug || p.name || '');
  if (!p.name || !slug) {
    res.status(400).json({ ok: false, error: 'Project name and slug are required.' });
    return;
  }
  const db = getDb();
  const id = newId('proj');
  db.prepare(
    `INSERT INTO projects (
      id, slug, name, category, industry, classification, status_label, image, live_url, repo_url,
      description, overview, problem, solution, target_audience, features_json, benefits_json, tech_json,
      shots_json, demo_video_url, preview_settings_json, carousel_settings_json,
      seo_title, seo_description, is_featured, sort_order, publish_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    slug,
    p.name,
    p.category || 'Web Platform',
    p.industry || '',
    p.classification || 'Completed sample / Live demo',
    p.status || 'Completed sample / Live demo',
    p.image || '/projects/servora.png',
    p.live || '#deployment-url-pending',
    p.repoUrl || '',
    p.description || '',
    p.overview || '',
    p.problem || '',
    p.solution || '',
    p.targetAudience || '',
    JSON.stringify(p.features || []),
    JSON.stringify(p.benefits || []),
    JSON.stringify(p.tech || []),
    JSON.stringify(p.shots || []),
    p.demoVideoUrl || '',
    JSON.stringify(p.previewSettings || { enabled: true, defaultDevice: 'desktop', showExternalButton: true }),
    JSON.stringify(p.carouselSettings || { autoplay: true, durationMs: 5000, imageFit: 'contain' }),
    p.seoTitle || '',
    p.seoDescription || '',
    p.isFeatured ? 1 : 0,
    Number(p.sortOrder || 0),
    p.publishStatus || 'published'
  );
  writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'project_created', entityType: 'project', entityId: id });
  res.status(201).json({ ok: true, id, slug });
});

adminRouter.put('/projects/:id', requirePermission('edit'), (req, res) => {
  const p = req.body || {};
  const id = pStr(req.params.id);
  const db = getDb();
  db.prepare(
    `UPDATE projects SET
      name = COALESCE(?, name),
      slug = COALESCE(?, slug),
      category = COALESCE(?, category),
      industry = COALESCE(?, industry),
      classification = COALESCE(?, classification),
      status_label = COALESCE(?, status_label),
      image = COALESCE(?, image),
      live_url = COALESCE(?, live_url),
      repo_url = COALESCE(?, repo_url),
      description = COALESCE(?, description),
      overview = COALESCE(?, overview),
      problem = COALESCE(?, problem),
      solution = COALESCE(?, solution),
      target_audience = COALESCE(?, target_audience),
      features_json = COALESCE(?, features_json),
      benefits_json = COALESCE(?, benefits_json),
      tech_json = COALESCE(?, tech_json),
      shots_json = COALESCE(?, shots_json),
      demo_video_url = COALESCE(?, demo_video_url),
      preview_settings_json = COALESCE(?, preview_settings_json),
      carousel_settings_json = COALESCE(?, carousel_settings_json),
      seo_title = COALESCE(?, seo_title),
      seo_description = COALESCE(?, seo_description),
      is_featured = COALESCE(?, is_featured),
      sort_order = COALESCE(?, sort_order),
      publish_status = COALESCE(?, publish_status),
      updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    p.name ?? null,
    p.slug ? slugify(p.slug) : null,
    p.category ?? null,
    p.industry ?? null,
    p.classification ?? null,
    p.status ?? null,
    p.image ?? null,
    p.live ?? null,
    p.repoUrl ?? null,
    p.description ?? null,
    p.overview ?? null,
    p.problem ?? null,
    p.solution ?? null,
    p.targetAudience ?? null,
    p.features ? JSON.stringify(p.features) : null,
    p.benefits ? JSON.stringify(p.benefits) : null,
    p.tech ? JSON.stringify(p.tech) : null,
    p.shots ? JSON.stringify(p.shots) : null,
    p.demoVideoUrl ?? null,
    p.previewSettings ? JSON.stringify(p.previewSettings) : null,
    p.carouselSettings ? JSON.stringify(p.carouselSettings) : null,
    p.seoTitle ?? null,
    p.seoDescription ?? null,
    p.isFeatured !== undefined ? (p.isFeatured ? 1 : 0) : null,
    p.sortOrder !== undefined ? Number(p.sortOrder) : null,
    p.publishStatus ?? null,
    id
  );
  writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'project_updated', entityType: 'project', entityId: id });
  res.json({ ok: true });
});

adminRouter.delete('/projects/:id', requirePermission('delete'), (req, res) => {
  const id = pStr(req.params.id);
  getDb().prepare(`UPDATE projects SET is_deleted = 1 WHERE id = ?`).run(id);
  writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'project_deleted', entityType: 'project', entityId: id });
  res.json({ ok: true });
});

adminRouter.get('/services', requirePermission('view'), (_req, res) => {
  const db = getDb();
  res.json({ ok: true, services: db.prepare(`SELECT * FROM services WHERE is_deleted = 0 ORDER BY sort_order ASC`).all() });
});

adminRouter.post('/services', requirePermission('create'), (req, res) => {
  const s = req.body || {};
  if (!s.name) { res.status(400).json({ ok: false, error: 'Service name required' }); return; }
  const id = newId('svc');
  getDb().prepare(
    `INSERT INTO services (id, slug, icon, name, short_description, full_description, deliverables_json, technologies_json, publish_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'published')`
  ).run(id, slugify(s.name), s.icon || 'Code2', s.name, s.short_description || '', s.full_description || '', JSON.stringify(s.deliverables || []), JSON.stringify(s.technologies || {}));
  res.status(201).json({ ok: true, id });
});

adminRouter.put('/services/:id', requirePermission('edit'), (req, res) => {
  const s = req.body || {};
  const id = pStr(req.params.id);
  getDb().prepare(
    `UPDATE services SET name = COALESCE(?, name), icon = COALESCE(?, icon), short_description = COALESCE(?, short_description),
     full_description = COALESCE(?, full_description), deliverables_json = COALESCE(?, deliverables_json),
     technologies_json = COALESCE(?, technologies_json) WHERE id = ?`
  ).run(s.name ?? null, s.icon ?? null, s.short_description ?? null, s.full_description ?? null, s.deliverables ? JSON.stringify(s.deliverables) : null, s.technologies ? JSON.stringify(s.technologies) : null, id);
  writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'service_updated', entityType: 'service', entityId: id });
  res.json({ ok: true });
});

adminRouter.delete('/services/:id', requirePermission('delete'), (req, res) => {
  const id = pStr(req.params.id);
  getDb().prepare(`UPDATE services SET is_deleted = 1 WHERE id = ?`).run(id);
  writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'service_deleted', entityType: 'service', entityId: id });
  res.json({ ok: true });
});

adminRouter.get('/technologies', requirePermission('view'), (_req, res) => {
  const db = getDb();
  res.json({ ok: true, technologies: db.prepare(`SELECT * FROM technologies ORDER BY sort_order ASC`).all() });
});

adminRouter.post('/technologies', requirePermission('create'), (req, res) => {
  const t = req.body || {};
  if (!t.name) { res.status(400).json({ ok: false, error: 'Technology name required' }); return; }
  const id = newId('tech');
  getDb().prepare(
    `INSERT INTO technologies (id, name, slug, category, description, logo_url, website_url)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(id, t.name, slugify(t.name), t.category || 'Core Stack', t.description || '', t.logo_url || null, t.website_url || null);
  writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'technology_created', entityType: 'technology', entityId: id });
  res.status(201).json({ ok: true, id });
});

adminRouter.put('/technologies/:id', requirePermission('edit'), (req, res) => {
  const t = req.body || {};
  getDb().prepare(`UPDATE technologies SET name = COALESCE(?, name), category = COALESCE(?, category), description = COALESCE(?, description), logo_url = COALESCE(?, logo_url), website_url = COALESCE(?, website_url) WHERE id = ?`)
    .run(t.name ?? null, t.category ?? null, t.description ?? null, t.logo_url ?? null, t.website_url ?? null, pStr(req.params.id));
  res.json({ ok: true });
});

adminRouter.delete('/technologies/:id', requirePermission('delete'), (req, res) => {
  getDb().prepare(`DELETE FROM technologies WHERE id = ?`).run(pStr(req.params.id));
  res.json({ ok: true });
});

adminRouter.get('/team', requirePermission('view'), (_req, res) => {
  const db = getDb();
  res.json({ ok: true, team: db.prepare(`SELECT * FROM team_members ORDER BY sort_order ASC`).all() });
});

// ── 6. SYSTEM SETTINGS (BRAND, LOGOS, NAV, FOOTER, SEO, PWA, LEGAL) ────────
adminRouter.get('/settings', requirePermission('view'), (_req, res) => {
  const db = getDb();
  const rows = db.prepare(`SELECT * FROM system_settings`).all() as any[];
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

adminRouter.put('/settings/:key', requirePermission('edit'), (req, res) => {
  const { value, publishNow } = req.body || {};
  const db = getDb();
  const json = JSON.stringify(value || {});
  const hash = computeContentHash(value || {});
  if (publishNow && (req.user!.roles.includes('super_admin') || req.user!.permissions.includes('publish'))) {
    db.prepare(
      `INSERT INTO system_settings (key, value_json, draft_json, content_hash, updated_at)
       VALUES (?, ?, ?, ?, datetime('now'))
       ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, draft_json = excluded.draft_json, content_hash = excluded.content_hash, updated_at = datetime('now')`
    ).run(pStr(req.params.key), json, json, hash);
  } else {
    db.prepare(
      `INSERT INTO system_settings (key, value_json, draft_json, content_hash, updated_at)
       VALUES (?, ?, ?, ?, datetime('now'))
       ON CONFLICT(key) DO UPDATE SET draft_json = excluded.draft_json, content_hash = excluded.content_hash, updated_at = datetime('now')`
    ).run(pStr(req.params.key), json, json, hash);
  }
  writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'settings_updated', entityType: 'settings', entityId: pStr(req.params.key) });
  res.json({ ok: true, contentHash: hash });
});

// ── 7. MEDIA LIBRARY (DAM) ─────────────────────────────────────────────────
adminRouter.get('/media', requirePermission('view'), (req, res) => {
  const includeDeleted = req.query.deleted === 'true';
  const db = getDb();
  const assets = db.prepare(`SELECT * FROM media_assets WHERE is_deleted = ? ORDER BY created_at DESC`).all(includeDeleted ? 1 : 0);
  res.json({ ok: true, assets });
});

adminRouter.post('/media/upload', requirePermission('create'), upload.single('file'), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ ok: false, error: 'No file uploaded.' });
    return;
  }
  const db = getDb();
  const id = newId('med');
  const safeName = `${Date.now()}_${req.file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const folder = String(req.body?.folder || 'general');
  const category = String(req.body?.category || 'image');
  const altText = String(req.body?.altText || req.file.originalname);

  let url = `/uploads/media/${req.file.filename || safeName}`;
  if (req.file.buffer) {
    if (getSupabaseConfig().enabled) {
      const cloudUrl = await uploadToSupabaseStorage(req.file.buffer, `${folder}/${safeName}`, req.file.mimetype);
      if (cloudUrl) url = cloudUrl;
    } else {
      fs.mkdirSync(uploadsDir, { recursive: true });
      fs.writeFileSync(path.join(uploadsDir, safeName), req.file.buffer);
      url = `/uploads/media/${safeName}`;
    }
  }

  db.prepare(
    `INSERT INTO media_assets (id, filename, url, webp_url, mime_type, size_bytes, folder, category, alt_text)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, req.file.originalname, url, url, req.file.mimetype, req.file.size, folder, category, altText);

  writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'media_uploaded', entityType: 'media', entityId: id });
  res.status(201).json({ ok: true, id, url, filename: req.file.originalname });
});

adminRouter.delete('/media/:id', requirePermission('delete'), (req, res) => {
  const db = getDb();
  const asset = db.prepare(`SELECT url FROM media_assets WHERE id = ?`).get(pStr(req.params.id)) as any;
  if (!asset) {
    res.status(404).json({ ok: false, error: 'Asset not found.' });
    return;
  }
  // Protect assets referenced by published products or projects
  const inProd = db.prepare(`SELECT id FROM products WHERE hero_image = ? AND is_deleted = 0`).get(asset.url);
  const inProj = db.prepare(`SELECT id FROM projects WHERE image = ? AND is_deleted = 0`).get(asset.url);
  if (inProd || inProj) {
    res.status(409).json({ ok: false, error: 'Cannot delete media asset currently referenced by published products or projects.' });
    return;
  }
  db.prepare(`UPDATE media_assets SET is_deleted = 1 WHERE id = ?`).run(pStr(req.params.id));
  res.json({ ok: true });
});

// ── 8. CUSTOM TEMPLATES & CUSTOM FIELDS ────────────────────────────────────
adminRouter.get('/templates', requirePermission('view'), (_req, res) => {
  const db = getDb();
  const templates = db.prepare(`SELECT * FROM custom_templates ORDER BY updated_at DESC`).all().map((t: any) => ({
    ...t,
    config: parseJson(t.config_json, {}),
  }));
  res.json({ ok: true, templates });
});

adminRouter.post('/templates', requirePermission('create'), (req, res) => {
  const { name, category, scope = 'component', config, isGlobal = false } = req.body || {};
  if (!name || !category) {
    res.status(400).json({ ok: false, error: 'Template name and category are required.' });
    return;
  }
  const db = getDb();
  const id = newId('tpl');
  db.prepare(`INSERT INTO custom_templates (id, name, category, scope, config_json, is_global) VALUES (?, ?, ?, ?, ?, ?)`).run(
    id,
    name,
    category,
    scope,
    JSON.stringify(config || {}),
    isGlobal ? 1 : 0
  );
  res.status(201).json({ ok: true, id });
});

adminRouter.get('/custom-fields', requirePermission('view'), (_req, res) => {
  const db = getDb();
  res.json({ ok: true, fields: db.prepare(`SELECT * FROM custom_field_definitions ORDER BY sort_order ASC`).all() });
});

adminRouter.post('/custom-fields', requirePermission('create'), (req, res) => {
  const { entityType, fieldKey, label, fieldType, description, placeholder, required } = req.body || {};
  if (!entityType || !fieldKey || !label || !fieldType) {
    res.status(400).json({ ok: false, error: 'entityType, fieldKey, label, and fieldType are required.' });
    return;
  }
  const db = getDb();
  const id = newId('cf');
  db.prepare(
    `INSERT INTO custom_field_definitions (id, entity_type, field_key, label, field_type, description, placeholder, required)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, entityType, slugify(fieldKey), label, fieldType, description || '', placeholder || '', required ? 1 : 0);
  res.status(201).json({ ok: true, id });
});

// ── 9. CRM ENQUIRIES & ANALYTICS ───────────────────────────────────────────
adminRouter.get('/enquiries/notifications', requirePermission('view'), (_req, res) => {
  const db = getDb();
  const unread = ((db.prepare(`SELECT COUNT(*) as c FROM enquiries WHERE is_read = 0 AND is_deleted = 0 AND is_test = 0`).get() as any)?.c as number) || 0;
  const newDemos = ((db.prepare(`SELECT COUNT(*) as c FROM enquiries WHERE enquiry_type = 'demo' AND is_read = 0 AND is_deleted = 0 AND is_test = 0`).get() as any)?.c as number) || 0;
  const recent = db.prepare(`SELECT id, name, service, enquiry_type, created_at FROM enquiries WHERE is_read = 0 AND is_deleted = 0 AND is_test = 0 ORDER BY created_at DESC LIMIT 8`).all();
  res.json({ ok: true, unread, newDemos, recent });
});

adminRouter.get('/enquiries', requirePermission('view'), (req, res) => {
  const db = getDb();
  const includeTests = req.query.includeTests === 'true';
  const showArchived = req.query.archived === 'true';
  const showDeleted = req.query.deleted === 'true';
  const enquiries = db
    .prepare(
      `SELECT * FROM enquiries
       WHERE is_deleted = ? AND is_archived = ? ${includeTests ? '' : 'AND is_test = 0'}
       ORDER BY created_at DESC`
    )
    .all(showDeleted ? 1 : 0, showArchived ? 1 : 0)
    .map((e: any) => ({
      ...e,
      communicationHistory: parseJson(e.communication_history_json, []),
      notes: db.prepare(`SELECT n.*, u.full_name as author_name FROM lead_notes n LEFT JOIN admin_users u ON u.id = n.author_id WHERE n.enquiry_id = ? ORDER BY n.created_at DESC`).all(e.id),
    }));
  res.json({ ok: true, enquiries });
});

adminRouter.patch('/enquiries/:id', requirePermission('edit'), (req, res) => {
  const { leadStatus, assignedTo, note, isRead, isArchived, followUpDate, logAction } = req.body || {};
  const id = pStr(req.params.id);
  const db = getDb();
  const existing = db.prepare(`SELECT * FROM enquiries WHERE id = ?`).get(id) as any;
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

  db.prepare(
    `UPDATE enquiries SET
      lead_status = COALESCE(?, lead_status),
      assigned_to = COALESCE(?, assigned_to),
      is_read = COALESCE(?, is_read),
      is_archived = COALESCE(?, is_archived),
      follow_up_date = COALESCE(?, follow_up_date),
      communication_history_json = ?,
      updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    leadStatus || null,
    assignedTo !== undefined ? assignedTo : null,
    isRead !== undefined ? (isRead ? 1 : 0) : null,
    isArchived !== undefined ? (isArchived ? 1 : 0) : null,
    followUpDate !== undefined ? followUpDate : null,
    JSON.stringify(history.slice(0, 50)),
    id
  );

  if (note) {
    db.prepare(`INSERT INTO lead_notes (id, enquiry_id, author_id, note) VALUES (?, ?, ?, ?)`).run(
      newId('note'),
      id,
      req.user!.id,
      note
    );
  }
  res.json({ ok: true });
});

adminRouter.delete('/enquiries/:id', requirePermission('delete'), (req, res) => {
  const id = pStr(req.params.id);
  getDb().prepare(`UPDATE enquiries SET is_deleted = 1 WHERE id = ?`).run(id);
  writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'enquiry_deleted', entityType: 'enquiry', entityId: id });
  res.json({ ok: true });
});

adminRouter.post('/enquiries/:id/restore', requirePermission('restore'), (req, res) => {
  const id = pStr(req.params.id);
  getDb().prepare(`UPDATE enquiries SET is_deleted = 0, is_archived = 0 WHERE id = ?`).run(id);
  res.json({ ok: true });
});

adminRouter.get('/analytics', requirePermission('view'), (req, res) => {
  const db = getDb();
  const range = String(req.query.range || '30d');
  const includeTests = req.query.includeTests === 'true';
  const days = range === 'today' ? 1 : range === '7d' ? 7 : range === '90d' ? 90 : range === 'all' ? 3650 : 30;
  const dateFilter = `created_at >= datetime('now', '-${days} days')`;
  const testFilter = includeTests ? '1=1' : 'is_test = 0';

  const byType = db.prepare(`SELECT event_type, COUNT(*) as count FROM analytics_events WHERE ${dateFilter} AND ${testFilter} GROUP BY event_type`).all();
  const byDevice = db.prepare(`SELECT COALESCE(device_category, 'desktop') as device_category, COUNT(*) as count FROM analytics_events WHERE ${dateFilter} AND ${testFilter} GROUP BY device_category`).all();
  const dailyTrend = db.prepare(`SELECT substr(created_at, 1, 10) as day, COUNT(*) as views FROM analytics_events WHERE ${dateFilter} AND ${testFilter} GROUP BY day ORDER BY day ASC`).all();
  const topPages = db.prepare(`SELECT path, COUNT(*) as views FROM analytics_events WHERE event_type = 'page_view' AND ${dateFilter} AND ${testFilter} GROUP BY path ORDER BY views DESC LIMIT 10`).all();
  const topProducts = db.prepare(`SELECT entity_slug, COUNT(*) as views FROM analytics_events WHERE event_type = 'product_view' AND entity_slug IS NOT NULL AND ${dateFilter} AND ${testFilter} GROUP BY entity_slug ORDER BY views DESC`).all();
  const topProjects = db.prepare(`SELECT entity_slug, COUNT(*) as views FROM analytics_events WHERE event_type = 'project_view' AND entity_slug IS NOT NULL AND ${dateFilter} AND ${testFilter} GROUP BY entity_slug ORDER BY views DESC`).all();
  const recent = db.prepare(`SELECT * FROM analytics_events WHERE ${dateFilter} AND ${testFilter} ORDER BY created_at DESC LIMIT 30`).all();

  const crmFunnel = db.prepare(`SELECT lead_status, COUNT(*) as count FROM enquiries WHERE is_deleted = 0 ${includeTests ? '' : 'AND is_test = 0'} GROUP BY lead_status`).all();
  const uniqueSessions = ((db.prepare(`SELECT COUNT(DISTINCT COALESCE(session_id, id)) as c FROM analytics_events WHERE ${dateFilter} AND ${testFilter}`).get() as any)?.c as number) || 0;

  res.json({ ok: true, range, uniqueSessions, byType, byDevice, dailyTrend, topPages, topProducts, topProjects, crmFunnel, recent });
});

// ── 10. SECURITY, USERS, AUDIT LOGS & INTEGRATIONS ─────────────────────────
adminRouter.get('/security/overview', requirePermission('manage_users'), (_req, res) => {
  const db = getDb();
  const users = db
    .prepare(
      `SELECT u.id, u.email, u.full_name, u.mfa_enabled, u.is_active, u.last_login_at, u.created_at,
       GROUP_CONCAT(r.slug) as roles
       FROM admin_users u
       LEFT JOIN admin_user_roles aur ON aur.user_id = u.id
       LEFT JOIN roles r ON r.id = aur.role_id
       GROUP BY u.id`
    )
    .all();
  const roles = db.prepare(`SELECT * FROM roles`).all();
  const auditLogs = db.prepare(`SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 50`).all();
  const integrations = {
    database: { provider: 'SQLite (Local) / Supabase PostgreSQL (Production)', configured: true },
    resendEmail: { configured: Boolean(process.env.RESEND_API_KEY), from: process.env.CONTACT_EMAIL_FROM || 'Not configured' },
    whatsapp: { configured: Boolean(process.env.WHATSAPP_NUMBERS || '916381337271'), masked: '91******7271' },
    supabase: { configured: Boolean(process.env.VITE_SUPABASE_URL) },
  };
  res.json({ ok: true, users, roles, auditLogs, integrations });
});

adminRouter.post('/security/users', requirePermission('manage_users'), (req, res) => {
  const { email, fullName, password, roleSlug } = req.body || {};
  if (!email || !fullName || !password || !roleSlug) {
    res.status(400).json({ ok: false, error: 'email, fullName, password, and roleSlug are required.' });
    return;
  }
  const db = getDb();
  const role = db.prepare(`SELECT id FROM roles WHERE slug = ?`).get(roleSlug) as any;
  if (!role) {
    res.status(400).json({ ok: false, error: 'Invalid role.' });
    return;
  }
  const userId = newId('usr');
  db.prepare(`INSERT INTO admin_users (id, email, full_name, password_hash, is_active) VALUES (?, ?, ?, ?, 1)`).run(
    userId,
    email.trim().toLowerCase(),
    fullName.trim(),
    hashPassword(password)
  );
  db.prepare(`INSERT INTO admin_user_roles (user_id, role_id) VALUES (?, ?)`).run(userId, role.id);
  writeAuditLog({ actorId: req.user!.id, actorEmail: req.user!.email, action: 'admin_user_invited', entityType: 'user', entityId: userId });
  res.status(201).json({ ok: true, id: userId });
});

adminRouter.get('/backup/export', requirePermission('export'), (_req, res) => {
  const db = getDb();
  const snapshot = {
    exportedAt: new Date().toISOString(),
    pages: db.prepare(`SELECT * FROM pages`).all(),
    products: db.prepare(`SELECT * FROM products`).all(),
    projects: db.prepare(`SELECT * FROM projects`).all(),
    services: db.prepare(`SELECT * FROM services`).all(),
    settings: db.prepare(`SELECT * FROM system_settings`).all(),
  };
  res.json({ ok: true, snapshot });
});
