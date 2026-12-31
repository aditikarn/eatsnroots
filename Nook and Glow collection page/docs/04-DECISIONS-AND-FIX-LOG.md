# 04 — Architecture Decisions, Known Gaps & Fix Log

## 1. Active Architecture Decisions (ADRs)

- **ADR-001 (`2026-12-28` — Baseline Documentation):** **Zero-Build Single-File Storefront (`index.html`)**
  - *Decision:* Keep all markup, co-located component `<style>` blocks, and block-scoped vanilla JS inside `index.html` with zero external JS packages.
  - *Why:* Maximizes portability (runs directly from any static server or folder), eliminates build overhead, and keeps total HTML/CSS/JS payload at `31.7 KB` uncompressed.
  - *Tradeoff:* No TypeScript static checking, module bundler, or CSS autoprefixer; migrating to a multi-page production store will benefit from splitting catalog data, styles, and scripts into modular files.

- **ADR-002 (`2026-12-28` — Baseline Documentation):** **Native `<dialog>` + CSS `light-dark()`**
  - *Decision:* Use browser-native `<dialog>` (`showModal()`) for Quick View and Cart Drawer and native `light-dark()` CSS tokens for theming.
  - *Why:* Native top-layer stacking, built-in backdrop, focus trapping, and `Escape` handling eliminate third-party modal libraries; `light-dark()` eliminates duplicated `@media (prefers-color-scheme: dark)` blocks.
  - *Tradeoff:* Requires modern Baseline browsers (Chrome 123+, Safari 17.5+, Firefox 120+ for `light-dark()`).

- **ADR-003 (`2026-12-28` — Baseline Documentation):** **2-Layer Alpha WebP Bag + Pre-Warmed Cutouts**
  - *Decision:* Split the shopping bag into `bag-back.webp` and `bag-front.webp` with `#inBag` sandwiched between them, and pre-warm transparent `*-cut.webp` cutouts via `warm(id)`.
  - *Why:* Enables realistic depth occlusion as products drop *inside* the bag without WebGL/Canvas complexity, while preventing first-click image decode flicker.
  - *Tradeoff:* Doubles product asset count (48 product images = 24 studio + 24 cutouts) and requires strict `1:1.08` / `320:380` ratio coupling.

- **ADR-004 (`2026-12-28` — Baseline Documentation):** **Parity-Based Concurrency Token (`run`)**
  - *Decision:* Track active add-to-cart animations via an incrementing integer `run` (odd = active, even = settled).
  - *Why:* Users frequently click `Add to cart` rapidly across multiple products; parity checks cancel stale `async` flight stages cleanly without race conditions or dangling `.fly` DOM nodes.

---

## 2. Code Audit Observations & Minor Technical Debt (Observed in `index.html`)

These items were verified by direct source inspection and do **not** break the current demo, but should be noted before extending or shipping to production:

| Item | Location | Observation |
| :--- | :--- | :--- |
| **Unused Legacy CSS Tokens/Selectors** | `index.html#L10-L17`, `#L24`, `#L122` | `--bag`, `--bagback`, `--table`, `.lamp`, and `.empty div` are defined in CSS but unreferenced in current HTML/JS (remnants from an earlier SVG-rendered prototype prior to WebP studio renders). |
| **Unwired Theme Toggle Hooks** | `index.html#L12` | `:root[data-theme=light]` and `:root[data-theme=dark]` exist in CSS, but no UI control currently sets `data-theme`. |
| **Button Label Timeout Overlap** | `index.html#L203` | Rapid clicks on the same product's `Add to cart` button stack independent `1300ms` `setTimeout` callbacks resetting `label.textContent = 'Add to cart'`; the first timer can clear `"Added"` slightly early on a second click. |
| **Mobile Swatch Touch Width** | `index.html#L76` | At `<= 600px`, `.sw button` narrows to `width: 38px` (height remains `44px`), slightly below the `44×44px` recommended touch target square. |
| **Template Strings via `innerHTML`** | `index.html#L156`, `#L170-L171` | Safe today because `ITEMS` and `NAMES` are hardcoded constants; **must** be refactored to `textContent`/safe DOM builders before ever hydrating from external APIs or user input (XSS prevention). |
| **Older Browser `light-dark()` Fallback** | `index.html#L10-L17` | Browsers prior to Chrome 123 / Safari 17.5 / Firefox 120 ignore `light-dark()` declarations without fallback values. |

---

## 3. Production Hardening Checklist (If Evolving Beyond Demo)

If this collection page is promoted from a static demo to a live commercial storefront, complete the following before launch:
1. **Backend & Payments:** Connect real product/inventory API, server-authoritative pricing (integer minor units / paise), idempotent checkout & payment gateway (Razorpay/Stripe) with webhook signature verification.
2. **Trust, Privacy & Legal:** Add accessible first-visit cookie consent banner (if adding analytics/marketing), `/privacy`, and `/terms` pages (shipping, returns, refunds, India DPDP compliance).
3. **SEO & Metadata:** Add `<meta name="description">`, Open Graph / Twitter cards, `favicon`, canonical URL, `robots.txt`, `sitemap.xml`, and `Product` / `ItemList` JSON-LD structured data.
4. **Automated Verification:** Add Playwright visual & interaction tests covering filtering, sorting, swatch sync, Quick View, cart persistence, `MAX = 20` cap, reduced-motion mode, and desktop (`1440px`) + mobile (`375px`) viewports.

---

## 4. Resolved Bugs Ledger
| Date | Symptom | Root Cause | Single Source Fix | Regression Test |
| :--- | :--- | :--- | :--- | :--- |
| `2026-12-28` | *Initial documentation baseline — no runtime code bugs modified in this task.* | — | — | — |
