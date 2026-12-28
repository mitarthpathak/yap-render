# Build stage
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# Public URL for link previews, robots.txt and the sitemap; read by next build.
# Empty falls back to the Vercel production URL (lib/site-url.ts).
ARG SITE_URL=""
ENV SITE_URL=$SITE_URL
RUN npm run build && npm prune --omit=dev

# Production stage
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
# Run as the image's unprivileged node user; it owns .next so Next.js can
# write its runtime cache there.
COPY --from=builder --chown=node:node /app/next.config.* ./
COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/.next ./.next
COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/package.json ./package.json
COPY --from=builder --chown=node:node /app/LICENSE /app/THIRD_PARTY_NOTICES.md ./
USER node

EXPOSE 3000
# robots.txt is static and cheap; busybox wget ships with alpine.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:${PORT:-3000}/robots.txt || exit 1
CMD ["npm", "start"]