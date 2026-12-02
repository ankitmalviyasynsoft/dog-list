# Dog Breeds Registry — Dogs Web API Code Test

A full-stack **Dog Breed & Sub-Breed Management System** built with **Next.js (App Router)**, **Express.js**, **TypeScript**, and **MongoDB**.

The repository contains two completely standalone, independently runnable and deployable projects:
- [`backend/`](backend/README.md) — Express.js + TypeScript + MongoDB REST API (includes unmodified `data/dogs.json`, idempotent CLI seeder, tests, and Vercel/Render configs)
- [`frontend/`](frontend/README.md) — Next.js App Router + TypeScript + Redux Toolkit / RTK Query (`src/services/`) + Zod + React Hook Form + Tailwind CSS (OKLCH Light/Dark theme)

---

## Live Application & Evaluator Access

- **Live Backend API**: `https://api-dog-list.vercel.app` (`GET /` and `GET /api/v1/health`)
- **Live Frontend URL**: `https://<your-frontend-app>.vercel.app` *(update after deploying `frontend/`)*
- **Public GitHub Repository**: `https://github.com/<your-username>/<your-repo>` *(update with your repo URL)*

> **Note for Evaluators**: Public browsing (`/`, `/dogs`, `/dogs/[id]`) requires no login. To test creating, updating, or deleting breeds and sub-breeds on `/dashboard`, sign in at `/login` using the admin credentials created via the seed script.

---

## Features

- **Public Breed Explorer**: Home showcase with live registry KPIs, hero search, quick-explore breed chips, searchable/sortable/paginated catalog (`/dogs`), and breed detail pages (`/dogs/[id]`).
- **Admin Management Dashboard (`/dashboard`)**: Protected admin interface for creating, editing, and deleting breeds and managing individual sub-breeds with confirmation dialogs and toast feedback.
- **Persistent MongoDB Storage**: All changes persist across browser refreshes, logouts, and restarts.
- **Idempotent Data Migration**: Seeds all **79 breeds** and **65 sub-breeds** from the original unmodified `backend/data/dogs.json` using `$setOnInsert` upserts—safe to rerun without creating duplicates or wiping user edits.
- **Security Hardening**: HttpOnly JWT cookies, timing-safe double-submit CSRF protection, `bcryptjs` password hashing, role-based authorization (`admin`), Helmet headers, strict CORS allowlist, rate limiting, Zod request validation, regex escaping on search, and Pino log redaction.
- **Light & Dark Theme**: Custom OKLCH shadcn/ui design tokens with persistent Light/Dark toggle and custom themed dropdowns.

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS v4, Redux Toolkit, RTK Query (`src/services/`), Zod v4, React Hook Form, Sonner, Lucide Icons, Vitest + React Testing Library |
| **Backend** | Node.js, Express.js, TypeScript (strict), MongoDB, Mongoose, Zod, `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`, `express-rate-limit`, `cookie-parser`, `pino` / `pino-http`, Vitest + Supertest |

---

## Project Flow

### 1. System Architecture Flow

```mermaid
flowchart LR
  User["Browser (Next.js App Router)"]
  Services["Frontend API Services (src/services/baseApi, auth.service, dogs.service)"]
  Routes["Express Routes (/api/v1/auth, /api/v1/dogs)"]
  MW["Middlewares (Helmet, CORS, RateLimit, AuthN/AuthZ, CSRF, Zod)"]
  Ctrl["Controllers (HTTP Parsing & Response Envelope)"]
  Svc["Services (Normalization, Slugs, Duplicate Checks)"]
  Repo["Repositories (Lean Paginated & Atomic Queries)"]
  DB[("MongoDB / Atlas")]

  User --> Services
  Services -->|"HTTPS + Credentials Cookie + X-CSRF-Token"| Routes
  Routes --> MW --> Ctrl --> Svc --> Repo --> DB
```

### 2. User & Authentication Flow

