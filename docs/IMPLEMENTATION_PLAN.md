# ZENTRO NETWORKS 2.0 — Master Implementation Plan

**Company:** ZENTRO NETWORKS (`Connect. Create. Conquer.`)  
**Scope:** Public Portfolio 2.0 (PWA) + Enterprise Admin Control Centre & No-Code Visual Website Builder + Backend API & Database

---

## 1. Source Audit Summary

### 1.1 Baseline Source (`reference/baseline-source/Zentro_Networks_Portfolio-main`)
- **Stack:** React 19.3, React Router 7.18, Framer Motion, Lucide React, Tailwind CSS 3.4, Vite 8.3, Vercel Serverless (`api/contact.js` with Resend + WhatsApp Click-to-Chat).
- **Routes:** `/`, `/about`, `/services`, `/products`, `/products/:slug`, `/projects`, `/projects/:slug`, `/expertise`, `/team` (redirect to `/expertise`), `/contact`, `*` (404).
- **Content Preserved:**
  - Contact: `zentronetworks@gmail.com`, `+91 63813 37271`, WhatsApp `+916381337271`, `Tamil Nadu, India`.
  - 8 Services: Custom Software Development, Website Development, Mobile Application Development, UI/UX Design, Cloud Solutions, IT Consulting, Software Maintenance and Support, Digital Transformation.
  - 10 Technologies: React, Java, Python, JavaScript, Node.js, MongoDB, SQL, AWS, Git, Docker.
  - 7 Projects: Building Enterprise Website, Forge Fitness, Pearl Dental Studio, School ERP, Servora, Departmental Store Management, Attendance & Timetable Management (`#deployment-url-pending`).
  - 2 Flagship Products:
    - `ZENTRO BUILDMART`: 3 roles (Super Admin, Store Owner, Guest Customer), 8 exact modules, 6-step workflow, live URL `https://zentro-buildmart-five.vercel.app/`, showroom URL `https://zentro-buildmart-five.vercel.app/store/zentro-buildmart-showroom`.
    - `ZENTRO FITNESS`: 4 roles (Gym Admin, Personal Trainer, Gym Member, ZENTRO HQ), 10 exact modules, live URL `https://zentro-fitness.vercel.app/`, demo/register URL `https://zentro-fitness.vercel.app/app/#/register/gym`.
  - 68 Public Assets: `logo-dark.png`, `logo-light.png`, `mark.png`, `products/*`, `projects/*`.

### 1.2 Official Brand Logos (`reference/official-logos`)
- `zentro_logo_1.png` (1600x492): Dark-bg horizontal wordmark (desktop/tablet dark nav, dark footer, admin sidebar).
- `zentro_logo_2.png` (1600x1513): Dark-bg rounded-square `Z` emblem (PWA icon, Apple Touch Icon, favicon, collapsed sidebar).
- `zentro_logo_3.png` (1600x459): Light-bg monochrome horizontal wordmark (light nav, light admin header, email templates).
- `zentro_logo_4.png` (1600x541): Dark-bg cyan pill-framed wordmark (PWA install prompt badge, dark hero badges).
- `zentro_logo_5.png` (1600x1280): Dark-bg stacked metallic `Z` emblem + wordmark (homepage hero, splash/loading screen, admin login/MFA, 404/offline).

### 1.3 Stitch Design System & 50 Prototypes (`reference/stitch-designs`)
- **Colors:** Primary `#087F7B`, Accent `#00A99D`, Deep `#040C0D`, Dark `#071415`, Light `#F4F7F3` / `#F4F6F3`, Text `#172524`, Muted `#778581`, plus semantic success/warning/error/info/status tokens.
- **Typography:** `Manrope` (display/headings/body) + `Fira Code` (slugs, versions, tabular telemetry).
- **50 Prototypes:** Cover all public routes, 7-mode Demonstration Theatre, Admin Dashboard, 3-panel No-Code Visual Builder, 8-step Page Wizard, 19-stage Product Wizard, 25-category (148+ variations) Template Library, Flowchart Builder, Card/Animation/3D/Template Studios, 3-Device Preview & Publishing Gate, CRM/Analytics, Media DAM, Security/RBAC/Audit, PWA Manager, and Tablet/Mobile responsive workspaces.

