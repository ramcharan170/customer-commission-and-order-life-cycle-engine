# Phase 1 — Requirements (Project Initialization & Supabase Setup)

## Goal
Set up the foundational Node.js + Express backend project using **ES Modules (`import`/`export`)**, install core dependencies, structure the application cleanly for future phases, and prepare the Supabase PostgreSQL & Storage configuration.

---

## Architectural Decisions Made

1. **Module System:** **ES Modules (`"type": "module"`)** — uses modern `import`/`export` syntax matching React/frontend codebases.
2. **Database & Storage:** **Prisma ORM** for Supabase PostgreSQL queries/migrations + **`@supabase/supabase-js`** for Supabase Storage image uploads.
3. **Starter Middleware:** **`helmet`** (security headers) + **`cors`** (frontend origin control) + **centralized JSON error & 404 handlers**.
4. **Dev Auto-Restart:** Node.js built-in **`node --watch`** (`npm run dev`), requiring zero extra dev dependencies.

---

## Functional & Technical Requirements

1. **Node.js Project Initialization**
   * Create `backend/package.json` with `"type": "module"`.
   * Configure `"start": "node src/server.js"` and `"dev": "node --watch src/server.js"`.

2. **Core Dependencies**
   * `express` — Web framework for REST API routing and middleware.
   * `cors` — Enables safe cross-origin requests from the future frontend.
   * `helmet` — Adds standard HTTP security headers.
   * `dotenv` — Loads environment variables from `.env`.
   * `@prisma/client` & `prisma` (dev) — ORM and migration CLI for Supabase PostgreSQL.
   * `@supabase/supabase-js` — Official SDK for Supabase Storage (image uploads in later phases).

3. **Clean Folder Architecture**
   * `src/config/` — Database (`prisma.js`) and cloud storage (`supabase.js`) client setup.
   * `src/middleware/` — Shared Express middleware (`errorHandler.js`, and later `auth.js`, `upload.js`).
   * `src/app.js` — Express app configuration, middleware registration, and routes.
   * `src/server.js` — Application entry point that loads `.env` and starts the HTTP server.

4. **Environment & Security Hygiene**
   * `.gitignore` must exclude `node_modules/`, `.env`, and log files so secrets are never pushed to GitHub.
   * `.env.example` must document all required environment variables (`PORT`, `DATABASE_URL`, `DIRECT_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET`, `JWT_SECRET`, `CLIENT_URL`).

5. **Health Check Endpoint**
   * `GET /api/health` must return HTTP `200` with JSON confirming the server is alive (`status: "ok"`, `phase: "phase-1"`).
   * Unknown routes must return a structured JSON `404` response via `notFoundHandler`.
