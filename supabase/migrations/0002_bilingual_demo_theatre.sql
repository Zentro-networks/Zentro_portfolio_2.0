-- ZENTRO NETWORKS 2.0 — Bilingual & Chapter-Based Product Demonstration Theatre Migration
-- Safe, idempotent migration preserving existing product_demonstrations & demo_chapters data.

ALTER TABLE product_demonstrations
  ADD COLUMN IF NOT EXISTS video_sources_json TEXT DEFAULT '{}';

ALTER TABLE demo_chapters
  ADD COLUMN IF NOT EXISTS chapter_key TEXT,
  ADD COLUMN IF NOT EXISTS language TEXT DEFAULT 'en',
  ADD COLUMN IF NOT EXISTS end_seconds INTEGER,
  ADD COLUMN IF NOT EXISTS thumbnail_url TEXT,
  ADD COLUMN IF NOT EXISTS role_key TEXT,
  ADD COLUMN IF NOT EXISTS module_key TEXT;

CREATE INDEX IF NOT EXISTS idx_demo_chapters_demo_lang
  ON demo_chapters (demo_id, language, timestamp_seconds);
