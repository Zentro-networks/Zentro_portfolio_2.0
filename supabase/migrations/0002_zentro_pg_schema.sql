-- ============================================================================
-- ZENTRO NETWORKS 2.0 — SUPABASE POSTGRESQL PRODUCTION SCHEMA
-- Preserves all existing record IDs (TEXT primary keys), slugs, timestamps,
-- foreign keys, indexes, and Row-Level Security (RLS).
-- ============================================================================

CREATE TABLE IF NOT EXISTS roles (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  is_system INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (CURRENT_TIMESTAMP::TEXT)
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
  created_at TEXT DEFAULT (CURRENT_TIMESTAMP::TEXT),
  updated_at TEXT DEFAULT (CURRENT_TIMESTAMP::TEXT)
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
  created_at TEXT DEFAULT (CURRENT_TIMESTAMP::TEXT),
  updated_at TEXT DEFAULT (CURRENT_TIMESTAMP::TEXT)
);

ALTER TABLE pages ADD COLUMN IF NOT EXISTS published_revision_id TEXT;
ALTER TABLE pages ADD COLUMN IF NOT EXISTS draft_revision_id TEXT;
ALTER TABLE pages ADD COLUMN IF NOT EXISTS created_by TEXT REFERENCES admin_users(id);
ALTER TABLE pages ALTER COLUMN draft_content_json DROP NOT NULL;
ALTER TABLE pages ALTER COLUMN draft_hash DROP NOT NULL;

CREATE TABLE IF NOT EXISTS page_revisions (
  id TEXT PRIMARY KEY,
  page_id TEXT NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  content_json TEXT NOT NULL,
  content_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft',
  scheduled_for TEXT,
  created_by TEXT REFERENCES admin_users(id),
  created_at TEXT DEFAULT (CURRENT_TIMESTAMP::TEXT)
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
  reviewed_at TEXT DEFAULT (CURRENT_TIMESTAMP::TEXT),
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
  created_at TEXT DEFAULT (CURRENT_TIMESTAMP::TEXT)
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  badge TEXT,
  category TEXT NOT NULL,
  tagline TEXT NOT NULL,
  cta_text TEXT,
  live_url TEXT,
  demo_url TEXT,
  demo_label TEXT,
  hero_image TEXT,
  short_summary TEXT NOT NULL,
  intro TEXT NOT NULL,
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
  workflow_description TEXT,
  extra_sections_json TEXT DEFAULT '[]',
  seo_json TEXT DEFAULT '{}',
  benefits_json TEXT DEFAULT '[]',
  industries_json TEXT DEFAULT '[]',
  specs_json TEXT DEFAULT '[]',
  plans_json TEXT DEFAULT '[]',
  onboarding_json TEXT DEFAULT '[]',
  faq_json TEXT DEFAULT '[]',
  hero_stats_json TEXT DEFAULT '[]',
  gallery_json TEXT DEFAULT '[]',
  preview_settings_json TEXT DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'published',
  is_deleted INTEGER DEFAULT 0,
  sort_order INTEGER DEFAULT 0,
  content_hash TEXT,
  created_at TEXT DEFAULT (CURRENT_TIMESTAMP::TEXT),
  updated_at TEXT DEFAULT (CURRENT_TIMESTAMP::TEXT)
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
  icon TEXT DEFAULT 'Layers',
  name TEXT NOT NULL,
  summary TEXT NOT NULL,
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
  step_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  role_tag TEXT
);

