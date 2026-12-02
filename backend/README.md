# Iraaitaa Backend — Express + Prisma + MySQL

REST API and admin backend for the Iraaitaa fine jewellery storefront.

## Setup

1. Ensure MySQL is running and create the database (`iraaitaa_db`).
2. Copy `.env.example` to `.env` and fill in `DATABASE_URL`, `SESSION_SECRET`, and admin seed credentials:

```bash
cp .env.example .env
```

3. Install dependencies, run Prisma migrations, and seed the initial admin account:

```bash
npm install
npx prisma migrate dev --name init
npm run prisma:seed
```

4. Start the development server:

```bash
npm run dev
```

## Scripts

- `npm run dev` — Start Express server with Node file watch
- `npm run start` — Start Express server
- `npm test` — Run backend test suite
- `npm run prisma:generate` — Generate Prisma client
- `npm run prisma:migrate` — Run database migrations
- `npm run prisma:seed` — Seed initial admin & site settings from environment variables
