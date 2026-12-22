# Swiggy Campus Web Application

Owner: Sanjit — `feature/frontend-sanjit`

## Overview

The `apps/web` application is the interactive Next.js App Router frontend prototype for **Swiggy Campus**, connecting student, vendor, and college-administrator workflows over shared client-persisted demo state with clear `DEMO DATA` and `SIMULATED` provenance labels.

## Frontend Stack

- **Framework:** Next.js App Router, React, TypeScript
- **Styling & Design System:** Tailwind CSS v4, CSS custom properties, `clsx`, `tailwind-merge`, `class-variance-authority`
- **UI & Accessibility:** Radix UI primitives, `lucide-react`, `sonner`, `next-themes`, Framer Motion (respecting `prefers-reduced-motion`)
- **State, Forms & Validation:** Zustand (with `localStorage` persistence), TanStack Query, React Hook Form, `@hookform/resolvers`, Zod
- **Data Visualization & Dates:** Recharts, `date-fns`
- **Quality & Testing:** ESLint, Prettier (+ Tailwind class sorting), TypeScript (`tsc --noEmit`), Vitest, React Testing Library, Playwright

## Implemented Routes

- `/` — Landing page, ecosystem highlights, and scenario launchers
- **Student Portal:** `/campus` (onboarding, campus selection, Food Pulse & policy-gated Meal-Token Exchange), `/login` (redirects to `/campus`), `/student`, `/assistant`, `/discover`, `/restaurant/[slug]`, `/matching`, `/group-order`, `/checkout`, `/tracking`, `/orders`, `/wallet`, `/loyalty`, `/notifications`, `/profile`
- **Vendor Portal:** `/vendor`, `/vendor/orders`, `/vendor/menu`, `/vendor/inventory`, `/vendor/analytics`, `/vendor/offers`
- **College Admin Portal:** `/admin`, `/admin/campus`, `/admin/vendors`, `/admin/policies`, `/admin/analytics`, `/admin/users`, `/admin/reports`
- **Integrations & Demo Director:** `/integrations` (simulated MCP console), `/demo` (4 guided scenarios, Presentation Mode, Demo Reset)

## Local Development

Copy the public environment template before running locally:

```bash
cd apps/web
cp .env.example .env.local
```

*(On Windows PowerShell, use `copy .env.example .env.local`.)*

Install dependencies and run scripts from `apps/web`:

```bash
npm install
npm run dev         # Start development server on http://localhost:3000
npm run typecheck   # Run TypeScript type checking
npm run lint        # Run ESLint
npm run format:check # Verify Prettier formatting
npm run test        # Run Vitest unit/component tests
npm run build       # Build production bundle
npm run start       # Start production server on http://localhost:3000
```

For Playwright end-to-end tests (run with the server active at `http://localhost:3000`):

```bash
npx playwright install chromium   # One-time browser download
npm run test:e2e
```

## Boundaries & Security

- Never place private API keys, payment secrets, or MCP tokens in browser code or `NEXT_PUBLIC_*` variables.
- Treat the FastAPI backend as authoritative for campus operating mode, pricing, stock, queue estimates, and order state.
- Keep seeded fixtures isolated in `src/lib/demo/` and visibly label simulated data as `DEMO DATA` or `SIMULATED TOOL CALL`.
- See [STRUCTURE.md](./STRUCTURE.md) for folder responsibilities.
