# WUKUZA — Production Container Image (Compatible with Huawei Cloud CCE / CCI & openEuler)
FROM node:22-alpine AS builder

WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:22-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm install --no-save tsx

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server ./server
COPY --from=builder /app/src/data ./src/data
COPY --from=builder /app/src/lib ./src/lib
COPY --from=builder /app/src/types ./src/types
COPY --from=builder /app/database ./database
COPY --from=builder /app/ai ./ai

RUN mkdir -p /app/server/data

EXPOSE 3000
CMD ["npx", "tsx", "server/index.ts"]
