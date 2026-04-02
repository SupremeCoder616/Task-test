# Project Management & Collaboration Tool

A full-stack project management application built for the interview assignment. The app lets users register, create projects, manage Kanban boards, assign tasks, invite team members, and collaborate through task comments.

## Tech Stack

### Frontend

- React
- Vite
- React Router
- Fetch API
- Custom CSS

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT authentication

## Features

- User registration and login
- JWT-based protected routes
- Project creation, editing, deletion, and member invites
- Default Kanban boards for each new project
- Task creation, editing, deletion, assignment, priority, and due dates
- Task comments
- Search and filtering in the UI
- Standardized API response format

## Project Structure

```text
root/
├── client/        # React frontend
├── server/        # Express backend
├── README.md
└── API_DOCS.md
```

## Prerequisites

- Node.js 18+
- npm
- MongoDB running locally on `mongodb://127.0.0.1:27017`

## Environment Setup

### Backend

Create `server/.env` from `server/.env.example`.

Required values:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/project-management-tool
JWT_SECRET=replace-this-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
CLIENT_URLS=http://localhost:5173,http://localhost:5174,http://127.0.0.1:5173,http://127.0.0.1:5174
```

### Frontend

Create `client/.env` from `client/.env.example`.

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Installation

Install dependencies for both apps:

```bash
cd server
npm install
```

```bash
cd client
npm install
```

## Run Locally

Start the backend:

```bash
cd server
npm run dev
```

Start the frontend:

```bash
cd client
npm run dev
```

Default local URLs:

- Frontend: `http://localhost:5173` or `http://localhost:5174`
- Backend API: `http://localhost:5000/api`
- Health check: `http://localhost:5000/health`

## Available Scripts

### Server

- `npm run dev` - start the backend with nodemon
- `npm start` - start the backend normally
- `npm run check` - load the Express app for a quick sanity check

### Client

- `npm run dev` - start the Vite development server
- `npm run build` - create a production build
- `npm run preview` - preview the production build
- `npm run lint` - run ESLint

## Authentication

The frontend stores the JWT returned by the backend and sends it in the `Authorization` header:

```text
Authorization: Bearer <token>
```

All routes except register, login, and health require authentication.

## API Documentation

Detailed API documentation is available in [`API_DOCS.md`](./API_DOCS.md).

## Notes

- New projects automatically create three default boards: `Todo`, `In Progress`, and `Done`.
- The frontend uses `fetch` for API communication.
- CORS is configured for common local frontend origins during development.
