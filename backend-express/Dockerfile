FROM node:20-alpine
WORKDIR /app

# install deps (full — Prisma CLI, tsx and faker are needed for migrate + seed)
COPY package*.json ./
RUN npm ci

# app source
COPY . .

# generate Prisma client + compile TypeScript -> dist/
RUN npx prisma generate && npm run build

EXPOSE 8000
ENTRYPOINT ["sh", "./docker-entrypoint.sh"]
