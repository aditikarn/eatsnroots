# Nook & Glow — Interactive Collection Page

A self-contained, zero-dependency interactive e-commerce collection page for **Nook & Glow** (*"Bright things for small rooms"*). Built as a single HTML file (`index.html`) paired with 52 optimized WebP 3D studio renders and transparent cutouts (`img/`), it showcases fluid storefront interactions, multi-stage Web Animations API cart choreography, live colorway switching, and native HTML `<dialog>` overlays.

> **Demo Notice:** All products, INR pricing, ratings, and checkout views are sample data intended for showcase and prototyping. No real payments are processed.

---

## Key Features

- **Responsive Storefront & Hero:** Adaptive `<picture>` hero (`hero.webp` on desktop, `hero-m.webp` on mobile `<= 700px`) and a 4-column -> 2-column responsive product grid (`#grid`).
- **Filtering & Sorting:** Instant category chips (`All`, `Lighting`, `Kitchen`, `Decor`) with live match counts (`#found`) and 4 sort modes (`Featured`, `Price, low to high`, `Price, high to low`, `Top rated`).
- **Live Color Swatches & Theme Tinting:** Each of the 8 products ships in 3 of 5 signature colorways (`Tomato`, `Butter`, `Cobalt`, `Blush`, `Plum`). Selecting a swatch updates the studio photo, card backdrop tokens (`--c`, `--wall`, `--table`, `--tint`), Quick View stage, and pre-warms the matching cutout image.
- **Quick View Modal (`<dialog id="quick">`):** Inspect high-res product photography, rating, description, switch colorways, choose quantity (`1–10`), and launch directly into the add-to-cart animation.
- **4-Stage Animated Add-to-Cart Choreography:**
  1. Transparent product cutout arcs along a quadratic Bézier curve from the product tile (or Quick View stage) to above the rising bottom sheet (`#sheet`).
  2. Cutout drops *behind* `bag-front.webp` and *in front of* `bag-back.webp`, triggering a squash-and-stretch weight reaction on the bag.
  3. The packed bag clones and arcs up to the sticky header `#cartBtn`.
  4. The cart button jiggles, the item counter badge springs open, and the top-right Mini Cart (`#mini`) pops open with 6-second hover/focus-aware auto-dismiss.
- **Persistent Cart Drawer & Demo Checkout (`<dialog id="drawer">`):** Stores `{ "<productId>:<color>": qty }` in `localStorage` (`nook-cart`), supports quantity adjustments (`1–20` per SKU), item removal, live INR subtotals (`₹` via `en-IN` locale), and a demo Checkout summary view.
- **Automatic Light / Dark Mode & Accessibility:** Uses CSS `color-scheme: light dark` with `light-dark()` tokens, respects `prefers-reduced-motion: reduce`, includes an ARIA `role="status"` live region (`#say`), semantic `<dialog>` focus trapping, `Escape` dismissal, and `44px` minimum button heights.

---

## Project Structure

```text
Nook and Glow collection page/
├── index.html                        # Complete app: HTML markup, scoped CSS, and vanilla JS (245 lines)
├── img/                              # 52 optimized WebP assets (~898.8 KB total)
│   ├── hero.webp                     # Desktop hero banner (1900×684, VP8)
│   ├── hero-m.webp                   # Mobile hero banner (1045×585, VP8)
│   ├── bag-back.webp                 # Shopping bag rear layer (480×528, VP8X alpha)
│   ├── bag-front.webp                # Shopping bag front layer (480×528, VP8X alpha)
│   ├── <id>-<color>.webp             # 24 studio product renders (720×778, VP8)
│   └── <id>-<color>-cut.webp         # 24 transparent product cutouts (400×475, VP8X alpha)
├── README.md                         # Project overview and usage guide (this file)
├── AGENTS.md                         # Engineering rules, verification commands, and local invariants
└── docs/                             # Structured technical & design documentation
    ├── 00-MEMORY-MAP.md              # 1-page quick-reference index of files, DOM IDs, and invariants
    ├── 01-SCOPE-AND-SOP.md           # Functional scope, user flows, acceptance criteria, and non-goals
    ├── 02-ARCHITECTURE-AND-DATA.md   # State schema, DOM/event architecture, and animation mechanics
    ├── 03-DESIGN-AND-GEOMETRY.md     # Color tokens, typography, breakpoints, and exact asset ratios
    ├── 04-DECISIONS-AND-FIX-LOG.md   # Architecture decisions, known gaps, and production checklist
    └── 05-ADD-TO-CART-BAG-AND-CART-FLOW.md # Deep dive: Add-to-Cart, rising bag pop-up, top-right mini cart & cart drawer
```

---

## Quick Start

Because the project has **zero build steps and zero npm dependencies**, you can open or serve it directly.

### Option 1: Open Directly
Double-click [`index.html`](index.html) to open it in any modern browser.

