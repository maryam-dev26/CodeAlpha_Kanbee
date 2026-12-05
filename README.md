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

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Log in a user |
| POST | `/api/auth/logout` | Log out a user |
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
