# 02 — Architecture, State & Animation Mechanics

## 1. High-Level Architecture

The application is intentionally architected as a **zero-build, single-document SPA** (`index.html`, 245 lines) backed by static WebP media (`img/`). Rather than splitting into CSS/JS bundles, each UI landmark co-locates its scoped `<style>` block immediately above its HTML markup, followed by one block-scoped `<script>{ ... }</script>` at the end of `<body>` so zero globals leak onto `window`.

```mermaid
flowchart TD
    A["index.html (Single Document)"] --> B["Co-located CSS & Tokens (light-dark + data-c)"]
    A --> C["Static Landmarks (Header, Hero, #products, Footer)"]
    A --> D["Overlays (#quick dialog, #drawer dialog, #sheet, #mini)"]
    A --> E["Block-Scoped Vanilla JS Engine"]
    E --> F["Catalog Constants (ITEMS, NAMES, by)"]
    E --> G["In-Memory State (pick, cart, last, cat, sort, view, run)"]
    G <--> H["localStorage ('nook-cart')"]
    E --> I["DOM Renderers (drawGrid, drawQuick, drawHead, drawSheet, drawDrawer, drawBadges)"]
    E --> J["Motion Engine (arc, restRect, play, add)"]
    J --> K["img/*.webp (Pre-warmed cutouts & studio photos)"]
```

---

## 2. Data Model & Persistence

### Catalog Schema (`ITEMS`, `index.html#L131-L139`)
Each catalog entry is a plain immutable object:

```js
{
  id: 'lamp',                     // Unique slug; drives DOM IDs (#p-lamp) and img/<id>-<color>.webp paths
  name: 'Morel lamp',             // Display title
  cat: 'Lighting',                // Category: 'Lighting' | 'Kitchen' | 'Decor'
  price: 4490,                    // Integer INR amount (formatted via '₹' + n.toLocaleString('en-IN'))
  rate: 4.8,                      // Numeric rating out of 5
  cols: ['tomato','butter','cobalt'], // Ordered color keys; cols[0] is initial default
  text: 'A cordless table lamp...' // Quick View product description
}
```

Fast lookups are built at boot:
- `by`: `Object.fromEntries(ITEMS.map(p => [p.id, p]))` for `O(1)` lookup by product ID.
- `NAMES`: `{ tomato: 'Tomato', butter: 'Butter', cobalt: 'Cobalt', blush: 'Blush', plum: 'Plum' }`.
- `pick`: Mutable map `{ [productId]: activeColor }`, initialized to each product's `cols[0]`.

### Cart Storage (`localStorage['nook-cart']`)
- **Format:** Flat JSON object mapping composite SKU keys (`"<productId>:<color>"`) to integer quantities (`1..20`):
  ```json
  {
    "lamp:tomato": 2,
    "mug:cobalt": 1
  }
  ```
- **Boot Validation (`index.html#L146`):**
  1. Wraps `JSON.parse(localStorage.getItem('nook-cart') || '{}')` in `try/catch` (protects against corrupt data and restricted storage contexts).
  2. For each key, splits on `:` into `[productId, color]`.
  3. Accepts the entry **only if** `by[productId]?.cols.includes(color)` and `s[k] > 0`.
  4. Truncates to integer via bitwise OR (`s[k] | 0`) and clamps to `MAX` (`20`).
- **Derived Selectors (`index.html#L148`):**
  - `part(k)` -> `{ p: by[id], c: color }`
  - `count()` -> Total quantity across all SKUs
  - `sum()` -> Total cart value in INR (`Σ qty * p.price`)

---

## 3. UI State & Rendering Pipeline

| State Variable | Type / Domain | Purpose |
| :--- | :--- | :--- |
| `pick` | `Record<id, color>` | Selected colorway per product across Grid and Quick View |
| `cart` | `Record<skuKey, 1..20>` | Persisted line items |
| `last` | `string` (`"id:color"`) | Most recently added/active SKU displayed in `#sheet` and `#mini` |
| `run` | `number` | Animation concurrency token (odd = active sequence, even = idle) |
| `timer` | `number \| undefined` | 6000ms auto-dismiss timeout ID for `#mini` |
| `sheetTimer` | `number \| undefined` | 6000ms auto-dismiss timeout ID for `#sheet` |
| `view` | `'cart' \| 'checkout'` | Active mode inside `#drawer` |
| `cat` | `'All' \| 'Lighting' \| 'Kitchen' \| 'Decor'` | Active category filter chip |
| `sort` | `'top' \| 'low' \| 'high' \| 'rate'` | Active grid sort comparator |
| `qid`, `qn` | `string`, `1..10` | Active product ID and pending quantity inside `#quick` |

