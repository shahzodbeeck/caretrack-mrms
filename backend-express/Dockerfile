FROM node:20-slim
WORKDIR /app

# OpenSSL + CA certs are required by Prisma's schema/query engine on Debian
RUN apt-get update -y \
    && apt-get install -y openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# install deps (full — Prisma CLI, tsx and faker are needed for migrate + seed)
COPY package*.json ./
RUN npm ci

# app source
COPY . .

# generate Prisma client + compile TypeScript -> dist/
RUN npx prisma generate && npm run build

EXPOSE 8000
ENTRYPOINT ["sh", "./docker-entrypoint.sh"]
