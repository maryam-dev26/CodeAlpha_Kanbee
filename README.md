# Kanbee

Kanbee is a full-stack project and task management application built as part of the
CodeAlpha Full Stack Development Internship.

It lets a user register, log in, organize projects, and manage the tasks inside each
project. Today's milestone covers the backend foundation and a ready-to-develop
frontend shell.

## Tech Stack

**Frontend**
- React
- TypeScript
- Vite
- Tailwind CSS v4

**Backend**
- Node.js (ES Modules)
- Express.js
- MongoDB + Mongoose
- JWT authentication with HTTP-only cookies
- bcryptjs, Helmet, CORS, cookie-parser

## Repository Layout

```
kanbee/
├── frontend/   # React + TypeScript + Vite + Tailwind CSS v4
├── backend/    # Express API (ES Modules) + MongoDB
├── .gitignore
└── README.md
```

The frontend and backend are independent packages, each with its own `package.json`
and `node_modules`.

## Getting Started

### Backend

```bash
cd backend
npm install
cp .env.example .env   # then fill in the values
npm run dev
```

The API listens on `http://localhost:5000` by default. Health check:
`GET /api/health`.

If no local MongoDB is running, start the repo-local development database in a
separate terminal before starting the API:

```bash
npm run db:dev
```

It listens on `mongodb://127.0.0.1:27017/kanbee` and keeps its data in
`backend/.mongo-data`. The API must use a MongoDB user that has read/write access
to the database named in `MONGODB_URI`; otherwise authentication requests fail
with an Atlas/MongoDB authorization error.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env   # optional, defaults to http://localhost:5000
npm run dev
```

The app runs on `http://localhost:5173` by default.

## Environment Variables

See `backend/.env.example` and `frontend/.env.example`.

## Deployment Notes

- Backend (Render): set `NODE_ENV=production`, `MONGODB_URI` (Atlas), both JWT
  secrets, and `CLIENT_URL` to the exact Vercel origin (no trailing slash).
- Frontend (Vercel): set `VITE_API_URL` to the Render API URL.
- Cross-site cookies: when the frontend and API are on different domains, session
  cookies are third-party cookies. Safari (and some Chrome configurations) block
  these, which can break login. The simplest mitigation is to proxy `/api` from
  Vercel to Render with a rewrite and set `VITE_API_URL` to the Vercel origin, so
  the cookies become first-party.

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Log in a user |
| POST | `/api/auth/refresh` | Rotate the refresh session and issue a new access token |
| POST | `/api/auth/logout` | Log out a user and revoke the refresh session |
| GET | `/api/auth/me` | Get the current user |
| POST | `/api/projects` | Create a project |
| GET | `/api/projects` | List the current user's projects |
| GET | `/api/projects/:projectId` | Get one project |
| PATCH | `/api/projects/:projectId` | Update a project |
| DELETE | `/api/projects/:projectId` | Delete a project and its tasks |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks/project/:projectId` | List tasks in a project |
| GET | `/api/tasks/:taskId` | Get one task |
| PATCH | `/api/tasks/:taskId` | Update a task |
| DELETE | `/api/tasks/:taskId` | Delete a task |
