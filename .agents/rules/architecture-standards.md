# Architecture & Code Standards

## Backend (`backend/`)

- **Stack**: Node.js, Express.js, TypeScript, MongoDB, Mongoose, Zod, JWT, bcrypt.
- **Layered Architecture**: `Routes -> Middleware -> Controller -> Service -> Repository -> Database`.
  - **Controllers**: Parse validated input, call services, return consistent JSON responses. Zero business logic.
  - **Services**: Own business rules, normalization, uniqueness checks, and domain errors.
  - **Repositories**: Encapsulate Mongoose queries and projections.
- **API Conventions**:
  - Prefix all routes with `/api/v1`.
  - Consistent response envelope (`{ success, data, meta?, message? }` and `{ success: false, error: { code, message, details? } }`).
  - Authenticate and authorize all mutation endpoints (`POST`, `PUT`, `DELETE`).
- **Security Baseline**:
  - `helmet`, strict CORS allowlist (`credentials: true`), `express-rate-limit` on auth/sensitive routes, `cookie-parser`, request body size limits.
  - HttpOnly, Secure (in prod), SameSite cookies for JWTs; short-lived access tokens; CSRF mitigation for cookie-authenticated mutations.
  - Prevent mass assignment by picking only Zod-validated fields.

## Frontend (`frontend/`)

- **Stack**: Next.js (App Router), TypeScript, `src/` directory, Tailwind CSS, shadcn/ui, Redux Toolkit + RTK Query, Zod, React Hook Form.
- **Rendering**: Server Components by default; `'use client'` only for interactive leaves (forms, tables with client state, dialogs, Redux hooks).
- **Data & State**:
  - Prefer RTK Query for API communication and cache invalidation (`providesTags` / `invalidatesTags`).
  - Avoid unnecessary `useEffect` and unnecessary re-renders.
  - Never expose backend secrets or JWT signing keys to the client (`NEXT_PUBLIC_*` is public).
- **UX**: Loading skeletons, empty states, inline validation errors, toast feedback, and confirmation dialogs for all destructive actions.
