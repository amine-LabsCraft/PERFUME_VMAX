# ════════════════════════════════════════════════════════════
#  VMAX — Image production
#  Multi-stage : build → runtime minimal Alpine
# ════════════════════════════════════════════════════════════
FROM node:20-alpine AS deps
WORKDIR /app

# better-sqlite3 nécessite python + make + g++ pour la compilation native
RUN apk add --no-cache python3 make g++ libc6-compat

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# ─── Runtime ─────────────────────────────────────────────────
FROM node:20-alpine AS runtime
WORKDIR /app

# Utilisateur non-root pour la sécurité
RUN addgroup -S vmax && adduser -S vmax -G vmax

COPY --from=deps /app/node_modules ./node_modules
COPY --chown=vmax:vmax . .
COPY --chown=vmax:vmax ../images       ../images
COPY --chown=vmax:vmax ../index.html   ../
COPY --chown=vmax:vmax ../product.html ../
COPY --chown=vmax:vmax ../quiz.html    ../
COPY --chown=vmax:vmax ../checkout.html ../
COPY --chown=vmax:vmax ../styles.css   ../
COPY --chown=vmax:vmax ../script.js    ../

USER vmax

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

# Healthcheck
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/healthz || exit 1

CMD ["node", "server.js"]
