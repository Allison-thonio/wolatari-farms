# 01 — Architecture & Data Flow

> **Audit Basis:** Inspected directly from the codebase at `c:\Users\MYPC\Desktop\WORK SHII\wolatari-farms` on 2026-12-20.  
> **Missing Prerequisites:** `AGENTS.md`, `docs/wolatari_farms_build_prompt.md`, `.git/`, and `.env*` are **not present** in this workspace. Scope placeholder `[[FILL IN, e.g. 1–3]]` was not filled in; based on the code, this repo is a **static public-catalogue prototype built with `v0-cms`** (Markdown files on disk), with **no database, no backend API, no authentication, no admin panel, no notifications, and no automated tests**.

---

## 1. Repository Map

### Routes (`app/`)
| Route | File | Render Mode (`next build`) | Runtime Cache-Control (`curl -I`) |
|---|---|---|---|
| `/` | `app/page.tsx` | Static (`○`) | `s-maxage=31536000` (`x-nextjs-cache: HIT`) |
| `/_not-found` | built-in Next.js 404 (no `app/not-found.tsx`) | Static (`○`) | `private, no-cache, no-store, max-age=0, must-revalidate` |
| `/shop` | `app/shop/page.tsx` | Static (`○`) | `s-maxage=31536000` |
| `/shop/[category]` | `app/shop/[category]/page.tsx` | Dynamic (`ƒ`, no `generateStaticParams`) | `private, no-cache, no-store, max-age=0, must-revalidate` |
| `/shop/[category]/[slug]` | `app/shop/[category]/[slug]/page.tsx` | Dynamic (`ƒ`, no `generateStaticParams`) | `private, no-cache, no-store, max-age=0, must-revalidate` |
| `/outlets` | `app/outlets/page.tsx` | Static (`○`) | `s-maxage=31536000` |
| `/outlets/[slug]` | `app/outlets/[slug]/page.tsx` | Dynamic (`ƒ`, no `generateStaticParams`) | `private, no-cache, no-store, max-age=0, must-revalidate` |
| `/order` | `app/order/page.tsx` | Dynamic (`ƒ`, uses `searchParams`) | `private, no-cache, no-store, max-age=0, must-revalidate` |
| `/privacy` | `app/privacy/page.tsx` | Static (`○`) | `s-maxage=31536000` |

**Missing expected routes (all return `404`):** `/admin`, `/api/*` (including `/api/health`), `/r/[outlet]`, `/robots.txt`, `/sitemap.xml`, `/favicon.ico`, `/manifest.webmanifest`, `/opengraph-image`, order confirmation route, auth/MFA routes.

### Components (`components/`)
No desktop vs mobile component trees exist — a single responsive DOM tree is styled with CSS media queries (`app/globals.css`).

| File | Directive | Used By | Notes |
|---|---|---|---|
| `components/shared/site-header.tsx` | Server | `app/layout.tsx` | Hardcodes `+2349068766623` / `0906 876 6623` and location string |
| `components/shared/site-footer.tsx` | Server | `app/layout.tsx` | Hardcodes `+2349068766623` and location string |
| `components/shared/category-tile.tsx` | Server | `app/page.tsx` | Always renders `PhotoPlaceholder` (no real images) |
| `components/shared/product-card.tsx` | Server | `app/page.tsx`, `app/shop/page.tsx`, `app/shop/[category]/page.tsx` | Never renders `priceIsEstimate`; triple links to same `href` |
| `components/shared/outlet-card.tsx` | Server | `app/page.tsx`, `app/outlets/page.tsx` | Uses `whatsappE164` for `wa.me`, `phoneE164` for `tel:`; ignores `hoursNote` |
| `components/shared/photo-placeholder.tsx` | Server | `app/page.tsx`, `category-tile.tsx`, `product-card.tsx`, product detail | SVG icon placeholder (`role="img"`) |
| `components/shared/order-inquiry-form.tsx` | **`'use client'`** | `app/order/page.tsx` | **Only client component in repo.** Builds `wa.me` link and calls `window.location.assign(...)` |
| `components/ui/button.tsx` | Server | **Unused** | Dead shadcn/base-ui component |

### Data & Library Layer (`lib/` + `.v0-cms/`)
- `v0-cms.config.ts`: Defines Zod schemas for `products` and `outlets` collections.
- `lib/cms.ts`: `export const cms = createCms({ config })`.
- `lib/data.ts`: React `cache()` wrappers (`getProducts`, `getProduct`, `getOutlets`, `getOutlet`). `getProducts` filters `active` and sorts by `sort`; `getOutlets` filters `active` **without sorting** (returns filesystem alphabetical order: `azikoro-sales-outlet`, `farm`, `otueke-sales-outlet`).
- `lib/utils.ts`: `cn()` helper — **only imported by unused `components/ui/button.tsx`**.
- `.v0-cms/outlets/*.md`: 3 active outlet entries (`farm`, `azikoro-sales-outlet`, `otueke-sales-outlet`).
- `.v0-cms/products/*.md`: 7 active product entries (`broiler-chicken`, `catfish`, `eggs`, `fingerlings`, `gizzard`, `old-layers`, `turkey`), all with `priceNgn: null` and `priceIsEstimate: false`.

