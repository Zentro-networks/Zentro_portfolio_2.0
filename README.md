# ZENTRO NETWORKS 2.0

**Tagline:** Connect. Create. Conquer.  
**Ecosystem:** Public Portfolio 2.0 (PWA + 3D) & Enterprise Admin Control Centre (No-Code Visual Builder + 3-Device Publishing Gate)

---

## Repository Structure

```text
zentro-networks-2.0/
  apps/
    api/          # Node.js + Express + TypeScript API, SQLite/Postgres layer, RBAC Auth, Publishing Gate (port 4000)
    public/       # Public Portfolio 2.0 + Vite PWA + Three.js/R3F + Shared Renderer (port 5173)
    admin/        # Admin Control Centre + Visual Builder + Studios + 3-Device Preview (port 5174)
  packages/
    schemas/      # Zod validation schemas & domain types
    templates/    # 25-category / 148-variation component template library
    renderer/     # Shared safe JSON-AST renderer (used by Public & Admin Preview)
    three-d/      # Three.js / R3F 3D Network Hero & Device Mockups with WebGL/reduced-motion fallbacks
    ui/           # Design tokens, Tailwind preset, Official ZENTRO Logo system
    utilities/    # Safe URL validation, HTML sanitizer, slug/hash helpers
  supabase/
    migrations/   # PostgreSQL + Row-Level Security (RLS) schema for Supabase deployment
  scripts/        # Asset optimization (WebP + favicons + PWA icons)
  docs/           # Implementation Plan, RTM, Progress Tracker
  tests/          # Vitest unit tests + Playwright E2E tests
  reference/      # Untouched baseline source, 50 Stitch prototypes, 5 official ZENTRO logos
```

---

## Quick Start (Local Development)

1. **Install dependencies:**
   ```bash
   npm install --legacy-peer-deps
   ```
2. **Configure environment:**
   Copy `.env.example` to `.env` (in `apps/api/` or root) and customize secrets before production use.
3. **Seed database & create 4 RBAC admin accounts:**
   ```bash
   npm run seed
   ```
4. **Start all services simultaneously (API + Public + Admin):**
   ```bash
   npm run dev
   ```
   - Public Portfolio: `http://localhost:5173`
   - Admin Control Centre: `http://localhost:5174`
   - Backend API: `http://localhost:4000`

---

## Testing & Verification

```bash
npm run typecheck    # TypeScript check across api, public, admin
npm test             # Vitest unit tests
npm run test:e2e     # Playwright end-to-end verification (with dev servers running)
npm run build        # Production builds for api, public, and admin
```

---

## Production Deployment (Vercel + Supabase)

1. Apply `supabase/migrations/0001_initial_schema.sql` to your Supabase PostgreSQL project.
2. Deploy `apps/public` and `apps/admin` as separate Vercel projects (each has its own `vercel.json` with SPA rewrites and security headers; `apps/admin` includes `X-Robots-Tag: noindex, nofollow`).
3. Set `RESEND_API_KEY`, `CONTACT_EMAIL_TO`, `CONTACT_EMAIL_FROM`, `WHATSAPP_NUMBERS`, and `SUPABASE_SERVICE_ROLE_KEY` exclusively in server-side environment variables.
