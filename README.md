# CareTrack MRMS — Medical Record Management System

A full-stack web application for managing **doctors, patients, and ICD-coded diagnoses**
for CareTrack Clinic, with secure login and role-based access control.

> Built for BTEC **Full Stack Development**. React frontend · Express + Prisma backend · PostgreSQL.

## Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Redux Toolkit, SASS (Feature-Sliced Design) |
| Backend | Express 4, TypeScript, Prisma ORM |
| Database | PostgreSQL 16 (Docker) |
| Auth | JWT (jsonwebtoken) + bcryptjs, role-based access control |

## Features

- Secure JWT login with three roles: **Admin** (full access), **Clinician** & **Doctor** (read + update only)
- Full CRUD for Doctors, Patients, and Diagnoses (ICD-coded, severity-rated)
- Patient ↔ assigned-doctor linking and a consolidated patient profile
- Dashboard, search, and filtering across every list
- 58/58 automated functional tests; Lighthouse 100 for Accessibility, Best Practices & SEO

## Project structure

```
caretrack-mrms/
├── frontend/          # React SPA (Redux, SASS, FSD)
└── backend-express/   # Express + TypeScript + Prisma REST API
```

## Running locally

```bash
# 1. Backend
cd backend-express
docker compose up -d          # PostgreSQL
cp .env.example .env          # configure DB + JWT secret
npm install
npx prisma migrate dev        # schema
npm run seed                  # demo data (15 doctors, 50 patients, 60 diagnoses)
npm run dev                   # API on http://localhost:8000/api

# 2. Frontend
cd ../frontend
npm install
npm start                     # app on http://localhost:3000
```

## Demo accounts

| Username | Password | Role |
|----------|----------|------|
| `admin` | `admin123` | Admin — full CRUD |
| `clinician` | `clinician123` | Clinician — read + update |
| `doctor` | `doctor123` | Doctor — read + update |

## Testing

```bash
cd backend-express && bash test-all.sh   # 58 assertions over the live API
```
