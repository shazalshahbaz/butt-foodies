# Butt Foodies — Full-Stack Restaurant Ordering & Management System

A full-stack single-restaurant food ordering platform built with the **MERN Stack** (React, Vite, Tailwind CSS, Node.js, Express, MongoDB), featuring **guest checkout**, an **admin-only management dashboard**, **Cloudinary image uploads**, **real-time order tracking via Socket.IO**, **1-click WhatsApp & Gmail notifications**, and **live MongoDB analytics with CSV export**.

## Features

### Customer Storefront
- Browse live MongoDB categories & products (HomePage hero banner, Menu, Product Details with sizes/add-ons).
- Guest shopping cart with server-verified pricing, discounts, and delivery fee calculation.
- Guest checkout (no customer login required) with idempotency protection.
- 1-click WhatsApp order submission (`wa.me`) and live Order Tracking (`/track/:orderNumber`) powered by Socket.IO.
- Automatic Gmail email confirmation & status updates (when customer provides an email).

### Admin Dashboard (`/admin`)
- Protected admin-only authentication (`/admin/login`) with JWT + role guard (`protect`, `authorize('admin')`).
- Full Product CRUD with multi-image Cloudinary uploads and live storefront sync.
- Real-time Order Management (Confirm, Reject, Preparing, Ready, Out for Delivery, Delivered, Cancel with reason, ETA updates, audit trail, 1-click WhatsApp ETA message).
- Advanced Analytics & Reporting (`/admin/reports`):
  - Revenue KPIs (Total, Today, Last 7 Days, Last 30 Days), Total Orders, Avg Order Value, Total Customers, Pending & Cancelled Orders.
  - Excludes Cancelled, Rejected, Refunded, and unpaid Online orders from revenue totals.
  - 4 interactive Recharts visualizations (Daily Sales Line, Monthly Revenue Bar, Category Distribution Pie, Order Status Distribution Bar).
  - Best-selling & least-selling foods, popular categories, payment method breakdown, custom date filters, and CSV report export.

### Payment & Notification Status
- **Active:** Cash on Delivery (`COD`), 1-click WhatsApp (`wa.me`), Gmail SMTP email alerts (`nodemailer`).
- **Safely Disabled Until Keys Added:** JazzCash, EasyPaisa, Card Gateway adapters (`503` until merchant credentials configured), paid SMS provider, and Meta WhatsApp Cloud API.

## Tech Stack
- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, Recharts, Lucide React, Socket.IO Client
- **Backend:** Node.js (ESM), Express.js, Mongoose, JWT, `bcryptjs`, `express-validator`, Multer, Cloudinary, Nodemailer, Socket.IO
- **Database:** MongoDB (local MongoDB Compass for development; MongoDB Atlas ready for cloud deployment)

## Architecture

```mermaid
flowchart LR
  Customer["Customer Browser (React + Vite)"] -->|REST / Socket.IO| API["Express API + Socket.IO Server"]
  Admin["Admin Dashboard (/admin)"] -->|JWT + REST / Socket.IO| API
  API --> DB[("MongoDB")]
  API --> Cloud["Cloudinary (Images)"]
  API --> Email["Gmail SMTP (Nodemailer)"]
  Customer -.->|1-Click wa.me| WA["WhatsApp"]
  Admin -.->|1-Click wa.me| WA
```

## Project Screenshots
Create a `screenshots/` folder in the repo root and add your images:
- `screenshots/home.png` — Customer HomePage with Hero Banner
- `screenshots/menu.png` — Live MongoDB Menu
- `screenshots/admin-orders.png` — Real-Time Admin Order Management
- `screenshots/analytics.png` — Analytics & Recharts Dashboard

## Local Installation & Setup

### Prerequisites
- Node.js v18+ (tested on v22)
- MongoDB (local MongoDB Compass or MongoDB Atlas)

### 1. Clone & Install
```bash
git clone <your-repo-url>
cd butt-foodies
npm install
npm install --prefix server
npm install --prefix client
```

### 2. Configure Environment Variables
Copy `.env.example` files and fill in your own values (**never commit `.env` files**):
- `server/.env`:
  - `NODE_ENV`, `PORT`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`
  - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
  - `EMAIL_USER`, `EMAIL_PASS` (16-letter Google App Password), `ADMIN_NOTIFICATION_EMAIL`
- `client/.env`:
  - `VITE_API_URL=http://localhost:5000/api`

### 3. Seed Initial Data (Local Development)
Run inside `server/`:
```bash
cd server
node src/scripts/seedCategories.js
node src/scripts/seedAdmin.js
node src/scripts/seedProducts.js
```

*(Default local demo admin seeded by `seedAdmin.js`: `admin@buttfoodies.pk` / `Password123` — **change immediately for production**.)*

### 4. Start Development Servers
From the project root:
```bash
npm run dev
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`
- Health Check: `http://localhost:5000/api/health`

## API Endpoints Overview
- **Health:** `GET /api/health`
- **Auth:** `POST /api/auth/login`
- **Catalog:** `GET /api/categories`, `GET /api/products`, Admin CRUD on `/api/products`
- **Uploads:** `POST /api/uploads`, `DELETE /api/uploads` (Admin)
- **Orders:** `POST /api/orders` (Public Guest), `GET /api/orders/track/:orderNumber` (Public), Admin list & status updates on `/api/orders`
- **Payments:** `GET /api/payments/methods`, `POST /api/payments/initiate`, `POST /api/payments/webhook/:provider`
- **Analytics (Admin):** `GET /api/analytics/dashboard`, `GET /api/analytics/export`

## Security Highlights
- Password hashing with `bcryptjs` and JWT bearer auth on admin routes.
- Role-based authorization (`protect`, `authorize('admin')`).
- Custom NoSQL operator injection sanitizer & security headers (`server/src/middleware/security.js`).
- Rate limiting and server-side order pricing/validation.
- Timing-safe payment webhook verification (adapters disabled until credentials configured).

## Production Deployment Notes
- **Frontend:** Build with `cd client && npm run build` and deploy to **Vercel** (includes `client/vercel.json` for SPA routing).
- **Backend:** Deploy `server/` to **Render** or **Railway** with `start` command `node src/server.js`.
- **Database:** Switch `MONGODB_URI` to a cloud **MongoDB Atlas** cluster (local Compass is for development only).
- **CORS & HTTPS:** Set `CLIENT_URL` on the backend to your deployed frontend domain; HTTPS is provided automatically by Vercel/Render.

## License
Built as a custom full-stack project for Butt Foodies.