### Option 2: Run a Local Static Server (Recommended)
Serving over HTTP avoids browser `file://` restrictions around `localStorage` and mimics production loading:

```powershell
# Using Python 3
python -m http.server 8080

# Or using Node.js (npx)
npx serve -l 8080 .
```

Then visit `http://localhost:8080`.

> **Note on Fonts:** `index.html` loads `Figtree` and `Gabarito` from Google Fonts (`fonts.googleapis.com`). When offline, the page gracefully falls back to `system-ui, sans-serif`.

---

## Product Catalog (`ITEMS`)

All 8 sample products are defined in the `ITEMS` array inside [`index.html`](index.html#L131-L139):

| ID | Product Name | Category | Price (INR) | Rating | Available Colorways (Default First) |
| :--- | :--- | :--- | ---: | ---: | :--- |
| `lamp` | Morel lamp | Lighting | ₹4,490 | 4.8 | `tomato`, `butter`, `cobalt` |
| `mug` | Pip mug | Kitchen | ₹690 | 4.6 | `butter`, `cobalt`, `blush` |
| `vase` | Dune vase | Decor | ₹1,890 | 4.7 | `cobalt`, `plum`, `tomato` |
| `planter` | Sill planter | Decor | ₹1,290 | 4.5 | `plum`, `tomato`, `butter` |
| `teapot` | Brew teapot | Kitchen | ₹2,490 | 4.9 | `blush`, `cobalt`, `tomato` |
| `lantern` | Orb lantern | Lighting | ₹3,290 | 4.4 | `tomato`, `blush`, `plum` |
| `clock` | Tock clock | Decor | ₹1,590 | 4.3 | `cobalt`, `butter`, `plum` |
| `candle` | Ember candle | Decor | ₹890 | 4.7 | `butter`, `plum`, `blush` |

---

## Customizing the Storefront

### Adding a New Product
1. Add two WebP assets per colorway to `img/`:
   - Studio photo: `img/<id>-<color>.webp` (`720×778`, opaque, aspect ratio `1:1.08`).
   - Transparent cutout: `img/<id>-<color>-cut.webp` (`400×475`, VP8X with alpha, aspect ratio `320:380`).
2. Append an entry to `ITEMS` in [`index.html`](index.html#L131-L139) with a unique `id`, `name`, `cat` (`Lighting`, `Kitchen`, or `Decor`), integer `price`, numeric `rate`, `cols` array (subset of `NAMES`), and `text`.
3. If introducing a new category, add its label to the filter chips list on [`index.html`](index.html#L228).

### Adding a New Colorway
1. Add a `[data-c=<key>]` CSS rule defining `--c`, `--wall`, `--table`, and `--tint` in [`index.html`](index.html#L13-L17).
2. Add the display label to the `NAMES` lookup object in [`index.html`](index.html#L140).

### Switching Light / Dark Mode Manually
The root stylesheet already supports explicit theme overrides via `:root[data-theme=light]` and `:root[data-theme=dark]` ([`index.html`](index.html#L12)). Setting `document.documentElement.dataset.theme = 'dark'` (or `'light'`) overrides the OS preference without additional CSS changes.

---

## Browser Support

The page relies on modern Baseline web platform features:

- CSS `light-dark()` function (Chrome 123+, Edge 123+, Safari 17.5+, Firefox 120+)
- Native HTML `<dialog>` & `showModal()`
- Web Animations API (`Element.prototype.animate()`)
- CSS `DOMMatrix`, `aspect-ratio`, `clamp()`, and `:focus-visible`

---

## Further Documentation

For deeper technical details, see the structured docs in [`docs/`](docs/):

- [`docs/00-MEMORY-MAP.md`](docs/00-MEMORY-MAP.md) — 1-page master index of code anchors, DOM IDs, storage keys, and invariants.
- [`docs/01-SCOPE-AND-SOP.md`](docs/01-SCOPE-AND-SOP.md) — Product scope, user journeys, acceptance criteria, and explicit non-goals.
- [`docs/02-ARCHITECTURE-AND-DATA.md`](docs/02-ARCHITECTURE-AND-DATA.md) — State management, event delegation, and the 4-stage flight animation pipeline.
- [`docs/03-DESIGN-AND-GEOMETRY.md`](docs/03-DESIGN-AND-GEOMETRY.md) — Design tokens, typography, responsive breakpoints, and asset geometry alignment.
- [`docs/04-DECISIONS-AND-FIX-LOG.md`](docs/04-DECISIONS-AND-FIX-LOG.md) — Architecture Decision Records (ADRs), known limitations, and production readiness gaps.
- [`docs/05-ADD-TO-CART-BAG-AND-CART-FLOW.md`](docs/05-ADD-TO-CART-BAG-AND-CART-FLOW.md) — Deep dive into the Add-to-Cart button, rising 2.5D bag pop-up (`#sheet`), flight to the top-right corner cart (`#cartBtn` / `#mini`), and right-side Cart/Checkout drawer (`#drawer`).
