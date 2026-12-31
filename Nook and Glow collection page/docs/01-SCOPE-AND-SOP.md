# 01 — Scope & Standard Operating Procedure (SOP)

## 1. Project Goal & Audience
**Nook & Glow** is a lightweight, studio-polished interactive e-commerce collection page showcasing 8 colorful homeware products (Lighting, Kitchen, Decor). It demonstrates tactile storefront micro-interactions — live colorway previews, Quick View modal shopping, a physical drop-into-bag animation sequence, and persistent cart management — with zero JavaScript frameworks or build tooling.

**Primary Audience:**
- **Shoppers / Evaluators:** Testing responsive browsing, colorway comparison, and cart UX across desktop and mobile viewports.
- **Designers & Frontend Developers:** Using the page as a reference prototype, Shopify/headless storefront UI template, or starting point for a production store.

---

## 2. In-Scope Capabilities (Implemented)

| Area | Implemented Behavior | Verification / Acceptance Criteria |
| :--- | :--- | :--- |
| **Hero & Navigation** | Sticky header with brand link (`#top`), `Shop all` anchor (`#products`), live cart count badge (`#count`), and responsive `<picture>` hero. | Desktop loads `img/hero.webp` (`1900×684`); `<= 700px` loads `img/hero-m.webp` (`1045×585`) and stacks copy below image with zero horizontal overflow. |
| **Catalog Filtering** | Category chips (`All`, `Lighting`, `Kitchen`, `Decor`) with `aria-pressed` state and live item count (`#found`). | Clicking a chip filters `#grid` (`All: 8`, `Lighting: 2`, `Kitchen: 2`, `Decor: 4`) and triggers staggered card entrance motion. |
| **Catalog Sorting** | `<select id="sort">` supporting `Featured` (`top`), `Price, low to high` (`low`), `Price, high to low` (`high`), and `Top rated` (`rate`). | Sorting composes cleanly with active category filter without losing selected color swatches or cart badges. |
| **Color Swatches** | 3 selectable swatches per product on both grid cards and Quick View modal (`Tomato`, `Butter`, `Cobalt`, `Blush`, `Plum`). | Clicking a swatch updates tile background theme (`data-c`), studio photo, `aria-pressed`, Quick View preview (if open), and preloads the cutout image. |
| **Quick View Dialog** | Native `<dialog id="quick">` opened by clicking any product tile. | Displays full description, star rating, INR price, colorway swatches, stepper (`1–10`), and `Add to cart`; closes via `×`, backdrop click, or `Escape`. |
| **Add-to-Cart Choreography** | 4-stage Web Animations API sequence from card or Quick View into `#sheet`'s 2-layer bag, then flying to `#cartBtn` and opening `#mini`. | Respects `prefers-reduced-motion: reduce`; rapid successive clicks supersede prior flights cleanly; enforces max `20` units per SKU (`product:color`). |
| **Cart Sheet & Mini Cart** | Bottom confirmation sheet (`#sheet`) with live quantity stepper + top-right summary popover (`#mini`). | Both auto-dismiss after `6000ms` unless hovered or focused; `Escape` closes both when no `<dialog>` is open. |
| **Cart & Checkout Drawer** | Right-anchored `<dialog id="drawer">` switching between `Your cart` and `Checkout` views. | Supports quantity `-`/`+` (`1–20`), `Remove`, live INR totals, empty state (`Continue shopping`), and demo checkout notice. |
| **Persistence** | Cart stored in `localStorage['nook-cart']`. | Reloading preserves valid SKUs and quantities; malformed JSON or invalid SKUs are safely ignored. |

---

## 3. Core User Flows

### Flow A — Browse, Customize & Quick Add
1. User filters by category (`#chips`) or sorts (`#sort`).
2. User taps a color swatch (`[data-sw]`) -> card photo and backdrop color update immediately; cutout preloads via `warm()`.
3. User clicks `Add to cart` (`[data-add]`) -> product animates into `#sheet` bag -> bag flies to `#cartBtn` -> `#mini` opens -> grid tile badge updates (`"N in cart"`).

### Flow B — Inspect via Quick View & Multi-Quantity Add
1. User clicks a product tile (`[data-quick]`) -> `#quick` modal opens (`qn = 1`).
2. User switches color swatch and adjusts quantity stepper (`1..10`).
3. User clicks `#qAdd` -> `#quick` closes -> product launches from `#qStage .prod` into `#sheet` and updates cart by `qn` (clamped at `MAX = 20`).

### Flow C — Cart Management & Demo Checkout
1. User clicks `#cartBtn` or any `[data-go="cart"]` / `[data-go="checkout"]` button -> `#sheet` and `#mini` dismiss, `#drawer` slides in.
2. In `cart` view, user adjusts line-item quantities (`1..20`) or removes items (`data-d="0"`), immediately syncing `#count`, `#grid` badges, `#sheet`, and `localStorage`.
3. Clicking `Checkout` switches `#drawer` to read-only summary + payment integration placeholder note.

---

## 4. Explicit Non-Goals (Current Demo Scope)
The following are **deliberately out of scope** for this standalone demo (see `docs/04-DECISIONS-AND-FIX-LOG.md` for production hardening requirements if evolving this into a live store):
- Backend server, database, authentication, or real inventory management.
- Real payment gateway integration (Stripe/Razorpay/etc.), taxes, shipping calculation, or order persistence.
- Individual product detail routes (`/product/:slug`), search bar, wishlist, or user reviews submission.
- Explicit Light/Dark UI toggle button (CSS hooks exist; follows OS theme automatically).
- Legal pages (`/privacy`, `/terms`), cookie consent banner, and SEO metadata (`sitemap.xml`, Open Graph, JSON-LD).

---

## 5. Change & Maintenance SOP
1. **Before editing `index.html` or `img/`:** Read `docs/00-MEMORY-MAP.md` and `docs/03-DESIGN-AND-GEOMETRY.md`.
2. **After modifying assets or catalog items:** Verify exact 1:1 parity between `ITEMS` entries and `img/<id>-<color>[|-cut].webp` files.
3. **Visual QA Gate:** Verify desktop (`1440px`), tablet (`<= 1000px`), and mobile (`375px`) viewports in both light and dark color schemes, plus `prefers-reduced-motion: reduce`, with zero console errors or broken images.
4. **Update Docs Same Turn:** Keep `README.md` and `docs/00-MEMORY-MAP.md` synchronized with any schema, DOM ID, or asset change.
