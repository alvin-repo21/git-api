# PayEzy Recruit — Claude Context File

This file gives any Claude instance (or new developer) the full context needed to work
on this codebase correctly. Read this before touching any code.

---

## What This Project Is

**PayEzy** is a UK HR & Payroll SaaS platform for SMEs. It is composed of five modules:
Recruit, Onboard, Rota, HR, and Payroll. This repository is the **frontend** for all five
modules, with **Recruit** being the first module built.

PayEzy is **multi-tenant** — each company (tenant) has its own isolated data. The
`tenantId` is embedded in the Cognito JWT and must flow through every API call.

---

## Repository Architecture

This is a **pnpm monorepo** with two workspaces:

```
payezy/
├── packages/
│   └── ui/              ← @payezy/ui  — shared design system (used by all future apps)
└── apps/
    └── web/             ← @payezy/web — the Next.js 15 application
```

### The Four-Layer Rule (CRITICAL — never violate this)

| Layer                   | Location                     | Contains                                                                                                                         |
| ----------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| **1. Design System**    | `packages/ui/`               | Design tokens, styled primitives, charts. No business logic. No recruitment concepts.                                            |
| **2. Shell Components** | `apps/web/components/`       | App-level shared components: `Navbar`, `AppShell`, `providers`. Domain-agnostic but app-specific (not reusable across packages). |
| **3. Feature Code**     | `apps/web/features/recruit/` | All recruitment logic: components, hooks, stores, API client. Never in `app/`.                                                   |
| **4. Routing**          | `apps/web/app/`              | URL routing only. Every `page.tsx` is 3–5 lines and imports one component from Layer 3.                                          |

**If you're about to put business logic in `app/page.tsx` — stop. Put it in `features/recruit/` instead.**

**If you're about to put recruitment-specific code in `packages/ui/` — stop. That package is domain-agnostic.**

**If you're about to put a shared layout component in `packages/ui/` or `features/` — stop. Put it in `apps/web/components/`.**

---

## Tech Stack

### Framework

- **Next.js 15** with **App Router** — file-system routing, React Server Components (RSC),
  streaming. RSC runs on the server: CASL permission checks and initial data fetches happen
  before any HTML reaches the browser.

### Language

- **TypeScript** (strict mode) — `tsconfig.base.json` at root with
  `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`, `noImplicitReturns`.
  Never use `any` — use `unknown` and narrow the type.

### Monorepo Tooling

- **pnpm** for package management. Workspace protocol: `"@payezy/ui": "workspace:*"` resolves
  from disk, not npm.
- **Turborepo** (`turbo.json`) orchestrates tasks. `^build` means "build upstream deps first."
  Remote caching is available for CI.

### Styling

- **Tailwind CSS v4** — utility-first. Design tokens defined once in
  `packages/ui/src/styles/tokens.css` using `@theme` blocks. They become Tailwind utility
  classes automatically (`bg-primary`, `rounded-card`, `shadow-card`).
- **`@source` directives (IMPORTANT)** — Tailwind v4 only auto-scans files relative to
  the CSS entry point (`packages/ui/src/`). Classes written in `apps/web/` are invisible
  to Tailwind without explicit `@source` directives in `packages/ui/src/styles/index.css`.
  If you add a new directory in `apps/web/` that contains Tailwind classes, you **must**
  add a corresponding `@source` directive or those classes will silently fail to generate.
- **shadcn/ui** — copy-paste component model. Components live in the repo at
  `packages/ui/src/primitives/`. You own the code. There is no `shadcn` runtime dependency.
  To add a new shadcn component, run `pnpm dlx shadcn@latest add <component>` from
  `packages/ui/`.

### Authentication

- **AWS Amplify + Cognito** — Cognito manages users, passwords, and MFA.
  Amplify is the client SDK.
- **Flow**: User logs in → Cognito issues RS256-signed JWT → Amplify stores it →
  `middleware.ts` reads it on every request → redirects to `/login` if missing/expired.
- The JWT payload contains: `tenantId`, `userId`, `role`, `email`.
- `authStore` (Zustand) holds the decoded claims in memory after login.
- **Never** store the raw JWT in localStorage — Amplify handles secure storage.

### State Management (two separate concerns)

- **Zustand** — UI state only. Three stores:
  - `authStore` — tenantId, userId, role decoded from Cognito JWT
  - `uiStore` — active module, toast queue
  - `recruitUIStore` — jobs view mode (list/card), pipeline view, active filters
- **TanStack Query v5** — server state. All API calls go through `useQuery` / `useMutation`.
  Config: `staleTime: 30_000`, `gcTime: 300_000`. Never use `useEffect` + `fetch` for
  data fetching — use TanStack Query.

### Permissions

- **CASL** — the same ability rules run in both Next.js Server Components (hide routes/data)
  and in Client Components (hide UI elements). Abilities are built from the JWT role claim.
  Check `features/recruit/lib/ability.ts` for the rule definitions.

### Forms

- **React Hook Form** + **Zod** — Zod schema defines validation AND TypeScript types
  simultaneously. Pass the schema to `zodResolver()`. Never write manual validation logic.

### Tables

- **TanStack Table v8** — headless, virtualised. Column definitions are typed with TypeScript
  interfaces from the API contract types. Server-side sorting/filtering via TanStack Query;
  client-side column visibility via table state.

### Other Key Libraries

