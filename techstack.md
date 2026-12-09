# Tech Stack & Learning Guide

This document lists every framework, library, and cloud service used in the backend system—including **why** it was chosen and **what backend concepts** you will learn from it.

---

## 1. Core Runtime & Web Framework

| Tool | Purpose | What You Will Learn |
| :--- | :--- | :--- |
| **Node.js** | JavaScript runtime for running backend code outside the browser | Event loop, modules, environment variables (`process.env`), async/await |
| **Express.js** | Minimal, industry-standard web framework for building REST APIs | HTTP methods (`GET`, `POST`, `PATCH`, `DELETE`), routing, middleware chains, status codes |

---

## 2. Database & ORM (Supabase + Prisma)

| Tool | Purpose | What You Will Learn |
| :--- | :--- | :--- |
| **Supabase PostgreSQL** | Managed cloud relational database (Free tier) | Relational tables, primary/foreign keys, enums, cloud DB connection strings |
| **Prisma ORM** (`prisma`, `@prisma/client`) | Type-safe database toolkit that maps JS code to SQL queries | Schema modeling (`schema.prisma`), database migrations, 1-to-Many relations, transactions |

**Why Prisma?** Instead of writing raw SQL strings everywhere, Prisma lets you write clean, readable queries (e.g., `prisma.commissionRequest.findUnique(...)`) while still teaching you real relational database design.

---

## 3. File Uploads & Cloud Media Storage

| Tool | Purpose | What You Will Learn |
| :--- | :--- | :--- |
| **Multer** (`multer`) | Express middleware for handling `multipart/form-data` (image uploads) | Parsing binary file streams, file-type filtering (`.jpg`, `.png`, `.webp`), size limits |
| **Supabase Storage** (`@supabase/supabase-js`) | Cloud object storage bucket for garment photos, optional drafts, finished outputs, & portfolio images | Uploading buffers to cloud buckets, generating public/signed URLs, keeping servers stateless |

---

## 4. Authentication, Email & Security

| Tool | Purpose | What You Will Learn |
| :--- | :--- | :--- |
| **bcrypt** (`bcrypt`) | One-way password hashing for both Customer and Artist accounts | Salting & hashing passwords so plain-text passwords are never stored |
| **JSON Web Tokens** (`jsonwebtoken`) | Stateless authentication tokens for Customer and Artist routes | Token signing/verification, `Authorization: Bearer <token>` headers, role-based access control (`CUSTOMER` vs `ARTIST`) |
| **Node `crypto`** (built-in) | Generates cryptographically random tokens for email verification | Creating secure, one-time verification tokens |
| **Nodemailer** (`nodemailer`) | Sends transactional emails via SMTP (e.g., Gmail App Password while learning, or Resend/Brevo in production) | SMTP email delivery, HTML email templates, stage-based notifications (signup verification, quote, optional draft, finished output) |
| **Zod** (`zod`) | Schema validation for incoming JSON request bodies & query params | Defensive programming, rejecting malformed data cleanly with `400 Bad Request` |
| **Helmet** (`helmet`) & **CORS** (`cors`) | Security HTTP headers & Cross-Origin Resource Sharing control | Protecting APIs from common web vulnerabilities and controlling which frontend domains can call your API |

---

## 5. Developer & Testing Tools

| Tool | Purpose | What You Will Learn |
| :--- | :--- | :--- |
| **dotenv** (`dotenv`) | Loads secrets (`DATABASE_URL`, `JWT_SECRET`, Supabase & SMTP keys) from `.env` | Separating configuration from code and keeping secrets out of Git |
| **Nodemon** (`nodemon`) or `node --watch` | Automatically restarts the server when you edit code | Fast local development workflow |
| **Postman / Thunder Client** | GUI tools to send `GET`/`POST`/`PATCH` requests & file uploads | Testing APIs, inspecting JSON responses, and debugging headers/status codes |

---

## 6. Minimal Cloud Deployment Architecture

When ready to go live on a minimal/free budget:
1. **Database & Image Storage:** **Supabase** (Free tier — hosts PostgreSQL + `garment-art-media` Storage bucket).
2. **Backend API Server:** **Render** or **Railway** (connects directly to your GitHub repo and runs `npm start`).
3. **Frontend Website:** **Vercel** or **Netlify** (Free tier — to be designed and connected after the backend is complete).

---

## 7. Recommended Project Folder Structure

```text
backend/
├── prisma/
│   ├── schema.prisma        # Database tables, enums, and relations
│   └── seed.js              # Creates initial ARTIST user & BookingSettings
├── src/
│   ├── config/
│   │   ├── prisma.js        # Shared Prisma client instance
│   │   ├── supabase.js      # Supabase Storage client
│   │   └── mailer.js        # Nodemailer SMTP transporter
│   ├── middleware/
│   │   ├── auth.js          # Verifies JWT & checks role (CUSTOMER vs ARTIST)
│   │   ├── upload.js        # Multer config (image validation & size limits)
│   │   └── errorHandler.js  # Centralized error formatting
│   ├── routes/              # URL definitions (auth, booking, portfolio, requests, admin)
│   ├── controllers/         # Parses req/res and calls services
│   ├── services/            # Core business logic, state machine, & email triggers
│   ├── validators/          # Zod schemas for request validation
│   └── app.js               # Express app setup
├── .env                     # Secret keys (never committed to Git)
├── .gitignore
└── package.json
```
