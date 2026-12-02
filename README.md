# Dog Breeds Registry — Dogs Web API Code Test

A full-stack **Dog Breed & Sub-Breed Management System** organized into two completely standalone, independently runnable and deployable projects:

- [`backend/`](backend/README.md) — Express.js + TypeScript + MongoDB REST API (includes its own `data/dogs.json`, `render.yaml`, tests, and seed script)
- [`frontend/`](frontend/README.md) — Next.js App Router + TypeScript + Redux Toolkit / RTK Query + Zod + React Hook Form UI

---

## Live Application & Evaluator Access

- **Live Frontend URL**: `https://<your-vercel-app>.vercel.app` *(update after Vercel deploy)*
- **Live Backend Health Check**: `https://<your-render-service>.onrender.com/api/v1/health` *(update after Render deploy)*
- **Public GitHub Repository**: `https://github.com/<your-username>/<your-repo>` *(update after pushing)*

> **Note for Evaluators**: Public browsing (`/dogs`, `/dogs/[id]`) requires no login. To test creating, updating, or deleting breeds/sub-breeds on `/dashboard`, sign in at `/login` using the admin credentials created when seeding the database.
> **Free-Tier Cold Start Note**: If hosted on Render's free tier, the backend spins down after 15 minutes of inactivity and may take ~45–60 seconds to wake up on the first request.

---

## Architecture

```mermaid
flowchart LR
  Browser["Next.js App Router (frontend/)"]
  Proxy["Next.js Rewrite Proxy (/api/v1/* -> BACKEND_API_URL)"]
  API["Express.js API (backend/)"]
  Service["Service & Repository Layers"]
  DB[("MongoDB Atlas")]

  Browser -->|"HTTPS + HttpOnly Cookie + X-CSRF-Token"| Proxy
  Proxy --> API
  API --> Service
  Service --> DB
```

Proxying `/api/v1/*` through [frontend/next.config.ts](frontend/next.config.ts) keeps auth cookies **first-party** (`SameSite=Lax`, `HttpOnly`, `Secure` in production) even when frontend and backend live on different free-tier domains.

---

## Repository Structure

```text
dog-list/
├── backend/                  # Standalone Express + TypeScript + MongoDB API
│   ├── data/dogs.json        # Original unmodified dataset (79 breeds, 65 sub-breeds)
│   ├── src/                  # config, controllers, middlewares, models, repositories, routes, scripts, services, utils, validators
│   ├── tests/                # Vitest unit & Supertest integration tests
│   ├── render.yaml           # Render Free Web Service blueprint
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── README.md
├── frontend/                 # Standalone Next.js App Router + RTK Query UI
│   ├── src/                  # app, components, features, hooks, lib, store
│   ├── tests/                # Vitest schema & component tests
│   ├── next.config.ts
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── README.md
├── .gitignore
└── README.md
```

---

## Running Both Projects Separately

### 1. Run Backend (`backend/`)

```bash
cd backend
npm install
cp .env.example .env      # configure MONGODB_URI and JWT_SECRET
npm run seed admin@example.com "YourStrongPassword123!"
npm run dev               # http://localhost:5001
```

See [backend/README.md](backend/README.md) for all backend scripts, environment variables, REST API documentation, and Render + MongoDB Atlas deployment steps.

### 2. Run Frontend (`frontend/`)

Open a second terminal:

```bash
cd frontend
npm install
cp .env.example .env.local   # BACKEND_API_URL=http://localhost:5001
npm run dev                  # http://localhost:3000 (or `npm run dev -- -p 3001`)
```

See [frontend/README.md](frontend/README.md) for frontend scripts, routes, and Vercel deployment steps.

---

## Key Engineering & Security Highlights

- **Authentication vs. Authorization**: `POST /api/v1/auth/login` verifies credentials with `bcryptjs` and issues a short-lived signed JWT in an `HttpOnly` cookie (`requireAuth`), while `requireRole('admin')` enforces admin authorization on all `POST`, `PUT`, and `DELETE` endpoints.
- **CSRF & Hardening**: Double-submit `X-CSRF-Token` validation (`crypto.timingSafeEqual`), Helmet headers, strict CORS allowlist, rate limiting (`10 req/15m` on login, `300 req/15m` on `/api/v1`), Zod validation, regex escaping on search, `16kb` body limits, and Pino secret redaction.
- **Scalability Path (100,000+ Records)**: Verified on the 79-breed dataset (not load-tested at 100k+); scaling to 100k+ records maps cleanly to cursor-based pagination, Atlas Search/prefix indexes, precomputed or cached summary counters, and horizontal stateless API scaling.
