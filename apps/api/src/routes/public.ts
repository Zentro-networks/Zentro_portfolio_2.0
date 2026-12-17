import { Router } from 'express';
import { queryAll, queryOne, execute } from '../db/pg.js';
import { EnquiryPayloadSchema } from '@zentro/schemas';
import { newId } from '../utils/crypto.js';

export const publicRouter = Router();

// Rate limiter for contact enquiries
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 8;
const DUPLICATE_WINDOW_MS = 60 * 1000;
const hits = new Map<string, number[]>();
const recentSent = new Map<string, number>();

function parseJson<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string') return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function loadSettingsMap(): Promise<Record<string, any>> {
  const rows = await queryAll<{ key: string; value_json: string }>(`SELECT key, value_json FROM system_settings`);
  const out: Record<string, any> = {};
  for (const r of rows) {
    out[r.key] = parseJson(r.value_json, {});
  }
  return out;
}

async function hydrateProduct(row: any) {
  const [roleRows, modRows, wfRows, demoRows] = await Promise.all([
    queryAll<any>(`SELECT * FROM product_roles WHERE product_id = ? ORDER BY sort_order ASC`, [row.id]),
    queryAll<any>(`SELECT * FROM product_modules WHERE product_id = ? ORDER BY sort_order ASC`, [row.id]),
    queryAll<any>(`SELECT * FROM product_workflows WHERE product_id = ? ORDER BY sort_order ASC`, [row.id]),
    queryAll<any>(`SELECT * FROM product_demonstrations WHERE product_id = ? AND status = 'published' ORDER BY sort_order ASC`, [row.id]),
  ]);

  const roles = roleRows.map((r: any) => ({
    id: r.role_key,
    badge: r.badge,
    title: r.title,
    subtitle: r.subtitle,
    description: r.description,
    capabilities: parseJson(r.capabilities_json, []),
  }));

  const modules = modRows.map((m: any) => ({
    id: m.module_key,
    icon: m.icon,
    name: m.name,
    summary: m.summary,
    capabilities: parseJson(m.capabilities_json, []),
    interaction: m.interaction,
    solves: m.solves,
    value: m.value_prop,
    previewImage: m.preview_image,
  }));

  const workflow = wfRows.map((w: any) => ({
    step: w.step_number,
    title: w.title,
    description: w.description,
    outcome: w.outcome,
  }));

  const demos = await Promise.all(
    demoRows.map(async (d: any) => {
      const [rawChapters, hotspots] = await Promise.all([
        queryAll<any>(`SELECT * FROM demo_chapters WHERE demo_id = ?`, [d.id]),
        queryAll<any>(`SELECT * FROM demo_hotspots WHERE demo_id = ?`, [d.id]),
      ]);
      const chapters = rawChapters
        .slice()
        .sort((a: any, b: any) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0) || (a.timestamp_seconds || 0) - (b.timestamp_seconds || 0));
      const parsedSources = parseJson<Record<string, any>>(d.video_sources_json, {});
      if (!parsedSources.en && d.video_url) {
        parsedSources.en = { url: d.video_url, durationSeconds: d.duration_seconds || 0, label: 'English' };
      }
      return { ...d, videoSources: parsedSources, chapters, hotspots };
    })
  );

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    badge: row.badge,
    category: row.category,
    tagline: row.tagline,
    liveUrl: row.live_url,
    demoUrl: row.demo_url,
    demoLabel: row.demo_label,
    heroImage: row.hero_image,
    ctaText: row.cta_text,
    shortSummary: row.short_summary,
    intro: row.intro,
    intendedAudienceSummary: row.intended_audience_summary,
    highlights: parseJson(row.highlights_json, []),
    problem: parseJson(row.problem_json, {}),
    solution: parseJson(row.solution_json, {}),
    architecture: parseJson(row.architecture_json, {}),
    rolesHeading: row.roles_heading,
    rolesIntro: row.roles_intro,
    modulesIntro: row.modules_intro,
    extraModules: parseJson(row.extra_modules_json, []),
    workflowTitle: row.workflow_title,
    workflowIntro: row.workflow_intro,
    benefits: parseJson(row.benefits_json, []),
    specifications: parseJson(row.specs_json, []),
    plans: parseJson(row.plans_json, []),
    onboarding: parseJson(row.onboarding_json, []),
    faq: parseJson(row.faq_json, []),
    extraSections: parseJson(row.extra_sections_json, []),
    seo: parseJson(row.seo_json, {}),
    previewSettings: parseJson(row.preview_settings_json, { enabled: true, defaultDevice: 'desktop', showExternalButton: true }),
    featured: Boolean(row.featured),
    roles,
    modules,
    workflow,
    demonstrations: demos,
  };
}

