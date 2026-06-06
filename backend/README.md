# HK Herbals — Backend API

Express API for the HK Herbals storefront and admin panel.

## Quick start

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

API runs at **http://localhost:5000**

Health check: `GET /api/health`

## Environment (`.env`)

| Variable | Purpose |
|----------|---------|
| `PORT` | Server port (default 5000) |
| `ADMIN_USER` / `ADMIN_PASS` | Admin login |
| `JWT_SECRET` | Auth token signing |
| `SMTP_*` | Order email notifications (optional until configured) |
| `ORDER_NOTIFY_EMAIL` | Shop inbox for new orders |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start with auto-reload |
| `npm start` | Production start |

## Data storage

**MongoDB (required):** Set `MONGODB_URI` in `.env`. All catalog, orders, settings, and messages live in the `hkherb` database (`MONGODB_DB`). There is no local JSON fallback — add data via the admin panel or website checkout.

Collections: `settings`, `categories`, `products`, `gallery`, `messages`, `orders`, `cinematic`, `admins`.

Uploaded images go to `uploads/` and are served at `/uploads/...`.

## Main endpoints

**Public** (`/api/...`)
- Settings, products, categories, gallery, cinematic
- `POST /orders` — website checkout
- `POST /contact` — contact form
**Admin** (`/api/admin/...`) — requires `Authorization: Bearer <token>`
- Login, stats, CRUD for products, gallery, categories, orders, messages
- Settings, cinematic, image uploads

## Frontend

Start the React app separately:

```bash
cd ../frontend
npm run dev
```

Default API URL: `http://localhost:5000/api` (see `frontend/.env` or `VITE_API_URL`).
