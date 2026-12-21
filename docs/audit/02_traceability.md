# 02 — Spec Traceability Matrix

> [!WARNING]
> `docs/wolatari_farms_build_prompt.md` and `AGENTS.md` are **not present** in this repository, and the Scope line still reads `[[FILL IN, e.g. 1–3]]`. Therefore, numbered spec clauses from sections 1–13 and 17 cannot be traced line-by-line and are marked **NOT VERIFIED (spec file missing)**. The table below maps every requirement explicitly referenced in the audit prompt against what exists in the repository today.

| Area / Requirement | Prompt Stage | Files | Status | Note |
|---|---|---|---|---|
| Foundation: Next.js App Router + Tailwind + TypeScript strict | 1 | `package.json`, `tsconfig.json`, `app/globals.css` | Partial | Strict TS + Tailwind v4 work; ESLint missing, `packageManager: pnpm@12.3.4` broken locally, Node `24.x` vs `v22.19.0` |
| Data layer: Supabase DB, migrations, RLS | 1 | — | Missing | Uses local Markdown `v0-cms` (`.v0-cms/*.md`), not Supabase |
| Design tokens & typography | 1 | `app/globals.css`, `app/layout.tsx` | Implemented | Editorial forest/mist/yolk palette, Cormorant Garamond + DM Sans; focus-ring contrast fails 3:1 |
| Public browsing: Home, Shop, Category, Product detail, Outlets, Outlet detail, Privacy | 1 | `app/**/page.tsx` | Partial | All 8 routes render cleanly; no photos, all prices `null`, `priceIsEstimate` & `hoursNote` unused, no `generateStaticParams` or ISR tags |
| Correct outlet numbers (`2349068766623`, `2349037922467`, `2349130237801`) | 1 | `.v0-cms/outlets/*.md` | Implemented | All 3 match exact spec numbers; **note** `app/outlets/[slug]/page.tsx:21` reads `phoneE164` instead of `whatsappE164` for `wa.me` |
| Database-driven header/footer phone numbers | 1 | `components/shared/site-header.tsx`, `site-footer.tsx` | Deviates | Hardcoded `+2349068766623` / `0906 876 6623` |
| Device split (separate mobile vs desktop components/images) | 1 | `components/shared/*` | Missing | Single responsive DOM tree; identical 9 scripts loaded on mobile and desktop |
| Real farm & product imagery | 1 | `public/`, `components/shared/photo-placeholder.tsx` | Missing | All imagery is `PhotoPlaceholder`; `public/` contains only unreferenced v0 boilerplate |
| Opening hours (`Africa/Lagos`), site banner (`banner_active`), `ordering_paused` / `closed_message` | 1–2 | — | Missing | No settings table, no banner, no Lagos timezone logic, no ordering-paused gate |
| Basket, quantities, variants, pickup/delivery, server-recomputed totals, persisted orders, confirmation page w/ URL fragment token, `whatsapp_clicked_at` | 2 | `app/order/page.tsx`, `components/shared/order-inquiry-form.tsx` | Missing / Deviates | `/order` is a client-only WhatsApp redirect form with no persistence, no order code, no qty/delivery fields |
| `wa.me` text `encodeURIComponent`-ed | 2 | `components/shared/order-inquiry-form.tsx:38`, `outlet-card.tsx:8`, `app/outlets/[slug]/page.tsx:22` | Implemented | Properly encoded in all 3 places |
| Notifications: Resend email, Termii SMS, QStash unsigned rejection, reminder once, daily SMS cap, notification log | 2 | — | Missing (Prompt 2) | None present |
| Admin panel: Realtime orders, status changes, availability toggle, audit log, outlet scoping, uploads | 2 | — | Missing (Prompt 2) | `/admin` returns `404` |
| `lib/env.ts` validated env handling & no `NEXT_PUBLIC_` secrets | 1–3 | — | Missing | No `lib/env.ts`; no secret env vars exist yet |
| Security: RLS (anon + authenticated), anti-tampering, IDOR/enumeration, admin authz, MFA, lockout, forced password change, Turnstile, rate limits, honeypot, min fill time, blocklist, idempotency, upload checks, `create-superadmin.ts` | 3 | — | Missing (Prompt 3) | No backend/auth/storage exists to protect or test |
| Security headers (CSP, HSTS, `frame-ancestors`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`) | 3 | `next.config.mjs` | Partial | Has `nosniff`, `Referrer-Policy`, `HSTS` (without `includeSubDomains; preload`), `Permissions-Policy`; **missing CSP and `frame-ancestors` / `X-Frame-Options`** |
| Automated tests (unit/integration/E2E) | 3 | — | Missing (Prompt 3) | No test framework, script, or test files |
| Motion pass: GSAP, Lenis, Motion `LazyMotion`/`m.*`, shared-element transition, `(hover: hover) and (pointer: fine)` gating, `< 700 ms` curtain | 4 | `app/globals.css` | Missing (Prompt 4) | `prefers-reduced-motion` rule exists (`globals.css:331-334`); hover effects are **not** gated by `(hover: hover) and (pointer: fine)` |
| `vercel.json` `regions: ["cpt1"]` | 5 | `vercel.json` | Implemented | Sets `regions: ["cpt1"]` |
| Performance budget (~170 KB gz JS, LCP < 2.5 s) | 5 | `.next/static/chunks/` | Partial / Fails JS budget | Home (`/`) first-load JS is **`180.33 KB` gz** (`582.54 KB` raw); Lighthouse **NOT VERIFIED** (CLI not installed) |
| SEO: `robots.txt`, `sitemap.xml`, `canonical`, OG image, favicon, `LocalBusiness` JSON-LD, `/r/[outlet]` | 5 | `app/layout.tsx` | Missing (Prompt 5) | All missing (`404` for `/robots.txt`, `/sitemap.xml`, `/favicon.ico`, `/opengraph-image`, `/r/farm`); no canonical/OG/JSON-LD |
| Ops: `/api/health`, custom `404` (`not-found.tsx`) & `500` (`error.tsx`) | 5 | — | Missing (Prompt 5) | `/api/health` is `404`; default Next.js 404 renders black screen in dark mode |
| Exact spec sections 1–13 & 17 clauses | — | `docs/wolatari_farms_build_prompt.md` | **NOT VERIFIED** | Build spec file missing from repository |
