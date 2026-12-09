# Phase 1 — Validation & Verification

## Automated / Local Checks

1. **Dependency Installation**
   * Verify `npm install` completed cleanly with `express`, `cors`, `helmet`, `dotenv`, `@supabase/supabase-js`, `@prisma/client`, and `prisma` in `backend/package.json`.

2. **Server Boot & Health Check (`GET /api/health`)**
   * Start the Express server locally and send a request to `http://localhost:5000/api/health`.
   * **Expected Result:** HTTP `200 OK` with JSON body:
     ```json
     {
       "status": "ok",
       "service": "commission-engine-backend",
       "phase": "phase-1",
       "timestamp": "..."
     }
     ```

3. **404 Fallback Check (`GET /api/unknown`)**
   * Send a request to a non-existent route to verify `notFoundHandler` returns structured JSON (`404 Not Found`) rather than an HTML page.

---

## Manual Supabase Setup Checklist (Before Phase 2)

Before starting **Phase 2 (Database Modeling with Prisma)**, complete these steps in your Supabase dashboard:
1. Create a new project at [supabase.com](https://supabase.com).
2. Copy **Connection String (URI)** from *Project Settings → Database* into `backend/.env` as `DATABASE_URL` and `DIRECT_URL`.
3. Copy **Project URL** and **service_role key** from *Project Settings → API* into `backend/.env` as `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
4. Go to **Storage → New Bucket**, create a bucket named `garment-art-media`, and set it to **Public** (for portfolio/reference image URLs).
