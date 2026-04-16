# ENGINEER_CORE_v1.0 Workspace

Separated full-stack portfolio project.

## Structure

```text
backend/   Fastify + TypeScript API + Node SQLite database
frontend/  Vite + React + TypeScript + Tailwind CSS frontend
```

## Requirements

- Node.js 24 or newer
- npm

## Install

```bash
npm install
```

## Run The Backend

```bash
npm run db:seed
npm run dev:backend
```

Backend URL:

```text
http://localhost:3000
```

API endpoints:

- `GET /api/health`
- `GET /api/stats`
- `GET /api/projects`
- `GET /api/skills`
- `POST /api/contact`

Local database:

```text
%LOCALAPPDATA%/EngineerCorePortfolio/portfolio.db
```

## Run The Frontend

Open a second terminal:

```bash
npm run dev:frontend
```

Frontend URL:

```text
http://localhost:5173
```

Vite proxies `/api` requests to `http://localhost:3000` during development.

## Build

```bash
npm run build
```

## Check Types

```bash
npm run check
```
