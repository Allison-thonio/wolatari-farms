# 03 — Audit Findings

> **Mode:** AUDIT ONLY (no source files modified).  
> **Missing Prerequisites:** `AGENTS.md`, `docs/wolatari_farms_build_prompt.md`, `.git/`, and `.env*` are absent. Dynamic backend/security checks against staging Supabase/QStash/Resend/Termii are therefore **NOT VERIFIED** (not built in this repo).

## Summary Count

| Severity | Count |
|---|---:|
| **Critical** | 2 |
| **High** | 9 |
| **Medium** | 8 |
| **Low** | 7 |
| **Total** | **26** |

---

## Critical

### F-01 — `shadcn` CLI shipped in runtime `dependencies` (33/35 prod vulns incl. 1 Critical, 4 High)
- **Severity:** Critical
- **Location:** `package.json:23`
- **Evidence:** `pnpm --config.manage-package-manager-versions=false audit --prod` exited `1`: **35 vulnerabilities (1 critical, 4 high, 26 moderate, 4 low)**. Parsing `audit --prod --json` confirmed **33 of 35** exist solely via `.>shadcn`, including:
  - `critical` `cross-spawn` (Windows command injection) — `.>shadcn>@dotenvx/dotenvx>execa>cross-spawn` (patched `>=7.1.0`)
  - `high` `cross-spawn` x2 — patched `>=7.1.0` / `>=7.1.1`
  - `high` `body-parser` (DoS) — `.>shadcn>@modelcontextprotocol/sdk>express>body-parser` (patched `>=2.4.0`)
  - `high` `zod` (memory exhaustion) — `.>shadcn>zod` (patched `>=4.6.6`)
- **Why it matters:** A CLI code-generator pulls Express, MCP SDK, dotenvx, and execa into production dependency resolution and fails supply-chain audits with a Critical advisory.
- **Recommended fix:** Remove `shadcn` from `dependencies` (run via `npx shadcn` when needed or move to `devDependencies`), then re-run `pnpm install` and `pnpm audit --prod`.

### F-02 — No server-side ordering backend, persistence, validation, or confirmation flow
- **Severity:** Critical *(if Prompt 2+ is in scope; otherwise Not Yet Built)*
- **Location:** `app/order/page.tsx:1-49`, `components/shared/order-inquiry-form.tsx:19-39`
- **Evidence:** Submitting the form calls `window.location.assign('https://wa.me/...')` client-side only. No API route, Server Action, Supabase client, DB schema, order code, basket, quantity, pickup/delivery toggle, total computation, confirmation page, or notification queue exists.
- **Why it matters:** Customer enquiries are never stored; if WhatsApp fails to open or the user closes the tab, the order is silently lost. No anti-tampering, idempotency, rate-limiting, or admin tracking can function without a backend.
- **Recommended fix:** Implement the Prompt 2 ordering backend (`orders`, `order_items`, server-side Zod + price/availability recomputation, random `public_code`, URL-fragment confirmation token, Turnstile + rate limits, idempotency, and QStash-backed email/SMS notifications).

---

## High

### F-03 — Missing audit source-of-truth files and Git repository
- **Severity:** High
- **Location:** repo root (`AGENTS.md`, `docs/wolatari_farms_build_prompt.md`, `.git/`, `.env*`)
- **Evidence:** `read_file` returned `file does not exist` for `AGENTS.md` and `docs/wolatari_farms_build_prompt.md`. `git status` returned `fatal: not a git repository`. No `.env*` files exist.
- **Why it matters:** Exact spec compliance (sections 1–13, 17), git-history secret scanning (`gitleaks`), and branch-isolated fixes (`audit/antigravity` / `audit/fixes`) cannot be verified without these.
- **Recommended fix:** Clone from the GitHub repo synced with v0, place `AGENTS.md` and `docs/wolatari_farms_build_prompt.md` on `audit/antigravity`, and provide staging-only `.env.local` if auditing backend stages.

