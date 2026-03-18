# PayEzy Recruit — Claude Context File

This file gives any Claude instance (or new developer) the full context needed to work
on this codebase correctly. Read this before touching any code.

## Git Commits

- Never add "Co-Authored-By" lines or any AI attribution to commit messages.

### Commit Convention

```
feat(recruit): implement login page with MFA and tenant picker
fix(ui): correct button hover state on dark mode
chore(deps): upgrade next to 15.2.0
refactor(auth): move token decoder to shared lib
```

Valid types: `feat` · `fix` · `refactor` · `chore` · `docs` · `test` · `style` · `perf` · `ci` · `build`

Valid scopes: `recruit` · `onboard` · `rota` · `hr` · `payroll` · `auth` · `ui` · `shell` · `middleware` · `deps` · `config` · `ci`

---

## What This Project Is

**PayEzy** is a UK HR & Payroll SaaS platform for SMEs. It is composed of five modules:
Recruit, Onboard, Rota, HR, and Payroll. This repository is the **frontend** for all five
modules, with **Recruit** being the first module built.

PayEzy is **multi-tenant** — each company (tenant) has its own isolated data. The
`activeTenantId` is embedded in the API-issued RS256 JWT and must flow through every API call.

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

- **Direct API auth** — the auth-service (`localhost:3002` in dev) issues RS256 JWT.
  The frontend does NOT use AWS Amplify or Cognito client SDK.
- `aws-amplify` and `@aws-amplify/ui-react` should be **removed** — they don't work
  with API-issued tokens.
- **Access token**: stored **in-memory only** (Zustand `authStore`). Never localStorage,
  never a JS-accessible cookie.
- **Refresh token**: HTTP-only cookie managed by auth-service. Sent automatically with
  fetch requests to auth endpoints.
- **`@payezy/contracts`** (from payezy-api repo) provides shared types: `JwtPayload`,
  CASL ability builder, Zod schemas, role constants. Consumed via `pnpm link` locally,
  AWS CodeArtifact in CI.

### State Management (two separate concerns)

- **Zustand** — UI state only. Three stores:
  - `authStore` — decoded JWT claims: `userId`, `activeTenantId`, `activeBranchId`,
    `activeRole`, `tenants[]`, `branches[]`, `moduleRoles`, `isCompanyAdmin`,
    plus in-memory `accessToken`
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
Never commit `.env.local`.

Key variables:
- `NEXT_PUBLIC_API_BASE_URL` — recruit-service URL (default: `http://localhost:3001`)
- `NEXT_PUBLIC_AUTH_API_URL` — auth-service URL (default: `http://localhost:3002`)
- `NEXT_PUBLIC_AWS_REGION` — AWS region for future services

**Removed** (no longer needed — auth is API-issued, not Cognito):
- ~~`NEXT_PUBLIC_COGNITO_USER_POOL_ID`~~
- ~~`NEXT_PUBLIC_COGNITO_CLIENT_ID`~~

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
2. `middleware.ts` checks for `has_session` cookie → no cookie → redirect to `/login`
3. User submits credentials → `POST /auth/login` to auth-service (port 3002)
4. API returns one of three shapes:
   - **Direct JWT**: `{ accessToken, expiresIn }` → single tenant, no MFA
   - **MFA challenge**: `{ mfaRequired, challengeToken }` → user enters TOTP code →
     `POST /auth/mfa/verify`
   - **Tenant picker**: `{ tenantPicker, selectionToken, tenants[] }` → user selects
     tenant → `POST /auth/select-tenant`
5. On success: JWT decoded client-side (base64, no crypto), `authStore` populated
6. CASL ability built from `activeRole` + `DEFAULT_PERMISSIONS` (from `@payezy/contracts/auth`)
7. Redirect to `/recruit/dashboard`
8. On page refresh: `AuthProvider` calls `POST /auth/refresh` → restores session from
   HTTP-only cookie
9. Proactive refresh timer fires ~2 min before the 15-min TTL expires
10. Client-side API calls go through `features/recruit/api/client.ts`, which reads the
    access token from `authStore` and injects it as `Authorization: Bearer` header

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

## Contract Sharing with payezy-api

`@payezy/contracts` is published from the **payezy-api** repo and consumed here.

**Contains:**
- Zod schemas (login, register, recruit entities)
- `JwtPayload` interface (the RS256 JWT shape)
- CASL types (`Action`, `Subject`, `AppAbility`) + `buildAbilityForModule` function
- Role constants (`RECRUIT_ROLES`, etc.) + `DEFAULT_PERMISSIONS`
- Event contracts (`BaseEvent`, module-specific events)

**Local dev:** `pnpm link` from `payezy-api/packages/contracts`
**CI:** installed from AWS CodeArtifact (`@payezy` scope)

The UI's `features/recruit/types/index.ts` should import shared types from
`@payezy/contracts` where available. Entity types (`JobPosting`, `Candidate`, etc.)
will migrate to contracts as API endpoints are built.

---

## Token Storage Strategy

| Token | Storage | Why |
|---|---|---|
| Access token | Zustand store (in-memory) | Never in localStorage or JS-accessible cookie — XSS safe |
| Refresh token | HTTP-only cookie (set by API) | Sent automatically with fetch; JS cannot read it |

- **Page refresh**: `AuthProvider` calls `/auth/refresh` → gets new access token
- **401 interceptor**: API client refreshes and retries on auth failure
- **Proactive refresh**: timer fires ~2 min before the 15-min TTL

---

## What Doesn't Exist Yet

- Feature component implementations — placeholders only (dashboard, jobs, candidates, etc.)
- Login UI implementation (LoginPage, MFA form, tenant picker) — stubs only
- `AuthProvider` for session restoration on page refresh
- Auth API client (`lib/auth/auth-api.ts`) for calling auth-service endpoints
- Middleware session validation (currently stubbed — allows all requests)
- ForgotPassword / ResetPassword flows (need API endpoints)
- Backend connection — API base URLs point to localhost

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

_Last updated: March 2026 — Contract sharing + auth architecture update_
_Confidential — Internal development use only_
