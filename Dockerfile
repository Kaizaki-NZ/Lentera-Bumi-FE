# Image produksi frontend Lentera Bumi untuk Coolify (panduan: docs/DEPLOY-COOLIFY.md).
# Tiga tahap: pasang dependensi, build, lalu image kecil yang hanya berisi server standalone.

FROM node:22-alpine AS dependensi
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-alpine AS build
WORKDIR /app
# Keduanya dibaca saat build: rewrites /api/* ke backend ditulis ke hasil build,
# dan build ditolak bila data tiruan masih menyala (next.config.ts).
ARG BACKEND_URL
ARG NEXT_PUBLIC_API_TIRUAN=0
ENV BACKEND_URL=$BACKEND_URL \
    NEXT_PUBLIC_API_TIRUAN=$NEXT_PUBLIC_API_TIRUAN \
    NEXT_TELEMETRY_DISABLED=1
RUN test -n "$BACKEND_URL" || (echo "BACKEND_URL belum diisi. Isi di Coolify sebagai build variable." && exit 1)
COPY --from=dependensi /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:22-alpine AS jalan
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
# Jalan sebagai pengguna biasa, bukan root.
RUN addgroup -S -g 1001 lentera && adduser -S -u 1001 -G lentera lentera
COPY --from=build --chown=lentera:lentera /app/.next/standalone ./
COPY --from=build --chown=lentera:lentera /app/.next/static ./.next/static
COPY --from=build --chown=lentera:lentera /app/public ./public
USER lentera
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/offline > /dev/null || exit 1
CMD ["node", "server.js"]
