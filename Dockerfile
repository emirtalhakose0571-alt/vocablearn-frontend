# syntax=docker/dockerfile:1

# ---------------------------------------------------------------------------
# 1) deps — bağımlılıkları ayrı katmanda kurar (package*.json değişmediği
#    sürece Docker cache'ten gelir).
# ---------------------------------------------------------------------------
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ---------------------------------------------------------------------------
# 2) build — Next.js production build.
# ---------------------------------------------------------------------------
FROM node:20-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ---------------------------------------------------------------------------
# 3) runtime — yalnızca üretim bağımlılıkları + derlenmiş çıktı.
# ---------------------------------------------------------------------------
FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production

RUN addgroup --system nodeapp && adduser --system --ingroup nodeapp nodeapp

COPY --from=deps --chown=nodeapp:nodeapp /app/node_modules ./node_modules
COPY --from=build --chown=nodeapp:nodeapp /app/.next ./.next
COPY --from=build --chown=nodeapp:nodeapp /app/public ./public
COPY --from=build --chown=nodeapp:nodeapp /app/package.json ./package.json
COPY --from=build --chown=nodeapp:nodeapp /app/next.config.mjs ./next.config.mjs

# next/image'in üretim görsel optimizasyon önbelleği burada oluşturulur --
# yukarıdaki chown'lar .next'i kapsasa da runtime'da yeni alt klasör
# (cache/images) üretileceği için üst klasörün yazılabilir olması yeterli;
# yine de netlik için ayrıca garanti altına alıyoruz.
RUN mkdir -p .next/cache/images && chown -R nodeapp:nodeapp .next/cache

USER nodeapp

EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=5s --start-period=30s --retries=5 \
    CMD wget -qO- http://127.0.0.1:3000 >/dev/null 2>&1 || exit 1

CMD ["npm", "start"]
