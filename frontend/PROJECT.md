# Project Specification — Iraaitaa Jewellery Storefront (Frontend)

## 1. Overview

This repository contains the public-facing frontend for **Iraaitaa**, a luxury fine jewellery e-commerce storefront built with Next.js (App Router), React, JavaScript/JSX, and Tailwind CSS.

In the current phase, the storefront runs entirely on a clean, centralized mock data and service layer designed to drop in a future Node.js, Express.js, and MySQL backend without rewriting UI components.

## 2. Technology Stack

- **Framework**: Next.js (App Router, JavaScript/JSX only)
- **UI Library**: React 19
- **Styling**: Tailwind CSS v4 + CSS3 custom design tokens
- **Icons**: Lucide React
- **Optimization**: `next/image`, `next/font/google` (`Playfair Display` & `Inter`)
- **Browser APIs**: `IntersectionObserver`, `AbortController`, `fetch`, `localStorage`
- **Quality**: ESLint (`eslint-config-next/core-web-vitals`)
- **Package Manager**: `npm`

> Strict constraint: No TypeScript/TSX, no Vite, no customer/admin authentication, no checkout/payment processing, and no backend/database implementation in this phase.

## 3. Visual Design System

### Color Palette
- Primary Background: `#FAF9F6`
- Secondary Background: `#F0EBE3`
- Primary Gold Accent: `#B89556`
- Dark Text / Ink: `#1C1C1C`
- Secondary Text: `#666666`
- Pure Surface / White: `#FFFFFF`

### Typography
- Headings: **Playfair Display** (`--font-playfair`)
- Body & UI: **Inter** (`--font-inter`)

### Design Principles & Layout Direction (GIVA-Inspired Editorial Storefront)
- Luxury, minimal editorial aesthetic inspired by modern Indian D2C fine jewellery storefronts (`giva.co`), adapted to Iraaitaa's ivory/parchment/gold palette (`#FAF9F6`, `#F0EBE3`, `#B89556`, `#1C1C1C`).
- Sticky announcement bar + clean navigation header with category mega-menu and expandable search bar.
- Full-width lifestyle hero banner, quick-tap category discovery grid, editorial featured collections, clean product cards (hover alternate image, INR pricing, strikethrough MRP & discount badge), occasion-led discovery blocks, brand story, service benefits bar, Instagram-style gallery, and structured multi-column footer.
- **Strict exclusions per project specification**: No fake star ratings/reviews, no unverified certification claims, no customer login/account icons, and no cart/checkout/payment UI in this phase.
- Crisp borders, minimal shadows, restrained transitions (`prefers-reduced-motion` respected).
- Consistent aspect ratios, INR (`₹`) currency formatting, and WCAG 2.2 AA contrast & keyboard accessibility.

## 4. Planned Pages & Routes

- `/` — Homepage
- `/products` — All products listing with filters, sorting, and infinite scroll
- `/products/[slug]` — Product details page
- `/collections` — Collections overview
- `/collections/[category]` — Category listing page
- `/collections/[category]/[subcategory]` — Subcategory listing page
- `/search` — Full search results page (`noindex`)
- `/about` — Brand story & craftsmanship
- `/contact` — Showroom & enquiry details (non-form / WhatsApp & direct contact)
- `/privacy-policy` — Privacy policy
- `/terms` — Terms and conditions
- `/maintenance` — Maintenance page UI for future integration
- Custom `404` (`not-found.jsx`), `error.jsx`, `loading.jsx`
- `robots.txt` (`app/robots.js`) and `sitemap.xml` (`app/sitemap.js`)

## 5. Architecture & Future Backend Contract

All data reads flow through `src/services/` so mock services can be switched to `NEXT_PUBLIC_API_BASE_URL` REST endpoints:

- `GET /api/products`
- `GET /api/products/:slug`
- `GET /api/categories`
- `GET /api/categories/:slug/subcategories`
- `GET /api/search`
- `GET /api/site-settings`

## 6. Phased Delivery Plan

### Storefront Frontend (Completed)
1. **Phase 1**: Project initialization, configuration, design system, and folder structure.
2. **Phase 2**: Header, footer, navigation, and complete homepage.
3. **Phase 3**: Mock data, product listing, categories, and product details.
4. **Phase 4**: Search, filtering, sorting, and infinite scrolling.
5. **Phase 5**: SEO, image optimization, lazy loading, and accessibility.
6. **Phase 6**: Browser testing, responsive testing, performance audit, and bug fixing.

### Admin Panel & Backend Integration (Node.js, Express, MySQL, Prisma)
1. **Phase 1**: Express backend setup, MySQL, Prisma models, migrations, and basic admin authentication (Argon2id + server-side sessions + CSRF + audit logging).
2. **Phase 2**: Simple admin layout, sidebar, and dashboard.
3. **Phase 3**: Product management, add product, edit product, and Multer image upload.
4. **Phase 4**: Category management, subcategory management, and ranking.
5. **Phase 5**: Emergency ON/OFF website functionality (`SiteSettings` + HTTP 503 maintenance enforcement).
6. **Phase 6**: Connect the public frontend with the backend APIs.
7. **Phase 7**: Testing, validation, and bug fixing.
