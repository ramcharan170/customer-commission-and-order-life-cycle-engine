# Backend System Roadmap — Custom Hand-Painted Clothing

This roadmap covers every component, database table, workflow state, API endpoint, and build phase for the backend system. It is designed for a **part-time solo artist** (who works full-time as a software employee and paints from their room) running a **custom hand-painted clothing commission business**.

---

## 1. Core Business & Operational Rules

1. **Custom Commissions Only:** Customers request bespoke hand-painted art on **their own clothing**.
2. **Customer & Artist Accounts (with Email Verification):**
   * **Customers** register/log in (with email verification) to submit requests, track all their orders, add courier tracking, and view finished output photos.
   * **Artist** logs in via a dedicated Artist Login to manage quotes, payments, availability, and orders.
3. **Inbound Garment Shipping:** Once a quote is approved and the deposit is paid, the customer **posts/ships** their garment to the artist's shipping address (and submits their courier tracking number in the portal).
4. **Flexible Artist-Paced Timelines:** No rigid/automated deadline pressure. The artist sets a flexible estimated turnaround window (e.g., *"3–5 weeks after garment arrives"*) and can update it anytime.
5. **Optional Draft Sketch Approval:**
   * **Default Path:** The artist reviews and approves the customer's reference image upfront and starts sketching/painting directly—no waiting on customer approval.
   * **Optional Path:** *Only if* the artist wants feedback on a complex design, they can upload a draft image and wait for customer approval.
6. **Stage-Based Email Notifications:** Automated emails are sent at key milestones (email verification on signup, quote sent, optional draft uploaded, **finished output photos uploaded**, and ready for handover).
7. **Split-Payment Ledger:**
   * **Deposit:** Paid after quote approval (before work starts).
   * **Final Balance:** Paid when painting is complete and finished output photos are shared, before local pickup or local delivery.
8. **Local Handover (Outbound):** Finished garments are returned via **local pickup or local delivery only** (e.g., weekend/evening slots suited for a part-time schedule).
9. **Booking Cap & Availability Control:** The artist can cap active commissions (e.g., max 4 active pieces) or flip a **"Pause New Requests"** switch during busy workweeks. When paused or full, new visitors can join a **Waitlist**.
10. **Milestone-Unlocked Reputation Stats:** While the business is new, order counts stay hidden. Once completed orders reach a configurable threshold (e.g., `15+` or `25+`), the backend automatically unlocks public stats & business reputation details.

---

## 2. Order Lifecycle (State Machine)

Every commission request moves through a controlled set of statuses so nothing is skipped:

```text
SUBMITTED
  ├──▶ DECLINED (Artist declines, e.g., unsuitable fabric)
  └──▶ QUOTED (Artist approves request & sends price, deposit, & flexible estimate) [Email sent]
        ├──▶ CANCELLED (Customer declines or quote expires)
        └──▶ DEPOSIT_PAID (Deposit verified; artist shipping address unlocked)
              └──▶ GARMENT_IN_TRANSIT (Customer submitted inbound courier tracking)
                    └──▶ GARMENT_RECEIVED (Artist received & inspected garment)
                          ├──▶ PAINTING_IN_PROGRESS (Default: artist starts directly)
                          └──▶ DRAFT_SENT (Optional: artist uploads draft sketch) [Email sent]
                                ├──▶ REVISION_REQUESTED (Customer asks for tweaks) ──▶ DRAFT_SENT
                                └──▶ DRAFT_APPROVED ──▶ PAINTING_IN_PROGRESS
                                      │
                                      ▼
                          FINISHED_OUTPUT_UPLOADED (Artist uploads final photos) [Email sent]
                                └──▶ READY_FOR_HANDOVER (Final balance paid; pickup/delivery scheduled) [Email sent]
                                      └──▶ COMPLETED (Handed over; increments reputation counter)
```

---

## 3. Database Schema Design (Supabase PostgreSQL + Prisma)

### `User` (Handles both Customer & Artist accounts)
* `id` (UUID, PK)
* `email` (String, Unique)
* `passwordHash` (String — hashed with `bcrypt`)
* `name` (String)
* `phone` (String, nullable)
* `role` (Enum: `CUSTOMER | ARTIST`)
* `isEmailVerified` (Boolean, default `false`)
* `emailVerifyToken` (String, nullable)
* `createdAt` (DateTime)

### `BookingSettings` (Single-row configuration table)
Controls artist availability, shipping info, and reputation milestones without redeploying code.
* `id` (Int, PK, default `1`)
* `isAcceptingRequests` (Boolean — manual open/pause toggle)
* `maxActiveOrders` (Int — e.g., `4`)
* `reputationThreshold` (Int — e.g., `15` completed orders before public stats unlock)
* `returnShippingAddress` (String — shown **only** after deposit is paid)
* `shippingInstructions` (String — packing/care tips for mailing garments)
* `defaultTurnaroundNote` (String — e.g., *"3–5 weeks (part-time weekend painting)"*)
* `updatedAt` (DateTime)

