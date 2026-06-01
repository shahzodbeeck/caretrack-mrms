#!/bin/sh
set -e

echo "Applying database migrations..."
npx prisma migrate deploy

# Seed only on first run (empty database), so restarts never wipe real data.
USER_COUNT=$(node -e "const{PrismaClient}=require('@prisma/client');const p=new PrismaClient();p.user.count().then(c=>{console.log(c);process.exit(0)}).catch(()=>{console.log(0);process.exit(0)})")
if [ "$USER_COUNT" = "0" ]; then
  echo "Database is empty — seeding mock data..."
  npx prisma db seed || echo "Seed skipped/failed (continuing)."
else
  echo "Database already has data ($USER_COUNT users) — skipping seed."
fi

echo "Starting API on :8000..."
node dist/server.js
