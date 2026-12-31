# 05 — Add-to-Cart, Rising Bag Pop-Up, Top-Right Mini Cart & Cart Drawer Flow

This guide documents the complete end-to-end cart interaction inside [`index.html`](../index.html): from clicking **Add to cart** on a product card or Quick View modal, through the rising **2.5D shopping bag pop-up (`#sheet`)**, the curved flight into the **top-right corner cart icon (`#cartBtn`)**, the springing **Mini Cart popover (`#mini`)**, and finally opening the **right-side Cart & Checkout Drawer (`<dialog id="drawer">`)**.

---

## 1. End-to-End Flow & Timeline Overview

```mermaid
flowchart LR
    T1["Grid Card [data-add]\nor Quick View #qAdd"] --> A["add()\nSave cart + slide up #sheet"]
    A --> S1["Stage 1 (0-980ms)\nCutout arcs to above #bag"]
    S1 --> S2["Stage 2 (980-1820ms)\nDrops behind bag-front.webp\n+ bag squashes"]
    S2 --> S3["Stage 3 (1820-2640ms)\nPacked #bag clone arcs to\ntop-right #cartBtn"]
    S3 --> S4["Stage 4 (2640ms+)\n#cartBtn jiggles + #count pops\n+ #mini opens top-right"]
    A -. "View cart / Checkout" .-> D["Right-Side Cart Drawer\n<dialog id='drawer'>"]
    S4 -. "View cart / #cartBtn click" .-> D
```

### Visual Actors & Layering Stack

| Actor | DOM Selector | Position & Layer | Role in Flow |
| :--- | :--- | :--- | :--- |
| **Launch Anchor** | `#p-<id> .prod` or `#qStage .prod` | Inside tile / Quick View | Exact bounding rect where the transparent product cutout lifts off |
| **Flight Clone** | `.fly` (transient `<div>`) | `position: fixed; z-index: 60` | Carries the flying product cutout (Stage 1) and cloned packed bag (Stage 3) |
| **Rising Bag Pop-Up** | `<section id="sheet">` | `position: fixed; bottom: 0; z-index: 50` | Bottom sheet housing the 2-layer `#bag`, inline quantity stepper, and `View cart` / `Checkout` CTAs |
| **Top-Right Cart Button** | `<button id="cartBtn">` + `#count` | Inside sticky `.top` (`z-index: 40`) | Landing target for the flying bag; displays total quantity badge and opens `#drawer` |
| **Top-Right Mini Cart** | `<aside id="mini">` | `position: fixed; top: 80px; right: max(16px, 3vw); z-index: 55` | Springs open directly below `#cartBtn` showing latest item, subtotal, and `View cart` button |
| **Right-Side Cart Page** | `<dialog id="drawer">` | Native Modal **Browser Top Layer** | Full-height right drawer switching between `Your cart` and `Checkout` views |

### Master Animation Timeline (`~2.64s` flight + `6s` auto-dismiss)

| Elapsed Time | Stage / Event | Duration | Target Element(s) |
| :--- | :--- | :---: | :--- |
| `0ms` | Cart saved, `#sheet` begins sliding up (`translateY(125%) -> none`) | `650ms` | `#sheet` |
| `0ms` | Source studio photo brightness flash (`1 -> 1.12 -> 1`) | `600ms` | `.photo` |
| `0ms -> 980ms` | **Stage 1:** Cutout arcs from product tile to just above `#inBag` | `980ms` | `.fly` (cutout) |
| `980ms -> 1540ms` | **Stage 2a:** `.fly` removed; `#inBag` drops inside behind `bag-front.webp` with bounce | `560ms` | `#inBag` |
| `1210ms -> 1730ms` | **Stage 2b (`+230ms` delay):** Bag absorbs impact with squash-and-stretch | `520ms` | `#bag` |
| `1540ms -> 1820ms` | Short settle pause so the user sees the packed bag | `280ms` | — |
| `1820ms -> 2640ms` | **Stage 3a:** Cloned packed `#bag` arcs up to top-right `#cartBtn` (`26×28px`) | `820ms` | `.fly` (bag clone) |
| `1940ms -> 2540ms` | **Stage 3b (`+120ms` delay):** Original `#bag` in `#sheet` rebounds back (`scale .82 -> 1`) | `600ms` | `#bag` |
| `2640ms` | **Stage 4:** `#mini` springs open (`550ms`), `#cartBtn` jiggles (`520ms`), `#count` pops (`480ms`) | `~550ms` | `#mini`, `#cartBtn`, `#count` |
| `2640ms + 6000ms` | Auto-dismiss of `#mini` and `#sheet` (paused while hovered or focused) | `6000ms` wait | `#mini`, `#sheet` |