function hydrateProject(p: any) {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.category,
    classification: p.classification,
    status: p.status_label,
    image: p.image,
    imgPos: p.img_pos,
    live: p.live_url,
    repoUrl: p.repo_url,
    description: p.description,
    overview: p.overview,
    problem: p.problem,
    solution: p.solution,
    features: parseJson(p.features_json, []),
    tech: parseJson(p.tech_json, []),
    shots: parseJson(p.shots_json, []),
    extraSections: parseJson(p.extra_sections_json, []),
    previewSettings: parseJson(p.preview_settings_json, { enabled: true, defaultDevice: 'desktop', showExternalButton: true }),
    carouselSettings: parseJson(p.carousel_settings_json, { autoplay: true, durationMs: 5000, transition: 'fade', loop: true, showArrows: true, showDots: true, showCaptions: true, imageFit: 'contain' }),
    featured: Boolean(p.featured),
  };
}

publicRouter.get('/bootstrap', async (_req, res) => {
  const [settings, homePage, customPages, svcRows, technologies, team, prodRows, projRows] = await Promise.all([
    loadSettingsMap(),
    queryOne<any>(
      `SELECT p.*, r.content_json FROM pages p
       JOIN page_revisions r ON r.id = p.published_revision_id
       WHERE p.slug = 'home' AND p.status = 'published' AND p.is_deleted = 0`
    ),
    queryAll<any>(
      `SELECT id, slug, title, description, nav_placement FROM pages
       WHERE is_system = 0 AND status = 'published' AND is_deleted = 0
       ORDER BY created_at DESC`
    ),
    queryAll<any>(`SELECT * FROM services WHERE publish_status = 'published' AND is_deleted = 0 ORDER BY sort_order ASC`),
    queryAll<any>(`SELECT * FROM technologies ORDER BY sort_order ASC`),
    queryAll<any>(`SELECT * FROM team_members WHERE publish_status = 'published' ORDER BY sort_order ASC`),
    queryAll<any>(`SELECT * FROM products WHERE status = 'published' AND is_deleted = 0 ORDER BY sort_order ASC`),
    queryAll<any>(`SELECT * FROM projects WHERE publish_status = 'published' AND is_deleted = 0 ORDER BY sort_order ASC`),
  ]);

  const services = svcRows.map((s: any) => ({
    id: s.id,
    slug: s.slug,
    icon: s.icon,
    name: s.name,
    shortDescription: s.short_description,
    fullDescription: s.full_description,
    deliverables: parseJson(s.deliverables_json, []),
    technologies: parseJson(s.technologies_json, []),
  }));

  const products = await Promise.all(prodRows.map(hydrateProduct));
  const projects = projRows.map(hydrateProject);

  res.json({
    ok: true,
    settings,
    homePage: homePage ? parseJson(homePage.content_json, { sections: [] }) : { sections: [] },
    customPages,
    services,
    technologies,
    team,
    products,
    projects,
  });
});

publicRouter.get('/pages/:slug', async (req, res) => {
  const row = await queryOne<any>(
    `SELECT p.id, p.slug, p.title, p.description, p.nav_placement, r.content_json
     FROM pages p
     JOIN page_revisions r ON r.id = p.published_revision_id
     WHERE p.slug = ? AND p.status = 'published' AND p.is_deleted = 0`,
    [req.params.slug]
  );

  if (!row) {
    res.status(404).json({ ok: false, error: 'Page not found' });
    return;
  }
  res.json({
    ok: true,
    page: {
      id: row.id,
      slug: row.slug,
      title: row.title,
      description: row.description,
      navPlacement: row.nav_placement,
      content: parseJson(row.content_json, { sections: [] }),
    },
  });
});

