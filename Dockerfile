# syntax=docker/dockerfile:1
#
# Image production (Next.js standalone + SQLite có sẵn trong Node: node:sqlite)
#   docker build -t ciroc-study .

ARG NODE_IMAGE=node:22-bookworm-slim

FROM ${NODE_IMAGE} AS deps
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
# (Môi trường cần CA riêng cho proxy: truyền --secret id=extra_ca,src=<pem>. Bình thường không cần)
RUN --mount=type=cache,target=/root/.npm \
    --mount=type=secret,id=extra_ca,required=false \
    if [ -s /run/secrets/extra_ca ]; then \
      export NODE_EXTRA_CA_CERTS=/run/secrets/extra_ca npm_config_cafile=/run/secrets/extra_ca; \
    fi; \
    npm ci

FROM deps AS builder
COPY . .
RUN mkdir -p public && npm run build && rm -f .next/standalone/.env*

FROM ${NODE_IMAGE} AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000 \
    DATA_DIR=/app/data

COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
# Lệnh tạo tài khoản quản lý: docker compose exec app node scripts/create-admin.mjs
COPY --from=builder --chown=node:node /app/scripts/create-admin.mjs ./scripts/
COPY --from=builder --chown=node:node /app/src/lib/migrations.mjs /app/src/lib/password.mjs ./src/lib/
# Thư mục dữ liệu (SQLite). Volume Docker gắn vào đây sẽ thừa hưởng quyền của user node
RUN mkdir -p /app/data && chown node:node /app/data

USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
CMD ["node", "server.js"]