---

## 2. Part 1 — Triggering "Add to Cart" (`add()`, `index.html#L195-L223`)

### Two Entry Points
1. **Product Grid Card (`index.html#L238`):** Clicking `[data-add="<id>"]` invokes:
   ```js
   add(d.add, 1, $('p-' + d.add).querySelector('.prod'), b.querySelector('span'))
   ```
   Adds `1` unit, launches from the card's `.prod` anchor, and updates the button's inner `<span>` label.
2. **Quick View Modal (`index.html#L231`):** Clicking `#qAdd` invokes:
   ```js
   add(qid, qn, $('qStage').querySelector('.prod'), $('qAdd'))
   ```
   Adds `qn` units (`1..10`) and launches from `#qStage .prod`.
   - **Important ordering detail (`index.html#L199-L200`):** `p = source.getBoundingClientRect()` is measured *before* calling `$('quick').close()`. Otherwise closing the `<dialog>` first would return a `0×0` rect!

### Pre-Flight Checks, Persistence & Feedback (`index.html#L196-L205`)
1. **Per-SKU Cap (`MAX = 20`):** Computes `key = id + ':' + pick[id]`. If `(cart[key] || 0) >= 20`, temporarily sets the button text to `"Limit is 20"` (`1600ms`), announces `"Limit reached"` in `#say`, and exits early.
2. **Cutout Pre-Warming (`warm()`, `index.html#L151`, `#L159`, `#L241`):** Every default colorway cutout is preloaded on page boot (`ITEMS.forEach(p => warm(p.id))`), and switching a swatch calls `warm(id)` immediately so the transparent `-cut.webp` is already cached before the user clicks **Add to cart**.
3. **State Commit First:** Before any animation plays, `add()` updates `last = key`, clamps `cart[key] = Math.min(MAX, (cart[key] || 0) + n)`, writes `localStorage['nook-cart']` via `save()`, updates `#sheet` via `drawSheet()`, announces `"<Name> added. <N> items, ₹<Total>"` via `#say`, and flashes the button label to `"Added"` for `1300ms`.
4. **Visible Launch Clamping (`index.html#L207`):**
   ```js
   const from = { x: p.x, y: Math.max(p.y, 76 - p.height * .6), w: p.width, h: p.height };
   ```
   If the user scrolled part of the product tile above the `68px` sticky header, clamping `from.y` prevents the cutout from launching off-screen out of view.

---

## 3. Part 2 — The Rising Bag Pop-Up (`#sheet`, `index.html#L92-L113`)

### How the 2.5D "Drop Inside the Bag" Illusion Works
The shopping bag (`#bag`, `index.html#L109`) stacks **three visual layers** inside a `190×209px` container (`104×114px` on `<= 600px` mobile) that peeks `70px` above the top edge of `#sheet` (`margin-top: -70px`):

```html
<div class="bag" id="bag" aria-hidden="true">
  <img src="img/bag-back.webp" alt="">          <!-- Layer 1 (Back): inside rear wall of bag -->
  <div class="slot">                            <!-- Layer 2 (Middle): left:18% top:-6% w:64% h:69% -->
    <div id="inBag">
      <img class="cut pic" alt="">              <!-- Transparent product cutout (400×475) -->
    </div>
  </div>
  <img src="img/bag-front.webp" alt="">         <!-- Layer 3 (Front): occludes lower half of product -->
</div>
```

- A radial-gradient pseudo-element (`.bag::before`, `index.html#L95`) renders a soft contact shadow underneath the bag.
- When `add()` starts (`index.html#L204`), `#inBag` is hidden (`opacity: 0`) while `#sheet` slides up (`transform: translateY(125%)` -> `none` over `650ms var(--out)`).
- Once the flying cutout arrives above the bag mouth at the end of Stage 1, `.fly` is removed and `#inBag` flips back to visible (`opacity: ''`) *between* `bag-back.webp` and `bag-front.webp`, so it physically drops **inside** the bag opening.

### Solving the Moving-Target Landing Coordinate (`restRect()`, `index.html#L179`)
At `t = 0ms`, `#sheet` has just received `.open` and is still sliding up from `translateY(125%)`. Calling `inBag.getBoundingClientRect()` directly would return an off-screen bottom position!

`restRect(el)` compensates for the active CSS transition by inspecting the live transform matrix:

```js
function restRect(el) {
  const r = el.getBoundingClientRect();
  const y = new DOMMatrix(getComputedStyle($('sheet')).transform).m42;
  return { x: r.x, y: r.y - y, w: r.width, h: r.height };
}
```

