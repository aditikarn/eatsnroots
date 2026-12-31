# Project Memory Map — Nook & Glow Collection Page

- **Project Type:** `WEBSITE` (Interactive E-Commerce Collection Page Demo)
- **Primary Stack:** Single-file Vanilla HTML5 + Modern CSS (`light-dark()`, `<dialog>`) + Vanilla ES6+ JS (Web Animations API + `localStorage`) + 52 WebP assets
- **Hosting Target:** Static file / Any static host (currently local workspace demo — not yet deployed)
- **Last Updated:** `2026-12-28`

---

## 1. Authoritative Directory Ownership
| Path | Owns | Strictly Forbidden Here |
| :--- | :--- | :--- |
| `index.html` | Entire storefront UI, inline `<style>` blocks, `ITEMS` catalog, state, and Web Animations choreography | Secrets, live payment keys, unsanitized untrusted `innerHTML` |
| `img/` | 52 optimized WebP files (`hero*`, `bag-*`, 24 studio renders, 24 alpha cutouts) | Unreferenced/orphaned assets, raw multi-MB PNGs |
| `README.md` | Developer-facing project overview, setup, and customization guide | Stale catalog/asset counts |
| `docs/` | Memory Map (`00`), Scope (`01`), Architecture (`02`), Design/Geometry (`03`), Decisions/Log (`04`), Add-to-Cart/Bag/Drawer Flow (`05`) | Runtime source code |

---

## 2. Critical Source-of-Truth Anchors (`index.html`)
- **Theme Tokens & 5 Colorways (`[data-c=*]`):** `index.html#L10-L17`
- **Global Reset, Buttons, Steppers, Reduced Motion:** `index.html#L18-L33`
- **SVG Cart Icon Sprite (`#cartIcon`):** `index.html#L37-L40`
- **Sticky Header & Cart Counter (`#cartBtn`, `#count`):** `index.html#L41-L50`
- **Responsive Hero Banner (`.hero`):** `index.html#L52-L58`
- **Filter/Sort Bar & Product Grid (`#chips`, `#sort`, `#grid`):** `index.html#L60-L80`
- **Quick View Modal (`<dialog id="quick">`):** `index.html#L83-L90`
- **Rising Bag Sheet (`#sheet`, `#bag`, `#inBag`) & Mini Cart (`#mini`):** `index.html#L91-L114`
- **Cart / Checkout Drawer (`<dialog id="drawer">`) & ARIA Status (`#say`):** `index.html#L116-L126`
- **Catalog Constants (`ITEMS`, `NAMES`, `MAX = 20`):** `index.html#L130-L140`
- **Persistence (`localStorage['nook-cart']`):** `index.html#L146`, `index.html#L172`
- **4-Stage Add-to-Cart Motion (`arc()`, `restRect()`, `add()`):** `index.html#L176-L223`
- **Event Delegation & Controls:** `index.html#L226-L241`

---

## 3. Active Views, Overlays & State Channels
- **In-Page Sections:** `#top` (Hero), `#products` (Collection Grid), `<footer>`
- **Modal Dialogs (`showModal()`):** `#quick` (Quick View), `#drawer` (`view='cart'` | `view='checkout'`)
- **Floating Overlays:** `#sheet` (Bottom Bag Sheet, `z-index: 50`), `#mini` (Top-Right Mini Cart, `z-index: 55`), `.fly` (Transient flight clone, `z-index: 60`)
- **Client Storage:** `localStorage` key `nook-cart` -> JSON object `{ "<id>:<color>": 1..20 }`
- **External Requests:** Google Fonts stylesheet (`Figtree` & `Gabarito`) only — zero backend APIs or analytics scripts.

---

## 4. Non-Negotiable Local Invariants
1. **Asset Parity (52 WebP files):** 8 products × 3 colors × 2 variants (studio `720×778` + cutout `400×475`) + 2 hero banners + 2 bag layers = `52` files, `0` missing, `0` unused.
2. **Cutout Alignment Ratio:** `.tile` (`1:1.08`), `.prod` (`left: 11%; top: 8.75%; width: 78%; height: 85.76%`), and cutout image (`400×475` = `320:380`) are mathematically coupled so flight launches align seamlessly with the studio photo.
3. **Validated Storage Hydration:** Unknown product IDs, invalid colorways, non-positive values, and counts `> 20` are rejected/clamped on startup.
4. **Race-Safe Animation Cancelation:** `run` parity check (`on = () => me === run`) cancels superseded animations and clears `.fly` clones before starting a new flight.
5. **Motion Accessibility:** When `prefers-reduced-motion: reduce` is active, animations resolve instantly without blocking cart updates or overlays.
