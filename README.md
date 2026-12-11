# CRUD Application in React

![CRUD Application Cover](./cover.jpg)

A React + Vite + Tailwind CSS CRUD application for managing users (Create, Read, Update, Delete, and Search), configured to run cleanly locally and deploy on **Vercel** with **Neon Postgres**.

## Tech Stack

- **Frontend:** React 18, Vite, React Router DOM, Axios, Tailwind CSS
- **Local Dev API:** Built-in Vite dev middleware serving `/api/users` and `/api/users/:id` from `db.json`
- **Production API (Vercel):** Vercel Serverless Functions (`api/users/index.js`, `api/users/[id].js`) backed by **Neon Postgres** (`pg` + `@vercel/functions`)

## Running Locally

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

`npm run dev` runs Vite with a local API middleware serving `/api/users` and `/api/users/:id` directly from `db.json` — no separate server terminal required.

### Available Scripts

- `npm run dev` — Start Vite dev server with local `/api/users` API (`db.json`)
- `npm run build` — Build production static assets to `dist/`
- `npm run lint` — Run ESLint
- `npm run preview` — Preview the production build locally

## Deploying to Vercel

1. Push this repository to GitHub.
2. Import the project in **Vercel** (**Add New → Project**).
3. Add the `DATABASE_URL` environment variable in Vercel (**Project Settings → Environment Variables**) pointing to your Neon Postgres pooled connection string.
4. Deploy — Vercel automatically builds with `npm run build` (`dist/`), serves SPA routes via `vercel.json`, and deploys `/api/users` and `/api/users/:id` from `api/`.
