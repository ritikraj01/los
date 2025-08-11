FROM node:18-slim AS builder
RUN apt-get update -y && apt-get install -y openssl
WORKDIR /app
COPY package*.json ./
COPY prisma ./prisma
RUN npm cache clean --force
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npm run build

FROM node:18-slim
RUN apt-get update -y && apt-get install -y openssl
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/prisma ./prisma
ENV PRISMA_SCHEMA=prisma/schema.prisma
ENV PORT=3000
EXPOSE 3000
ENV HOSTNAME="0.0.0.0"
CMD ["node", "server.js"] 