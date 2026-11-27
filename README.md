# M5 Clogs.in — Web Server Engine

High-performance Node.js backend engine built with **Fastify** and **MongoDB (Mongoose)** for the [M5 Clogs.in](https://m5clogs.in) bilateral trade platform (South Korea to India logistics & brand distribution).

---

## ⚡ Tech Stack

- **Runtime**: Node.js (v20+ / v24+)
- **Framework**: [Fastify v5](https://fastify.dev/) (ultra-fast, low overhead HTTP engine)
- **Database**: MongoDB via [Mongoose v8](https://mongoosejs.com/)
- **Language**: TypeScript 5 with tsx development runner
- **Security**: `@fastify/cors`, `@fastify/jwt`

---

## 📁 Architecture Overview

```text
m5clogs-web-server/
├── src/
│   ├── config/
│   │   └── db.ts             # MongoDB connection logic with graceful fallback
│   ├── models/
│   │   ├── Product.ts        # Korean skincare & food catalog Mongoose schema
│   │   ├── Lead.ts           # Contact, wholesale partnership & newsletter leads
│   │   └── Consignment.ts    # Sea/Air freight AWB shipment tracking
│   ├── routes/
│   │   ├── product.routes.ts # /api/products CRUD endpoints
│   │   ├── lead.routes.ts    # /api/leads form submissions & admin endpoints
│   │   └── tracking.routes.ts# /api/tracking AWB lookup & dispatch status
│   └── server.ts             # Fastify server bootstrap & middleware
├── .env.example              # Environment variables template
├── tsconfig.json             # TypeScript configuration
└── package.json              # Dependencies and scripts
```

---

## 🚀 Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

```env
PORT=5000
HOST=0.0.0.0
NODE_ENV=development

# Leave empty until your MongoDB Atlas connection string is ready:
MONGODB_URI=

JWT_SECRET=m5clogs_jwt_secret_key_2026_super_safe
```

> **Note on MongoDB URI**:
> If `MONGODB_URI` is left blank, the server automatically starts in standalone/mock mode without crashing. When your MongoDB Atlas database is ready, simply paste the connection string into `MONGODB_URI` and restart.

### 3. Run Development Server

```bash
npm run dev
```

The server will start at `http://localhost:5000`.

### 4. Build for Production

```bash
npm run build
npm start
```

---

## 📡 API Endpoints

### System & Health
- `GET /` — API root status, environment and database connection state
- `GET /api/health` — Health check endpoint for uptime monitors and load balancers

### Product Catalogue (`/api/products`)
- `GET /api/products` — Filter products by `category`, `stockStatus`, `compliance`, or search query `search`
- `GET /api/products/:id` — Get single product by MongoDB ID or SKU
- `POST /api/products` — Create new product
- `PUT /api/products/:id` — Update product details, stock, or customs status
- `DELETE /api/products/:id` — Delete product

### Form Leads & Inquiries (`/api/leads`)
- `GET /api/leads` — List all website leads
- `POST /api/leads/contact` — Submit general contact form inquiry
- `POST /api/leads/partnership` — Submit wholesale & distribution partnership lead
- `POST /api/leads/newsletter` — Subscribe email to trade advisories
- `PATCH /api/leads/:id/status` — Update inquiry status (`New`, `Contacted`, `In Progress`, `Resolved`)

### Consignment Tracking (`/api/tracking`)
- `GET /api/tracking/:awb` — Look up live customs and maritime/air checkpoints by AWB
- `GET /api/tracking` — List all active consignments
