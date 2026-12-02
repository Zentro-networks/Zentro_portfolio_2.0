# ZENTRO Portfolio 2.0 — Production Vercel Deployment Guide

Repository: `https://github.com/Zentro-networks/Zentro_portfolio_2.0.git` (`main`)

> Note: `reference/baseline-source` and `reference/stitch-designs` are excluded from Vercel deployments via `.vercelignore`. Never import `reference/` as a Vercel project.

---

## Deployment Order

1. **Create Supabase Buckets** (for persistent media uploads & serverless DB state)
2. **Deploy `zentro-portfolio-api`** (so you have the live `https://zentro-portfolio-api.vercel.app` URL)
3. **Deploy `zentro-portfolio-public`** (set `VITE_API_URL` to the API URL)
4. **Deploy `zentro-portfolio-admin`** (set `VITE_API_URL` to the API URL)
5. **Update `PUBLIC_APP_URL` & `ADMIN_APP_URL`** on `zentro-portfolio-api` if using custom domains, then redeploy `zentro-portfolio-api`.

---

## Step 1 — Persistent Storage & PostgreSQL Database (Supabase)

- **PostgreSQL Database (`DATABASE_URL`):** Connect `apps/api` directly to Supabase PostgreSQL (`supabase/migrations/0002_zentro_pg_schema.sql` with Row-Level Security enabled on all 30 tables). For Vercel IPv4 serverless compatibility, use the **Transaction/Session Pooler** connection string from **Supabase Dashboard → Connect → Transaction pooler** (`postgresql://postgres.<ref>:<password>@aws-*.pooler.supabase.com:6543/postgres`).
- **Storage Buckets:**
  1. `zentro-media` (**Public**): Stores logos, product images, project screenshots, and Demo Theatre videos permanently (large videos > 4MB use signed direct-to-storage uploads).
  2. `zentro-private` (**Private**): Stores confidential backups and exports accessed only via time-limited signed URLs.

---

## Step 2 — Project 1: `zentro-portfolio-api`

- **Project Name:** `zentro-portfolio-api`
- **Framework Preset:** Other *(uses `apps/api/vercel.json` `builds` with `@vercel/node` on `api/index.ts` — avoids `@vercel/static-build` / `STATIC_BUILD_NO_OUT_DIR`)*
- **Root Directory:** `apps/api`
- **Node.js Version:** `22.x` (configured in `package.json` `engines`)
- **Install Command:** `npm install --include=dev --prefix ../..`
- **Build Command:** *(Leave empty / Default — `vercel.json` `builds` invokes `@vercel/node` directly on `api/index.ts`)*
- **Output Directory:** *(Leave empty / Default)*
- **API Function Entry Point:** `apps/api/api/index.ts`
- **Routing (`apps/api/vercel.json`):** `/(.*) -> /api/index.ts` with `includeFiles` for `src/**`, `../../packages/schemas/src/**`, `../../packages/utilities/src/**`

**Environment Variables (`zentro-portfolio-api`):**
- `NODE_ENV` = `production`
- `DATABASE_URL` = *(your Supabase PostgreSQL connection string — use Transaction Pooler URL on Vercel)*
- `JWT_SECRET` = *(strong random 64-char secret)*
- `PUBLIC_APP_URL` = `https://zentro-portfolio-public.vercel.app` *(or your custom public domain)*
- `ADMIN_APP_URL` = `https://zentro-portfolio-admin.vercel.app` *(or your custom admin domain)*
- `ALLOWED_ORIGINS` = `https://zentro-portfolio-public.vercel.app,https://zentro-portfolio-admin.vercel.app`
- `SUPABASE_URL` = `https://<your-project>.supabase.co`
- `SUPABASE_SERVICE_ROLE_KEY` = `<your-supabase-service-role-key>`
- `SUPABASE_MEDIA_BUCKET` = `zentro-media`
- `SUPABASE_PRIVATE_BUCKET` = `zentro-private`
- `CONTACT_EMAIL_TO` = `zentronetworks@gmail.com`
- `CONTACT_EMAIL_FROM` = `Zentro Networks <onboarding@resend.dev>`
- `RESEND_API_KEY` = *(your Resend API key, if using transactional email)*
- `WHATSAPP_NUMBERS` = `916381337271`
- `SEED_SUPERADMIN_PASSWORD`, `SEED_EDITOR_PASSWORD`, `SEED_PUBLISHER_PASSWORD`, `SEED_LEADS_PASSWORD` *(optional for fresh DB)*

Verify after deploy: `GET https://<api-domain>/api/health` returns `"ok": true, "runtime": "vercel-serverless"`.

---

## Step 3 — Project 2: `zentro-portfolio-public`

- **Project Name:** `zentro-portfolio-public`
- **Framework Preset:** Vite
- **Root Directory:** `apps/public`
- **Node.js Version:** `22.x`
- **Install Command:** `npm install --include=dev --prefix ../..`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

**Environment Variables (`zentro-portfolio-public`):**
- `VITE_API_URL` = `https://<your-zentro-portfolio-api-domain>`

---

## Step 4 — Project 3: `zentro-portfolio-admin`

- **Project Name:** `zentro-portfolio-admin`
- **Framework Preset:** Vite
- **Root Directory:** `apps/admin`
- **Node.js Version:** `22.x`
- **Install Command:** `npm install --include=dev --prefix ../..`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

**Environment Variables (`zentro-portfolio-admin`):**
- `VITE_API_URL` = `https://<your-zentro-portfolio-api-domain>`

---

## Step 5 — Custom Domain Configuration

1. In Vercel → **Project Settings → Domains**, bind:
   - `zentronetworks.com` / `www.zentronetworks.com` → `zentro-portfolio-public`
   - `admin.zentronetworks.com` → `zentro-portfolio-admin`
   - `api.zentronetworks.com` → `zentro-portfolio-api`
2. Update `PUBLIC_APP_URL`, `ADMIN_APP_URL`, and `ALLOWED_ORIGINS` on `zentro-portfolio-api` to match your custom domains, and update `VITE_API_URL` on both frontend projects to `https://api.zentronetworks.com`, then trigger a redeploy.