### F-04 — Outlet detail page uses `phoneE164` instead of `whatsappE164` for `wa.me` links
- **Severity:** High
- **Location:** `app/outlets/[slug]/page.tsx:21,36`
- **Evidence:**
  ```ts
  const phoneDigits = outlet.data.phoneE164.replace(/\D/g, '')
  ...
  <a href={`https://wa.me/${phoneDigits}?text=${message}`} ...>
  ```
  Compare with `components/shared/outlet-card.tsx:7` and `app/order/page.tsx:40`, which both use `outlet.data.whatsappE164`.
- **Why it matters:** Works accidentally today only because all 3 outlet Markdown files have identical voice and WhatsApp numbers; changing an outlet's WhatsApp number later will silently route customers to the wrong number on the detail page.
- **Recommended fix:** Switch line 21 to `outlet.data.whatsappE164.replace(/\D/g, '')`.

### F-05 — Missing `Content-Security-Policy` and `X-Frame-Options` / `frame-ancestors` headers
- **Severity:** High
- **Location:** `next.config.mjs:3-15`
- **Evidence:** `curl -I` on all routes returned only `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Strict-Transport-Security: max-age=63072000`, and `Permissions-Policy: camera=(), microphone=(), geolocation=()`. No `Content-Security-Policy` or `X-Frame-Options` header is sent. HSTS also omits `includeSubDomains; preload`.
- **Why it matters:** No clickjacking protection (`frame-ancestors`) and no script/resource origin restriction (CSP). Order confirmation `Referrer-Policy: no-referrer` is also not configured (route not yet built).
- **Recommended fix:** Add a CSP header (including `frame-ancestors 'none'` and strict `default-src`/`script-src`/`img-src`/`connect-src` allowances for Turnstile/Supabase when added), `X-Frame-Options: DENY`, and route-specific `Referrer-Policy: no-referrer` on the confirmation route. Document nonce vs static-render tradeoff.

### F-06 — Next.js `16.4.6` predates December 2026 security patches (`16.5.2`)
- **Severity:** High
- **Location:** `package.json:20`, `pnpm-lock.yaml`
- **Evidence:** `package.json` pins `"next": "16.4.6"`. Next.js released security fixes in `v16.5.2` (December 2026) addressing build artifact/encryption-key exposure under custom `distDir` and Server Action redirect risks. Additionally, `pnpm audit --prod` flagged 2 moderate `semver` ReDoS advisories transitive through `next` (`.>next>sharp>semver`, `.>next>styled-jsx>@babel/core>semver`).
- **Why it matters:** Running a behind-patch Next.js version in production exposes the app to known advisories.
- **Recommended fix:** Upgrade `next` to `>=16.5.2` (latest patched 16.x), rebuild, and re-run `pnpm audit --prod`.

### F-07 — Missing production SEO, ops, and error routes (`robots.txt`, `sitemap.xml`, `/api/health`, `not-found.tsx`, `error.tsx`, JSON-LD, canonical, OG)
- **Severity:** High
- **Location:** `app/` (missing files), `app/layout.tsx:21-30`
- **Evidence:** `curl -I` returned `404` for `/robots.txt`, `/sitemap.xml`, `/api/health`, `/favicon.ico`, `/manifest.webmanifest`, `/opengraph-image`, and `/r/farm`. HTML `<head>` on `/` and `/outlets/farm` has no `<link rel="canonical">`, no `og:*`, no `twitter:*`, and no `application/ld+json` (`LocalBusiness`). In headless Chrome dark mode (`404-desktop.png`), `/does-not-exist` renders Next.js's pitch-black built-in 404 screen directly between the light header and footer.
- **Why it matters:** Hurts search indexing, local SEO for Bayelsa outlets, social sharing previews, deployment health monitoring, and customer trust on broken links.
- **Recommended fix:** Add `app/robots.ts`, `app/sitemap.ts`, `app/api/health/route.ts`, `app/not-found.tsx`, `app/error.tsx`, `app/global-error.tsx`, `app/icon.svg` / `favicon.ico`, `opengraph-image`, `metadataBase` + canonical/OG metadata, `LocalBusiness` JSON-LD per outlet, and `/r/[outlet]`.

### F-08 — Hardcoded Farm phone number and location in header and footer
- **Severity:** High
- **Location:** `components/shared/site-header.tsx:9-12`, `components/shared/site-footer.tsx:22,30`
- **Evidence:** Header hardcodes `href="tel:+2349068766623"` and `0906 876 6623`; footer hardcodes `href="tel:+2349068766623"`.
- **Why it matters:** Violates the requirement that outlet phone numbers come from the CMS/database; updating the Farm number in `.v0-cms/outlets/farm.md` (or later Supabase) leaves header and footer calling a stale number.
- **Recommended fix:** Read the primary Farm outlet via `getOutlets()` / `getOutlet('farm')` in `SiteHeader` and `SiteFooter`.

### F-09 — Static/dynamic caching mismatch (forever-static lists vs uncached dynamic detail routes)
- **Severity:** High
- **Location:** `app/page.tsx`, `app/shop/page.tsx`, `app/outlets/page.tsx`, `app/shop/[category]/page.tsx`, `app/shop/[category]/[slug]/page.tsx`, `app/outlets/[slug]/page.tsx`
- **Evidence:** `curl -I` showed `/`, `/shop`, `/outlets`, `/privacy` return `Cache-Control: s-maxage=31536000` (static forever, no ISR `revalidate` or tag invalidation), while `/shop/poultry`, `/shop/poultry/broiler-chicken`, and all `/outlets/*` return `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate` (missing `generateStaticParams`).
- **Why it matters:** Admin edits wouldn't invalidate list pages without revalidation tags, and detail pages incur needless per-request SSR overhead instead of tagged ISR.
- **Recommended fix:** Add `generateStaticParams` (or tagged ISR `revalidate` + `revalidateTag`/`revalidatePath` once backed by DB/admin) and keep `no-store` strictly on `/order`, confirmation, `/admin`, and API routes.

### F-10 — Broken package-manager pinning, Node version mismatch, and missing lint/typecheck/test scripts
- **Severity:** High
- **Location:** `package.json:5-13`, `pnpm-workspace.yaml:1`
- **Evidence:**
  - `package.json` sets `"packageManager": "pnpm@12.3.4"`; running `pnpm -v` fails with `'"C:\Users\MYPC\AppData\Local\pnpm\.tools\pnpm\12.3.4\bin\\..\node_modules\pnpm\pnpm"' is not recognized`.
  - `"engines": { "node": "24.x" }` warns on local Node `v22.19.0`.
  - `"scripts"` contains only `dev`, `build`, `start` — no `typecheck`, `lint`, or `test`.
  - `pnpm exec eslint .` exited `1`: `'eslint' is not recognized`.
- **Why it matters:** Blocks reproducible CI/local checks and leaves no lint or automated test gates.
- **Recommended fix:** Pin a valid, supported `packageManager` version, align Node engine with CI/local/Vercel, install & configure ESLint, and add `typecheck`, `lint`, and `test` scripts.

### F-11 — Home (`/`) first-load JS already exceeds ~170 KB gz budget
- **Severity:** High
- **Location:** `.next/static/chunks/` (loaded on `/`)
- **Evidence:** Gzipped sum of the 8 `<script src="/_next/static/chunks/...">` files referenced by `/` HTML is **`582.54 KB` raw / `180.33 KB` gz** (`027adxkp17oc2.js` 70.02 KB gz, `1412p9wu0_zji.js` 45.26 KB gz, `0cz1d0mv5g_q7.js` 38.55 KB gz, `2bvsk7eq2vd-u.js` 7.71 KB gz, `2q6wyb4uvoho1.js` 7.53 KB gz, `1-17y15kkl0mn.js` 5.47 KB gz, `turbopack-2u1d16houkiyo.js` 3.82 KB gz, `3tv9ncn5gbn_z.js` 1.97 KB gz).
- **Why it matters:** Already **10.33 KB gz over** the ~170 KB gz budget before adding Supabase, ordering logic, Turnstile, Motion, GSAP, or Lenis.
- **Recommended fix:** Audit chunk composition (`@next/bundle-analyzer`), verify no unintended client imports, keep client boundaries minimal, and avoid adding heavy libraries to the initial mobile bundle.

---

## Medium

### F-12 — `<Analytics />` fires 404 + strict-MIME console errors off-Vercel and is undisclosed in `/privacy`
- **Severity:** Medium
- **Location:** `app/layout.tsx:45`, `app/privacy/page.tsx:15`
- **Evidence:** In headless Chrome against `next start` (`NODE_ENV=production`), **every visited page** logged two console errors for `http://127.0.0.1:3010/_vercel/insights/script.js` (`404 Not Found` + `Refused to execute script ... MIME type ('text/plain')`). `app/privacy/page.tsx` does not disclose Vercel Analytics.
- **Why it matters:** Produces noisy console/security errors in local prod builds and non-Vercel staging, and creates an accuracy gap in the privacy notice.
- **Recommended fix:** Gate `<Analytics />` behind `process.env.VERCEL === '1'` (or similar host flag) and disclose privacy-friendly analytics in `/privacy`.

### F-13 — Unused schema fields (`priceIsEstimate`, `hoursNote`) and weak phone validation
- **Severity:** Medium
- **Location:** `v0-cms.config.ts:12,21-22,24`, `components/shared/product-card.tsx`, `app/shop/[category]/[slug]/page.tsx`, `app/outlets/[slug]/page.tsx`
- **Evidence:** `priceIsEstimate` is never referenced outside `v0-cms.config.ts` and `.v0-cms/products/*.md`. `hoursNote` is never rendered (outlet detail hardcodes `"Opening hours and collection options have not been confirmed"`). `phoneE164` and `whatsappE164` use only `z.string().min(1)`.
- **Why it matters:** Setting `priceIsEstimate: true` or `hoursNote` in CMS has no effect, and entering a local number like `0906...` passes validation and breaks `wa.me`.
- **Recommended fix:** Render estimate labels and `hoursNote` where defined, and validate E.164 format with Zod regex `/^\+[1-9]\d{6,14}$/` (or `libphonenumber-js`).

### F-14 — Focus indicator contrast fails WCAG 2.2 AA (3:1 non-text contrast)
- **Severity:** Medium
- **Location:** `app/globals.css:46,225`
- **Evidence:** Computed focus ring on `/order` form fields (`select`, `input`) was `2px solid color(srgb 0.0588 0.2392 0.1647 / 0.24)` = **1.58:1** on `#FFFFFF`. Global `:focus-visible` yolk outline (`#E8A317`) on `#FFFFFF` = **2.17:1**. Both fail the 3:1 minimum for focus indicators. (Text contrast itself passed strongly: 5.63:1–16.14:1 across all sampled elements.)
- **Why it matters:** Keyboard users and low-vision users cannot reliably see which input or button has focus.
- **Recommended fix:** Remove the low-opacity `:focus` override on form inputs and use a `>=3:1` high-contrast focus ring (e.g. `#0F3D2A` solid outline on light surfaces and `#E8A317` on dark surfaces).

### F-15 — All 9 files in `public/` are unreferenced v0 boilerplate; `/favicon.ico` returns 404
- **Severity:** Medium
- **Location:** `public/*`, `app/layout.tsx`
- **Evidence:** `public/icon.svg` is literally the **v0 logo**; `public/placeholder-logo.svg` is **"Acme Logo"**. None of the 9 files in `public/` are referenced in code or `<head>`. Headless Chrome logged `404 http://127.0.0.1:3010/favicon.ico` on `/`.
- **Why it matters:** Browser tab lacks a Wolatari favicon, and v0/Acme assets risk being accidentally referenced or exposed.
- **Recommended fix:** Delete unused boilerplate files from `public/`, add real Wolatari brand favicon/icons under `app/` (`favicon.ico`, `icon.svg`, `apple-icon.png`) and OG image.

### F-16 — Developer-facing placeholder copy visible in production UI; no prices or photos
- **Severity:** Medium
- **Location:** `app/page.tsx:32,37`, `app/outlets/[slug]/page.tsx:33`, `components/shared/category-tile.tsx:20`, `components/shared/product-card.tsx:31`, `.v0-cms/products/*.md`
- **Evidence:** `home-desktop.png` visibly renders vertical rotated text **`"Real farm photography will be added when supplied by the owners."`** and `"Farm photograph to be supplied"`. All 7 products have `priceNgn: null` and no images.
- **Why it matters:** Looks unfinished to real customers if deployed as-is.
- **Recommended fix:** Supply owner-approved photography, prices/estimates, and opening hours; replace internal copy before launch.

### F-17 — `getOutlets()` does not sort outlets (`Azikoro` defaults before `Farm`)
- **Severity:** Medium
- **Location:** `lib/data.ts:16-19`, `app/order/page.tsx:40`, `components/shared/order-inquiry-form.tsx:17`
- **Evidence:** On `/outlets` and `/order` (`order-desktop.png`, `outlets-desktop.png`), outlets render in alphabetical filename order: **Azikoro Sales Outlet → Farm → Otueke Sales Outlet**. `/order` pre-selects `Azikoro Sales Outlet` instead of `Farm`.
- **Why it matters:** Inconsistent with `getProducts()` sorting and may misroute enquiries from users who don't notice the pre-selected outlet.
- **Recommended fix:** Add an explicit `sort` field to `outletSchema` and sort in `getOutlets()` (or force an explicit outlet choice).

### F-18 — Hover styles not gated by `@media (hover: hover) and (pointer: fine)`
- **Severity:** Medium
- **Location:** `app/globals.css:61,83,85,87,89,117,164,193,210`
- **Evidence:** Bare `:hover` selectors apply sticky hover lift/opacity/background transforms on touch devices.
- **Why it matters:** Violates the touch-device hover gating rule and causes sticky hover states after tap on mobile Safari/Chrome.
- **Recommended fix:** Wrap hover-only visual rules inside `@media (hover: hover) and (pointer: fine) { ... }`.

### F-19 — No mobile vs desktop device split
- **Severity:** Medium
- **Location:** `components/shared/*`, `app/**`
- **Evidence:** Headless Chrome confirmed `identicalScripts: true` (exact same 9 JS script URLs loaded at 390 px and 1440 px) and `0` `<img>` tags on both.
- **Why it matters:** Single responsive CSS layout works cleanly today (zero overflow at 390 px and 1440 px), but does not implement the separate mobile/desktop component and image sets described in the audit prompt.
- **Recommended fix:** When real photography and heavy desktop motion (GSAP/Lenis/video) are added in Prompts 1/4, split mobile vs desktop image sets and dynamically gate desktop-only motion modules so mobile stays lean.

---

## Low

### F-20 — Dead code and unused UI dependencies
- **Severity:** Low
- **Location:** `components/ui/button.tsx`, `lib/utils.ts`, `package.json:15,17-18,24`
- **Evidence:** Search confirmed `components/ui/button.tsx` is never imported; `lib/utils.ts` (`cn`) is only imported by `button.tsx`. `@base-ui/react`, `class-variance-authority`, `clsx`, and `tailwind-merge` are unused in active routes.
- **Why it matters:** Extra install footprint and maintenance clutter.
- **Recommended fix:** Remove unused dependencies and dead files (or adopt them intentionally in upcoming admin/order UI).

### F-21 — Product detail CTA button and back link sit crowded on one horizontal row
- **Severity:** Low
- **Location:** `app/shop/[category]/[slug]/page.tsx:53-56`, `app/globals.css:208-209`
- **Evidence:** Visible in `product-desktop.png`: `"Ask an outlet about this"` and `"← Back to Poultry"` sit immediately side-by-side with almost no horizontal gap because both are inline-flex elements without a block/flex-column wrapper.
- **Why it matters:** Minor visual polish issue and tight touch/click spacing.
- **Recommended fix:** Stack `.detail-cta` and `.back-link` vertically (e.g., `display: flex; flex-direction: column; align-items: flex-start;`) or add explicit spacing.

### F-22 — Triple redundant links inside each `ProductCard`
- **Severity:** Low
- **Location:** `components/shared/product-card.tsx:25,41,43`
- **Evidence:** Image area, heading `<h3>`, and round arrow icon each render a separate `<Link href={href}>`.
- **Why it matters:** Three Tab stops per product card for keyboard/screen-reader users.
- **Recommended fix:** Keep one accessible link (or make the non-title links `tabIndex={-1}` / `aria-hidden="true"` with a single card link pattern).

### F-23 — `<meta name="generator" content="Next.js" />` exposed
- **Severity:** Low
- **Location:** `app/layout.tsx:28`
- **Evidence:** Observed in `/` `<head>` HTML.
- **Why it matters:** Minor unnecessary technology fingerprinting.
- **Recommended fix:** Remove `generator: 'Next.js'` from `metadata`.

### F-24 — Dead responsive CSS override for `.hero-side-note`
- **Severity:** Low
- **Location:** `app/globals.css:261,283`
- **Evidence:** Line 261 sets `.hero-side-note { display: none; }` under `@media (max-width: 767px)`, while line 283 restyles `top/right/font-size` under `@media (max-width: 640px)`.
- **Why it matters:** Minor CSS dead code / confusion.
- **Recommended fix:** Delete line 283.

### F-25 — External links use `rel="noreferrer"` without explicit `noopener`
- **Severity:** Low
- **Location:** `components/shared/outlet-card.tsx:22`, `app/outlets/[slug]/page.tsx:36-37`
- **Evidence:** Links to `wa.me` and `maps.google.com` use `target="_blank" rel="noreferrer"`.
- **Why it matters:** Modern browsers imply `noopener` with `target="_blank"`, but explicit `rel="noopener noreferrer"` is standard defense-in-depth.
- **Recommended fix:** Change to `rel="noopener noreferrer"`.

### F-26 — `OrderInquiryForm` state doesn't sync on prop change & leaves tab immediately
- **Severity:** Low
- **Location:** `components/shared/order-inquiry-form.tsx:16,38`
- **Evidence:** `useState(initialProduct)` won't update if `initialProduct` changes via client-side navigation without unmounting; `window.location.assign(...)` immediately replaces the page with no fallback/retry UI if WhatsApp is unavailable on desktop.
- **Why it matters:** Minor UX fragility on desktop browsers without WhatsApp Desktop installed.
- **Recommended fix:** Key the form by `initialProduct` in `app/order/page.tsx` and (in the real Prompt 2 flow) navigate to a confirmation page with an explicit WhatsApp button + copyable message.

---

## Phase C Security Attacker-Mindset Matrix

| # | Check | Attempt / Evidence | Result |
|---|---|---|---|
| 1 | Anon RLS | No Supabase DB or migrations exist in repo | **NOT VERIFIED (not built)** |
| 2 | Order tampering | No order API/server action exists; client builds plain-text `wa.me` URL with no prices/totals | **NOT VERIFIED (not built)** |
| 3 | Enumeration / IDOR | No order IDs, tokens, or lookup endpoints exist | **NOT VERIFIED (not built)** |
| 4 | Admin authz | `/admin` returns `404`; no auth or server actions exist | **NOT VERIFIED (not built)** |
| 5 | Auth hardening | No auth/signup/login/MFA routes exist | **NOT VERIFIED (not built)** |
| 6 | Injection (XSS / CR-LF / `wa.me` encoding) | Inspected all React JSX (zero `dangerouslySetInnerHTML`, zero raw HTML email templates); all `wa.me` & Google Maps URLs use `encodeURIComponent(...)` (`order-inquiry-form.tsx:38`, `outlet-card.tsx:8`, `app/outlets/[slug]/page.tsx:22,23`). Zod validates `.v0-cms` frontmatter at read time. | **PASS (for current static scope)**; email/admin HTML **NOT VERIFIED (not built)** |
| 7 | Abuse controls | No honeypot, min fill time, Turnstile, rate limit, blocklist, idempotency, or SMS cap | **NOT VERIFIED (not built)** |
| 8 | Notifications (QStash/Resend/Termii) | None present | **NOT VERIFIED (not built)** |
| 9 | Uploads | No upload routes or storage buckets present | **NOT VERIFIED (not built)** |
| 10 | Secrets & supply chain | Scanned source + `.next/static` for `service_role`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `TERMII_API_KEY`, `QSTASH_`, `NEXT_PUBLIC_` → **0 hits**. Ran `pnpm audit --prod` → **FAIL (35 vulns: 1 critical, 4 high, 26 mod, 4 low)**; `next@16.4.6` behind Dec 2026 patch `16.5.2`. Git history scan (`gitleaks`) → **NOT VERIFIED (no `.git/` & no `gitleaks` CLI)**. | **FAIL (supply chain)** / **NOT VERIFIED (git history)** |
| 11 | Authenticated RLS | No Supabase DB or auth exists | **NOT VERIFIED (not built)** |
| 12 | `create-superadmin.ts` | File does not exist | **NOT VERIFIED (not built)** |
| 13 | Random `public_code` | No order creation or order codes exist | **NOT VERIFIED (not built)** |
