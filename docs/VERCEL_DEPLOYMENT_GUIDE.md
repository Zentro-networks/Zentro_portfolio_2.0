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

## Step 1 — Persistent Storage & Database (Supabase)

In your Supabase project dashboard → **Storage**:
1. Create a **Public** bucket named `zentro-media` (stores all Admin-uploaded images & Demo Theatre videos permanently).
2. Create a **Private** bucket named `zentro-db` (stores persistent SQLite snapshots hydrated on Vercel cold start and synced after writes).
3. Copy your `Project URL` (`SUPABASE_URL`) and `service_role` key (`SUPABASE_SERVICE_ROLE_KEY`) from **Project Settings → API** (server-side only, never expose to `apps/public` or `apps/admin`).
4. *(Optional PostgreSQL Migration)*: `supabase/migrations/0001_initial_schema.sql` is also included if you connect external PostgreSQL tooling.

---

## Step 2 — Project 1: `zentro-portfolio-api`

- **Project Name:** `zentro-portfolio-api`
- **Framework Preset:** Other (Express Serverless via `apps/api/api/index.ts` & `apps/api/vercel.json`)
- **Root Directory:** `apps/api`
- **Node.js Version:** `22.x` (configured in `package.json` `engines`)
- **Install Command:** `npm install --include=dev --prefix ../..`
- **Build Command:** `npm run build`
- **Output Directory:** *(Leave empty — serverless function `api/index.ts`)*

**Environment Variables (`zentro-portfolio-api`):**
- `NODE_ENV` = `production`
- `JWT_SECRET` = *(strong random 64-char secret)*
- `PUBLIC_APP_URL` = `https://zentro-portfolio-public.vercel.app` *(or your custom public domain)*
- `ADMIN_APP_URL` = `https://zentro-portfolio-admin.vercel.app` *(or your custom admin domain)*
- `ALLOWED_ORIGINS` = `https://zentro-portfolio-public.vercel.app,https://zentro-portfolio-admin.vercel.app`
- `SUPABASE_URL` = `https://<your-project>.supabase.co`
- `SUPABASE_SERVICE_ROLE_KEY` = `<your-supabase-service-role-key>`
- `SUPABASE_MEDIA_BUCKET` = `zentro-media`
- `SUPABASE_DB_BUCKET` = `zentro-db`
- `CONTACT_EMAIL_TO` = `zentronetworks@gmail.com`
- `CONTACT_EMAIL_FROM` = `Zentro Networks <onboarding@resend.dev>`
- `RESEND_API_KEY` = *(your Resend API key, if using transactional email)*
- `WHATSAPP_NUMBERS` = `916381337271`
- `CRON_SECRET` = *(strong random secret)*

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
