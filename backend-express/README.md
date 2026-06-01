# CareTrack MRMS — Backend (Express + TypeScript + Prisma)

This is the Node.js/Express rewrite of the original Django REST Framework backend.
It exposes the same `/api/` contract the React frontend already consumes, so the
frontend works unchanged (apart from sending the JWT access token).

## Stack

| Concern         | Django (old)            | Express (new)              |
|-----------------|-------------------------|----------------------------|
| Framework       | Django + DRF            | Express 4 + TypeScript     |
| ORM             | Django ORM              | Prisma                     |
| Database        | PostgreSQL              | PostgreSQL                 |
| Auth            | SimpleJWT               | jsonwebtoken (HS256)       |
| Passwords       | PBKDF2                  | bcryptjs                   |
| Validation      | DRF serializers         | Hand-mapped + Zod-ready    |
| RBAC            | DRF permission classes  | Express middleware         |

## Run

```bash
# 1. Start PostgreSQL (Docker)
docker compose up -d

# 2. Install deps
npm install

# 3. Apply schema + generate client
npx prisma migrate dev

# 4. Seed demo data (15 doctors, 50 patients, 60 diagnoses, admin/clinician)
npm run seed

# 5. Start the API on http://localhost:8000/api/
npm run dev
```

## Demo accounts

| Username    | Password       | Role      | Access                         |
|-------------|----------------|-----------|--------------------------------|
| `admin`     | `admin123`     | admin     | Full CRUD on every resource    |
| `clinician` | `clinician123` | clinician | Read + update; no create/delete |

## API surface (MRMS core)

| Path                                   | Methods            | Notes                          |
|----------------------------------------|--------------------|--------------------------------|
| `/api/token/`                          | POST               | Obtain access + refresh        |
| `/api/token/refresh/`                  | POST               | Refresh access                 |
| `/api/doctors/`, `/api/doctors/:id/`   | GET POST PATCH DELETE | Soft delete; `:id/patients/` |
| `/api/diseases/`, `/api/diseases/:id/` | GET POST PATCH DELETE | ICD-coded diagnoses          |
| `/api/user/patient/`                   | GET                | Minimal list                   |
| `/api/user/patient/list/`              | GET                | Full list (+ `filter_paid`)    |
| `/api/user/patient/profile/:id/`       | GET PATCH          | Profile + diseases + doctor    |
| `/api/user/patient/delete/:id/`        | DELETE             | Soft delete (admin)            |
| `/api/user/staff/crud/...`             | GET POST PATCH DELETE | Staff management            |
| `/api/job_info/job_get/job_list/`      | GET                | Roles                          |
| `/api/branch_info/branch_get/`         | GET                | Branches                       |

All data routes require a valid JWT. Writes on doctors/diseases/staff/jobs require
the **admin** role; clinicians get read + update only.
