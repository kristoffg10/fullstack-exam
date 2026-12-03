# Fullstack Exam

NestJS + MySQL backend and React (Vite) frontend.

Admin / employee management with login, JWT auth, routing, and CRUD workflows.

## Prerequisites

- Node.js
- Docker (recommended) **or** MySQL running locally

## Quick start (out of the box with Docker)

```bash
# 1) Start MySQL (creates database fullstack_exam)
docker compose up -d

# 2) Backend env (matches docker-compose defaults)
cp backend/backend/.env.example backend/backend/.env
cp frontend/frontend/.env.example frontend/frontend/.env

# 3) Install
cd backend/backend && npm install
cd ../../frontend/frontend && npm install

# 4) Run
# terminal 1
cd backend/backend && npm run start:dev
# terminal 2
cd frontend/frontend && npm run dev
```

- UI: http://localhost:5173/login  
- API: http://localhost:3000  

Default admin (seeded when the admin table is empty):

- Email: `admin@example.com`
- Password: `admin1234`

## Without Docker

1. Start local MySQL and run:

   ```sql
   CREATE DATABASE fullstack_exam;
   ```

2. Copy env files as above, then set `DB_USERNAME` / `DB_PASSWORD` in `backend/backend/.env` for that machine.

3. `npm install` and start both apps the same way.

## Tests

```bash
cd backend/backend && npm test
```

## Project layout

- `backend/backend` — NestJS API (auth, admins, employees)
- `frontend/frontend` — React + Vite UI
- `docker-compose.yml` — MySQL 8 for local/grader use

## Notes

- Frontend `VITE_API_URL` must match backend `PORT` (default `http://localhost:3000`).
- With `DB_SYNCHRONIZE=true`, TypeORM creates/updates tables on startup (dev only).
- Docker MySQL defaults: user `root`, password `root`, database `fullstack_exam`.
