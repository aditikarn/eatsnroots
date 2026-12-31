# 03 — Visual Design System & Asset Geometry

## 1. Visual Direction & Color System

Nook & Glow pairs warm plum ink (`#32122b`) on clean white surfaces in Light Mode with deep aubergine surfaces (`#210d1d` / `#33182d`) and soft peach-blush ink (`#fdeeea`) in Dark Mode. All surfaces respond automatically to OS color scheme via CSS `color-scheme: light dark` and `light-dark()`.

### Core Semantic Tokens (`:root`, `index.html#L10-L12`)

| Token | Light Mode | Dark Mode | Usage |
| :--- | :--- | :--- | :--- |
| `--bg` | `#ffffff` | `#210d1d` | Page & sticky header background |
| `--card` | `#ffffff` | `#33182d` | Dialogs (`#quick`, `#drawer`), `#sheet`, `#mini`, `.inc` badge, `<select>` |
| `--ink` | `#32122b` | `#fdeeea` | Primary typography, focus/selection ring, `.alt` outline |
| `--soft` | `#6e4d67` | `#cfaec6` | Ratings, item descriptions, secondary notes, empty states |
| `--line` | `#eadbe6` | `#54334c` | Borders, chip outlines, stepper boxes, drawer dividers |
| `--btn` | `#32122b` | `#ffd9d1` | Primary CTA (`.main`) and active filter chip background |
| `--btnink` | `#ffffff` | `#32122b` | Primary CTA and active filter chip text |
| `--c` (default) | `#e5452b` | `#e5452b` | Focus outline accent fallback |
| `#count` badge | `#c93018` / `#fff` | `#c93018` / `#fff` | Header cart count pill |
| `.star svg` | `#d98a00` | `#d98a00` | Rating star icon |

> **Manual Theme Override Hooks (`index.html#L12`):** `:root[data-theme=light]` and `:root[data-theme=dark]` force `color-scheme` independently of OS settings (ready for a future theme toggle).

### 5 Product Colorway Themes (`[data-c=*]`, `index.html#L13-L17`)

Applied dynamically to product `.tile`, `#qStage`, `#sheet`, `#mini`, `<footer>`, drawer `.item`, and swatch buttons:

| Key (`data-c`) | Label | `--c` (Swatch) | `--wall` (Light / Dark) | `--tint` (Light / Dark) | `--table` *(unused legacy)* |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `tomato` | Tomato | `#c4341c` | `#f9c4bd` / `#742c37` | `#fde6e2` / `#4c2230` | `#d9786c` / `#4b1826` |
| `butter` | Butter | `#e3a62e` | `#fbd9a0` / `#6d4322` | `#fef0d6` / `#4a2c22` | `#d18f4a` / `#432414` |
| `cobalt` | Cobalt | `#1f419f` | `#bccdf8` / `#2c3576` | `#e5ecfe` / `#332b57` | `#7188d3` / `#1a1c4b` |
| `blush` | Blush | `#dd8f8a` | `#ffd9d1` / `#6b2f45` | `#ffece8` / `#4d2438` | `#e8958a` / `#431a30` |
| `plum` | Plum | `#5b2650` | `#e6c6e4` / `#4f2550` | `#f6e8f5` / `#462344` | `#a970a6` / `#301332` |

---

## 2. Typography & Motion Tokens

- **Display / Headings / Prices / Logo:** `Gabarito` (`500`, `600`, `700`), fallback `Figtree, sans-serif`; `line-height: 1.08`.
  - Hero `h1`: `clamp(30px, 4.4vw, 60px)`, weight `600`, `letter-spacing: -0.01em`
  - Quick View `h2`: `32px` desktop / `26px` mobile (`<= 640px`)
  - Drawer `h2`: `28px`; Sheet `h2`: `24px` (`21px` mobile); Logo: `24px` (`20px` footer); Card title & price: `19px` (`17px` mobile)
- **Body & Controls:** `Figtree` (`400`, `500`, `600`), fallback `system-ui, sans-serif`; `16px / 1.55`.
- **Numeric Stability:** `font-variant-numeric: tabular-nums` on `.step output` and `.tot`.
- **Easing Tokens:**
  - `--spring`: `cubic-bezier(.2, 1.25, .35, 1)` (badge pop, `#mini` entrance, `#bag` rebound)
  - `--out`: `cubic-bezier(.16, 1, .3, 1)` (grid stagger, hover lift, `#sheet` slide, `#quick` pop, `#drawer` slide-in)

---

## 3. Responsive Breakpoints & Layout Geometry