Subtracting `m42` (the current vertical translation in pixels) predicts the **exact viewport rectangle** where `#inBag` will come to rest after the `650ms` slide finishes.

### Interactive Controls Inside `#sheet`
Populated by `drawSheet()` (`index.html#L167-L168`) and tinted with `data-c="<color>"`:
- **Thumbnail & Info:** Studio photo (`.shot`), product title (`#sName`), colorway & unit price (`#sDesc`).
- **Inline Stepper (`#sStep`, `index.html#L232`):** Decrements/increments `last` via `change(last, ±1)` (buttons auto-disable at `1` and `20`), immediately updating `#sQ`, `#sTot`, `#count`, `#mini`, `#drawer`, and grid badges.
- **Primary Actions (`.acts`):** `View cart` (`data-go="cart"`) and `Checkout` (`data-go="checkout"`), both routing directly to `<dialog id="drawer">`.
- **Close Button (`#closeSheet`):** Calls `closeSheet()` (`index.html#L192-L193`).
- **Mobile Reflow (`<= 600px`, `index.html#L102`):** Shrinks `#bag` to `104×114px` (`margin-top: -46px`) and sets `#sheet > .r { display: contents }` so `.item` and `.acts` span the full mobile width below the header row.

---

## 4. Part 3 — Curved Flight Math & Sending the Bag to the Top-Right Corner

### Quadratic Bézier Arc Engine (`arc()`, `index.html#L181-L185`)
Both Stage 1 (product -> bag) and Stage 3 (packed bag -> top-right cart button) use the same `arc(node, a, b, { lift, spin, ms })` function:

1. Appends `node` to `document.body` with `.fly` (`position: fixed; left: 0; top: 0; z-index: 60; pointer-events: none; will-change: transform`) sized to starting rect `a`.
2. Computes center points `(ax, ay)` and `(bx, by)` and a lifted quadratic Bézier control point:
   - `cx = ax + (bx - ax) * 0.55` (slightly biased past midpoint toward destination)
   - `cy = Math.max(-40, Math.min(ay, by) - lift)` (lifted upward, clamped so the arc never flies too far off the top edge)
3. Samples **41 keyframes** (`i = 0..40`) parameterized by cubic ease-in-out `t = ease(i / 40)`:
   - Position: `x = u²·ax + 2·u·t·cx + t²·bx`, `y = u²·ay + 2·u·t·cy + t²·by` (where `u = 1 - t`)
   - Scale: `s = 1 + (b.w / a.w - 1) * t + Math.sin(Math.PI * t) * 0.06` (smoothly interpolates size while adding a `+6%` lift swell at the apex)
   - Rotation: `Math.sin(Math.PI * t) * spin` degrees (tilts mid-flight, returns to `0°` at landing)
4. Runs `node.animate(frames, { duration: ms, easing: 'linear', fill: 'forwards' })` (`easing: 'linear'` because easing is already baked into the 41 sampled points!).

### Stage-by-Stage Code Mechanics (`index.html#L206-L223`)

- **Stage 1 — Product Leaves Tile & Arcs Above Bag (`index.html#L207-L210`):**
  - Target rect: `{ ...slot, y: slot.y - drop }` where `drop = slot.h * 0.95`.
  - Params: `lift: 90`, `spin: 14` (`+14°` clockwise tilt), `ms: 980`.
- **Stage 2 — Drop Behind Bag Front & Weight Squash (`index.html#L212-L215`):**
  - `#inBag` animates `560ms`: `translateY(-drop)` (`cubic-bezier(.5,0,.9,.6)` gravity acceleration) -> `translateY(14%)` at `offset: 0.5` -> `translateY(-5%)` at `offset: 0.75` -> `none`.
  - After `230ms` (right as the item hits the bottom of the bag), `#bag` (`transform-origin: 50% 100%` anchored at its base) squashes over `520ms`: `scale(1.09, .9)` -> `scale(.95, 1.06)` -> `scale(1.02, .98)` -> `none`.
  - Waits `280ms` before Stage 3 begins.
- **Stage 3 — Packed Bag Flies to Top-Right `#cartBtn` (`index.html#L217-L219`):**
  - Deep-clones `#bag` (`bag.cloneNode(true)`), **strips duplicate `id` attributes** (`bag` and `#inBag`), clears `margin`, sets `transformOrigin = '50% 50%'`, and copies `data-c`.
  - Destination rect is centered directly inside `#cartBtn` at miniature `26×28px` icon scale:
    `{ x: t.x + t.width / 2 - 13, y: t.y + t.height / 2 - 14, w: 26, h: 28 }`.
  - Params: `lift: 30`, `spin: -12` (`-12°` counter-clockwise bank toward top-right), `ms: 820`.
  - Simultaneously (`delay: 120ms`), the real `#bag` inside `#sheet` smoothly pops back into view (`scale(.82), opacity: .25` -> `none, opacity: 1` over `600ms var(--spring)`).
