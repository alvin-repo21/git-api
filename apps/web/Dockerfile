# syntax=docker/dockerfile:1.7
# Build context: payezy-ui repository root
#   docker build -f apps/web/Dockerfile .
#
# NOTE: @payezy/contracts is referenced via file: protocol from payezy-api.
# Before building, copy the contracts package into the build context:
#   cp -r ../payezy-api/packages/contracts ./packages/contracts
# Or use the GitHub Actions workflow which handles this automatically.

# -- Stage 1: base ────────────────────────────────────────────────────────────
FROM node:22-alpine AS base
RUN corepack enable && corepack prepare pnpm@9.15.4 --activate

# -- Stage 2: deps — install all workspace deps (cached layer) ────────────────
FROM base AS deps
WORKDIR /repo

COPY pnpm-workspace.yaml pnpm-lock.yaml package.json ./
COPY apps/web/package.json               apps/web/
COPY packages/ui/package.json            packages/ui/

# Copy contracts package (must be present in build context — see NOTE above)
COPY packages/contracts/package.json     packages/contracts/

RUN pnpm install --frozen-lockfile

# -- Stage 3: build ───────────────────────────────────────────────────────────
FROM deps AS build
WORKDIR /repo

COPY . .

ENV NEXT_TELEMETRY_DISABLED=1

# Build the contracts package first (dependency), then the web app
RUN pnpm build --filter=@payezy/web

# -- Stage 4: production ─────────────────────────────────────────────────────
FROM node:22-alpine AS production
WORKDIR /app

# Next.js standalone output includes everything needed to run
COPY --from=build --chown=node:node /repo/apps/web/.next/standalone ./
COPY --from=build --chown=node:node /repo/apps/web/.next/static     ./.next/static
COPY --from=build --chown=node:node /repo/apps/web/public            ./public

EXPOSE 3000
USER node
CMD ["node", "apps/web/server.js"]