publicRouter.get('/products', async (_req, res) => {
  const rows = await queryAll<any>(`SELECT * FROM products WHERE status = 'published' AND is_deleted = 0 ORDER BY sort_order ASC`);
  const products = await Promise.all(rows.map(hydrateProduct));
  res.json({ ok: true, products });
});

publicRouter.get('/products/:slug', async (req, res) => {
  const row = await queryOne<any>(
    `SELECT * FROM products WHERE slug = ? AND status = 'published' AND is_deleted = 0`,
    [req.params.slug]
  );
  if (!row) {
    res.status(404).json({ ok: false, error: 'Product not found' });
    return;
  }
  res.json({ ok: true, product: await hydrateProduct(row) });
});

publicRouter.get('/projects', async (_req, res) => {
  const rows = await queryAll<any>(`SELECT * FROM projects WHERE publish_status = 'published' AND is_deleted = 0 ORDER BY sort_order ASC`);
  res.json({ ok: true, projects: rows.map(hydrateProject) });
});

publicRouter.get('/projects/:slug', async (req, res) => {
  const row = await queryOne<any>(
    `SELECT * FROM projects WHERE slug = ? AND publish_status = 'published' AND is_deleted = 0`,
    [req.params.slug]
  );
  if (!row) {
    res.status(404).json({ ok: false, error: 'Project not found' });
    return;
  }
  res.json({ ok: true, project: hydrateProject(row) });
});

publicRouter.get('/search', async (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  if (!q) {
    res.json({ ok: true, results: [] });
    return;
  }
  const like = `%${q}%`;
  const [prodRows, projRows, svcRows, pageRows] = await Promise.all([
    queryAll<any>(`SELECT slug, name, category, short_summary FROM products WHERE status = 'published' AND is_deleted = 0 AND (lower(name) LIKE ? OR lower(short_summary) LIKE ?)`, [like, like]),
    queryAll<any>(`SELECT slug, name, category FROM projects WHERE publish_status = 'published' AND is_deleted = 0 AND (lower(name) LIKE ? OR lower(description) LIKE ?)`, [like, like]),
    queryAll<any>(`SELECT slug, name, short_description FROM services WHERE publish_status = 'published' AND is_deleted = 0 AND (lower(name) LIKE ? OR lower(short_description) LIKE ?)`, [like, like]),
    queryAll<any>(`SELECT slug, title, description FROM pages WHERE status = 'published' AND is_deleted = 0 AND is_system = 0 AND (lower(title) LIKE ? OR lower(description) LIKE ?)`, [like, like]),
  ]);

  res.json({
    ok: true,
    results: [
      ...prodRows.map((p: any) => ({ type: 'product', title: p.name, subtitle: p.category, url: `/products/${p.slug}` })),
      ...projRows.map((p: any) => ({ type: 'project', title: p.name, subtitle: p.category, url: `/projects/${p.slug}` })),
      ...svcRows.map((s: any) => ({ type: 'service', title: s.name, subtitle: s.short_description, url: `/services#${s.slug}` })),
      ...pageRows.map((p: any) => ({ type: 'page', title: p.title, subtitle: p.description, url: `/p/${p.slug}` })),
    ],
  });
});