```mermaid
sequenceDiagram
  actor Visitor
  participant FE as Frontend (Next.js)
  participant BE as Backend (Express)
  participant DB as MongoDB

  Note over Visitor,DB: Public Browsing Flow (No Login Required)
  Visitor->>FE: Visits /, /dogs, or /dogs/:id
  FE->>BE: GET /api/v1/dogs (page, limit, search, sortBy, sortOrder)
  BE->>DB: Indexed paginated query + summary aggregation
  DB-->>BE: Breeds + totalBreeds + totalSubBreeds
  BE-->>FE: 200 OK { success: true, data, meta }

  Note over Visitor,DB: Admin Authentication & Mutation Flow
  Visitor->>FE: Signs in on /login
  FE->>BE: POST /api/v1/auth/login { email, password }
  BE->>DB: Lookup user + bcrypt.compare()
  BE-->>FE: 200 OK + Set-Cookie (HttpOnly access_token + csrf_token) + { user, csrfToken }
  Note over FE: Navbar reveals Dashboard link; csrfToken cached for X-CSRF-Token header
  Visitor->>FE: Add / Edit / Delete Breed or Sub-breed on /dashboard
  FE->>BE: POST/PUT/DELETE /api/v1/dogs (Cookie + X-CSRF-Token)
  BE->>BE: requireAuth -> requireRole("admin") -> verifyCsrf -> Zod validate
  BE->>DB: Persist change in MongoDB
  DB-->>BE: Updated document
  BE-->>FE: 200/201 JSON -> RTK Query invalidates Dog tags & refreshes UI
```

### 3. Step-by-Step Application Flow
1. **Unauthenticated Visitor**:
   - Lands on `/` (`HomeShowcase`) with live breed/sub-breed counts, hero search, and top diverse breeds.
   - Header shows **Catalog**, theme toggle, and **Admin Login** (`Dashboard` is hidden until signed in).
   - Can search, sort, paginate, and view full sub-breed lists on `/dogs` and `/dogs/[id]`.
2. **Admin Sign-In (`/login`)**:
   - Submits email/password (validated with Zod + React Hook Form) to `POST /api/v1/auth/login`.
   - Backend verifies bcrypt hash, sets `access_token` (HttpOnly JWT) and `csrf_token` cookies, and returns `{ user, csrfToken }`.
   - Frontend caches `csrfToken` in `src/lib/csrf.ts` and redirects to `/dashboard`; the header now reveals **Dashboard**, the admin email badge, and **Sign out**.
3. **CRUD & Sub-Breed Management (`/dashboard` & `/dogs/[id]`)**:
   - All mutations pass through `requireAuth` (Authentication: verifies JWT) -> `requireRole("admin")` (Authorization: verifies admin role) -> `verifyCsrf` (`crypto.timingSafeEqual` comparing cookie vs. `X-CSRF-Token` header) -> Zod schema validation -> Service business rules -> Mongoose Repository.
   - RTK Query tag invalidation (`Dog`, `Auth`) automatically updates table rows, detail views, and summary counters.
   - Destructive actions (deleting a breed or sub-breed) always prompt a confirmation dialog before calling `DELETE`.

---

## How to Run Locally (Step-by-Step)

### Prerequisites
- **Node.js** `>= 20` (tested on `v24.22.1`) and **npm**
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) **or** a free **MongoDB Atlas** connection string

### Step 1: Clone the Repository
```bash
git clone https://github.com/<your-username>/<your-repo>.git
cd dog-list
```

### Step 2: Setup & Run the Backend (`backend/`)
Open **Terminal 1**:

```bash
cd backend
npm install
```

Create `backend/.env` from `backend/.env.example`:
```bash
cp .env.example .env
```

Edit `backend/.env`:
```env
NODE_ENV=development
PORT=5001
MONGODB_URI=mongodb://127.0.0.1:27017/dogs_db
JWT_SECRET=<paste-a-64-char-random-hex-secret>
JWT_EXPIRES_IN=1h
CORS_ORIGIN=http://localhost:3000,http://localhost:3001,http://localhost:3002
```

> Generate a secure local `JWT_SECRET` with:
> ```bash
> node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
> ```

**Seed the database** (imports `backend/data/dogs.json` + creates one admin user without storing credentials in `.env`):
```bash
npm run seed admin@example.com "YourStrongPassword123!"
```
*(Or run `npm run seed` without arguments to be prompted interactively in your terminal. Seeding is idempotent and safe to re-run.)*

