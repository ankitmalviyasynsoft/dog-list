# Dog Breeds Registry — Frontend

Standalone Next.js (App Router) + TypeScript + Redux Toolkit / RTK Query frontend for the **Dog Breed & Sub-Breed Management System**.

## Tech Stack
- Next.js 16 (App Router), React 19, TypeScript (strict)
- Tailwind CSS v4, Lucide Icons, Sonner
- Redux Toolkit + RTK Query (`credentials: "include"` + automatic `X-CSRF-Token` header)
- Zod v4 + React Hook Form
- Vitest + React Testing Library

## Setup & Run Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables:
   ```bash
   cp .env.example .env.local
   ```
   Set `BACKEND_API_URL=http://localhost:5001` (used server-side by `next.config.ts` to proxy `/api/v1/*` so auth cookies stay first-party).
3. Ensure the backend server is running, then start the frontend:
   ```bash
   npm run dev
   ```
   *(If port `3000` is occupied on your machine, run `npm run dev -- -p 3001`.)*

## Routes

- `/` — Overview landing page
- `/dogs` — Public browsable, searchable, sortable, paginated breed catalog
- `/dogs/[id]` — Breed detail view (includes inline sub-breed management for signed-in admins)
- `/login` — Admin sign-in page
- `/dashboard` — Protected Admin Dashboard (stats cards, add/edit/delete breeds, manage sub-breeds)

## Scripts

- `npm run dev` — Start Next.js development server
- `npm run typecheck` — Generate Next.js route types and run `tsc --noEmit`
- `npm run lint` — Run ESLint
- `npm run test` — Run Vitest component & Zod schema tests
- `npm run build` — Build optimized production bundle
- `npm start` — Run production Next.js server

## Deploy (Vercel Hobby Tier)

1. Import this repository into **Vercel** (Hobby free tier: non-commercial, 100 GB bandwidth, 1M function invocations, automatic HTTPS) and set **Root Directory** to `frontend` (configured via [vercel.json](vercel.json)).
2. Set `BACKEND_API_URL` in Vercel Project Settings to your deployed backend URL (e.g. `https://<your-backend>.vercel.app`).
3. Deploy and verify `/dogs`, `/login`, and `/dashboard`.
