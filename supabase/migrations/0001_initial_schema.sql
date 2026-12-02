-- ============================================================================
-- ZENTRO NETWORKS 2.0 — POSTGRESQL / SUPABASE INITIAL MIGRATION
-- Includes normalized schema + Row-Level Security (RLS) policies
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. RBAC & ADMIN USERS
CREATE TABLE IF NOT EXISTS roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  is_system BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  description TEXT
);

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
  permission_key TEXT NOT NULL,
  PRIMARY KEY (role_id, permission_key)
);

CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  mfa_enabled BOOLEAN DEFAULT FALSE,
  mfa_secret TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  must_change_password BOOLEAN DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_user_roles (
  user_id UUID REFERENCES admin_users(id) ON DELETE CASCADE,
  role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, role_id)
);

-- 2. PAGES & REVISIONS & PUBLISHING GATE
CREATE TABLE IF NOT EXISTS pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  parent_id UUID REFERENCES pages(id) ON DELETE SET NULL,
  is_system BOOLEAN DEFAULT FALSE,
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMPTZ,
  published_revision_id UUID,
  draft_revision_id UUID,
  status TEXT NOT NULL DEFAULT 'draft',
  nav_placement TEXT DEFAULT 'none',
  created_by UUID REFERENCES admin_users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS page_revisions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_id UUID NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  content_json JSONB NOT NULL,
  content_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft',
  scheduled_for TIMESTAMPTZ,
  created_by UUID REFERENCES admin_users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS publishing_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT NOT NULL, -- 'page' | 'product' | 'project' | 'brand' | 'navigation' | 'pwa'
  entity_id TEXT NOT NULL,
  revision_id TEXT NOT NULL,
  content_hash TEXT NOT NULL,
  pc_reviewed BOOLEAN DEFAULT FALSE,
  tablet_reviewed BOOLEAN DEFAULT FALSE,
  mobile_reviewed BOOLEAN DEFAULT FALSE,
  validation_passed BOOLEAN DEFAULT FALSE,
  reviewer_id UUID REFERENCES admin_users(id),
  notes TEXT,
  reviewed_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(entity_type, entity_id, revision_id)
);

CREATE TABLE IF NOT EXISTS publishing_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  revision_id TEXT NOT NULL,
  scheduled_for TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending' | 'executed' | 'failed' | 'cancelled'
  error_message TEXT,
  created_by UUID REFERENCES admin_users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. PRODUCTS & DEMONSTRATION THEATRE
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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
  highlights_json JSONB DEFAULT '[]',
  problem_json JSONB DEFAULT '{}',
  solution_json JSONB DEFAULT '{}',
  architecture_json JSONB DEFAULT '{}',
  roles_heading TEXT,
  roles_intro TEXT,
  modules_intro TEXT,
  extra_modules_json JSONB DEFAULT '[]',
  workflow_title TEXT,
  workflow_intro TEXT,
  benefits_json JSONB DEFAULT '[]',
  specs_json JSONB DEFAULT '[]',
  plans_json JSONB DEFAULT '[]',
  onboarding_json JSONB DEFAULT '[]',
  faq_json JSONB DEFAULT '[]',
  extra_sections_json JSONB DEFAULT '[]',
  seo_json JSONB DEFAULT '{}',
  featured BOOLEAN DEFAULT TRUE,
  sort_order INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'published',
  is_deleted BOOLEAN DEFAULT FALSE,
  draft_json JSONB,
  content_hash TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS product_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  role_key TEXT NOT NULL,
  badge TEXT,
  title TEXT NOT NULL,
  subtitle TEXT,
  description TEXT,
  capabilities_json JSONB DEFAULT '[]',
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS product_modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  module_key TEXT NOT NULL,
  icon TEXT,
  name TEXT NOT NULL,
  summary TEXT,
  capabilities_json JSONB DEFAULT '[]',
  interaction TEXT,
  solves TEXT,
  value_prop TEXT,
  preview_image TEXT,
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS product_workflows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  step_number TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  outcome TEXT,
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS product_demonstrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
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
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS demo_chapters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  demo_id UUID NOT NULL REFERENCES product_demonstrations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  timestamp_seconds INTEGER NOT NULL,
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS demo_hotspots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  demo_id UUID NOT NULL REFERENCES product_demonstrations(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  detail TEXT,
  x_percent NUMERIC(5,2) NOT NULL,
  y_percent NUMERIC(5,2) NOT NULL,
  timestamp_seconds INTEGER DEFAULT 0,
  linked_module_key TEXT
);

CREATE TABLE IF NOT EXISTS guided_walkthroughs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  steps_json JSONB DEFAULT '[]',
  status TEXT DEFAULT 'published'
);

