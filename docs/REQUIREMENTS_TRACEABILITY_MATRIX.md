# ZENTRO NETWORKS 2.0 — Requirements Traceability Matrix (RTM)

| Req ID | Section / Requirement | Target Package / App | DB Entities | Status |
|---|---|---|---|---|
| REQ-01 | Source audit & untouched baseline preservation | `reference/`, `docs/` | — | Implemented and verified |
| REQ-02 | Two independent deployable apps (Public & Admin) | `apps/public`, `apps/admin`, `vercel.json` | — | Pending |
| REQ-03 | Normalized DB schema + migrations + idempotent seed | `supabase/migrations/`, `apps/api/src/db/` | All 30+ tables | Pending |
| REQ-04 | Preserve original company, 8 services, 10 tech, 7 projects | `apps/api/src/db/seed.ts` | `company_info`, `services`, `technologies`, `projects` | Pending |
| REQ-05 | Preserve BUILDMART (3 roles, 8 modules) & FITNESS (4 roles, 10 modules) | `apps/api/src/db/seed.ts` | `products`, `product_roles`, `product_modules`, `product_workflows` | Pending |
| REQ-06 | Preserve 68 original assets + 5 official ZENTRO logos + derivatives | `scripts/optimize-assets.mjs`, `packages/ui` | `media_assets`, `brand_settings` | Pending |
| REQ-07 | Stitch Design System tokens (Manrope, Fira Code, Obsidian-Teal/Sage) | `packages/ui/src/tokens.css` | `brand_settings` | Pending |
| REQ-08 | Public routes + dynamic custom pages + slug conflict protection + redirects | `apps/public/src/App.tsx` | `pages`, `seo_settings` | Pending |
| REQ-09 | 7-Mode Product Demonstration Theatre + Theatre Admin Studio | `apps/public`, `apps/admin`, `apps/api` | `product_demonstrations`, `demo_chapters`, `demo_hotspots`, `guided_walkthroughs` | Pending |
| REQ-10 | 3D Network Hero, Ecosystem & Device Mockups with WebGL/reduced-motion fallback | `packages/three-d` | — | Pending |
| REQ-11 | Invite-only Admin Auth, MFA, RBAC (Super Admin, Editor, Publisher, Lead Manager) | `apps/api`, `apps/admin` | `admin_users`, `roles`, `permissions`, `audit_logs` | Pending |
| REQ-12 | 3-Panel No-Code Visual Website Builder + 8-Step Page Wizard | `apps/admin`, `packages/renderer` | `pages`, `page_revisions`, `sections`, `component_instances` | Pending |
| REQ-13 | 25-Category / 148-Variation Component Template Library | `packages/templates`, `apps/admin` | `component_templates`, `custom_templates` | Pending |
| REQ-14 | Advanced Studios (Flowchart, Card, Animation, 3D, Custom Template Designer) | `apps/admin`, `packages/renderer` | `custom_templates`, `global_components` | Pending |
| REQ-15 | Product (19-Stage) & Project Management + Custom Fields (20 types) | `apps/admin`, `packages/schemas` | `custom_field_definitions`, `custom_field_values` | Pending |
| REQ-16 | Media DAM + Advanced Logo Management Studio | `apps/admin`, `apps/api` | `media_assets`, `media_usage` | Pending |
| REQ-17 | Actual 3-Device Preview Studio & Backend-Enforced Publishing Gate | `apps/admin`, `apps/api`, `packages/renderer` | `publishing_reviews`, `publishing_jobs`, `content_revisions` | Pending |
| REQ-18 | PWA (Manifest, SW, Offline, Install Prompt on all public routes) & Admin PWA Manager | `apps/public`, `apps/admin` | `pwa_settings` | Pending |
| REQ-19 | Contact Enquiry Persistence (Resend + WhatsApp + DB) + CRM + Demo Requests + Analytics | `apps/api`, `apps/public`, `apps/admin` | `enquiries`, `demo_requests`, `lead_notes`, `analytics_events` | Pending |
| REQ-20 | Automated Tests (Vitest + Playwright) + Live Browser Verification + Running Servers | `tests/`, `apps/*` | — | Pending |
