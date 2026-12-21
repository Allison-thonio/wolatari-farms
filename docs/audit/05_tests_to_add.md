# 05 — Tests to Add

> **Mode:** AUDIT ONLY — no test files were created or modified.  
> **Note:** Spec section 8.9 (`docs/wolatari_farms_build_prompt.md`) is missing from this repo, so the list below covers both the gaps verified in the current static prototype and the core security/E2E tests required once Prompts 2–3 are built.

## A. Tests for Current Codebase (can be added immediately)
1. **CMS schema validation (`v0-cms.config.ts`)**:
   - Reject non-E.164 `phoneE164` and `whatsappE164` values (e.g. `09068766623`, missing `+`, non-digits).
   - Confirm all 3 outlet Markdown files parse validly and match expected slugs (`farm`, `azikoro-sales-outlet`, `otueke-sales-outlet`).
   - Confirm all product Markdown files parse validly and `sort` values are unique.
2. **Outlet link construction (`components/shared/outlet-card.tsx`, `app/outlets/[slug]/page.tsx`)**:
   - Given an outlet where `phoneE164 !== whatsappE164`, assert `tel:` uses `phoneE164` and `wa.me/` uses `whatsappE164` digits with no leading `0` or `+`. *(Directly guards against **F-04**!)*
3. **Outlet sorting (`lib/data.ts`)**:
   - Assert `getOutlets()` returns outlets in deterministic configured order (Farm first). *(Guards **F-17**.)*
4. **Order enquiry URL encoding (`components/shared/order-inquiry-form.tsx`)**:
   - Assert special characters (`&`, `#`, `?`, `<script>alert(1)</script>`, `\r\n`) in `name`, `phone`, and `notes` are fully `encodeURIComponent`-ed inside the generated `wa.me` URL.
5. **Estimate & hours rendering**:
   - Given `priceNgn: 15000, priceIsEstimate: true`, assert estimate label renders on `ProductCard` and `ProductPage`.
   - Given `hoursNote: "Mon–Sat 7am–6pm"`, assert it renders on `/outlets/[slug]`.
6. **Playwright smoke / E2E (390 px & 1440 px)**:
   - Zero console errors and zero failed network requests (catching `/favicon.ico` and `/_vercel/insights/script.js` 404s).
   - Zero horizontal overflow on `/`, `/shop`, `/shop/poultry`, `/shop/poultry/broiler-chicken`, `/outlets`, `/outlets/*`, `/order`, `/privacy`, `/does-not-exist`.
   - Custom 404 renders on light brand theme even with `prefers-color-scheme: dark`.
   - `/order?product=catfish` pre-selects `Catfish` and renders exactly 1 `<form>`.
   - Keyboard-only focus check: computed focus indicator contrast `>= 3:1` on every interactive control.
7. **Security header smoke test**:
   - Assert `Content-Security-Policy`, `X-Frame-Options` / `frame-ancestors`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`, `Referrer-Policy`, `Permissions-Policy` on `/` and `Referrer-Policy: no-referrer` on the order confirmation route.
   - Assert `/robots.txt`, `/sitemap.xml`, and `/api/health` return `200`.

## B. Tests Required Once Prompts 2–3 Are Built
8. **Order API tampering & validation**: reject negative/zero/huge quantities, fractional qty violating `qty_step`, mismatched totals, inactive products, wrong-outlet availability, forged prices/variant IDs, `ordering_paused = true`.
9. **Abuse controls**: honeypot drop, min fill time rejection, invalid/missing Turnstile token, per-IP and per-phone rate limits, blocked phone rejection, idempotency (double submit → single order row), daily SMS cap.
10. **Enumeration / IDOR**: guessed order ID, missing/altered/wrong-order confirmation token, phone lookup → identical generic response.
11. **RLS tests (anon + authenticated)**:
    - `anon`: denied read/write on `orders`, `order_items`, `profiles`, `audit_log`, `blocked_phones`, `notification_log`, `settings` writes.
    - `outlet_staff` (Outlet A): denied read/write on Outlet B orders/availability, `profiles`, `settings` writes.
    - `owner`: scoped correctly without bypassing RLS via service-role client.
12. **Admin authz & hardening**: every `/admin` page, API route, and Server Action rejects unauthenticated, wrong-role, and cross-outlet requests independently of middleware; no public signup; login lockout/rate limit; MFA for `superadmin`/`owner`; forced first-login password change.
13. **Injection & notifications**: XSS/HTML in customer name/notes/address/product/banner escaped in UI, admin, and email HTML; CR/LF cannot inject email headers; QStash endpoints reject unsigned requests; fallback SMS targets only DB outlet numbers; reminder sends once; attempts logged.
14. **Uploads**: reject spoofed extensions, oversized files, SVG, non-images; verify EXIF stripping and randomized filenames; verify no unexpected public buckets.
15. **Order codes**: generate 20+ orders and verify `public_code` values are random/non-sequential and no endpoint exposes total order count.
16. **Admin availability → public site**: toggling availability updates public site via revalidation tag and logs an `audit_log` entry.
17. **Order confirmation**: survives refresh, uses URL fragment token, clicking WhatsApp records `whatsapp_clicked_at`.
