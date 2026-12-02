# Dogs Web API — Backend

Standalone Express.js + TypeScript + MongoDB REST API for the **Dog Breed & Sub-Breed Management System**.

## Tech Stack
- Node.js, Express.js, TypeScript (strict)
- MongoDB, Mongoose
- Zod validation, `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`, `express-rate-limit`, `cookie-parser`, `pino`
- Vitest + Supertest

## Setup & Run Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   Set a strong `JWT_SECRET` (at least 32 characters) and `MONGODB_URI`.
3. Seed the database idempotently from `data/dogs.json` (79 breeds, 65 sub-breeds) and create your admin user via CLI arguments (not stored in `.env`):
   ```bash
   npm run seed admin@example.com "YourStrongPassword123!"
   ```
   *(Running `npm run seed` in an interactive terminal without arguments will also prompt for the admin email and password.)*
4. Start the development server (`http://localhost:5001`):
   ```bash
   npm run dev
   ```

## Environment Variables

| Variable | Required | Description | Example |
| :--- | :--- | :--- | :--- |
| `NODE_ENV` | Yes | `development`, `test`, or `production` | `development` |
| `PORT` | Yes | HTTP listen port | `5001` |
| `MONGODB_URI` | Yes | MongoDB connection string | `mongodb://127.0.0.1:27017/dogs_db` |
| `JWT_SECRET` | Yes | JWT signing secret (>= 32 chars) | `<64-char-hex>` |
| `JWT_EXPIRES_IN` | No | Token lifetime (default `1h`) | `1h` |
| `CORS_ORIGIN` | Yes | Comma-separated allowed frontend origins | `http://localhost:3000,http://localhost:3001,http://localhost:3002` |

## Scripts

- `npm run dev` — Start dev server with `tsx watch`
- `npm run typecheck` — Run `tsc --noEmit`
- `npm run test` — Run Vitest unit & Supertest integration tests (uses isolated `dogs_db_test`)
- `npm run seed` — Idempotently seed `data/dogs.json` + admin user
- `npm run build` — Compile TypeScript to `dist/`
- `npm start` — Run compiled `dist/server.js`

## REST API Endpoints (`/api/v1`)

- `GET /api/v1/health` — Server & MongoDB status (`200` / `503`)
- `POST /api/v1/auth/login` — Set HttpOnly `access_token` + `csrf_token` cookies
- `POST /api/v1/auth/logout` — Clear auth & CSRF cookies (Admin + CSRF)
- `GET /api/v1/auth/me` — Current authenticated admin user
- `GET /api/v1/dogs` — Paginated list (`page`, `limit`, `search`, `sortBy`, `sortOrder`)
- `GET /api/v1/dogs/:id` — Get single breed
- `POST /api/v1/dogs` — Create breed (Admin + CSRF)
- `PUT /api/v1/dogs/:id` — Update breed (Admin + CSRF)
- `DELETE /api/v1/dogs/:id` — Delete breed (Admin + CSRF)
- `POST /api/v1/dogs/:id/sub-breeds` — Add sub-breed (Admin + CSRF)
- `PUT /api/v1/dogs/:id/sub-breeds/:subBreedId` — Rename sub-breed (Admin + CSRF)
- `DELETE /api/v1/dogs/:id/sub-breeds/:subBreedId` — Delete sub-breed (Admin + CSRF)

## Deploy

### Option A: Vercel (Serverless Express)
1. Provision a free **MongoDB Atlas M0** cluster (512 MB storage, 500 concurrent connections) and seed it once:
   ```bash
   MONGODB_URI="mongodb+srv://..." npm run seed admin@example.com "YourStrongPassword123!"
   ```
2. Import this repository in **Vercel** and set **Root Directory** to `backend`.
   - [vercel.json](vercel.json) routes all requests to the serverless Express entrypoint [api/index.ts](api/index.ts).
3. Add environment variables in Vercel Project Settings:
   - `NODE_ENV=production`
   - `MONGODB_URI=mongodb+srv://...`
   - `JWT_SECRET=<64-char-random-hex>`
   - `JWT_EXPIRES_IN=1h`
   - `CORS_ORIGIN=https://<your-frontend>.vercel.app`
4. Deploy and verify `https://<your-backend>.vercel.app/api/v1/health`.

### Option B: Render Free Web Service
1. Deploy this `backend/` folder to **Render** (Free Web Service, 512 MB RAM, 750 hrs/mo; sleeps after 15 min inactivity) using [render.yaml](render.yaml).
2. Configure `MONGODB_URI`, `JWT_SECRET`, and `CORS_ORIGIN` in Render's environment dashboard.