- **Stage 4 — Header Cart Reaction & Badge Pop (`index.html#L221-L223`):**
  - Removes the cloned bag, increments `run` (even = sequence complete), calls `showMini()`, jiggles `#cartBtn` (`520ms`: `scale(1.25) rotate(-9deg)` -> `scale(.94) rotate(6deg)` -> `none`), and pops `#count` (`480ms`: `scale .2 -> 1.5 -> 1`).

---

## 5. Part 4 — Top-Right Mini Cart Popover (`#mini`, `index.html#L103-L105`, `#L114`)

When Stage 4 finishes (or immediately under reduced motion / mid-flight sheet close), `showMini()` (`index.html#L187`) executes:
1. Calls `drawHead()` (updating `#count`, `#cartBtn`'s `aria-label`, and `#mini`'s contents) and `drawBadges()` (updating `"N in cart"` pills on product cards).
2. Adds `.open` to `<aside id="mini">`.
3. Arms two independent `6000ms` auto-dismiss timers: `hideSoon()` for `#mini` and `sheetSoon()` for `#sheet`.

### Top-Right Spring Positioning & Hover-Safe Dismissal
- **Anchored under `#cartBtn`:** `position: fixed; top: 80px; right: max(16px, 3vw); width: min(330px, calc(100vw - 32px));`.
- **Originates visually from the cart icon:** `transform-origin: calc(100% - 24px) -14px;` — placing the zoom pivot at the exact horizontal center of the `48px`-wide `#cartBtn` right above it!
- **Motion:** Opens from `scale(.3) translateY(-20px)` to `none` in `550ms var(--spring)`; closes in `300ms var(--out)`.
- **Hover/Focus Guard (`index.html#L189-L191`):**
  ```js
  timer = setTimeout(() => { $('mini').matches(':hover,:focus-within') ? hideSoon() : hideMini() }, 6000);
  ```
  If the shopper hovers or focuses inside `#mini` or `#sheet`, the timer recursively reschedules another `6000ms` rather than dismissing beneath their cursor.

---

## 6. Part 5 — Right-Side Cart & Checkout Page (`<dialog id="drawer">`, `index.html#L116-L125`)

Every cart CTA across the page routes through one helper — `openDrawer(view)` (`index.html#L226`):

| Trigger | View Passed | Line |
| :--- | :--- | :--- |
| Top-right `#cartBtn` | `'cart'` | `index.html#L233` |
| `#sheet` `View cart` (`data-go="cart"`) | `'cart'` | `index.html#L112`, `#L237` |
| `#sheet` `Checkout` (`data-go="checkout"`) | `'checkout'` | `index.html#L112`, `#L237` |
| `#mini` `View cart` (`data-go="cart"`) | `'cart'` | `index.html#L114`, `#L237` |
| Inside `#drawer`: `Checkout` / `Back to cart` | `'checkout'` / `'cart'` | `index.html#L171`, `#L237` |

### Handoff & Drawer Layout
1. `openDrawer(v)` sets `view = v`, calls `closeSheet()` and `hideMini()` so floating popups clear cleanly, renders `drawDrawer()`, and calls `$('drawer').showModal()` if not already open.
2. **Right-edge slide-in:** `margin: 0 0 0 auto; width: min(440px, 100%); height: 100%; border-radius: 30px 0 0 30px;` (flush full-screen `border-radius: 0` at `<= 480px`), animating `from { transform: translateX(100%) }` over `500ms var(--out)` with a `300ms` backdrop fade (`#32062a80`).

### Three Rendered Views (`drawDrawer()`, `index.html#L169-L171`)
1. **Empty Cart (`count() === 0`):** Displays `"Your cart is empty."` and a full-width `Continue shopping` button (`data-go="shop"` closes `#drawer`).
2. **Cart View (`view === 'cart'`):** Header `"Your cart"`, scrollable `#lines` showing each SKU's thumbnail, name, colorway, quantity stepper (`1..20` via `[data-k][data-d="-1|1"]`), `Remove` link (`[data-k][data-d="0"]`), line total, cart total (`sum()`), and `Checkout` button.
3. **Checkout View (`view === 'checkout'`):** Header `"Checkout"`, read-only line items (`"<Color>, quantity <q>"`), cart total, demo payment integration note (`"This is a demo shop, so no payment is taken. Connect your payment provider here."`), and `Back to cart` button.