### `CommissionRequest`
The central table for every customer order.
* `id` (UUID, PK)
* `orderCode` (String, Unique — human-readable, e.g., `ART-2026-001`)
* `customerId` (FK → `User`)
* `status` (Enum — from the State Machine above)
* **Garment & Art Info:** `garmentType` (e.g., Denim Jacket, Hoodie, Sneakers), `garmentColor`, `garmentSize`, `fabricType`, `artPlacement` (Back, Chest, Sleeves, etc.), `artDescription`, `linkedPortfolioId` (optional FK to `PortfolioItem`)
* **Quote & Pricing:** `quotedTotal` (Decimal, nullable), `depositAmount` (Decimal, nullable), `balanceAmount` (Decimal, nullable), `estimatedTurnaround` (String, nullable), `artistQuoteNotes` (String, nullable)
* **Inbound Shipping (Customer → Artist):** `inboundCourier`, `inboundTrackingNumber`, `garmentConditionNotes` (logged on arrival)
* **Outbound Handover (Artist → Customer):** `handoverMethod` (`LOCAL_PICKUP | LOCAL_DELIVERY`), `handoverSlot` (String, e.g., *"Saturday 4–6 PM"*), `deliveryAddress` (nullable)
* `createdAt`, `updatedAt`, `completedAt`

### `RequestAttachment`
Stores all images tied to a request (customer references, garment photos, intake inspection photos, finished output photos).
* `id` (UUID, PK)
* `requestId` (FK → `CommissionRequest`)
* `type` (Enum: `REFERENCE_ART | CUSTOMER_GARMENT | INTAKE_INSPECTION | FINISHED_OUTPUT`)
* `imageUrl` (String — Supabase Storage URL)
* `caption` (String, nullable)
* `uploadedAt` (DateTime)

### `DraftSketch` (Optional)
Tracks optional draft sketches if the artist chooses to ask for customer feedback.
* `id` (UUID, PK)
* `requestId` (FK → `CommissionRequest`)
* `version` (Int — `1`, `2`, etc.)
* `imageUrl` (String — Supabase Storage URL)
* `artistNotes` (String, nullable)
* `decision` (Enum: `PENDING | APPROVED | REVISION_REQUESTED`)
* `customerFeedback` (String, nullable)
* `createdAt`, `respondedAt`

### `PaymentRecord`
Tracks the two-stage payment flow (Deposit + Final Balance).
* `id` (UUID, PK)
* `requestId` (FK → `CommissionRequest`)
* `stage` (Enum: `DEPOSIT | FINAL_BALANCE`)
* `amount` (Decimal)
* `method` (String — e.g., `UPI`, `BANK_TRANSFER`, `STRIPE`, `CASH`)
* `referenceId` (String, nullable — transaction/UTR number)
* `status` (Enum: `PENDING | VERIFIED`)
* `paidAt` (DateTime, nullable)
* `verifiedAt` (DateTime, nullable)

### `StatusHistory`
Full chronological audit log for every request.
* `id` (UUID, PK)
* `requestId` (FK → `CommissionRequest`)
* `fromStatus` (String, nullable)
* `toStatus` (String)
* `actor` (Enum: `ARTIST | CUSTOMER | SYSTEM`)
* `publicNote` (String, nullable — visible to customer)
* `internalNote` (String, nullable — visible **only** to artist)
* `createdAt` (DateTime)

### `WaitlistEntry`
Captures interested customers when bookings are paused or at capacity.
* `id` (UUID, PK)
* `name` (String)
* `email` (String)
* `ideaSummary` (String, nullable)
* `isNotified` (Boolean, default `false`)
* `createdAt` (DateTime)

### `PortfolioItem`
Manages the filterable public gallery of past hand-painted pieces.
* `id` (UUID, PK)
* `title` (String)
* `description` (String)
* `garmentType` (String — e.g., `Denim Jacket`, `Tee`, `Sneakers`)
* `styleTags` (String[] — e.g., `["streetwear", "anime", "abstract"]`)
* `imageUrl` (String — Supabase Storage URL)
* `isFeatured` (Boolean)
* `isVisible` (Boolean)
* `createdAt` (DateTime)

---

## 4. API Endpoints Blueprint

### A. Authentication Endpoints
* `POST /api/auth/register` — Customer signup; sends verification email.
* `GET /api/auth/verify-email?token=...` — Verifies customer email address.
* `POST /api/auth/login` — Customer login (returns JWT with `CUSTOMER` role).
* `POST /api/admin/login` — Artist login (returns JWT with `ARTIST` role).