### Config & Environment Files
- `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`
- `next.config.mjs` (security headers; no `ignoreBuildErrors`, no `ignoreDuringBuilds`, no `images.unoptimized`)
- `tsconfig.json` (`strict: true`, `target: ES6`, path alias `@/*`)
- `vercel.json` (`regions: ["cpt1"]`)
- `postcss.config.mjs`, `components.json`, `.gitignore`
- **No `lib/env.ts`**, **no `.env*`**, **no `eslint.config.*`**, **no test config**, **no `proxy.ts` / `middleware.ts`**, **no database migrations**.
- Only environment variable referenced anywhere in source code: `process.env.NODE_ENV` (`app/layout.tsx:45`).

---

## 2. Data Flows

### Order Flow (Current Implementation)
There is **no basket, no checkout API, no database write, no confirmation page, and no notification pipeline**.

```text
User navigates to /order (or /order?product=<slug>)
  → app/order/page.tsx (Server Component, dynamic via searchParams)
    → reads .v0-cms/products/*.md & .v0-cms/outlets/*.md via lib/data.ts
    → passes { slug, name }[] and { slug, name, phone: whatsappE164 }[] to OrderInquiryForm
  → components/shared/order-inquiry-form.tsx (Client Component)
    → user picks outlet (default: Azikoro Sales Outlet, alphabetical) & product
    → user fills name, phone, optional notes
    → onSubmit: builds plain-text WhatsApp message (no price, qty, pickup/delivery, or order code)
    → strips non-digits from outlet.phone (whatsappE164)
    → encodes message via encodeURIComponent(message)
    → calls window.location.assign("https://wa.me/<digits>?text=<encoded>")
  → END (no server record, no confirmation page, no SMS/email, no QStash)
```

### Admin Availability Change → Public Site (Current Implementation)
There is **no `/admin` route, no Supabase database, no Realtime subscription, no ISR tags, and no revalidation handler**. Content changes require editing Markdown files in `.v0-cms/`, committing/redeploying (or rebuilding), because `/`, `/shop`, and `/outlets` are statically prerendered with `Cache-Control: s-maxage=31536000` while `/shop/[category]`, `/shop/[category]/[slug]`, and `/outlets/[slug]` read Markdown from disk dynamically on each request.

---

## 3. Hardcoded, Placeholder, and Mocked Content

| Location | Hardcoded / Placeholder Item |
|---|---|
| `components/shared/site-header.tsx:9-12` | `"Elebele, Yenagoa · Bayelsa State"`, `tel:+2349068766623`, `"0906 876 6623"` (not read from outlet CMS) |
| `components/shared/site-footer.tsx:22,30` | `tel:+2349068766623`, `"Elebele, Yenagoa · Bayelsa State"` (not read from outlet CMS) |
| `app/page.tsx:9-13` | Hardcoded category descriptions (`poultry`, `fish`, `eggs`) |
| `app/page.tsx:22,32,34-37` | Hardcoded `"From Elebele, Yenagoa"`, hero caption `"Elebele, Bayelsa"`, placeholder `"Farm photograph to be supplied"`, vertical note **`"Real farm photography will be added when supplied by the owners."`** |
| `components/shared/category-tile.tsx:20` | Placeholder `"${label} photo to be supplied"` (all 3 categories) |
| `components/shared/product-card.tsx:31` | Placeholder `"Farm photo to be supplied"` (all 7 products lack images) |
| `app/shop/[category]/[slug]/page.tsx:38` | Placeholder `"Farm photo to be supplied"` |
| `app/outlets/[slug]/page.tsx:33` | Hardcoded `"Opening hours and collection options have not been confirmed. Please call before visiting."` (ignores `outlet.data.hoursNote`) |
| `.v0-cms/products/*.md` | All 7 products have `priceNgn: null` (render as `"Call for price"`), generic one-sentence descriptions (`"<Name> from Wolatari Multipurpose Farms."`), and no images |
| `public/*` (all 9 files) | Unreferenced v0 template assets: `icon.svg` (v0 logo), `placeholder-logo.svg` ("Acme Logo"), `placeholder.svg`, `placeholder.jpg`, `placeholder-user.jpg`, `placeholder-logo.png`, `apple-icon.png`, `icon-dark-32x32.png`, `icon-light-32x32.png` |
| `// CONFIRM WITH OWNERS` markers | **0 found** in codebase (no markers added yet) |
| Testimonials / invented stats | **None found** (clean — no fake reviews or fabricated metrics) |
| Outlet phone numbers | Real-looking numbers matching prompt spec (`+2349068766623`, `+2349037922467`, `+2349130237801`) — still confirm exact ownership/formatting before launch |
