---
name: code-review
description: >-
  Structured code review checklist for reviewing user-written backend, frontend,
  database, and security code in the Dogs Web API Code Test. Use whenever the
  user asks for a review of their implementation.
---

# Mentor Code Review Skill

When reviewing the user's code, evaluate in this order and give actionable, prioritized feedback (Critical / Improvement / Nice-to-have) without rewriting the entire file for them:

## 1. Correctness & Edge Cases
- Does it handle empty sub-breed arrays, duplicate names (case-insensitive), invalid MongoDB ObjectIds, and non-existent records?
- Are HTTP status codes accurate (`200`, `201`, `204`, `400`, `401`, `403`, `404`, `409`, `429`, `500`)?

## 2. Architecture & Separation of Concerns
- Backend: Is business logic kept out of controllers and inside services?
- Frontend: Are Server Components used by default, and are RTK Query tags invalidating cleanly?

## 3. Security
- Are all mutation routes protected by authentication + role authorization?
- Is input validated with Zod and protected against mass assignment and NoSQL injection?
- Are cookies configured with `httpOnly`, `secure` (prod), and `sameSite`?
- Are error messages safe (no stack traces or internal DB errors leaked in production)?

## 4. TypeScript & Code Quality
- Zero `any` usage; clean shared types/schemas.
- No unnecessary `useEffect` or redundant database queries.