### B. Public Endpoints (No Login Required)
* `GET /api/booking/status` — Returns whether artist is open or in waitlist mode, active slot availability, and **milestone reputation stats** (only populated once `completedOrders >= reputationThreshold`).
* `GET /api/portfolio` — Lists visible portfolio items with optional filters (`?garmentType=Denim&tag=streetwear`).
* `POST /api/waitlist` — Adds a visitor to the waitlist when bookings are paused/full.

### C. Customer Portal Endpoints (Protected by Customer JWT)
* `POST /api/requests` — Submits a new commission request (with `multipart/form-data` image uploads). Rejects or redirects to waitlist if closed/full.
* `GET /api/requests/my` — Lists all commission requests belonging to the logged-in customer.
* `GET /api/requests/:id` — Returns sanitized order details (never exposes `internalNote`), current status, timeline, optional drafts, finished output photos, payment status, and (once `DEPOSIT_PAID`) the artist's shipping address.
* `POST /api/requests/:id/shipping` — Customer submits inbound courier name & tracking number.
* `POST /api/requests/:id/drafts/:draftId/respond` — *(Optional flow)* Customer approves draft (`APPROVED`) or requests changes (`REVISION_REQUESTED` with feedback).
* `POST /api/requests/:id/handover` — Customer selects `LOCAL_PICKUP` or `LOCAL_DELIVERY` and preferred weekend/evening slot.

### D. Artist Admin Endpoints (Protected by Artist JWT)
* `GET /api/admin/requests` — Lists all requests with filters (`?status=...`, `?search=...`).
* `GET /api/admin/requests/:id` — Full request details including internal artist notes and payment records.
* `PATCH /api/admin/requests/:id/quote` — Approves request and sends quote price, deposit, balance, and flexible turnaround estimate (`SUBMITTED → QUOTED` + email notification).
* `PATCH /api/admin/requests/:id/status` — Advances order status (validated against allowed state transitions) and adds public/internal notes.
* `POST /api/admin/requests/:id/payments` — Logs or verifies `DEPOSIT` or `FINAL_BALANCE` payment.
* `POST /api/admin/requests/:id/intake` — Marks garment received, logs condition notes, and uploads intake inspection photo.
* `POST /api/admin/requests/:id/drafts` — *(Optional)* Uploads a draft sketch & notes (`→ DRAFT_SENT` + email notification).
* `POST /api/admin/requests/:id/finished` — Uploads final finished output photos (`→ FINISHED_OUTPUT_UPLOADED` + email notification).
* `PATCH /api/admin/settings` — Updates capacity limit, open/pause toggle, reputation threshold, and shipping address.
* `GET /api/admin/waitlist` — Views and manages waitlist entries.
* `POST /api/admin/portfolio` / `PATCH /api/admin/portfolio/:id` / `DELETE /api/admin/portfolio/:id` — Manages portfolio gallery items.

---

## 5. Step-by-Step Build Phases (Learn as You Build)

### Phase 1: Project Initialization & Supabase Setup
* Initialize Node.js project (`npm init`), set up folder structure (`src/routes`, `src/controllers`, `src/services`, `src/middleware`, `src/utils`), and configure `.env`.
* Create a Supabase project, grab `DATABASE_URL`, and create a `garment-art-media` Storage bucket.

### Phase 2: Database Modeling with Prisma
* Write `prisma/schema.prisma` with all 9 models and enums.
* Run `npx prisma migrate dev` to create the tables in Supabase PostgreSQL.
* Seed the initial `ARTIST` user and `BookingSettings` row.

### Phase 3: Express Server, Dual-Role Auth & Email Verification
* Build the Express app with `cors`, `helmet`, JSON parsing, and a centralized error handler.
* Implement customer registration + email verification (`Nodemailer`), customer login, and artist admin login (`bcrypt` + `jsonwebtoken`).
* Implement `GET /api/booking/status` (capacity check + milestone-unlocked stats) and `PATCH /api/admin/settings`.

### Phase 4: File Uploads, Waitlist & Portfolio APIs
* Configure `multer` (memory storage + file size/type validation) and a reusable Supabase Storage upload helper.
* Build `POST /api/requests`, `POST /api/waitlist`, and `GET /api/portfolio` with `Zod` input validation.

### Phase 5: Customer Portal APIs
* Build `GET /api/requests/my` and `GET /api/requests/:id` (enforcing ownership check so customers only see their own orders, and hiding `returnShippingAddress` until `DEPOSIT_PAID`).
* Build inbound courier submission, optional draft approval/revision endpoint, and local handover selection.

### Phase 6: Artist Admin Workflow, State Machine & Stage Emails
* Build a strict `canTransition(fromStatus, toStatus)` validator.
* Implement quoting, payment verification, garment intake logging, optional draft uploading, finished output photo uploading, stage-based email notifications, and portfolio CRUD.

### Phase 7: Testing, Polish & Cloud Deployment
* Test every endpoint and edge case using Thunder Client / Postman.
* Deploy backend API to Render/Railway connected to Supabase.