### Renderer Functions
| Function | Updates | Triggered By |
| :--- | :--- | :--- |
| `drawGrid()` | `#chips` active states, `#found` count, `#grid` cards, staggered card fade-up, `drawBadges()` | Boot, category filter, sort change |
| `drawBadges()` | Per-card `.inc` pill (`"N in cart"` summed across all colors of that product) | `drawGrid()`, `change()`, `showMini()` |
| `setColor(id, c)` | Updates `pick[id]`, card tile `data-c`, `.photo.src`, preloads cutout via `warm(id)`, syncs Quick View if open | Swatch click (`[data-sw]`) |
| `drawQuick()` | `#qStage`, `#qPhoto`, `#qName`, `#qStar`, `#qPrice`, `#qText`, `#qSw`, `#qQ`, stepper disabled bounds (`1..10`) | Tile click (`[data-quick]`), swatch/stepper change |
| `drawHead()` | `#count` text + `data-n`, `#cartBtn` ARIA label, `#mini` thumbnail/name/subtotal | Boot, `change()`, `showMini()` |
| `drawSheet()` | `#sheet` theme `data-c`, `#inBag .pic` cutout, thumbnail, name, stepper (`1..20`), line total | Boot, `add()`, `change()` |
| `drawDrawer()` | `#dTitle`, `#lines` (items or empty state), `#foot` (subtotal + Checkout / demo notice) | `openDrawer()`, `change()` |

---

## 4. Event Delegation & Overlay Control

Rather than attaching listeners per card or per line item, the app relies on **document-level event delegation** (`index.html#L236-L239`) matching `[data-go],[data-cat],[data-sw],[data-add],[data-quick]`:

- `[data-cat]` -> `setCat(d.cat)`
- `[data-sw]` -> `setColor(d.sw, d.c)`
- `[data-add]` -> `add(d.add, 1, cardProdAnchor, buttonSpan)`
- `[data-quick]` -> Resets `qn = 1`, closes `#sheet`/`#mini`, renders `#quick`, calls `$('quick').showModal()`
- `[data-go]` -> `'shop'` closes `#drawer`; `'cart'` or `'checkout'` calls `openDrawer(d.go)`

**Dismissal & Keyboard Rules:**
- Native `<dialog>` backdrop clicks: `#quick` closes when `e.target === $('quick')`; `#drawer` closes when clicking outside its left edge (`e.clientX < rect.left`).
- Global `keydown` (`Escape`): closes `#sheet` and `#mini` when neither `<dialog>` is open (native `<dialog>` handles its own `Escape` dismissal).
- Focus restoration: `closeSheet()` checks if focus is inside `#sheet` and returns focus (`preventScroll: true`) to the last added item's Add button (falling back to `#cartBtn`).
- Hover/focus persistence: `hideSoon()` and `sheetSoon()` reschedule their `6000ms` timer whenever `:hover` or `:focus-within` matches `#mini` or `#sheet`.

---

## 5. 4-Stage Add-to-Cart Choreography (`index.html#L176-L223`)

### Pre-Warming & Geometry Helpers
- `warm(id)`: Instantiates `new Image().src = cutout(id, pick[id])` at startup for all 8 default colorways and on every swatch switch so flight cutouts decode before launch.
- `restRect(el)`: Computes where `#inBag` *will* rest once `#sheet` finishes sliding up, by subtracting the sheet's active vertical transform offset (`new DOMMatrix(getComputedStyle($('sheet')).transform).m42`) from `el.getBoundingClientRect().y`.
- `arc(node, a, b, { lift, spin, ms })`:
  - Generates **41 Web Animations keyframes** (`i = 0..40`) using cubic ease-in-out `ease(t)`.
  - Evaluates a quadratic Bézier curve from source center `(ax, ay)` to target center `(bx, by)` via lifted control point `cx = ax + (bx - ax) * 0.55`, `cy = Math.max(-40, Math.min(ay, by) - lift)`.
  - Interpolates scale smoothly from `1` to `b.w / a.w` with a `+0.06 * sin(πt)` mid-air pop and `sin(πt) * spin` degrees of tilt.

### Choreography Sequence

```mermaid
sequenceDiagram
    participant User
    participant Tile as Product Tile / Quick View
    participant Sheet as Bottom Sheet (#sheet & #bag)
    participant Header as Header Cart (#cartBtn)
    participant Mini as Mini Cart (#mini)

    User->>Tile: Click "Add to cart"
    Note over Tile: Increment run (odd), save cart, flash photo brightness (600ms)
    Tile->>Sheet: Stage 1: Cutout (.fly) arcs 980ms (lift 90px, spin +14deg) to above #inBag
    Sheet->>Sheet: Stage 2: Remove .fly, drop #inBag 560ms behind bag-front.webp + squash #bag 520ms (+230ms delay)
    Note over Sheet: Settle pause 280ms
    Sheet->>Header: Stage 3: Clone packed #bag, arc 820ms (lift 30px, spin -12deg) to #cartBtn (26x28px)
    Header->>Mini: Stage 4: Jiggle #cartBtn (520ms), pop #count (480ms), open #mini, arm 6s timers
```

### Concurrency & Cancellation (`run` Parity Guard)
- Even `run` = idle; odd `run` = sequence in progress.
- Every new `add()` advances `run` to a fresh odd number (`run += run % 2 ? 2 : 1`), clears pending timers and `.fly` clones, and binds `const me = run; const on = () => me === run;`.
- After every `await` boundary, `if (!on()) return;` aborts superseded sequences cleanly.
- If the user closes `#sheet` mid-flight (`closeSheet()` while `run % 2` is odd), `run` increments to even, `.fly` elements are removed, `#inBag` opacity is restored, and `showMini()` finalizes the cart UI immediately.
- Under `prefers-reduced-motion: reduce`, `play()` resolves immediately and `add()` jumps straight to showing `#sheet` + `showMini()`.