- **`nuqs`** — URL search params as React state. Filter state (job status, department, search)
  lives in the URL so filters survive a page refresh and are shareable. Use `useQueryState`
  from nuqs, not `useState`, for any filter that should be in the URL.
- **`date-fns`** — all date formatting and arithmetic. Never use `new Date().toLocaleDateString()`.
- **`lucide-react`** — all icons. Never import from another icon library.
- **`class-variance-authority` (cva)** — variant-based class composition for components.

---

## Project Commands

Run all commands from the **monorepo root** (`payezy/`):

```bash
pnpm install          # Install all dependencies across all workspaces
pnpm dev              # Start all apps in dev mode (Next.js on :3000)
pnpm build            # Build all packages then apps (respects dependency order)
pnpm lint             # Run ESLint across all workspaces
pnpm typecheck        # Run tsc --noEmit across all workspaces
pnpm format           # Auto-format all files with Prettier
```

To run a command in a single workspace only:

```bash
pnpm --filter @payezy/web dev
pnpm --filter @payezy/ui build
```

---

## Environment Variables

Copy `.env.example` to `.env.local` and fill in your credentials.
See `.env.example` for the full list and descriptions.
Never commit `.env.local`.

---

## Naming Conventions

| Thing                | Convention                    | Example                                    |
| -------------------- | ----------------------------- | ------------------------------------------ |
| React components     | PascalCase                    | `JobsPage.tsx`, `CandidateCard.tsx`        |
| Custom hooks         | camelCase with `use` prefix   | `useJobsList.ts`, `useCandidateActions.ts` |
| Zustand stores       | camelCase with `Store` suffix | `recruitUIStore.ts`                        |
| API client functions | camelCase                     | `fetchJobs.ts`, `createCandidate.ts`       |
| Types/interfaces     | PascalCase                    | `Candidate`, `JobPosting`, `PipelineStage` |
| CSS files            | kebab-case                    | `tokens.css`, `animations.css`             |
| Route folders        | kebab-case                    | `app/(platform)/recruit/jobs/`             |

---

## Key Architectural Decisions

**Why is `features/recruit/` not a separate package?**
Only `apps/web` consumes this code. Creating a package for a single consumer adds
build config overhead with no benefit. When a mobile app is built, the folder
already has the right shape — extraction is a straight move.

**Why shadcn copy-paste instead of a component library like MUI?**
No version lock-in, no runtime bundle for unused components, full ownership of
component code. MUI adds ~80KB to the bundle. shadcn adds 0KB at runtime.

**Why nuqs for filter state instead of useState?**
Filters in `useState` are lost on page refresh and cannot be shared via URL.
`nuqs` syncs state to URL search params with zero extra work.

**Why Zustand instead of Redux or Context API?**
Context API re-renders the entire consuming subtree on any state change. Redux
requires significant boilerplate. Zustand is ~1KB, TypeScript-native, and uses
a selector pattern to prevent unnecessary re-renders.

**Why TanStack Query instead of useEffect + fetch?**
`useEffect + fetch` has no caching, deduplication, background refetch, or
loading/error state management. TanStack Query solves all of these with a clean
API and is the #1 rated state library in State of React 2025.

---

## Auth Flow (step by step)

1. User visits any `(platform)/` route
2. `middleware.ts` runs — checks for valid Amplify session cookie
3. No valid session → redirect to `/login`
4. User submits credentials → Amplify calls Cognito
5. Cognito returns JWT (access token + id token)
6. Amplify stores tokens securely (httpOnly cookie in SSR context)
7. `authStore` in Zustand is populated with decoded JWT claims
8. CASL ability is built from the `role` claim
9. Server Components read the session server-side for initial renders
10. Client-side API calls go through `features/recruit/api/client.ts`, which injects the JWT

---

## `'use client'` Boundary Pattern

Module layouts (e.g. `app/(platform)/recruit/layout.tsx`) must be Client Components
(`'use client'`) because the `navItems` array contains Lucide icon components, which are
non-serializable React elements. Server Components can only pass plain data (strings,
numbers, plain objects) to Client Components. Since icon references can't cross the
server → client serialization boundary, the layout itself must be a Client Component.

The platform layout **above** (`app/(platform)/layout.tsx`) remains a Server Component
for auth. Every future module layout (HR, Payroll, Rota, Onboard) must follow this
same pattern.

---

## What Doesn't Exist Yet

- Feature component implementations — placeholders only (dashboard, jobs, candidates, etc.)
- No Cognito pool set up — needs AWS configuration
- No NestJS backend connection — API base URL points to localhost

## What Has Been Built

- **App shell**: `Navbar` + `AppShell` in `apps/web/components/shell/` — config-driven,
  responsive (icons-only at lg, full labels at xl, hamburger menu below lg)
- **API client**: `client.ts`, `jobs.ts`, `candidates.ts` — typed fetch wrapper with
  auth header injection, tenant header, and error handling
- **UI primitives**: `Button` (cva variants), `StatusBadge`, `DonutChart` — fully implemented
- **Design tokens**: Complete colour palette, radii, shadows, typography in `tokens.css`
- **Animations**: Float, fade-in-scale, pipeline-up, slide-right, shimmer, nav-glass
- **Stores**: `authStore`, `uiStore`, `recruitUIStore` — Zustand with devtools
- **CASL permissions**: Role-based ability definitions for all five roles
- **Types**: Full TypeScript interfaces for all entities, filters, and API responses

---

_Last updated: March 2026 — App shell + scaffold commit_
_Confidential — Internal development use only_
