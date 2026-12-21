# 06 — QA Walkthrough & Screenshots

## Environment & How Checks Were Run
- **Browser subagent:** Attempted via `chrome_devtools` MCP first; unavailable because Chrome remote debugging was not enabled (`ENOENT: DevToolsActivePort`). Per prompt instructions, ran an automated headless Chrome CDP script (`qa.mjs` in the artifact scratch dir) against the local production build (`next start -p 3010 -H 127.0.0.1`) at **1440×900 (desktop)** and **390×844 (mobile)**.
- **Temporary server:** Stopped immediately after checks finished.
- **No external messages sent:** Never navigated to `wa.me` or sent WhatsApp messages.
- **Note on form submit interception:** Patching `Location.prototype.assign` did not intercept Chromium's own non-configurable `window.location.assign` call during automated `form.requestSubmit()`, so live post-submit redirect URLs were **NOT intercepted in-browser**; `components/shared/order-inquiry-form.tsx:30-38` was verified directly by code inspection, and all outlet `tel:`/`wa.me` hrefs were verified directly in the live DOM.

## Exact Commands Run
1. `pnpm --config.manage-package-manager-versions=false install --frozen-lockfile` → exit `0` (`+363`, pnpm `10.33.0`, Node `v22.19.0` engine warning)
2. `pnpm --config.manage-package-manager-versions=false exec tsc --noEmit` → exit `0`
3. `pnpm --config.manage-package-manager-versions=false exec eslint .` → exit `1` (`eslint` not installed)
4. `pnpm --config.manage-package-manager-versions=false run build` → exit `0` (Next.js `16.4.6` Turbopack)
5. `pnpm --config.manage-package-manager-versions=false audit --prod` → exit `1` (35 vulnerabilities: 1 critical, 4 high, 26 moderate, 4 low; 33/35 via `shadcn`)
6. `curl.exe -sS -I` against all 16 routes + static icons on `http://127.0.0.1:3010`
7. Client bundle secret grep + gzipped chunk size calculation across `.next/static/chunks/`
8. Headless Chrome CDP script `qa.mjs` (10 screenshots, DOM/overflow/link/console/network/focus/contrast/device-split checks)
9. WCAG relative-luminance contrast math script (Node)

## Verified Outlet Links (Live DOM)
| Outlet | `tel:` href | `wa.me` href (on `/outlets`) | Matches Spec? |
|---|---|---|---|
| Farm | `tel:+2349068766623` | `https://wa.me/2349068766623?text=Hello%2C%20I%20would%20like%20to%20ask%20Wolatari%20Farm%20a%20question.` | Yes (`2349068766623`) |
| Azikoro Sales Outlet | `tel:+2349037922467` | `https://wa.me/2349037922467?text=Hello%2C%20I%20would%20like%20to%20ask%20Wolatari%20Azikoro%20Sales%20Outlet%20a%20question.` | Yes (`2349037922467`) |
| Otueke Sales Outlet | `tel:+2349130237801` | `https://wa.me/2349130237801?text=Hello%2C%20I%20would%20like%20to%20ask%20Wolatari%20Otueke%20Sales%20Outlet%20a%20question.` | Yes (`2349130237801`) |

*(Note: `/outlets/[slug]` uses `phoneE164` instead of `whatsappE164` — see **F-04**.)*

## Live Browser Checks Summary
- **Layout overflow:** `overflow=false` on **every** page at both `1440×900` and `390×844` (exact `scrollWidth === innerWidth`).
- **Pre-selection:** `/order?product=catfish` selected `["azikoro-sales-outlet", "catfish"]`; `<form>` count = `1`.
- **Device split:** `identicalScripts: true` (9 identical script tags loaded on desktop and mobile; `0` `<img>` tags on both).
- **Hydration warnings:** **0** React hydration warnings logged.
- **Console / Network errors:**
  - `404` `http://127.0.0.1:3010/favicon.ico` on `/`
  - `404` + strict MIME error `http://127.0.0.1:3010/_vercel/insights/script.js` on **every page** (from `<Analytics />` running off-Vercel in `NODE_ENV=production`)
  - Expected `404` on `/does-not-exist`
- **Keyboard focus rings:** Header links show `3px solid rgb(232, 163, 23)` (**2.17:1** on white — fails 3:1); `/order` inputs/selects show `2px solid rgba(15, 61, 42, 0.24)` (**1.58:1** on white — fails 3:1).
- **Text contrast:** Passed strongly across all sampled text elements (**5.63:1 – 16.14:1**).
- **Lighthouse mobile:** **NOT VERIFIED** (`lighthouse` CLI is not installed in this environment).
- **First-load JS on `/`:** `582.54 KB` raw / **`180.33 KB` gz** (8 Next/React/Turbopack chunks — over ~170 KB gz budget).

## Captured Screenshots
Saved in the conversation artifact directory (`C:\Users\MYPC\.gemini\antigravity\brain\31c9896b-c11c-4b77-b9b3-6a8d721e5654\screenshots\`):
1. `home-desktop.png` (1440×900) — clean typography; vertical developer placeholder text visible on right edge.
2. `home-mobile.png` (390×844) — clean stacking, zero overflow.
3. `shop-desktop.png` (1440×900) — all cards show `"Call for price"` and icon placeholders.
4. `product-desktop.png` (1440×900) — CTA button and `"← Back to Poultry"` crowd on the same horizontal line (**F-21**).
5. `outlets-desktop.png` (1440×900) — alphabetical order (`Azikoro`, `Farm`, `Otueke`) (**F-17**).
6. `outlets-mobile.png` (390×844) — clean vertical card stack, zero overflow.
7. `outlet-farm-desktop.png` (1440×900) — renders unconfirmed-hours copy (**F-16**).
8. `order-desktop.png` (1440×900) — single form, `Catfish` pre-selected, `Azikoro` defaulted (**F-17**).
9. `order-mobile.png` (390×844) — clean single-column layout, zero overflow.
10. `404-desktop.png` (1440×900) — pitch-black default Next.js 404 screen sandwiched between white header and footer (**F-07**).

## Owner / Open Items Still Missing
- Real farm, category, and product photography (all 7 products + hero + 3 categories currently use placeholders).
- Product prices / estimate flags (`priceNgn: null` across all 7 `.v0-cms/products/*.md`).
- Confirmed opening hours & collection/delivery options for all 3 outlets (`hoursNote` not populated or rendered).
- Official Wolatari favicon, app icons, and OG image.
- Confirmed outlet phone numbers & whether voice and WhatsApp numbers differ per outlet.
- No `// CONFIRM WITH OWNERS` markers exist in code yet.