| Breakpoint | Component | Layout Adaptation |
| :--- | :--- | :--- |
| Default (`> 1000px`) | `#grid`, `.wrap` | `max-width: 1360px`, 4-column grid (`gap: 32px 20px`), `padding-inline: max(16px, 3vw)` |
| `<= 1000px` | `#grid` | Switches from 4 columns to 2 columns |
| `<= 700px` | `.hero` | `<picture>` serves `img/hero-m.webp` (`aspect-ratio: 1/.56`); `.words` un-overlays and stacks statically below hero photo using `var(--ink)` |
| `<= 640px` | `#quick` | Modal switches from 2-column split to 1-column stack; `#qStage` height becomes `36svh`, centering `.prod` horizontally |
| `<= 600px` | `#grid`, `#sheet` | Tighter grid gaps (`26px 12px`), `20px` tile radius, `17px` card titles, `38px`-wide swatches; `#sheet` shrinks bag to `104×114px` and reflows `.item`/`.acts` full-width |
| `<= 520px` | `.top nav` | Hides `Shop all` header link to keep logo + cart icon uncluttered |
| `<= 480px` | `#drawer` | Removes left corner radius (`border-radius: 0`), reduces padding to `16px` |

### Layering (`z-index`) Stack
- `z-index: 40` -> Sticky header (`.top`, height `68px`, `scroll-padding-top: 84px`)
- `z-index: 50` -> Bottom confirmation sheet (`#sheet`)
- `z-index: 55` -> Top-right Mini Cart (`#mini`, `top: 80px`)
- `z-index: 60` -> In-flight product/bag clones (`.fly`)
- **Browser Top Layer** -> Native `<dialog id="quick">` and `<dialog id="drawer">` via `showModal()` (always above all `z-index` layers)

---

## 4. Verified Asset Inventory & Mathematical Geometry Coupling

All **52 WebP assets** in `img/` (`920,354 bytes` / `898.8 KB` total) have been verified directly from WebP binary headers:

| Asset Group | Count | Pixel Dimensions | Encoding & Alpha | Aspect Ratio | Coupled CSS Rule |
| :--- | :---: | :---: | :--- | :---: | :--- |
| `hero.webp` | 1 | `1900 × 684` | VP8 (opaque) | `2.778 : 1` | `.hero img` (`height: clamp(270px, 36vw, 560px)`) |
| `hero-m.webp` | 1 | `1045 × 585` | VP8 (opaque) | `1 : 0.560` | `@media(max-width:700px) .hero img` (`aspect-ratio: 1/.56`) |
| `bag-back.webp`, `bag-front.webp` | 2 | `480 × 528` | VP8X (`alpha=true`) | `1 : 1.100` | `.bag` (`190×209px` desktop; `104×114px` mobile = `1:1.10`) |
| Studio renders (`<id>-<color>.webp`) | 24 | `720 × 778` | VP8 (opaque) | `1 : 1.081` | `.tile` (`aspect-ratio: 1/1.08`) |
| Cutouts (`<id>-<color>-cut.webp`) | 24 | `400 × 475` | VP8X (`alpha=true`) | `0.8421` (`320/380`) | `.prod` launch anchor & `#qStage .prod` (`aspect-ratio: 320/380`) |

### Why `.prod` Launch Coordinates Never Drift
Inside each `.tile` (`aspect-ratio: 1 / 1.08`), the invisible launch anchor `.prod` is positioned at:
- `left: 11%; top: 8.75%; width: 78%; height: 85.76%;`
- Effective box ratio: `78 / (85.76 × 1.08) = 78 / 92.6208 = 0.8421`, matching the `400 × 475` (`0.8421`) cutout render frame to 4 decimal places!
- Inside `#bag`, the 3-layer stack places `bag-back.webp` -> `.slot` (`left: 18%; top: -6%; width: 64%; height: 69%`) holding `#inBag` -> `bag-front.webp`, physically occluding the lower portion of the cutout as it drops into the bag.

---

## 5. Accessibility Specs
- **Focus Indicator:** `:focus-visible { outline: 3px solid var(--c); outline-offset: 3px; }`
- **Minimum Touch Height:** All `<button>` and `<select>` controls enforce `min-height: 44px` and `touch-action: manipulation`.
  - *Audit note:* At `<= 600px`, swatch buttons narrow to `width: 38px` (while staying `44px` tall) so 3 swatches fit comfortably inside 2-column mobile cards.
- **Screen Readers:** `.sr` live status region (`#say`, `role="status"`), descriptive `aria-label` on icon-only controls (`#cartBtn`, close `×`, steppers, swatches, tiles), `aria-pressed` toggles, and `aria-hidden="true"` on decorative SVG icons and `#bag`.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` disables CSS transitions/animations and smooth scrolling; JS checks `matchMedia('(prefers-reduced-motion:reduce)')` to bypass Web Animations flight sequences cleanly.
