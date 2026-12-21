# 04 — Vercel Readiness Checklist

| Check | Status | Evidence |
|---|---|---|
| Frozen-lockfile install | **PASS (with workaround)** | `pnpm --config.manage-package-manager-versions=false install --frozen-lockfile` succeeded (`+363`, pnpm `10.33.0`). Plain `pnpm` fails due to `"packageManager": "pnpm@12.3.4"` (`AppData\Local\pnpm\.tools\pnpm\12.3.4` missing). |
| Node engine alignment | **FAIL** | `package.json` specifies `"engines": { "node": "24.x" }`; local environment runs `v22.19.0` (warning emitted during install/build/start). |
| Typecheck (`tsc --noEmit`) | **PASS** | Exit code `0`. |
| Lint (`eslint`) | **FAIL** | `eslint` not installed, no ESLint config, no `lint` script (`ESLINT_EXIT=1`). |
| Automated tests | **FAIL / NOT VERIFIED** | No test runner, no test script, no test files. |
| Production build (`next build`) | **PASS** | Exit code `0` on Next.js `16.4.6` (Turbopack). Static: `/`, `/_not-found`, `/outlets`, `/privacy`, `/shop`. Dynamic: `/order`, `/outlets/[slug]`, `/shop/[category]`, `/shop/[category]/[slug]`. |
| `next.config.mjs` clean (no `ignoreBuildErrors`, `ignoreDuringBuilds`, `images.unoptimized`) | **PASS** | None of those flags are present. |
| `vercel.json` `regions: ["cpt1"]` | **PASS** | `vercel.json:3` sets `"regions": ["cpt1"]`. |
| Node runtime & `maxDuration` on order/notification routes | **NOT VERIFIED** | No API routes or Server Actions exist yet. |
| `lib/env.ts` validated env handling | **FAIL (missing)** | No `lib/env.ts` exists. Only `process.env.NODE_ENV` is referenced (`app/layout.tsx:45`). |
| No secrets with `NEXT_PUBLIC_` prefix | **PASS** | 0 occurrences of `NEXT_PUBLIC_` in repo source or built `.next/static`. |
| Service-role client unreachable from client bundle | **PASS (N/A)** | No Supabase client or `service_role` string anywhere in source or `.next/static`. |
| Caching: ISR with tags + admin revalidation; dynamic `no-store` on order/admin/API | **FAIL** | `/`, `/shop`, `/outlets`, `/privacy` return `s-maxage=31536000` (static forever, no ISR/tags). `/shop/[category]`, `/shop/[category]/[slug]`, `/outlets/[slug]` return `no-store` (missing `generateStaticParams`). `/order` returns `no-store` (expected). |
| `robots.txt` | **FAIL** | `404 Not Found`. |
| `sitemap.xml` | **FAIL** | `404 Not Found`. |
| Admin `noindex` | **NOT VERIFIED** | `/admin` does not exist (`404`). |
| Custom `404` & `500` pages | **FAIL** | No `app/not-found.tsx`, `app/error.tsx`, or `app/global-error.tsx`. Default Next.js 404 renders black screen in dark mode. |
| Favicon & OG image | **FAIL** | `/favicon.ico` (`404`), `/opengraph-image` (`404`), no `<link rel="icon">` in `<head>`. `public/icon.svg` is the v0 logo and unreferenced. |
| `/api/health` | **FAIL** | `404 Not Found`. |
| Header: `X-Content-Type-Options: nosniff` | **PASS** | Present on all tested routes. |
| Header: `Referrer-Policy` | **PARTIAL** | `strict-origin-when-cross-origin` on all routes; `no-referrer` not set for confirmation route (route not built). |
| Header: `Strict-Transport-Security` | **PASS (minor note)** | `max-age=63072000` present (consider adding `; includeSubDomains; preload`). |
| Header: `Permissions-Policy` | **PASS** | `camera=(), microphone=(), geolocation=()`. |
| Header: `Content-Security-Policy` | **FAIL** | Missing on all routes. |
| Header: `X-Frame-Options` / `frame-ancestors` | **FAIL** | Missing on all routes. |
| Production dependency audit (`pnpm audit --prod`) | **FAIL** | 35 vulnerabilities (1 critical, 4 high, 26 moderate, 4 low) — 33/35 from `shadcn` in `dependencies`; `next@16.4.6` behind Dec 2026 patch `16.5.2`. |
| Supabase Auth URL configuration & staging vs prod env scoping | **NOT VERIFIED** | Supabase is not integrated yet; no `.env*` files present. |

## CSP / Static-Render Tradeoff Note
No CSP is implemented today. When adding CSP on Next.js 16 + Vercel:
- **Strict per-request nonce CSP** forces dynamic rendering (breaks `s-maxage`/ISR static caching on public pages unless scoped carefully or paired with hash/static policies).
- Recommended approach: apply a **static, strict CSP** (no `'unsafe-eval'`, minimal script hashes/allowlists for Next.js + Turnstile + Vercel Analytics if enabled, `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`) on public ISR pages so caching stays fast, and use strict **per-request nonce CSP** (or tighter policy) on `/admin`, `/order`, and confirmation routes that are already `no-store`.
