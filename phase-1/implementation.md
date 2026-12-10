# Phase 1 — Simple Implementation Plan

## What Phase 1 Does
Phase 1 sets up the **starting skeleton** of our backend server so we have a working foundation before adding the database tables, user accounts, and order features in later phases.

---

## What Was Built (In Plain English)

1. **Project Setup (`backend/package.json`)**
   * Created the Node.js project and added the core tools we need (like Express for handling web requests, and Supabase/Prisma tools for the database later).
   * Added two simple commands:
     * `npm run dev` — starts the server for local work and automatically restarts it when you save a file.
     * `npm start` — starts the server normally.

2. **Safe Secret Handling (`backend/.gitignore` & `backend/.env.example`)**
   * `.gitignore` makes sure passwords, secret keys, and installed packages (`node_modules`) are **never** uploaded to GitHub.
   * `.env.example` is a blank template showing what keys you will fill in later (such as your Supabase URL and database password) in a private `.env` file.

3. **Database & Image Storage Connectors (`backend/src/config/`)**
   * `prisma.js` — prepares the database connection helper we will use in Phase 2.
   * `supabase.js` — prepares the image storage connection helper for garment photos. If you haven't added your Supabase keys yet, it simply prints a reminder instead of crashing.

4. **Clean Error Responses (`backend/src/middleware/errorHandler.js`)**
   * If someone visits a link that doesn't exist, or if something goes wrong, the server sends back a clean, readable JSON message instead of a messy error page.

5. **The Web Server (`backend/src/app.js` & `backend/src/server.js`)**
   * Sets up basic security and lets our future frontend website talk to this backend.
   * Adds one test endpoint: **`GET /api/health`** — when you open it, the server replies `"status": "ok"` to prove everything is running.

---

## How to Run It Yourself

1. Open a terminal inside the `backend` folder.
2. Run `npm run dev`.
3. Open `http://localhost:5000/api/health` in your browser (or Postman/Thunder Client) to see the `"status": "ok"` response.
