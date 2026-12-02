# ZENTRO NETWORKS 2.0 — Technical Handover Documentation

## 1. Architecture Overview
ZENTRO NETWORKS 2.0 is a modular TypeScript monorepo using npm workspaces with two independently deployable React/Vite SPAs sharing a unified JSON-AST rendering engine, Zod schemas, design tokens, and a Node.js/Express backend API.

- **Public Portfolio (`apps/public`):** Vite + React 19 + TypeScript + Tailwind CSS + Vite PWA + Framer Motion + Three.js/R3F (port `5173`).
- **Admin Control Centre (`apps/admin`):** Vite + React 19 + TypeScript + Tailwind CSS + `@xyflow/react` + `@dnd-kit` + Tiptap (port `5174`).
- **Backend API (`apps/api`):** Node.js + Express + TypeScript + `node:sqlite` (`apps/api/data/zentro.db`) + `multer` persistent file uploads (`apps/api/uploads/media/`) + JWT + scrypt auth (port `4000`).
- **Supabase Production Migration:** `supabase/migrations/0001_initial_schema.sql` provides the full PostgreSQL + Row-Level Security (RLS) schema.

## 2. Shared Packages
- `packages/schemas`: Zod schemas (`EnquiryPayloadSchema`, `PageContentSchema`, `ComponentInstanceSchema`, `RESERVED_PUBLIC_SLUGS`).
- `packages/templates`: 25 categories / 148 template variations (`COMPONENT_TEMPLATES`).
- `packages/renderer`: Shared `PageRenderer` & `ComponentRenderer` used identically by Public Portfolio, Visual Builder, Quick Edit, and 3-Device Preview Studio.
- `packages/three-d`: `NetworkHero3D` & `DeviceMockupFrame` with WebGL and `prefers-reduced-motion` fallbacks.
- `packages/ui`: Stitch design tokens (`tokens.css`), transparent modern scrollbars, `.zentro-interactive` highlighting, and `ZentroLogo` for all 5 official ZENTRO logos.
- `packages/utilities`: `isSafeUrl`, `sanitizeUrl`, `sanitizeRichHtml`, `slugify`, `computeContentHash`.

## 3. Key API Endpoints
- **Public:** `GET /api/public/bootstrap`, `GET /api/public/pages/:slug`, `GET /api/public/products`, `GET /api/public/projects`, `GET /api/public/search`, `POST /api/contact`, `POST /api/public/analytics`.
- **Auth:** `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`, `POST /api/auth/change-password`, `POST /api/auth/mfa/toggle`.
- **Admin (JWT + RBAC):**
  - `/api/admin/dashboard`, `/api/admin/pages`, `/api/admin/pages/:id/draft`, `/api/admin/pages/:id/revisions`
  - `/api/admin/publishing/review`, `/api/admin/publishing/publish`, `/api/admin/publishing/schedule`, `/api/admin/publishing/rollback`
  - `/api/admin/products`, `/api/admin/products/:id/modules`, `/api/admin/demonstrations`
  - `/api/admin/projects`, `/api/admin/services`, `/api/admin/technologies`, `/api/admin/settings/:key`
  - `/api/admin/media`, `/api/admin/media/upload`, `/api/admin/enquiries`, `/api/admin/enquiries/notifications`, `/api/admin/analytics`, `/api/admin/security/overview`, `/api/admin/backup/export`.

## 4. Environment Variables (`.env.example`)
- Server-only: `PORT`, `JWT_SECRET`, `PUBLIC_APP_URL`, `ADMIN_APP_URL`, `DATABASE_PATH`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `CONTACT_EMAIL_TO`, `CONTACT_EMAIL_FROM`, `WHATSAPP_NUMBERS`, `CRON_SECRET`.
- Frontend-safe: `VITE_API_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.

## 5. Commands
- `npm run seed --workspace=apps/api` — Initialize & seed DB (add `-- --force` to refresh seed copy).
- `npm run dev` — Start API (`4000`), Public (`5173`), and Admin (`5174`) concurrently.
- `npm run typecheck` — TypeScript check across all 3 apps.
- `npm test` — Vitest unit tests.
- `npx playwright test` — End-to-end browser & API verification.
- `npm run build` — Production builds for API, Public (with PWA `sw.js`), and Admin.

## 6. Known Limitations & External Configuration
- **Resend Email:** Requires `RESEND_API_KEY`, `CONTACT_EMAIL_TO`, and `CONTACT_EMAIL_FROM` in `.env`. Enquiries are always persisted in the database even when email is not configured.
- **Cloud PostgreSQL / Object Storage:** Local execution uses `node:sqlite` and `apps/api/uploads/media/`. For Vercel serverless deployment, connect Supabase PostgreSQL (`supabase/migrations/0001_initial_schema.sql`) and Supabase Storage.
- **Iframe Embedding:** External live URLs that send `X-Frame-Options: DENY` or `frame-ancestors` CSP headers automatically fall back to the configured screenshot with an **Open Live Website** button.
