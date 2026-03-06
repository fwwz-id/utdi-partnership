# Same as container/Containerfile; use this when build context must be repo root (e.g. Dokploy).
FROM docker.io/oven/bun:latest AS base

RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates openssl && rm -rf /var/lib/apt/lists/*

# ---------------- deps ----------------
FROM base AS deps
WORKDIR /app

COPY package.json bun.lock ./
COPY prisma ./prisma
COPY prisma.config.ts ./
COPY lib/env.ts ./lib/

RUN bun install --frozen-lockfile

ENV SKIP_ENV_VALIDATION=true

RUN bun prisma generate

# ---------------- build ----------------
FROM base AS build
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .
COPY --from=deps /app/prisma ./prisma

ENV SKIP_ENV_VALIDATION=true
ENV BUILD_TARGET=standalone

RUN bun run build

# ---------------- runtime ----------------
FROM docker.io/oven/bun:latest AS release
WORKDIR /app

ENV NODE_ENV="production"
ENV HOSTNAME="0.0.0.0"

RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*

COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/prisma.config.ts ./prisma.config.ts
COPY --from=build /app/lib ./lib
COPY --from=build /app/tsconfig.json ./tsconfig.json

EXPOSE 3000

CMD ["bun", "server.js"]