**Start the backend dev server**:
```bash
npm run dev
```
Verify it is running at `http://localhost:5001/api/v1/health` (`200 OK`).

### Step 3: Setup & Run the Frontend (`frontend/`)
Open **Terminal 2**:

```bash
cd frontend
npm install
```

Create `frontend/.env.local` from `frontend/.env.example`:
```bash
cp .env.example .env.local
```

Verify `frontend/.env.local` points to your local backend:
```env
API_BASE_URL=http://localhost:5001
```

**Start the frontend dev server**:
```bash
npm run dev
```
*(If port `3000` is already in use on your machine, run `npm run dev -- -p 3001` or `-p 3002`.)*

### Step 4: Open in Your Browser
- **Home**: `http://localhost:3000`
- **Public Catalog**: `http://localhost:3000/dogs`
- **Admin Login**: `http://localhost:3000/login` (use the email & password from Step 2)
- **Admin Dashboard**: `http://localhost:3000/dashboard`

---

## Folder Structure

```text
dog-list/
├── backend/
│   ├── api/index.ts                  # Vercel serverless Express entrypoint
│   ├── data/dogs.json                # Original unmodified dataset (79 breeds, 65 sub-breeds)
│   ├── src/
│   │   ├── config/                   # env.ts (Zod validation), database.ts (pooled + serverless-safe)
│   │   ├── controllers/              # auth.controller.ts, dog.controller.ts
│   │   ├── middlewares/              # auth, RBAC, CSRF, rateLimit, validate, error
│   │   ├── models/                   # Dog.model.ts, User.model.ts
│   │   ├── repositories/             # dog.repository.ts
│   │   ├── routes/                   # auth.routes.ts, dog.routes.ts
│   │   ├── scripts/seed.ts           # Idempotent dogs.json + CLI admin seeder
│   │   ├── services/                 # auth.service.ts, dog.service.ts
│   │   ├── utils/                    # apiResponse, appError, jwt, logger, normalize, password
│   │   ├── validators/               # auth.validator.ts, dog.validator.ts
│   │   ├── app.ts
│   │   └── server.ts
│   ├── tests/                        # dog.service.test.ts, api.integration.test.ts
│   ├── render.yaml
│   ├── vercel.json
│   ├── .env.example
│   └── README.md
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── (public)/             # /, /dogs, /dogs/[id]
│   │   │   ├── (auth)/login/         # /login
│   │   │   ├── dashboard/            # /dashboard
│   │   │   ├── globals.css           # OKLCH light/dark theme tokens
│   │   │   └── layout.tsx
│   │   ├── components/
│   │   │   ├── auth/                 # LoginForm.tsx
│   │   │   ├── dogs/                 # HomeShowcase, DogTable, DogForm, BreedSearch, SubBreedManager, DeleteConfirmation, ...
│   │   │   ├── layout/               # Navbar.tsx, ThemeToggle.tsx
│   │   │   └── ui/                   # button, input, badge, card, dialog, select, skeleton
│   │   ├── features/dogs/            # dogsSlice.ts, schemas.ts, types.ts
│   │   ├── hooks/                    # useAppStore.ts
│   │   ├── lib/                      # apiError.ts, csrf.ts, utils.ts
│   │   ├── services/                 # baseApi.ts, auth.service.ts, dogs.service.ts, index.ts
│   │   └── store/                    # index.ts, provider.tsx
│   ├── tests/                        # dogs.test.tsx, navbar.test.tsx
│   ├── next.config.ts
│   ├── vercel.json
│   ├── .env.example
│   └── README.md
├── vercel.json                       # Optional root Vercel multi-services config
├── .gitignore
└── README.md
```

---

## REST API Reference (`/api/v1`)

