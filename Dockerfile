# Imagem do Ronin: compila a tela e o servidor e roda só o resultado.
# node:24-slim (Debian) em vez de alpine: o TypeScript 7 e o Vite usam binários
# nativos que nem sempre têm versão para o musl do alpine.

FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json tsconfig.build.json ./
COPY src ./src
COPY web ./web
RUN npm run build

FROM node:24-slim AS producao
WORKDIR /app
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORTA=3000
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
# Roda sem ser root dentro do container.
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/api/saude').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]
CMD ["node", "dist/app/servidor/iniciar.js"]
