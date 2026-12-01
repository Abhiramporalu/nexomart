# SmartMart — Full-Stack E-Commerce Web Application

SmartMart is a responsive, full-stack e-commerce application built with **React**, **Node.js / Express**, and **Neon PostgreSQL**. It features JWT authentication, role-based access control (`customer` and `admin`), dynamic product catalog browsing/search/filtering/sorting/pagination, product detail pages with live stock validation, and a persistent shopping cart backed by PostgreSQL (with automatic `localStorage` guest cart sync on login).

---

## Technology Stack

- **Frontend:** React 19, Vite, React Router DOM v7, Axios, Tailwind CSS v4, Lucide Icons
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcrypt`, `express-validator`, `helmet`, `cors`, `express-rate-limit`
- **Database:** PostgreSQL hosted on **Neon** using the `pg` driver with parameterized SQL queries

---

## Project Structure

```text
Smartmart/
├── backend/
│   ├── src/
│   │   ├── config/        # Environment validation & Neon PostgreSQL pool
│   │   ├── controllers/   # Request/response handlers
│   │   ├── db/            # schema.sql, migrate.js, seed.js
│   │   ├── middleware/    # Auth, RBAC, rate limiting, validation, errors
│   │   ├── models/        # Parameterized SQL queries
│   │   ├── routes/        # Express REST API routes
│   │   ├── services/      # Business logic
│   │   ├── utils/         # ApiError, asyncHandler, JWT, validators
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/             # Automated API integration tests
│   ├── .env.example
│   ├── render.yaml
│   ├── railway.json
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── assets/        # SmartMart SVG logo
│   │   ├── components/    # Navbar, Footer, ProductCard, ProtectedRoute, etc.
│   │   ├── context/       # AuthContext, CartContext, ToastContext
│   │   ├── hooks/         # useAuth, useCart, useToast
│   │   ├── layouts/       # MainLayout
│   │   ├── pages/         # Home, Products, ProductDetails, Cart, Login, Register, Profile, Admin
│   │   ├── services/      # Axios client & API service wrappers
│   │   └── utils/         # Formatters & form validators
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
├── docs/
│   └── API.md             # Full REST API reference
└── README.md
```

---

## Local Development Setup

### 1. Create a Neon PostgreSQL Database
1. Sign in at [neon.tech](https://neon.tech) and create a project (e.g. `smartmart`).
2. Copy the PostgreSQL connection string (`postgresql://...?sslmode=require`).

### 2. Configure & Run Backend
```bash
cd backend
cp .env.example .env
```
Edit `backend/.env` and set:
- `DATABASE_URL` — your Neon PostgreSQL connection string
- `JWT_SECRET` — a strong random secret (32+ characters)
- `FRONTEND_URL` / `CORS_ORIGINS` — `http://localhost:5173`

Install dependencies, run database migrations + seed sample data, and start the API server:
```bash
npm install
npm run db:setup
npm run dev
```
The API will be available at `http://localhost:5001` (health check: `http://localhost:5001/api/health`).

> **Seeded Accounts (from `npm run db:seed`):**
> - **Admin:** `admin@smartmart.com` / `Admin@SmartMart2026!` (override via `SEED_ADMIN_EMAIL` & `SEED_ADMIN_PASSWORD`)
> - **Demo Customer:** `demo@smartmart.com` / `Demo@SmartMart2026!`

### 3. Configure & Run Frontend
```bash
cd frontend
cp .env.example .env
```
Verify `frontend/.env` has:
```env
VITE_API_URL=http://localhost:5001/api
VITE_APP_NAME=SmartMart
```
Install dependencies and start Vite:
```bash
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Running Tests & Production Build

- **Backend API Tests:**
  ```bash
  cd backend
  npm test
  ```
- **Frontend Production Build:**
  ```bash
  cd frontend
  npm run build
  ```

---

## Deployment Guide

### 1. Database (Neon)
- Ensure your Neon project is created and `sslmode=require` is included in `DATABASE_URL`.
- Run migrations against production Neon DB:
  ```bash
  DATABASE_URL="your_neon_url" JWT_SECRET="your_secret" npm --prefix backend run db:setup
  ```

### 2. Backend (Render or Railway)
- **Render:** Connect the repository and select `backend` as the Root Directory (or use `backend/render.yaml`).
  - Build command: `npm install`
  - Start command: `npm run db:migrate && npm start`
  - Environment variables:
    - `NODE_ENV=production`
    - `DATABASE_URL=<neon-connection-string>`
    - `JWT_SECRET=<strong-random-secret>`
    - `CORS_ORIGINS=https://<your-vercel-app>.vercel.app`
    - `FRONTEND_URL=https://<your-vercel-app>.vercel.app`
- **Railway:** Deploy `backend/` using `backend/railway.json` and the same environment variables above.

### 3. Frontend (Vercel)
- Import the repository in Vercel and set **Root Directory** to `frontend`.
- Framework Preset: **Vite** (`npm run build`, output directory `dist`).
- `frontend/vercel.json` is included to rewrite SPA client routes to `/index.html`.
- Set Environment Variable in Vercel:
  - `VITE_API_URL=https://<your-render-or-railway-domain>/api`
- After Vercel deploys, copy your production `.vercel.app` URL into the backend's `CORS_ORIGINS` env variable and redeploy/restart the backend.

---

## API Documentation

See [docs/API.md](./docs/API.md) for full request/response specifications for Authentication, Products, Categories, and Cart endpoints.