| Method & Endpoint | Access | Description | Status Codes |
| :--- | :--- | :--- | :--- |
| `GET /` | Public | Service status & endpoint pointers | `200` |
| `GET /api/v1/health` | Public | Server & MongoDB connectivity status | `200`, `503` |
| `POST /api/v1/auth/login` | Public (Rate-limited) | Authenticate admin, set HttpOnly `access_token` + `csrf_token` cookies | `200`, `400`, `401`, `429` |
| `POST /api/v1/auth/logout` | Admin + CSRF | Clear auth & CSRF cookies | `200`, `401`, `403` |
| `GET /api/v1/auth/me` | Admin | Return authenticated admin user + active CSRF token | `200`, `401` |
| `GET /api/v1/dogs` | Public | Paginated list (`page`, `limit` 1–100, `search`, `sortBy`, `sortOrder`) | `200`, `400` |
| `GET /api/v1/dogs/:id` | Public | Get single breed & sub-breeds by ObjectId | `200`, `400`, `404` |
| `POST /api/v1/dogs` | Admin + CSRF | Create breed (`{ name, subBreeds?: string[] }`) | `201`, `400`, `401`, `403`, `409` |
| `PUT /api/v1/dogs/:id` | Admin + CSRF | Update breed name and/or sub-breeds | `200`, `400`, `401`, `403`, `404`, `409` |
| `DELETE /api/v1/dogs/:id` | Admin + CSRF | Delete breed permanently | `200`, `400`, `401`, `403`, `404` |
| `POST /api/v1/dogs/:id/sub-breeds` | Admin + CSRF | Add sub-breed (`{ name }`) | `201`, `400`, `401`, `403`, `404`, `409` |
| `PUT /api/v1/dogs/:id/sub-breeds/:subBreedId` | Admin + CSRF | Rename sub-breed (`{ name }`) | `200`, `400`, `401`, `403`, `404`, `409` |
| `DELETE /api/v1/dogs/:id/sub-breeds/:subBreedId` | Admin + CSRF | Delete sub-breed | `200`, `400`, `401`, `403`, `404` |

---

## Testing & Build Commands

### Backend (`cd backend`)
```bash
npm run typecheck   # tsc --noEmit
npm test            # Vitest unit + Supertest integration tests (uses isolated dogs_db_test)
npm run build       # Compiles TypeScript to dist/
npm start           # Runs dist/server.js
```

### Frontend (`cd frontend`)
```bash
npm run typecheck   # next typegen && tsc --noEmit
npm run lint        # ESLint
npm test            # Vitest + React Testing Library component & schema tests
npm run build       # Production Next.js build
npm start           # Runs production Next.js server
```

---

## Deployment (Free Tier, HTTPS)

1. **Database — MongoDB Atlas M0 Free Cluster**:
   - Create a free M0 cluster, allow network access (`0.0.0.0/0` for serverless hosting), and run the seed script once from `backend/` against your Atlas `MONGODB_URI`:
     ```bash
     cd backend
     MONGODB_URI="mongodb+srv://..." npm run seed admin@example.com "YourStrongPassword123!"
     ```
2. **Backend — Vercel (Serverless Express) or Render Free Web Service**:
   - **Vercel**: Import repo with **Root Directory** = `backend` (uses `backend/vercel.json` + `backend/api/index.ts`). Set `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=1h`, `CORS_ORIGIN=https://<your-frontend>.vercel.app`.
   - **Render**: Use `backend/render.yaml`.
3. **Frontend — Vercel Hobby Tier**:
   - Import repo with **Root Directory** = `frontend` (uses `frontend/vercel.json`).
   - Set `API_BASE_URL=https://<your-backend>.vercel.app`.
   - *(Alternatively, deploy both together under one domain via the root [vercel.json](vercel.json) Vercel Services config.)*

---

## Scalability Notes (Path to 100,000+ Records)

Verified on the 79-breed dataset (not load-tested at 100k+ records). To scale to 100,000+ records without changing the core architecture:
- Replace offset `skip()` pagination with cursor-based pagination (`_id` / `(normalizedName, _id)` keyset cursors).
- Replace `$regex` search with MongoDB Atlas Search or prefix/text indexes.
- Cache or incrementally maintain summary counters (`totalBreeds`, `totalSubBreeds`) instead of aggregating on every list request.
- Scale the stateless Express API horizontally.