---

## 2. Monorepo & Deployment Architecture

```text
zentro-networks-2.0/
  apps/
    api/          # Node.js + Express + TypeScript API, Auth, RBAC, Publishing Gate, Media, Enquiries (port 4000)
    public/       # Public Portfolio 2.0 + Vite PWA + R3F 3D + Shared Renderer (port 5173)
    admin/        # Admin Control Centre + Visual Builder + Studios + Preview Gate (port 5174)
  packages/
    schemas/      # Zod validation schemas & shared TypeScript domain types
    templates/    # 25-category / 148-variation intelligent component template registry
    renderer/     # Shared safe JSON-AST component & section renderer
    three-d/      # Three.js / React Three Fiber 3D Hero, Ecosystem & Device Mockups + fallbacks
    ui/           # Design tokens, Tailwind preset, Official Logo system, UI primitives
    utilities/    # Sanitizers, safe URL validation, slug/format helpers
  supabase/
    migrations/   # Complete PostgreSQL + RLS migrations for Supabase deployment
    seed/         # Idempotent SQL seed script
  scripts/        # Asset optimization (WebP/favicons/PWA icons), DB seed, admin bootstrap
  docs/           # Implementation Plan, RTM, Progress Tracker, Handover & Bootstrap guides
  tests/          # Vitest unit/integration tests + Playwright E2E tests
  reference/      # Untouched baseline source, Stitch prototypes, and 5 official 4K/HD logos
```

---

## 3. Execution Phases

1. **Phase 1 — Foundation & Assets:** Initialize npm workspace, shared `packages/ui`, `packages/schemas`, `packages/utilities`, optimize 5 official logos & 68 baseline images into WebP + PWA/favicon derivatives.
2. **Phase 2 — Backend & Database:** Build `apps/api` with `node:sqlite` local runtime + `supabase/migrations/` PostgreSQL/RLS schema, seed all original ZENTRO content, create 4 RBAC admin accounts (Super Admin, Editor, Publisher, Lead Manager), implement JWT auth, MFA, audit logs, and 3-device publishing state machine.
3. **Phase 3 — Shared Renderer & 148-Variation Template Library:** Build `packages/templates` (25 categories, 148 configurable variations) and `packages/renderer` (safe JSON-AST rendering for both Public and Admin).
4. **Phase 4 — 3D & Animations:** Build `packages/three-d` (3D Network Hero, Tech Ecosystem, Floating Device Mockups with WebGL/reduced-motion/mobile fallbacks) and Framer Motion presets.
5. **Phase 5 — Public Portfolio 2.0 (`apps/public`):** Implement all routes, dynamic page resolution, Product Experience Centre, ZENTRO BUILDMART & FITNESS pages, 7-mode Demonstration Theatre, Projects Experience Centre, Services, About/Expertise, Contact (Resend + WhatsApp + DB persistence), Legal/Offline/404, and Vite PWA + Install Prompt.
6. **Phase 6 — Admin Control Centre (`apps/admin`):** Implement Auth/MFA, Dashboard, 3-panel Visual Website Builder, 8-step Page Wizard, Product Management & 19-stage Wizard, Project Management, Component Template Library, Flowchart Builder (React Flow), Card/Animation/3D/Template Studios, Demonstration Theatre Studio, Media DAM & Logo Studio, Navigation/Footer/Brand/SEO/Legal/PWA Managers, CRM/Demo Requests/Analytics, Security/RBAC/Audit/Integrations/Backup, 3-Device Preview Studio & Publishing Gate, Version History & Recycle Bin.
7. **Phase 7 — Verification & Live Execution:** Run typecheck, unit/integration tests, Playwright E2E tests across critical workflows, production builds for both apps, start both dev servers + API simultaneously, and verify in live browser.
