# Iraaitaa Backend — Express + Mongoose + MongoDB

REST API and admin backend for the Iraaitaa fine jewellery storefront.

## Setup

1. Copy `.env.example` to `.env` and fill in `MONGODB_URI` (local MongoDB or MongoDB Atlas connection string), `SESSION_SECRET`, and admin seed credentials:

```bash
cp .env.example .env
```

2. Install dependencies and seed the initial admin, site settings, categories, subcategories, and sample products:

```bash
npm install
npm run seed
```

3. Start the server:

```bash
npm run dev
```

## Scripts

- `npm run dev` — Start Express server with Node file watch
- `npm run start` — Start Express server
- `npm test` — Run backend test suite
- `npm run seed` — Seed initial admin, site settings, and catalog into MongoDB