publicRouter.post('/analytics', async (req, res) => {
  const { eventType, path: pagePath, entitySlug, deviceCategory, referrer, metadata, sessionId, isTest } = req.body || {};
  if (!eventType || !pagePath) {
    res.status(400).json({ ok: false });
    return;
  }
  const ua = String(req.headers['user-agent'] || '').toLowerCase();
  const flaggedTest = Boolean(isTest) || ua.includes('playwright') || ua.includes('headless');
  await execute(
    `INSERT INTO analytics_events (id, event_type, path, entity_slug, device_category, referrer, metadata_json, session_id, is_test)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      newId('evt'),
      String(eventType).slice(0, 60),
      String(pagePath).slice(0, 200),
      entitySlug ? String(entitySlug).slice(0, 120) : null,
      deviceCategory ? String(deviceCategory).slice(0, 30) : 'desktop',
      referrer ? String(referrer).slice(0, 200) : null,
      JSON.stringify(metadata || {}),
      sessionId ? String(sessionId).slice(0, 80) : null,
      flaggedTest ? 1 : 0,
    ]
  );
  res.json({ ok: true });
});

publicRouter.post('/contact', async (req, res) => {
  const parsed = EnquiryPayloadSchema.safeParse(req.body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] || 'form');
      if (!fields[key]) fields[key] = issue.message;
    }
    res.status(400).json({ ok: false, error: 'Validation failed', fields });
    return;
  }

  const d = parsed.data;
  if (d.isPreviewTest) {
    res.json({
      ok: true,
      previewTest: true,
      message: 'Preview test passed: validation succeeded without creating a production enquiry.',
    });
    return;
  }

  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown');
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (list.length >= RATE_MAX) {
    res.status(429).json({ ok: false, error: 'Too many enquiries. Please try again later.' });
    return;
  }
  const fp = `${ip}|${d.email}|${d.service}|${d.message}`;
  const prev = recentSent.get(fp);
  if (prev && now - prev < DUPLICATE_WINDOW_MS) {
    res.status(429).json({ ok: false, error: 'This enquiry was just submitted. Please wait a moment.' });
    return;
  }
  list.push(now);
  hits.set(ip, list);

  // Build WhatsApp Click-to-Chat URLs (preserving original WHATSAPP_NUMBERS behavior)
  const waNumbers = (process.env.WHATSAPP_NUMBERS || '916381337271')
    .split(',')
    .map((n) => n.replace(/\D/g, ''))
    .filter(Boolean);
  const waText = [
    `*New ${d.enquiryType === 'demo' ? 'Product Demo Request' : 'Project Enquiry'}*`,
    `Name: ${d.name}`,
    `Email: ${d.email}`,
    d.phone ? `Phone: ${d.phone}` : null,
    d.company ? `Company: ${d.company}` : null,
    `Service / Product: ${d.service}`,
    d.budget ? `Budget: ${d.budget}` : null,
    d.preferredDate ? `Preferred Date: ${d.preferredDate} ${d.preferredTime || ''}` : null,
    `Message: ${d.message}`,
  ]
    .filter(Boolean)
    .join('\n');
  const whatsappUrls = waNumbers.map((num) => `https://wa.me/${num}?text=${encodeURIComponent(waText)}`);

  // Attempt Resend email if configured
  let emailStatus = 'queued_local';
  let emailError: string | null = null;
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  const toRaw = (process.env.CONTACT_EMAIL_TO || '').trim();
  const from = (process.env.CONTACT_EMAIL_FROM || '').trim();

  if (apiKey && toRaw && from) {
    try {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: toRaw.split(',').map((s) => s.trim()).filter(Boolean),
          reply_to: d.email,
          subject: `Project Enquiry: ${d.service}`,
          text: waText,
        }),
      });
      if (resp.ok) {
        emailStatus = 'sent';
      } else {
        emailStatus = 'failed';
        emailError = `Resend HTTP ${resp.status}`;
      }
    } catch (err: any) {
      emailStatus = 'failed';
      emailError = err?.message || 'Email network error';
    }
  } else {
    emailStatus = 'not_configured';
  }

  // Persist durably in PostgreSQL so customer enquiry is NEVER lost
  const id = newId('enq');
  const sourcePage = String((req.body as any)?.sourcePage || req.headers.referer || '/contact').slice(0, 200);
  const ua = String(req.headers['user-agent'] || '').toLowerCase();
  const isTest = Boolean((req.body as any)?.isTest) || ua.includes('playwright') ? 1 : 0;
  const initHistory = JSON.stringify([
    { at: new Date().toISOString(), actor: 'Visitor', action: `Submitted ${d.enquiryType} enquiry from ${sourcePage}` },
  ]);

  await execute(
    `INSERT INTO enquiries (
      id, enquiry_type, related_slug, name, email, phone, company, service, budget, message,
      preferred_date, preferred_time, lead_status, email_status, email_error, whatsapp_url,
      source_page, is_read, communication_history_json, is_test
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', ?, ?, ?, ?, 0, ?, ?)`,
    [
      id,
      d.enquiryType,
      d.relatedSlug || null,
      d.name,
      d.email,
      d.phone || null,
      d.company || null,
      d.service,
      d.budget || null,
      d.message,
      d.preferredDate || null,
      d.preferredTime || null,
      emailStatus,
      emailError,
      whatsappUrls[0] || null,
      sourcePage,
      initHistory,
      isTest,
    ]
  );

  recentSent.set(fp, now);

  res.status(201).json({
    ok: true,
    enquiryId: id,
    emailStatus,
    emailSent: emailStatus === 'sent',
    whatsappUrls,
    message:
      emailStatus === 'sent'
        ? 'Your enquiry has been saved and emailed to ZENTRO NETWORKS.'
        : 'Your enquiry has been saved securely in our system. You may also continue directly via WhatsApp.',
  });
});