CREATE TABLE IF NOT EXISTS product_demonstrations (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  video_url TEXT,
  thumbnail_url TEXT,
  duration_seconds INTEGER DEFAULT 90,
  steps_json TEXT DEFAULT '[]',
  captions_url TEXT,
  transcript TEXT,
  status TEXT DEFAULT 'published',
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS demo_chapters (
  id TEXT PRIMARY KEY,
  demo_id TEXT NOT NULL REFERENCES product_demonstrations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  timestamp_seconds INTEGER NOT NULL,
  description TEXT
);

CREATE TABLE IF NOT EXISTS demo_hotspots (
  id TEXT PRIMARY KEY,
  demo_id TEXT NOT NULL REFERENCES product_demonstrations(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  detail TEXT,
  x_percent DOUBLE PRECISION NOT NULL,
  y_percent DOUBLE PRECISION NOT NULL,
  timestamp_seconds INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS guided_walkthroughs (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  steps_json TEXT DEFAULT '[]',
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  industry TEXT DEFAULT '',
  classification TEXT NOT NULL,
  status_label TEXT NOT NULL,
  image TEXT NOT NULL,
  live_url TEXT,
  repo_url TEXT,
  description TEXT NOT NULL,
  overview TEXT,
  problem TEXT,
  solution TEXT,
  target_audience TEXT DEFAULT '',
  features_json TEXT DEFAULT '[]',
  benefits_json TEXT DEFAULT '[]',
  tech_json TEXT DEFAULT '[]',
  shots_json TEXT DEFAULT '[]',
  demo_video_url TEXT DEFAULT '',
  preview_settings_json TEXT DEFAULT '{}',
  carousel_settings_json TEXT DEFAULT '{}',
  seo_title TEXT DEFAULT '',
  seo_description TEXT DEFAULT '',
  is_featured INTEGER DEFAULT 0,
  publish_status TEXT DEFAULT 'published',
  is_deleted INTEGER DEFAULT 0,
  sort_order INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (CURRENT_TIMESTAMP::TEXT),
  updated_at TEXT DEFAULT (CURRENT_TIMESTAMP::TEXT)
);

CREATE TABLE IF NOT EXISTS services (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  icon TEXT DEFAULT 'Code2',
  short_description TEXT NOT NULL,
  full_description TEXT NOT NULL,
  deliverables_json TEXT DEFAULT '[]',
  technologies_json TEXT DEFAULT '[]',
  publish_status TEXT DEFAULT 'published',
  is_deleted INTEGER DEFAULT 0,
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS technologies (
  id TEXT PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  category TEXT DEFAULT 'Core Stack',
  description TEXT,
  logo_url TEXT,
  website_url TEXT,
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
  created_at TEXT DEFAULT (CURRENT_TIMESTAMP::TEXT)
);

CREATE TABLE IF NOT EXISTS custom_templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  scope TEXT NOT NULL DEFAULT 'component',
  config_json TEXT NOT NULL,
  is_global INTEGER DEFAULT 0,
  version INTEGER DEFAULT 1,
  created_at TEXT DEFAULT (CURRENT_TIMESTAMP::TEXT),
  updated_at TEXT DEFAULT (CURRENT_TIMESTAMP::TEXT)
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
  draft_json TEXT NOT NULL,
  content_hash TEXT NOT NULL,
  updated_at TEXT DEFAULT (CURRENT_TIMESTAMP::TEXT)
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
  source_page TEXT DEFAULT '/contact',
  is_read INTEGER DEFAULT 0,
  is_archived INTEGER DEFAULT 0,
  is_deleted INTEGER DEFAULT 0,
  follow_up_date TEXT,
  communication_history_json TEXT DEFAULT '[]',
  is_test INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (CURRENT_TIMESTAMP::TEXT),
  updated_at TEXT DEFAULT (CURRENT_TIMESTAMP::TEXT)
);

CREATE TABLE IF NOT EXISTS lead_notes (
  id TEXT PRIMARY KEY,
  enquiry_id TEXT NOT NULL REFERENCES enquiries(id) ON DELETE CASCADE,
  author_id TEXT REFERENCES admin_users(id),
  note TEXT NOT NULL,
  created_at TEXT DEFAULT (CURRENT_TIMESTAMP::TEXT)
);

CREATE TABLE IF NOT EXISTS analytics_events (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  path TEXT NOT NULL,
  entity_slug TEXT,
  device_category TEXT,
  referrer TEXT,
  metadata_json TEXT DEFAULT '{}',
  session_id TEXT,
  is_test INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (CURRENT_TIMESTAMP::TEXT)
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
  created_at TEXT DEFAULT (CURRENT_TIMESTAMP::TEXT)
);

CREATE TABLE IF NOT EXISTS report_history (
  id TEXT PRIMARY KEY,
  report_type TEXT NOT NULL,
  format TEXT NOT NULL,
  filters_json TEXT DEFAULT '{}',
  generated_by TEXT,
  row_count INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (CURRENT_TIMESTAMP::TEXT)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_pages_slug ON pages(slug);
CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
CREATE INDEX IF NOT EXISTS idx_projects_slug ON projects(slug);
CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(lead_status);
CREATE INDEX IF NOT EXISTS idx_analytics_type ON analytics_events(event_type, created_at);

-- Additive compatibility columns for existing Supabase deployments
ALTER TABLE products ADD COLUMN IF NOT EXISTS cta_text TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS modules_intro TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS extra_modules_json TEXT DEFAULT '[]';
ALTER TABLE products ADD COLUMN IF NOT EXISTS workflow_intro TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS extra_sections_json TEXT DEFAULT '[]';
ALTER TABLE products ADD COLUMN IF NOT EXISTS seo_json TEXT DEFAULT '{}';
ALTER TABLE product_workflows ADD COLUMN IF NOT EXISTS outcome TEXT DEFAULT '';
ALTER TABLE product_demonstrations ADD COLUMN IF NOT EXISTS device_frame TEXT DEFAULT 'desktop';
ALTER TABLE demo_hotspots ADD COLUMN IF NOT EXISTS linked_module_key TEXT;
ALTER TABLE projects ADD COLUMN IF NOT EXISTS img_pos TEXT DEFAULT '';
ALTER TABLE projects ADD COLUMN IF NOT EXISTS extra_sections_json TEXT DEFAULT '[]';

-- Enable Row-Level Security (RLS) on all tables so public anon access is blocked
-- while the backend Express API connects securely via PostgreSQL / service_role.
DO $$
DECLARE tbl TEXT;
BEGIN
  FOR tbl IN
    SELECT tablename FROM pg_tables WHERE schemaname = 'public'
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
  END LOOP;
END $$;
