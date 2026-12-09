# Phase 1 — Implementation Guide

This document explains **every file created in Phase 1**, why it exists, and how the pieces connect.

---

## 1. Project & Dependency Setup (`backend/package.json`)
* Configured `"type": "module"` so every `.js` file in `backend/` uses modern ES Modules (`import` / `export`).
* Installed runtime packages: `express`, `cors`, `helmet`, `dotenv`, `@supabase/supabase-js`, `@prisma/client`.
* Installed dev dependency: `prisma` (CLI for database migrations).
* Added scripts:
  * `"start": "node src/server.js"` — used in production.
  * `"dev": "node --watch src/server.js"` — uses Node's built-in file watcher to restart automatically when you edit code locally.

---

## 2. Secrets & Git Hygiene (`backend/.gitignore` & `backend/.env.example`)
* **`.gitignore`**: Prevents `node_modules/` (third-party packages) and `.env` (your database password, JWT secret, and Supabase keys) from ever being committed to GitHub.
* **`.env.example`**: A safe template showing which environment variables are needed. To run locally with your own Supabase project, copy `.env.example` to `.env` and fill in your credentials.

---

## 3. Configuration Clients (`backend/src/config/`)
* **`src/config/prisma.js`**: Creates and exports a single shared `PrismaClient` instance. Reusing one instance across the app prevents opening too many database connections against Supabase.
* **`src/config/supabase.js`**: Reads `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` from `process.env` and initializes the Supabase client. If credentials aren't set yet, it logs a helpful warning instead of crashing—so `/api/health` works even before Supabase is connected.

---

## 4. Middleware (`backend/src/middleware/errorHandler.js`)
* **`notFoundHandler`**: Runs if no route matched the incoming request URL. Returns a clean `404` JSON response instead of Express's default HTML error page.
* **`errorHandler`**: Express's 4-argument `(err, req, res, next)` error middleware. Any error thrown or passed via `next(err)` flows here and returns a consistent JSON error structure.

---

## 5. Express App & Server Entry (`backend/src/app.js` & `backend/src/server.js`)
* **`src/app.js`**: Kept separate from `server.js` (a best practice so we can later import `app` in automated tests without binding a port). Registers:
  1. `helmet()` for security headers.
  2. `cors(...)` so only `CLIENT_URL` (default `http://localhost:3000`) can call the API from a browser.
  3. `express.json()` to parse incoming JSON request bodies.
  4. `GET /api/health` to verify the server is up.
  5. `notFoundHandler` and `errorHandler` at the bottom.
* **`src/server.js`**: Loads `dotenv/config` first so environment variables are available everywhere, then starts `app.listen(PORT)`.