-- 4. PROJECTS, SERVICES, TEAM, TECHNOLOGIES, COMPANY
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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
  features_json JSONB DEFAULT '[]',
  tech_json JSONB DEFAULT '[]',
  shots_json JSONB DEFAULT '[]',
  extra_sections_json JSONB DEFAULT '[]',
  featured BOOLEAN DEFAULT TRUE,
  sort_order INTEGER DEFAULT 0,
  publish_status TEXT DEFAULT 'published',
  is_deleted BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  icon TEXT NOT NULL,
  name TEXT NOT NULL,
  short_description TEXT NOT NULL,
  full_description TEXT NOT NULL,
  deliverables_json JSONB DEFAULT '[]',
  technologies_json JSONB DEFAULT '[]',
  sort_order INTEGER DEFAULT 0,
  publish_status TEXT DEFAULT 'published',
  is_deleted BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS technologies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  category TEXT DEFAULT 'Core Stack',
  description TEXT,
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  designation TEXT NOT NULL,
  department TEXT,
  bio TEXT,
  photo_url TEXT,
  skills_json JSONB DEFAULT '[]',
  is_leader BOOLEAN DEFAULT FALSE,
  reports_to UUID REFERENCES team_members(id) ON DELETE SET NULL,
  sort_order INTEGER DEFAULT 0,
  publish_status TEXT DEFAULT 'published'
);

-- 5. MEDIA, CUSTOM TEMPLATES, CUSTOM FIELDS, GLOBAL SETTINGS
CREATE TABLE IF NOT EXISTS media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  filename TEXT NOT NULL,
  url TEXT NOT NULL,
  webp_url TEXT,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER DEFAULT 0,
  folder TEXT DEFAULT 'general',
  category TEXT DEFAULT 'image',
  alt_text TEXT DEFAULT '',
  caption TEXT DEFAULT '',
  tags_json JSONB DEFAULT '[]',
  is_deleted BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS custom_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  scope TEXT NOT NULL DEFAULT 'component', -- 'page' | 'section' | 'component' | 'global'
  config_json JSONB NOT NULL,
  is_global BOOLEAN DEFAULT FALSE,
  version INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS custom_field_definitions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT NOT NULL, -- 'product' | 'project' | 'service' | 'page'
  field_key TEXT NOT NULL,
  label TEXT NOT NULL,
  field_type TEXT NOT NULL,
  description TEXT,
  placeholder TEXT,
  default_value JSONB,
  required BOOLEAN DEFAULT FALSE,
  validation_json JSONB DEFAULT '{}',
  sort_order INTEGER DEFAULT 0,
  UNIQUE(entity_type, field_key)
);

CREATE TABLE IF NOT EXISTS custom_field_values (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  definition_id UUID NOT NULL REFERENCES custom_field_definitions(id) ON DELETE CASCADE,
  entity_id TEXT NOT NULL,
  value_json JSONB,
  UNIQUE(definition_id, entity_id)
);

CREATE TABLE IF NOT EXISTS system_settings (
  key TEXT PRIMARY KEY,
  value_json JSONB NOT NULL,
  draft_json JSONB,
  content_hash TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. ENQUIRIES, CRM, ANALYTICS, AUDIT LOGS
CREATE TABLE IF NOT EXISTS enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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
  assigned_to UUID REFERENCES admin_users(id),
  email_status TEXT DEFAULT 'pending',
  email_error TEXT,
  whatsapp_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS lead_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id UUID NOT NULL REFERENCES enquiries(id) ON DELETE CASCADE,
  author_id UUID REFERENCES admin_users(id),
  note TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  path TEXT NOT NULL,
  entity_slug TEXT,
  device_category TEXT,
  referrer TEXT,
  metadata_json JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES admin_users(id),
  actor_email TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  prev_revision TEXT,
  new_revision TEXT,
  details_json JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. ROW-LEVEL SECURITY (RLS)
ALTER TABLE pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE page_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Public read only for published, non-deleted content
CREATE POLICY "Public read published pages" ON pages FOR SELECT USING (status = 'published' AND is_deleted = FALSE);
CREATE POLICY "Public read published products" ON products FOR SELECT USING (status = 'published' AND is_deleted = FALSE);
CREATE POLICY "Public read published projects" ON projects FOR SELECT USING (publish_status = 'published' AND is_deleted = FALSE);
CREATE POLICY "Public read published services" ON services FOR SELECT USING (publish_status = 'published' AND is_deleted = FALSE);

-- Public can insert enquiries (validated via Edge Function/API), never select enquiries or audit logs
CREATE POLICY "Public insert enquiries" ON enquiries FOR INSERT WITH CHECK (TRUE);
