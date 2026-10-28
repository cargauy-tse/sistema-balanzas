# --- Build: instala dependencias (incluye sqlite3 nativo) y compila TypeScript ---
# trixie: el binario precompilado de sqlite3 requiere glibc >= 2.38
FROM node:24-trixie-slim AS build
WORKDIR /app

# Toolchain por si sqlite3 no encuentra binario precompilado y tiene que compilar
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 make g++ \
  && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
RUN npm run build && npm prune --omit=dev

# --- Runtime ---
FROM node:24-trixie-slim
WORKDIR /app
ENV NODE_ENV=production \
    DB_PATH=/data/balanzas.db

RUN mkdir -p /data && chown node:node /data

COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --chown=node:node package.json ./

USER node
# Render inyecta PORT; 3000 es el default de la app
EXPOSE 3000
CMD ["node", "dist/server.js"]
