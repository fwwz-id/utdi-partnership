# BUILD STAGE: dev-deps, prod-deps, prerelease, release
# Use node image to install dev dependencies and build the project
FROM node:25-bookworm-slim AS dev-deps
WORKDIR /tmp/dev
RUN --mount=type=cache,target=/var/cache/apt \
    --mount=type=cache,target=/var/lib/apt \
    apt-get update \
 && apt-get install -y --no-install-recommends python3 make g++ openssl \
 && rm -rf /var/lib/apt/lists/*

COPY prisma.config.ts package.json ./
COPY prisma/ ./prisma

# RUN sh ./scripts/prisma-docker.sh
# Install only packages needed for Prisma generate (no full project install)
RUN --mount=type=cache,target=/root/.npm \
    npm install --no-package-lock --ignore-scripts --no-audit --no-fund --no-save \
      prisma @prisma/client dotenv

ARG DATABASE_URL
ARG DIRECT_URL

# Generate Prisma client and DBML with cache to speed repeat builds
RUN --mount=type=cache,target=/root/.cache/prisma \
    DATABASE_URL=${DATABASE_URL} \
    DIRECT_URL=${DIRECT_URL} \
    npx prisma generate

# Use bun image to install production dependencies only
FROM oven/bun:1 AS prod-deps
WORKDIR /tmp/prod
ENV PRISMA_SKIP_POSTINSTALL_GENERATE=1

COPY package.json bun.lock ./

RUN bun install --frozen-lockfile --production --ignore-scripts

# Use bun image to build the project
FROM oven/bun:1 AS prerelease
WORKDIR /usr/src/app
COPY --from=dev-deps /tmp/dev/node_modules ./node_modules
COPY . .
COPY --from=dev-deps /tmp/dev/prisma ./prisma

RUN bun run build

# Use bun image to run the project
FROM oven/bun:1 AS release
RUN apt-get update \
 && apt-get install -y --no-install-recommends openssl \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /usr/src/app

RUN adduser --system --uid 1001 nextjs && addgroup --system --guid 1001 bun

COPY --from=prod-deps --chown=nextjs:bun /tmp/prod/node_modules ./node_modules

COPY --from=prerelease --chown=nextjs:bun /usr/src/app/.next ./.next
COPY --from=prerelease --chown=nextjs:bun /usr/src/app/prisma ./prisma

USER nextjs

RUN mkdir -p logs

EXPOSE 8800/tcp

CMD ["bun", "run", "start"]