### Live State Sync & Dismissal
- **Unified Mutation (`change(k, d)`, `index.html#L173`):** Handles `-1`, `+1`, and `0` (delete key). If the active `last` SKU is deleted, falls back to `Object.keys(cart)[0] || last`, persists to `localStorage`, and refreshes `drawHead()`, `drawSheet()`, `drawDrawer()`, and `drawBadges()` in sync.
- **Backdrop Click Detection (`index.html#L235`):** Because `<dialog>` spans full height on the right edge, clicking the dimmed left backdrop satisfies `e.target === $('drawer') && e.clientX < $('drawer').getBoundingClientRect().left`, closing the drawer without hijacking clicks on padding inside the panel.

---

## 7. Concurrency Safety, Mid-Flight Close & Reduced Motion

### Rapid-Click Protection (`run` Parity Guard)
- **`run` even** = idle; **`run` odd** = an `add()` choreography is currently running.
- On each click, `run += run % 2 ? 2 : 1` always assigns a **strictly newer odd token** (`me = run`), calls `clearFly()` to delete any in-flight clone, cancels `#inBag` animations, and binds `const on = () => me === run`.
- After every `await` (Stage 1 arc, Stage 2 drop/pause, Stage 3 arc) and inside the `230ms` squash `setTimeout`, `if (!on()) return` aborts the superseded animation immediately — zero overlapping bags or orphaned `.fly` elements.

### Closing `#sheet` Mid-Flight (`closeSheet()`, `index.html#L192-L193`)
If the user clicks `×`, presses `Escape`, or clicks `View cart` while a product is still flying:
1. Clears `sheetTimer` and removes `.open` from `#sheet`.
2. Restores keyboard focus cleanly (`preventScroll: true`) if focus was inside `#sheet`.
3. Detects mid-flight status via `if (run % 2)`: increments `run` (cancelling the async sequence), calls `clearFly()`, restores `#inBag.style.opacity = ''`, calls `showMini()` so the cart badge and `#mini` update immediately, and immediately clears `sheetTimer` so the already-closed sheet won't re-trigger `closeSheet()`.

### Reduced Motion Mode (`prefers-reduced-motion: reduce`, `index.html#L33`, `#L130`, `#L176`, `#L204-L205`)
- CSS disables transitions/animations globally.
- `play()` resolves immediately without calling `el.animate()`.
- `add()` keeps `#inBag` visible (`opacity: ''`), opens `#sheet`, increments `run` back to even, calls `showMini()`, and returns immediately — preserving full cart functionality with zero motion.

---

## 8. Tuning & Porting Parameter Reference

Use this table to adjust feel/speed or port the interaction into React, Vue, or Shopify:

| Parameter | Current Value | Location | Effect |
| :--- | :--- | :--- | :--- |
| `MAX` | `20` | `index.html#L130` | Maximum quantity per `product:color` SKU |
| Quick View qty cap | `10` | `index.html#L162`, `#L230` | Maximum quantity per single Quick View add |
| Sheet slide duration | `650ms` (`var(--out)`) | `index.html#L92-L93` | Bottom bag pop-up reveal/hide speed |
| Stage 1 arc (`lift`, `spin`, `ms`) | `90px`, `+14°`, `980ms` | `index.html#L210` | Product-to-bag flight height, tilt, and speed |
| Drop distance (`drop`) | `slot.h * 0.95` | `index.html#L207` | Height above `#inBag` where cutout begins falling in |
| Stage 2 drop / squash delay / pause | `560ms` / `+230ms` / `280ms` | `index.html#L213-L215` | Drop bounce, bag impact squash, and view pause |
| Stage 3 arc (`lift`, `spin`, `ms`) | `30px`, `-12°`, `820ms` | `index.html#L219` | Packed-bag flight into top-right `#cartBtn` |
| Bag landing mini size | `26×28px` | `index.html#L219` | Final shrunk dimensions matching `#cartBtn` icon |
| Mini cart spring open / close | `550ms var(--spring)` / `300ms` | `index.html#L103-L104` | Top-right `#mini` pop-out animation |
| Auto-dismiss timeout (`#mini` & `#sheet`) | `6000ms` | `index.html#L189`, `#L191` | Idle duration before popups tidy themselves away |
| Drawer width & slide duration | `min(440px, 100%)`, `500ms` | `index.html#L117-L118` | Right-side Cart / Checkout drawer geometry |
