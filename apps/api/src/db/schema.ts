import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

let dbInstance: DatabaseSync | null = null;

export function getDbPath(): string {
  if (process.env.DATABASE_PATH) return process.env.DATABASE_PATH;
  return process.env.VERCEL ? '/tmp/zentro.db' : path.resolve(process.cwd(), 'data', 'zentro.db');
}

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;
  const dbPath = getDbPath();
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  dbInstance = new DatabaseSync(dbPath);
  dbInstance.exec('PRAGMA journal_mode = WAL;');
  dbInstance.exec('PRAGMA foreign_keys = ON;');
  initSchema(dbInstance);
  return dbInstance;
}

export function initSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS roles (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      is_system INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS role_permissions (
      role_id TEXT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
      permission_key TEXT NOT NULL,
      PRIMARY KEY (role_id, permission_key)
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      mfa_enabled INTEGER DEFAULT 0,
      mfa_secret TEXT,
      is_active INTEGER DEFAULT 1,
      must_change_password INTEGER DEFAULT 1,
      last_login_at TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS admin_user_roles (
      user_id TEXT NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
      role_id TEXT NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
      PRIMARY KEY (user_id, role_id)
    );

    CREATE TABLE IF NOT EXISTS pages (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      parent_id TEXT REFERENCES pages(id) ON DELETE SET NULL,
      is_system INTEGER DEFAULT 0,
      is_deleted INTEGER DEFAULT 0,
      deleted_at TEXT,
      published_revision_id TEXT,
      draft_revision_id TEXT,
      status TEXT NOT NULL DEFAULT 'draft',
      nav_placement TEXT DEFAULT 'none',
      created_by TEXT REFERENCES admin_users(id),
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS page_revisions (
      id TEXT PRIMARY KEY,
      page_id TEXT NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
      version_number INTEGER NOT NULL,
      content_json TEXT NOT NULL,
      content_hash TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft',
      scheduled_for TEXT,
      created_by TEXT REFERENCES admin_users(id),
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS publishing_reviews (
      id TEXT PRIMARY KEY,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      revision_id TEXT NOT NULL,
      content_hash TEXT NOT NULL,
      pc_reviewed INTEGER DEFAULT 0,
      tablet_reviewed INTEGER DEFAULT 0,
      mobile_reviewed INTEGER DEFAULT 0,
      validation_passed INTEGER DEFAULT 0,
      reviewer_id TEXT REFERENCES admin_users(id),
      notes TEXT,
      reviewed_at TEXT DEFAULT (datetime('now')),
      UNIQUE(entity_type, entity_id, revision_id)
    );

    CREATE TABLE IF NOT EXISTS publishing_jobs (
      id TEXT PRIMARY KEY,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      revision_id TEXT NOT NULL,
      scheduled_for TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      error_message TEXT,
      created_by TEXT REFERENCES admin_users(id),
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      badge TEXT,
      category TEXT NOT NULL,
      tagline TEXT NOT NULL,
      live_url TEXT,
      demo_url TEXT,
      demo_label TEXT,
      hero_image TEXT,
      cta_text TEXT DEFAULT 'Explore Product',
      short_summary TEXT,
      intro TEXT,
      intended_audience_summary TEXT,
      highlights_json TEXT DEFAULT '[]',
      problem_json TEXT DEFAULT '{}',
      solution_json TEXT DEFAULT '{}',
      architecture_json TEXT DEFAULT '{}',
      roles_heading TEXT,
      roles_intro TEXT,
      modules_intro TEXT,
      extra_modules_json TEXT DEFAULT '[]',
      workflow_title TEXT,
      workflow_intro TEXT,
      benefits_json TEXT DEFAULT '[]',
      specs_json TEXT DEFAULT '[]',
      plans_json TEXT DEFAULT '[]',
      onboarding_json TEXT DEFAULT '[]',
      faq_json TEXT DEFAULT '[]',
      extra_sections_json TEXT DEFAULT '[]',
      seo_json TEXT DEFAULT '{}',
      featured INTEGER DEFAULT 1,
      sort_order INTEGER DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'published',
      is_deleted INTEGER DEFAULT 0,
      draft_json TEXT,
      content_hash TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS product_roles (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      role_key TEXT NOT NULL,
      badge TEXT,
      title TEXT NOT NULL,
      subtitle TEXT,
      description TEXT,
      capabilities_json TEXT DEFAULT '[]',
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS product_modules (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      module_key TEXT NOT NULL,
      icon TEXT,
      name TEXT NOT NULL,
      summary TEXT,
      capabilities_json TEXT DEFAULT '[]',
      interaction TEXT,
      solves TEXT,
      value_prop TEXT,
      preview_image TEXT,
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS product_workflows (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      step_number TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      outcome TEXT,
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS product_demonstrations (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT,
      video_url TEXT,
      thumbnail_url TEXT,
      captions_url TEXT,
      duration_seconds INTEGER DEFAULT 0,
      role_key TEXT,
      module_key TEXT,
      device_frame TEXT DEFAULT 'desktop',
      status TEXT DEFAULT 'published',
      sort_order INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS demo_chapters (
      id TEXT PRIMARY KEY,
      demo_id TEXT NOT NULL REFERENCES product_demonstrations(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT,
      timestamp_seconds INTEGER NOT NULL,
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS demo_hotspots (
      id TEXT PRIMARY KEY,
      demo_id TEXT NOT NULL REFERENCES product_demonstrations(id) ON DELETE CASCADE,
      label TEXT NOT NULL,
      detail TEXT,
      x_percent REAL NOT NULL,
      y_percent REAL NOT NULL,
      timestamp_seconds INTEGER DEFAULT 0,
      linked_module_key TEXT
    );

    CREATE TABLE IF NOT EXISTS guided_walkthroughs (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      steps_json TEXT DEFAULT '[]',
      status TEXT DEFAULT 'published'
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      classification TEXT DEFAULT 'Completed sample / Live demo',
      status_label TEXT NOT NULL,
      image TEXT,
      img_pos TEXT DEFAULT 'center',
      live_url TEXT,
      repo_url TEXT,
      description TEXT,
      overview TEXT,
      problem TEXT,
      solution TEXT,
      features_json TEXT DEFAULT '[]',
      tech_json TEXT DEFAULT '[]',
      shots_json TEXT DEFAULT '[]',
      extra_sections_json TEXT DEFAULT '[]',
      featured INTEGER DEFAULT 1,
      sort_order INTEGER DEFAULT 0,
      publish_status TEXT DEFAULT 'published',
      is_deleted INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS services (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      icon TEXT NOT NULL,
      name TEXT NOT NULL,
      short_description TEXT NOT NULL,
      full_description TEXT NOT NULL,
      deliverables_json TEXT DEFAULT '[]',
      technologies_json TEXT DEFAULT '[]',
      sort_order INTEGER DEFAULT 0,
      publish_status TEXT DEFAULT 'published',
      is_deleted INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS technologies (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      category TEXT DEFAULT 'Core Stack',
      description TEXT,
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS team_members (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      designation TEXT NOT NULL,
      department TEXT,
      bio TEXT,
      photo_url TEXT,
      skills_json TEXT DEFAULT '[]',
      is_leader INTEGER DEFAULT 0,
      reports_to TEXT REFERENCES team_members(id) ON DELETE SET NULL,
      sort_order INTEGER DEFAULT 0,
      publish_status TEXT DEFAULT 'published'
    );

    CREATE TABLE IF NOT EXISTS media_assets (
      id TEXT PRIMARY KEY,
      filename TEXT NOT NULL,
      url TEXT NOT NULL,
      webp_url TEXT,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER DEFAULT 0,
      folder TEXT DEFAULT 'general',
      category TEXT DEFAULT 'image',
      alt_text TEXT DEFAULT '',
      caption TEXT DEFAULT '',
      tags_json TEXT DEFAULT '[]',
      is_deleted INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS custom_templates (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      scope TEXT NOT NULL DEFAULT 'component',
      config_json TEXT NOT NULL,
      is_global INTEGER DEFAULT 0,
      version INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS custom_field_definitions (
      id TEXT PRIMARY KEY,
      entity_type TEXT NOT NULL,
      field_key TEXT NOT NULL,
      label TEXT NOT NULL,
      field_type TEXT NOT NULL,
      description TEXT,
      placeholder TEXT,
      default_value TEXT,
      required INTEGER DEFAULT 0,
      validation_json TEXT DEFAULT '{}',
      sort_order INTEGER DEFAULT 0,
      UNIQUE(entity_type, field_key)
    );

    CREATE TABLE IF NOT EXISTS custom_field_values (
      id TEXT PRIMARY KEY,
      definition_id TEXT NOT NULL REFERENCES custom_field_definitions(id) ON DELETE CASCADE,
      entity_id TEXT NOT NULL,
      value_json TEXT,
      UNIQUE(definition_id, entity_id)
    );

    CREATE TABLE IF NOT EXISTS system_settings (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      draft_json TEXT,
      content_hash TEXT,
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id TEXT PRIMARY KEY,
      enquiry_type TEXT NOT NULL DEFAULT 'general',
      related_slug TEXT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      company TEXT,
      service TEXT NOT NULL,
      budget TEXT,
      message TEXT NOT NULL,
      preferred_date TEXT,
      preferred_time TEXT,
      lead_status TEXT NOT NULL DEFAULT 'New',
      assigned_to TEXT REFERENCES admin_users(id),
      email_status TEXT DEFAULT 'pending',
      email_error TEXT,
      whatsapp_url TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS lead_notes (
      id TEXT PRIMARY KEY,
      enquiry_id TEXT NOT NULL REFERENCES enquiries(id) ON DELETE CASCADE,
      author_id TEXT REFERENCES admin_users(id),
      note TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS analytics_events (
      id TEXT PRIMARY KEY,
      event_type TEXT NOT NULL,
      path TEXT NOT NULL,
      entity_slug TEXT,
      device_category TEXT,
      referrer TEXT,
      metadata_json TEXT DEFAULT '{}',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      actor_id TEXT REFERENCES admin_users(id),
      actor_email TEXT,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT,
      prev_revision TEXT,
      new_revision TEXT,
      details_json TEXT DEFAULT '{}',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS report_history (
      id TEXT PRIMARY KEY,
      report_type TEXT NOT NULL,
      format TEXT NOT NULL,
      filters_json TEXT DEFAULT '{}',
      generated_by TEXT,
      row_count INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_pages_slug ON pages(slug);
    CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
    CREATE INDEX IF NOT EXISTS idx_projects_slug ON projects(slug);
    CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(lead_status);
    CREATE INDEX IF NOT EXISTS idx_analytics_type ON analytics_events(event_type, created_at);
  `);

  // Safe non-destructive additive migrations for existing databases
  const safeAlters = [
    `ALTER TABLE enquiries ADD COLUMN source_page TEXT DEFAULT '/contact'`,
    `ALTER TABLE enquiries ADD COLUMN is_read INTEGER DEFAULT 0`,
    `ALTER TABLE enquiries ADD COLUMN is_archived INTEGER DEFAULT 0`,
    `ALTER TABLE enquiries ADD COLUMN is_deleted INTEGER DEFAULT 0`,
    `ALTER TABLE enquiries ADD COLUMN follow_up_date TEXT`,
    `ALTER TABLE enquiries ADD COLUMN communication_history_json TEXT DEFAULT '[]'`,
    `ALTER TABLE enquiries ADD COLUMN is_test INTEGER DEFAULT 0`,
    `ALTER TABLE products ADD COLUMN preview_settings_json TEXT DEFAULT '{}'`,
    `ALTER TABLE projects ADD COLUMN preview_settings_json TEXT DEFAULT '{}'`,
    `ALTER TABLE projects ADD COLUMN carousel_settings_json TEXT DEFAULT '{}'`,
    `ALTER TABLE analytics_events ADD COLUMN session_id TEXT`,
    `ALTER TABLE analytics_events ADD COLUMN is_test INTEGER DEFAULT 0`,
    `ALTER TABLE technologies ADD COLUMN logo_url TEXT`,
    `ALTER TABLE technologies ADD COLUMN website_url TEXT`,
    `ALTER TABLE projects ADD COLUMN industry TEXT DEFAULT ''`,
    `ALTER TABLE projects ADD COLUMN target_audience TEXT DEFAULT ''`,
    `ALTER TABLE projects ADD COLUMN benefits_json TEXT DEFAULT '[]'`,
    `ALTER TABLE projects ADD COLUMN demo_video_url TEXT DEFAULT ''`,
    `ALTER TABLE projects ADD COLUMN seo_title TEXT DEFAULT ''`,
    `ALTER TABLE projects ADD COLUMN seo_description TEXT DEFAULT ''`,
    `ALTER TABLE projects ADD COLUMN is_featured INTEGER DEFAULT 0`,
  ];
  for (const sql of safeAlters) {
    try {
      db.exec(sql);
    } catch {
      // Column already exists
    }
  }
}
