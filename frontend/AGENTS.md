<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Agent Development Guidelines — Iraaitaa Frontend

## Core Stack & Language Rules

- **JavaScript & JSX only**: Do not introduce TypeScript (`.ts`/`.tsx`) files or dependencies.
- **App Router**: Use Server Components by default; add `'use client'` only for interactive leaf components.
- **Next.js 16 Compatibility**: `cacheComponents: true` and `partialPrefetching: true` are enabled in `next.config.mjs`. Check `node_modules/next/dist/docs/` when using dynamic data, `searchParams`, `cookies()`, or non-deterministic values.
- **Minimal Dependencies**: Use Tailwind CSS v4, Lucide React, Next.js built-ins (`next/image`, `next/font`, `next/link`), and standard Web APIs.

## Architecture & Data Rules

- Never hardcode product, category, or brand contact details inside UI components.
- Read branding, colors, contact details, and feature flags from `src/config/`.
- Read products, categories, subcategories, and site settings from `src/services/`.
- Never fabricate customer reviews, ratings, certifications, or business contact claims.
- Do not add backend servers, Next.js API routes, databases, authentication, checkout, or fake contact forms.

## UI, Accessibility & Security Rules

- Follow the centralized luxury palette (`#FAF9F6`, `#F0EBE3`, `#B89556`, `#1C1C1C`, `#666666`, `#FFFFFF`).
- Target WCAG 2.2 AA: keyboard navigation, visible focus states, semantic HTML5, proper ARIA attributes, and `prefers-reduced-motion` support.
- Use `next/image` with explicit dimensions/aspect ratios to prevent CLS.
- Never use `dangerouslySetInnerHTML` for untrusted content; safely serialize JSON-LD.
- Keep `PROGRESS.md` updated at the end of every phase.
- Run `npm run lint` and `npm run build` before marking a phase complete.
