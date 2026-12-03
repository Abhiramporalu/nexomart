# NexoMart — Full-Stack E-Commerce Web Application

NexoMart is a responsive, full-stack e-commerce application built with **React**, **Node.js / Express**, and **Neon PostgreSQL**. It features JWT authentication, role-based access control (`customer` and `admin`), dynamic product catalog browsing/search/filtering/sorting/pagination, interactive size/colour variant selection with colour-specific image switching, a persistent shopping cart backed by PostgreSQL (with automatic `localStorage` guest cart sync on login), and transactional checkout with order history.

---

## Quick Demo Access (For Reviewers & Interviewers)

Want to test the live application without creating a new account?

1. Open the **Log In** page (`/login`).
2. Click **"1-Click Demo Customer Login"** (or enter the credentials below):
   - **Email:** `demo@smartmart.com`
   - **Password:** `Demo@SmartMart2026!`
3. Browse products across all 6 categories, switch sizes & colours, test **Add to Cart** / **Buy Now**, complete a simulated **Checkout** (`UPI` / `Card` / `COD`), and view your receipt under **My Orders** (`/orders`).

---

## Key Features

- **Catalog & Search:** Category filtering, full-text search across product names/descriptions/categories, sorting (`newest`, `price_asc`, `price_desc`, `rating`), and backend-driven pagination.
- **Product Variants:** Interactive size/variant pills and colour swatches with support for colour-specific product image switching.
- **Persistent Cart & Guest Sync:** Logged-in carts persist to PostgreSQL (`carts` & `cart_items`); guest carts persist in `localStorage` and automatically merge on login/registration.
- **Transactional Checkout & Orders:** Atomic order creation inside PostgreSQL transactions (`FOR UPDATE` row locking), stock validation & deduction, shipping calculation, and order receipts.
- **Admin CRUD & Security:** Role-based access control (`admin` vs `customer`), `bcrypt` password hashing, `helmet`, CORS origin protection, `express-rate-limit`, and parameterized `pg` SQL queries.

---

## Technology Stack

- **Frontend:** React 19, Vite, React Router DOM v7, Axios, Tailwind CSS v4, Lucide Icons
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcrypt`, `express-validator`, `helmet`, `cors`, `express-rate-limit`
- **Database & Hosting:** PostgreSQL hosted on **Neon** (`pg`), deployed on **Vercel**

---

## Project Structure

```text
nexomart/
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
│   │   ├── assets/        # NexoMart SVG logo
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
VITE_APP_NAME=NexoMart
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

### 2. Backend on Vercel (`backend/`)
- Import `Abhiramporalu/nexomart` in Vercel and set **Root Directory** to `backend`.
- `backend/api/index.js` and `backend/vercel.json` route all API traffic through Express as a Vercel Serverless Function.
- Environment variables in Vercel (Backend project):
  - `NODE_ENV=production`
  - `DATABASE_URL=<neon-connection-string>`
  - `DB_SSL_DISABLE=false`
  - `JWT_SECRET=<strong-random-secret>`
  - `JWT_EXPIRES_IN=7d`
  - `FRONTEND_URL=https://<your-frontend-project>.vercel.app`
  - `CORS_ORIGINS=https://<your-frontend-project>.vercel.app,http://localhost:5173`

### 3. Frontend on Vercel (`frontend/`)
- Import `Abhiramporalu/nexomart` as a second Vercel project and set **Root Directory** to `frontend`.
- Framework Preset: **Vite** (`npm run build`, output directory `dist`).
- `frontend/vercel.json` is included to rewrite SPA client routes to `/index.html`.
- Environment variables in Vercel (Frontend project):
  - `VITE_API_URL=https://<your-backend-project>.vercel.app/api`
  - `VITE_APP_NAME=NexoMart`
- After the Frontend deploys, copy its `.vercel.app` URL into the Backend Vercel project's `FRONTEND_URL` and `CORS_ORIGINS` env variables and redeploy the Backend project.

---

## API Documentation

See [docs/API.md](./docs/API.md) for full request/response specifications for Authentication, Products, Categories, and Cart endpoints.
