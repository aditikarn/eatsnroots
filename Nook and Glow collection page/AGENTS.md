# AGENTS.md — Nook & Glow Collection Page

Local operating instructions for engineers and AI agents working in this repository.

## 1. Project Identity & Stack
- **Project Type:** `WEBSITE` (Single-Page Static E-Commerce Storefront Demo)
- **Runtime / Stack:** Vanilla HTML5, Modern CSS (`light-dark()`, CSS Grid, `<dialog>`, CSS Custom Properties), Vanilla ES6+ JavaScript (Web Animations API, `localStorage`).
- **Build Tools / Dependencies:** None (`0` npm packages, `0` bundlers). External dependency: Google Fonts (`Figtree`, `Gabarito`).
- **Entry Point:** `index.html` (245 lines)
- **Media Directory:** `img/` (52 `.webp` assets, `898.8 KB` total)

## 2. Authoritative Directory Ownership
| Path | Owns | Forbidden Here |
| :--- | :--- | :--- |
| `index.html` | Markup, design tokens, component CSS, catalog data, cart state, and animation logic | Hardcoded secrets, real payment keys, unescaped external user HTML |
| `img/` | Optimized `.webp` studio renders (`720×778`), alpha cutouts (`400×475`), hero banners, and bag layers | Uncompressed PNG/JPG/BMP raw exports, unused orphaned assets |
| `docs/` | Project Memory Map (`00`–`04`) and audit logs | Runtime code, secrets |

## 3. Local Run & Verification Commands (Windows PowerShell)
```powershell
# Serve locally on port 8080
python -m http.server 8080

# Verify all 52 expected WebP images exist with zero missing or orphaned files
Get-ChildItem -Path img -Filter *.webp | Measure-Object
```

## 4. Non-Negotiable Local Invariants (NEVER Break)
1. **Strict Asset Naming & Ratio Lock:** Every product `id` + `color` in `ITEMS` MUST have both `img/<id>-<color>.webp` (`720×778`, `1:1.08`) and `img/<id>-<color>-cut.webp` (`400×475`, `320:380`, alpha WebP). Breaking aspect ratios desynchronizes `.prod` launch alignment (`left: 11%; top: 8.75%; width: 78%; height: 85.76%`).
2. **SKU Key Format & Cap:** Cart entries in `localStorage['nook-cart']` MUST remain keyed as `"<productId>:<color>"` with integer quantities strictly clamped to `1..20` (`MAX = 20`) and validated against `ITEMS` on load.
3. **Animation Concurrency Guard (`run`):** Never remove or break the odd/even `run` counter in `add()` and `closeSheet()`. Rapid clicks MUST supersede in-flight animations cleanly without leaving orphaned `.fly` elements or invisible `#inBag` layers.
4. **Reduced Motion Safety:** Always honor `prefers-reduced-motion: reduce` (`still.matches`) so users with motion sensitivity still receive immediate cart state updates, `#sheet`, and `#mini` without flight animations.
5. **XSS Hygiene on Future Backend Integration:** Current `innerHTML` templates render static `ITEMS` constants only. If connecting an API/CMS, switch to DOM text nodes (`textContent`) or strict sanitization.
6. **Same-Turn Memory Map Updates:** Whenever adding products, colorways, routes, storage keys, or files, update `docs/00-MEMORY-MAP.md` in the same task.