// Check whether a live URL permits cross-origin iframe embedding (X-Frame-Options / CSP frame-ancestors)
publicRouter.get('/preview-check', async (req, res) => {
  const raw = String(req.query.url || '').trim();
  if (!raw || raw.startsWith('#')) {
    res.json({ ok: true, embeddable: false, reason: 'Deployment URL pending or not configured.' });
    return;
  }
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    res.json({ ok: true, embeddable: false, reason: 'Invalid target website URL.' });
    return;
  }
  if (!['https:', 'http:'].includes(parsed.protocol)) {
    res.json({ ok: true, embeddable: false, reason: 'Unsupported URL protocol.' });
    return;
  }
  // Block internal/private metadata IP ranges
  const host = parsed.hostname.toLowerCase();
  if (/^(127\.|10\.|192\.168\.|169\.254\.|0\.0\.0\.0|\[::1\])/.test(host) && host !== 'localhost') {
    res.json({ ok: true, embeddable: false, reason: 'Restricted host address.' });
    return;
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const resp = await fetch(parsed.toString(), {
      method: 'HEAD',
      redirect: 'follow',
      signal: controller.signal,
    }).catch(() => fetch(parsed.toString(), { method: 'GET', redirect: 'follow', signal: controller.signal }));
    clearTimeout(timer);

    const xFrame = (resp.headers.get('x-frame-options') || '').trim();
    const csp = (resp.headers.get('content-security-policy') || '').trim();
    const xFrameUpper = xFrame.toUpperCase();
    const frameAncestorsMatch = csp.match(/frame-ancestors\s+([^;]+)/i);
    const frameAncestors = frameAncestorsMatch ? frameAncestorsMatch[1].trim() : '';

    if (xFrameUpper === 'DENY' || xFrameUpper === 'SAMEORIGIN') {
      res.json({
        ok: true,
        embeddable: false,
        statusCode: resp.status,
        xFrameOptions: xFrame,
        cspFrameAncestors: frameAncestors,
        reason: `Target application sets X-Frame-Options: ${xFrame}${frameAncestors ? ` & CSP frame-ancestors ${frameAncestors}` : ''}.`,
      });
      return;
    }

    if (frameAncestors) {
      const tokens = frameAncestors.split(/\s+/).map((t) => t.toLowerCase());
      if (!tokens.includes('*')) {
        res.json({
          ok: true,
          embeddable: false,
          statusCode: resp.status,
          xFrameOptions: xFrame,
          cspFrameAncestors: frameAncestors,
          reason: `Target application restricts embedding via CSP frame-ancestors (${frameAncestors}).`,
        });
        return;
      }
    }

    if (resp.status >= 400) {
      res.json({
        ok: true,
        embeddable: false,
        statusCode: resp.status,
        reason: `Target website responded with HTTP ${resp.status}.`,
      });
      return;
    }

    res.json({ ok: true, embeddable: true, statusCode: resp.status });
  } catch (err: any) {
    res.json({
      ok: true,
      embeddable: false,
      reason: err?.name === 'AbortError' ? 'Target website timed out.' : 'Unable to reach target website for live preview.',
    });
  }
});
