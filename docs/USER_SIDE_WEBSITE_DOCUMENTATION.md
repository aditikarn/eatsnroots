# Eats nRoots™ (Eatsnroots LLP) — User-Side Website Documentation & Admin Blueprint

> [!NOTE]
> **Purpose of this Document**
> This is the complete technical & functional specification of the **Eats nRoots™ user-side storefront**, written specifically so you can design, build, or extend an **Admin Panel & Backend** that controls every page, product, rate, media block, order, customer, and B2B workflow on the live website.
>
> A working reference Admin Panel already exists in this repository at `/admin` (linked to `server/index.mjs` + `server/data/db.json`). Use this guide whether you are **building a brand-new custom Admin Panel** (Node/Express, Next.js, Laravel, Django, Supabase, etc.) or **upgrading the existing `/admin` for production**.

---

## 1. Platform Overview & System Architecture

**Eats nRoots™** (`Eatsnroots LLP`) is a hybrid **D2C Retail + B2B Wholesale & Global Export** Makhana (Fox Nuts / *Euryale ferox*) storefront rooted in Mithila, Bihar, serving customers and trade buyers across **India (`INR`), UK (`GBP`), USA (`USD`), and Australia (`AUD`)**.

### Core Tech Stack (Storefront)
| Layer | Technology | Source Entrypoint |
| :--- | :--- | :--- |
| Frontend Framework | React 19 + TypeScript 5.8 + Vite 6 (`base: './'`) | [main.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/main.tsx), [App.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/App.tsx) |
| Styling & Motion | Tailwind CSS v4 + Framer Motion 12 + Lucide Icons | [index.css](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/index.css) |
| Routing | React Router v7 (`BrowserRouter` + auto `HashRouter` for static subpaths) | [App.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/App.tsx) |
| Global State | React Context (`StoreProvider`) + `localStorage` persistence (cart, wishlist, currency, session) | [StoreContext.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/context/StoreContext.tsx) |
| API Layer | Fetch client (`API_BASE = '/api'`) with automatic `staticBackend.ts` fallback | [api.ts](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/lib/api.ts) |
| Reference Backend | Express 5 (`PORT=4000`) + JSON file store (`server/data/db.json`) + `/uploads` | [server/index.mjs](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/server/index.mjs) |
| Shared Data Types | Full TypeScript contracts for all 17 data domains | [src/types/index.ts](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/types/index.ts) |

### Data Flow Between User Storefront, Backend & Admin Panel

```mermaid
flowchart LR
    User["Storefront Visitor / Customer / B2B Buyer"] --> UI["React User-Side Website (11 Public Routes)"]
    UI -->|"GET /api/bootstrap"| API["Backend API Server"]
    UI -->|"POST Orders, Reviews, B2B Enquiries, Auth, Coupons"| API
    Admin["Admin Panel (/admin or Custom Admin App)"] -->|"Authenticated CRUD + Media Uploads"| API
    API <--> DB[("Database: Products, Orders, CMS, Inventory, B2B, Settings")]
    API <--> Media[("Uploaded Media: /uploads/*")]
    API -->|"Triggers"| WA["WhatsApp Business Automation & Logs"]
```

---

## 2. Storefront Brand & UX Guardrails (Admin Must Preserve)

Any CMS content, banner, image, or setting managed by the Admin Panel renders inside the official **Eats nRoots™ Brand Identity Guidelines (Version 02)**:

- **Color System:** Warm Ivory `#F7EBCB` (canvas), Uncoated Paper `#FCF6E3` (cards), Deep Forest Green `#263E24` (primary heritage anchor, header bar, marquee ground, footer), Terracotta `#A94F32` (primary CTAs, price highlights), Mustard Gold `#D9A441` (accents, stars, hover fills), Muted Coral `#C77C65`, Earth Brown `#4A2F24` (body copy), Border Sand `#DECBA2`.
- **Typography:** Display serif `Fraunces` (`.font-serif-display`) + clean sans `DM Sans`.
- **Strict Header & Navigation Rules:**
  - **Zero public Admin links** anywhere in the Navbar, Footer, or Storefront pages (Admin is accessed strictly via direct/private URL).
  - **Minimal Icon-Only Header Controls:** Only 4 circular `36×36px` buttons (`Call`, `WhatsApp`, `Account`, `Shopping Bag`) — no text labels, no notification counters, and **no currency dropdown** in the header (currency switches automatically by destination country inside `/checkout`).
  - **Dismissible Top Offer Bar:** Controlled by `homepageCMS.announcementBar`; users can dismiss it per session via the `×` button (`sessionStorage['enr_announcement_dismissed']`).

---

## 3. Complete User-Side Sitemap (All 11 Public Routes + Global Components)

### A. Global Shell Components (Present on Every User-Side Page)

| Component | File | Data Read from Backend | Admin Controls Needed |
| :--- | :--- | :--- | :--- |
| **Brand Preloader** | [BrandPreloader.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/components/BrandPreloader.tsx) | `loading` state + brand logo | Logo URL (`settings.logoUrl`) |
| **Navbar & Offer Bar** | [Navbar.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/components/Navbar.tsx) | `homepageCMS.announcementBar`, `settings.logoUrl`, `settings.supportPhone` | Toggle/edit offer text, CTA label & link; edit support phone & logo |
| **Slide-Over Cart Drawer** | [CartDrawer.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/components/CartDrawer.tsx) | `products`, `settings.shipping.freeDomesticAboveINR`, `settings.currencies` | Manage product stock/prices, free-shipping threshold, abandoned-cart WhatsApp template |
| **WhatsApp Widget** | [WhatsAppWidget.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/components/WhatsAppWidget.tsx) | `settings.whatsappBusinessNumber`, `whatsappLogs` | Configure WhatsApp Business number, edit templates, inspect delivery logs |
| **Footer** | [Footer.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/components/Footer.tsx) | `settings` (addresses, phone, email, GSTIN, LUT, WhatsApp, policies) | Update company/factory address, contacts, tax numbers, newsletter subscribers *(upgrade recommended)* |
| **Invoice Modal** | [InvoiceModal.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/components/InvoiceModal.tsx) | `order`, `settings` (legalName, GST, LUT, rates) | Manage legal info, GST %, Export LUT number, refunds |

### B. All 11 Public Storefront Routes

| # | Route | Page Component | Purpose | Reads From DB | Writes To DB |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `/` | [HomePage.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/pages/HomePage.tsx) | Brand showcase, Hero video, Live Suta Price Marquee, Pond-to-Home films, Featured Products, 11-Stage preview, Suta Guide, Wholesale teaser, Mithila Story, Factory strip, Featured Reviews | `homepageCMS`, `products`, `categories`, `journeyStages`, `factoryMedia`, `reviews`, `settings` | None (links to `/shop`, `/wholesale`, WhatsApp) |
| 2 | `/shop` | [ShopPage.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/pages/ShopPage.tsx) | Full D2C retail catalog with search, category filter, weight filter (`100g`/`250g`/`500g`/`1kg`), sort (`featured`/`price-asc`/`price-desc`/`rating`), and wishlist filter | `products` (`status === 'active'`), `categories` (`active === true`), `settings.currencies` | Local cart & wishlist (`localStorage`) |
| 3 | `/product/:slug` | [ProductDetailPage.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/pages/ProductDetailPage.tsx) | Product gallery, Suta grade & badge, variant selector, stock gating, Add to Bag / Buy Now, nutrition facts, highlights, approved reviews + review submission form | `products`, `reviews` (`status === 'Approved'`), `settings` | `POST /api/reviews` (creates `Pending` review) |
| 4 | `/wholesale` | [WholesalePage.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/pages/WholesalePage.tsx) | B2B trade hero, Live Suta Price Marquee (with click-to-prefill), Bulk Catalogue (grades, MOQ, available kg, indicative rates), Private Label/OEM info, Bulk Enquiry registration form | `bulkCatalogue`, `homepageCMS.priceTicker`, `settings` | `POST /api/wholesale` (creates `New` B2B lead) |
| 5 | `/journey` | [JourneyPage.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/pages/JourneyPage.tsx) | Scroll-animated 11-stage Farm-to-Factory-to-Home timeline with phase filters (`All`, `Farm`, `Transit`, `Factory`, `Delivery`), farmer quotes, photos/videos | `journeyStages` (`published === true`, sorted by `order`) | None |
| 6 | `/factory` | [FactoryPage.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/pages/FactoryPage.tsx) | Darbhanga processing facility transparency gallery, 5 category filters, animated quality metrics, image & video lightbox modal | `factoryMedia` (`published === true`) | None |
| 7 | `/about` | [AboutPage.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/pages/AboutPage.tsx) | Brand story chapters (Beginning, Farmer Connection, 4 Brand Pillars, Quality Commitment, Mission & Vision, farmer stats) | `homepageCMS.ourStory` | None |
| 8 | `/checkout` | [CheckoutPage.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/pages/CheckoutPage.tsx) | Multi-country shipping form (`India`/`UK`/`USA`/`Australia`), auto currency switching, coupon validator, GST vs Zero-Rated Export LUT calculation, 6 payment methods, Payment Gateway + Failure/Retry flow, Order Confirmation & Invoice | `products`, `settings` (shipping, tax, currencies), `currentCustomer` | `POST /api/coupons/validate`, `POST /api/orders`, `POST /api/orders/:id/retry-payment` |
| 9 | `/account` | [AccountPage.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/pages/AccountPage.tsx) | Customer signup (with country code, Hindi/English choice, explicit WhatsApp transactional & marketing opt-in), sign-in, WhatsApp preference center, order history + printable invoices | `customers`, `orders`, `settings` | `POST /api/customers/register`, `POST /api/customers/login`, `PATCH /api/customers/:id/preferences` |
| 10 | `/track-order` | [TrackOrderPage.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/pages/TrackOrderPage.tsx) | Live Order ID lookup (`?id=ENR-2026-...`), 7-step visual fulfillment pipeline, reverse-chronological status history log, printable GST/Export Invoice | `orders`, `settings` | None |
| 11 | `/policies/:type` | [PolicyPage.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/pages/PolicyPage.tsx) | Renders Legal Policies based on `:type` (`privacy`, `terms`, `refund`) | `settings.policies`, `settings.legalName`, `settings.contactEmail`, `settings.supportPhone` | None |

---

## 4. Deep-Dive: Page Sections & Exact Admin Control Map

### 4.1 Homepage (`/`) — Section by Section
1. **Hero Section (`vis.hero`)** — [RealVideoHero.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/components/RealVideoHero.tsx)
   - Full-bleed auto-cycling video/heritage slides (`lotus-pond.mp4` + Mithila dawn & courtyard imagery) with a kinetic Mustard Gold typewriter phrase and 5 Botanical Brand Value icons + Mithila Heritage Border.
   - **Admin Control:** Upload custom `.mp4` override via `homepageCMS.hero.mediaType = 'video'` and `homepageCMS.hero.mediaUrl`, or toggle visibility via `homepageCMS.visibility.hero`.
2. **Continuous Right-to-Left Mithila Makhana Price Marquee** — [MakhanaPriceMarquee.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/components/MakhanaPriceMarquee.tsx)
   - Deep Forest Green (`#263E24`) Mithila lattice band displaying hollow-outlined Warm Ivory Suta grades (`3+ SUTA`, `4 SUTA`, `5+ SUTA`, `6+ HP SUTA`) that smoothly pause and fill Mustard Gold (`#D9A441`) on hover.
   - Clicking any grade navigates to `/wholesale?grade=<grade>&rate=<priceRange>#bulk-enquiry-form` and auto-prefills the B2B quote form.
   - **Admin Control:** Full CRUD inside `homepageCMS.priceTicker` (`enabled`, `badgeLabel`, `updatedLabel`, and dynamic `items[]` with `grade`, `subtitle`, `sizeSpec`, `priceRange`, `bulkNote`, `highlight`).
3. **Goodness Has Roots + Organic Blob Pond-to-Home Film** — [EatsnRootsCommunityVideo.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/components/EatsnRootsCommunityVideo.tsx)
   - Brand pillars, D2C + B2B summary, WhatsApp Community CTA, 4 animated counters, and an auto-playing 8-stage Pond-to-Home film (can be overridden by `homepageCMS.farmToTableVideo.customVideoUrl`).
4. **Explore Our Makhana Collection (`vis.collection`)** — [ProductCard.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/components/ProductCard.tsx)
   - Category filter pills + up to 6 `featured && active` products (or all active products in selected category) with inline weight selector pills (`100g`, `250g`, `500g`, `1 kg`), strikethrough MRP, Add to Bag, Buy Now, and Wishlist toggle.
   - **Admin Control:** Product CRUD, `featured` flag, `status: 'active' | 'inactive'`, Category active toggle, and `homepageCMS.collectionSection` copy.
5. **Complete 11-Stage Journey Preview + Suta Grading Guide (`vis.journey`)**
   - Displays first 6 published stages (expandable to all 11) + visual `6+` / `5+` / `4+` Suta comparison guide.
   - **Admin Control:** Journey Stage CRUD, publish toggle, drag/button reorder (`order`), and `homepageCMS.visibility.journey`.
6. **From Farm to Your Table — Full-Width 8-Scene Documentary (`vis.video`)** — [FarmToTableVideoPlayer.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/components/FarmToTableVideoPlayer.tsx)
   - Automatic continuous 8-scene player (5s per chapter, loops cleanly) driven by `homepageCMS.farmToTableVideo.scenes[]` or a single full `.mp4` via `customVideoUrl`.
7. **Wholesale, Private Label & Packaging Showcase (`vis.wholesale`)**
   - Highlights all 6 B2B buyer verticals (`Retailers`, `Wholesalers`, `Distributors`, `Supermarkets`, `Hotels & Dining`, `Food Businesses`), 50 kg MOQ, OEM/Private-Label capabilities, and Quality Guarantee.
   - **Admin Control:** `homepageCMS.wholesaleBanner` + `homepageCMS.visibility.wholesale`.
8. **Hand-Painted Mithila Mural, Our Story & 4-Photo Factory Strip (`vis.ourStory`, `vis.factory`)**
   - Pulls copy & portraits from `homepageCMS.ourStory` and top 4 published items from `factoryMedia`.
9. **Verified Reviews & Bilingual Hindi/English Welcome Cards (`vis.testimonials`)**
   - Shows up to 4 reviews where `status === 'Approved'` AND `featuredOnHomepage === true`.

### 4.2 Wholesale Page (`/wholesale`) — Form Fields Captured for Admin CRM
When a B2B buyer submits the quote form (`POST /api/wholesale`), the storefront sends:
- `businessName` *(required)*, `contactName` *(required)*, `contactNumber` *(required)*, `email` *(required)*
- `businessType`: `'Retailer' | 'Wholesaler' | 'Distributor' | 'Supermarket' | 'Hotel & Restaurant' | 'Food Business'`
- `gradePreference` (matched from `bulkCatalogue`, e.g., `'6 Suta+ (Export Jumbo)'`)
- `productRequirement` *(required — auto-prefilled when clicked from Price Marquee or Bulk Catalogue)*
- `quantityKg` *(number, min `50`)*, `moqInfo`
- `location` *(city)*, `country` (`India` / `UK` / `USA` / `Australia` / `Other`)
- `customPackaging` *(boolean)*, `privateLabel` *(boolean)*, `notes` *(string)*

### 4.3 Checkout Page (`/checkout`) — Pricing, Tax, Shipping & Payment Rules
Your Admin Panel & Backend MUST keep these exact formulas synchronized with the storefront:

1. **Multi-Currency Conversion:**
   - Every product variant stores its source price in **`priceINR`** (and optional **`compareAtPriceINR`**).
   - Display price = `priceINR × settings.currencies.ratesFromINR[currency]`.
   - `INR` rounds to nearest whole rupee (`₹569`); `GBP`, `USD`, `AUD` format to 2 decimal places (`£5.35`, `\$6.77`, `A\$10.47`).
   - Selecting `country` on `/checkout` automatically switches currency: `India → INR`, `UK → GBP`, `USA → USD`, `Australia → AUD`.
2. **Coupon Discount (`POST /api/coupons/validate`):**
   - Checks: `active === true`, `expiryDate >= now`, `usedCount < usageLimit`, `subtotalINR >= minOrderINR`.
   - If `applicableProductIds.length > 0`, discount applies only to matching line items.
   - `percentage`: `Math.round(eligibleSubtotal * discountValue / 100)`; `flat`: `discountValue`. Capped at `maxDiscountINR` and `subtotalINR`.
   - `discountedSubtotal = Math.max(0, subtotalINR - discountINR)`.
3. **Shipping Calculation:**
   - **Domestic (`country === 'India'`):** `0` if `discountedSubtotal >= settings.shipping.freeDomesticAboveINR`, else `settings.shipping.domesticFlatINR`.
   - **Export (`country !== 'India'`):** `settings.shipping.internationalRatesINR[country]` (fallback `Other`).
4. **Tax Calculation:**
   - **Export (`isExportOrder && settings.tax.exportZeroRated`):** `0` (Zero-Rated under LUT `settings.tax.lutNumber`).
   - **Domestic:** `Math.round(discountedSubtotal * settings.tax.gstPercent / 100)` (GSTIN `settings.tax.gstNumber`).
5. **Grand Total:** `totalINR = discountedSubtotal + shippingINR + taxINR`.
6. **Payment Methods & Failure/Retry Handling:**
   - Allowed methods: `UPI`, `Card`, `NetBanking`, `Wallet`, `InternationalCard`, `COD` *(COD is disabled automatically when `isExportOrder === true`)*.
   - **If Payment Fails:** Order is still saved with `paymentStatus = 'Failed'` and `status = 'New Order'`; **stock is NOT deducted yet**.
   - **On Payment Retry (`POST /api/orders/:id/retry-payment`):** Updates `paymentStatus = 'Paid'`, `status = 'Confirmed'`, deducts finished variant stock, and dispatches WhatsApp confirmation.

---

## 5. Complete Database Schema & Entity Relationships

All storefront & admin types are formally defined in [src/types/index.ts](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/types/index.ts).

```mermaid
erDiagram
    CATEGORY ||--o{ PRODUCT : contains
    PRODUCT ||--|{ PRODUCT_VARIANT : has
    PRODUCT ||--o{ REVIEW : receives
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ ORDER_ITEM : contains
    ORDER }o--o| COUPON : applies
    CUSTOMER ||--o{ WHATSAPP_LOG : receives
    WHATSAPP_TEMPLATE ||--o{ WHATSAPP_LOG : generates
    WHOLESALE_ENQUIRY ||--o{ FOLLOW_UP_NOTE : tracks
    ADMIN_USER ||--o{ ACTIVITY_LOG : creates
```

### Summary of All 17 Data Collections

| Collection | Key Fields & Enums | Storefront Visibility Rule |
| :--- | :--- | :--- |
| `categories` | `id`, `name`, `slug`, `description`, `image`, `active` | Only `active === true` shown on `/` & `/shop` |
| `products` | `id`, `slug`, `name`, `tagline`, `description`, `categoryId`, `grade`, `badge`, `images[]`, `variants[]` (`id`, `label`, `weightGrams`, `priceINR`, `compareAtPriceINR`, `sku`, `stock`, `isWholesaleEligible`), `nutrition`, `highlights[]`, `featured`, `status`, `seo`, `rating`, `reviewCount` | Only `status === 'active'` shown; variants with `stock <= 0` disable Add to Bag / Buy Now |
| `bulkCatalogue` | `id`, `grade`, `name`, `sizeMm`, `moistureMax`, `availableKg`, `moqKg`, `indicativePriceRangeINR`, `packagingOptions[]`, `idealFor`, `image` | Rendered on `/wholesale` (cards + quote form grade dropdown) |
| `orders` | `id` (`ENR-2026-xxxx`), `customerId`, customer contact, `shippingAddress`, `items[]`, `currency`, `exchangeRate`, pricing breakdown, `isExportOrder`, `paymentMethod`, `paymentStatus`, `paymentRef`, `refundedAmountINR`, `refundReason`, `status` (9 states), `statusHistory[]`, `whatsappOptIn`, `emailOptIn` | Customer sees own orders on `/account` and looks up by ID on `/track-order` |
| `customers` | `id`, `name`, `email`, `phone`, `countryCode`, `country`, `registrationDate`, `status` (`Active` / `Suspended`), `whatsappOptIn`, `whatsappMarketingOptIn`, `preferredLanguage` (`en` / `hi`), `totalOrders`, `totalSpentINR`, `savedAddresses[]` | `Suspended` blocks customer login (`403`) |
| `inventory` | `rawMakhanaKg`, `rawLowThresholdKg`, `processedMakhanaKg`, `processedLowThresholdKg`, `finishedLowThresholdPacks`, `damagedRecords[]`, `history[]` (`Stock In`, `Stock Out`, `Damaged`, `Order Fulfillment`, `Adjustment`) | Finished stock auto-deducts per variant on order confirmation |
| `journeyStages` | `id`, `order` (1..11), `title`, `subtitle`, `phase` (`Farm`/`Transit`/`Factory`/`Delivery`), `description`, `farmerQuote`, `image`, `videoUrl`, `published`, `durationLabel` | Only `published === true`, sorted ascending by `order` |
| `factoryMedia` | `id`, `title`, `category` (5 categories), `mediaType` (`image`/`video`), `url`, `posterUrl`, `description`, `published` | Only `published === true`; top 4 appear on Homepage, all on `/factory` |
| `homepageCMS` | `announcementBar`, `priceTicker`, `hero`, `farmToTableVideo` (with `scenes[]`), `collectionSection`, `wholesaleBanner`, `ourStory`, `factorySection`, `testimonialsSection`, `visibility` (9 boolean flags) | Directly controls layout, text, videos, Suta price ticker & visibility on `/`, `/about`, `/wholesale` |
| `wholesaleEnquiries` | `id` (`B2B-2026-xx`), business & buyer info, `businessType`, `productRequirement`, `gradePreference`, `quantityKg`, `location`, `country`, `customPackaging`, `privateLabel`, `status` (`New` → `Contacted` → `Quotation Sent` → `Negotiation` → `Confirmed` / `Rejected`), `quotation`, `followUpNotes[]` | Created by B2B buyers via `/wholesale` |
| `whatsappTemplates` | `id`, `trigger` (8 triggers: `welcome_en`, `welcome_hi`, `order_confirmed`, `order_shipped`, `order_delivered`, `thank_you`, `feedback_request`, `abandoned_cart`), `name`, `language`, `category` (`Transactional` / `Marketing`), `active`, `body` (`{{variable}}` syntax) | Evaluated on registration, checkout, order status updates, and abandoned cart |
| `whatsappLogs` | `id`, `customerId`, `customerName`, `phone`, `country`, `trigger`, `templateName`, `messagePreview`, `category`, `status` (`Sent`/`Delivered`/`Read`/`Skipped (Opt-out)`), `timestamp` | Recent logs appear in storefront WhatsApp Widget + full audit in Admin |
| `coupons` | `id`, `code`, `description`, `discountType` (`percentage`/`flat`), `discountValue`, `minOrderINR`, `maxDiscountINR`, `expiryDate`, `usageLimit`, `usedCount`, `applicableProductIds[]`, `active` | Validated at `/checkout`; `usedCount` auto-increments on successful order |
| `reviews` | `id`, `productId`, `productName`, `customerName`, `customerLocation`, `rating` (1–5), `title`, `comment`, `imageUrl`, `verifiedPurchase`, `status` (`Pending`/`Approved`/`Rejected`), `featuredOnHomepage` | Only `Approved` shown on `/product/:slug`; `Approved && featuredOnHomepage` on `/` |
| `settings` | `brandName`, `legalName`, `tagline`, `logoUrl`, contacts, addresses, `socialLinks`, `emailSettings`, `currencies`, `shipping`, `tax` (GST/LUT), `policies` (`privacyPolicy`, `termsAndConditions`, `returnRefundPolicy`) | Drives Navbar, Footer, Checkout calculations, Invoices, and `/policies/*` |
| `adminUsers` | `id`, `name`, `email`, `password`, `role` (6 RBAC roles), `active`, `twoFactorEnabled`, `lastLoginAt` | Admin-only |
| `security` | `sessionTimeoutMinutes`, `requireTwoFactor`, `lastBackupAt`, `activityLogs[]`, `loginHistory[]` | Admin-only |

---

## 6. Complete REST API Specification

All routes are mounted under `/api` in [server/index.mjs](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/server/index.mjs).

### A. Storefront (User-Side) Endpoints
| Method | Endpoint | Request Body | Behavior & Automated Side Effects |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | — | Returns `{ ok, brand, timestamp }` |
| `GET` | `/api/bootstrap` | — | Returns storefront state *(see Section 8 for production security split)* |
| `POST` | `/api/upload` | `{ filename, dataUrl }` | Saves base64 image/video (`.png`, `.jpg`, `.webp`, `.gif`, `.mp4`, `.webm`, up to `25mb`) into `/uploads/` and returns `{ url, mime, size }` |
| `POST` | `/api/customers/register` | `{ name, email, phone, countryCode, country, whatsappOptIn, whatsappMarketingOptIn, preferredLanguage }` | Creates `Customer` (`409` on duplicate email) + triggers `welcome_hi` or `welcome_en` WhatsApp |
| `POST` | `/api/customers/login` | `{ email }` | Returns `{ customer }` (`403` if `Suspended`, `404` if not found) |
| `PATCH` | `/api/customers/:id/preferences` | `{ whatsappOptIn?, whatsappMarketingOptIn?, preferredLanguage?, savedAddresses? }` | Updates customer consent & language preferences |
| `POST` | `/api/coupons/validate` | `{ code, subtotalINR, items }` | Validates active status, expiry, usage cap, min order, product eligibility; returns `{ valid, coupon, discountINR }` |
| `POST` | `/api/orders` | Full checkout payload + optional `simulateFailure` | Creates `ENR-2026-xxxx` order; if not failed: deducts variant `stock`, writes `inventory.history`, increments `coupon.usedCount`, updates customer LTV, triggers `order_confirmed` & `thank_you` WhatsApp |
| `POST` | `/api/orders/:id/retry-payment` | `{ paymentMethod }` | Marks failed order `Paid` & `Confirmed`, deducts variant stock, sends `order_confirmed` WhatsApp |
| `POST` | `/api/wholesale` | B2B quote payload | Creates `B2B-2026-xx` enquiry with status `New` |
| `POST` | `/api/reviews` | `{ productId, customerName, customerLocation, rating, title, comment, imageUrl? }` | Creates review with `status: 'Pending'` awaiting Admin moderation |
| `POST` | `/api/whatsapp/abandoned-cart` | `{ customerId, customerName, phone, country, marketingConsent }` | Dispatches `abandoned_cart` template only if `marketingConsent === true`, else logs `Skipped (Opt-out)` |

### B. Admin Panel Endpoints (17 Modules)
| Domain | Endpoints | Notes |
| :--- | :--- | :--- |
| **Admin Auth** | `POST /api/admin/login`, `POST /api/admin/verify-2fa`, `POST /api/admin/reset-password` | Checks `active`, records `loginHistory`, enforces 2FA when enabled |
| **Products** | `POST /api/admin/products`, `PUT /api/admin/products/:id`, `DELETE /api/admin/products/:id` | Manages variants, SKUs, nutrition, images, SEO, `featured`, `status` |
| **Categories** | `POST /api/admin/categories`, `PUT /api/admin/categories/:id`, `DELETE /api/admin/categories/:id` | Controls storefront filter pills & product grouping |
| **Orders & Refunds** | `PATCH /api/admin/orders/:id/status`, `POST /api/admin/orders/:id/refund` | Auto-dispatches WhatsApp on `Confirmed`, `Shipped`, `Out for Delivery`, `Delivered` (+ `feedback_request`); supports partial & full refunds |
| **Customers** | `PATCH /api/admin/customers/:id` | Activate/Suspend account, override WhatsApp opt-in flags |
| **3-Stage Inventory** | `POST /api/admin/inventory/adjust` | Adjusts `Raw` (kg), `Processed` (kg), or `Finished` (variant packs) with `Stock In`, `Stock Out`, `Damaged`, or `Adjustment` + audit history |
| **Journey Timeline** | `POST /api/admin/journey`, `PUT /api/admin/journey/:id`, `POST /api/admin/journey/reorder`, `DELETE /api/admin/journey/:id` | Full CRUD + drag/sort sequence for `/journey` and `/` |
| **Factory Gallery** | `POST /api/admin/factory`, `PUT /api/admin/factory/:id`, `DELETE /api/admin/factory/:id` | Upload facility photos/videos by category |
| **Homepage CMS** | `PUT /api/admin/cms` | Saves announcement bar, **Makhana Price Marquee**, hero media, 8-scene video, story, wholesale banner & 9 section visibility toggles |
| **Wholesale CRM** | `PATCH /api/admin/wholesale/:id` | Pipeline status updates, formal quotation builder (`QT-ENR-2026-xxx`), follow-up notes & next follow-up date |
| **WhatsApp Automation** | `PUT /api/admin/whatsapp/templates/:id`, `POST /api/admin/whatsapp/send-test` | Edit bilingual templates (`{{customer_name}}`, `{{order_id}}`, `{{order_total}}`, `{{order_status}}`) & fire test dispatches |
| **Offers & Coupons** | `POST /api/admin/coupons`, `PUT /api/admin/coupons/:id`, `DELETE /api/admin/coupons/:id` | Create/edit/deactivate promo codes |
| **Reviews Moderation** | `PATCH /api/admin/reviews/:id`, `DELETE /api/admin/reviews/:id` | Approve/Reject, toggle `featuredOnHomepage`; auto-recalculates `product.rating` & `reviewCount` |
| **Website Settings** | `PUT /api/admin/settings` | Brand identity, contacts, currency rates, domestic/intl shipping, GST/LUT tax, 3 legal policies |
| **Admin Users (RBAC)** | `POST /api/admin/users`, `PUT /api/admin/users/:id`, `DELETE /api/admin/users/:id` | Prevents deleting the last remaining admin |
| **Security & Backup** | `PUT /api/admin/security`, `GET /api/admin/backup`, `POST /api/admin/restore` | Session timeout, global 2FA toggle, JSON snapshot download & restore/seed reset |

---

## 7. Admin Panel Module & RBAC Matrix

If you are building your Admin Panel from scratch (or extending [AdminPanel.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/admin/AdminPanel.tsx) + [rbac.ts](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/admin/rbac.ts)), structure it into these **17 modules** governed by **6 roles**:

| Admin Module | Controls on User-Side Website | Super Admin | Product Mgr | Order Mgr | Content Mgr | Marketing Mgr | Wholesale Mgr |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **1. Dashboard** | Revenue KPIs, orders chart, low-stock & pending alerts | Yes | Yes | Yes | Yes | Yes | Yes |
| **2. Products** | `/`, `/shop`, `/product/:slug` catalog, variants, stock, SEO | Yes | Yes | — | — | — | — |
| **3. Categories** | Category filter pills on `/` & `/shop` | Yes | Yes | — | — | — | — |
| **4. Orders** | `/track-order`, `/account` orders, invoices, refunds, status alerts | Yes | — | Yes | — | — | — |
| **5. Customers** | `/account` access (`Active`/`Suspended`), consent flags, LTV | Yes | — | Yes | — | — | — |
| **6. Inventory** | Raw kg, Processed kg, Finished variant stock, damaged log | Yes | Yes | — | — | — | — |
| **7. Journey Stages** | 11-stage timeline on `/journey` & `/` preview | Yes | — | — | Yes | — | — |
| **8. Factory Gallery** | `/factory` lightbox gallery & Homepage 4-card strip | Yes | — | — | Yes | — | — |
| **9. Homepage CMS** | Top offer bar, **Suta Price Marquee**, Hero, Video, Story, Toggles | Yes | — | — | Yes | — | — |
| **10. Wholesale CRM** | `/wholesale` B2B enquiries, formal quotations, follow-ups | Yes | — | — | — | — | Yes |
| **11. WhatsApp** | 8 bilingual templates, consent gating, dispatch logs | Yes | — | — | — | Yes | — |
| **12. Coupons** | Checkout promo code rules (`ROOTS15`, `WELCOME100`, etc.) | Yes | — | — | — | Yes | — |
| **13. Reviews** | Moderation queue & Homepage featured testimonials | Yes | — | — | — | Yes | — |
| **14. Reports** | Sales, country/export splits, inventory & CSV exports | Yes | Yes | Yes | — | Yes | Yes |
| **15. Settings** | Brand, contacts, currency rates, shipping, GST/LUT, policies | Yes | — | — | — | — | — |
| **16. Admin Users** | Staff accounts, RBAC role assignments, 2FA flags | Yes | — | — | — | — | — |
| **17. Security** | Login history, activity logs, session timeout, backup/restore | Yes | — | — | — | — | — |

---

## 8. Production Readiness Checklist (What to Upgrade When Building Your Real Admin)

> [!IMPORTANT]
> The current codebase is a full-stack interactive prototype (`server/index.mjs` + `server/data/db.json`) designed for rapid client demos and static/local previews. When building your **production Admin Panel & Backend**, make sure to implement these **7 critical upgrades**:

1. **Split Public Storefront API vs. Protected Admin API (Critical Security Fix):**
   - Currently `GET /api/bootstrap` returns the entire `db` object (including `orders`, `customers`, `wholesaleEnquiries`, `adminUsers`, and `security` logs).
   - **Production Rule:** Restrict `GET /api/bootstrap` (or split into `GET /api/storefront/config`, `/api/products`, `/api/reviews`) so it returns **ONLY public catalog, CMS, journey, factory media, approved reviews, and non-sensitive settings**.
   - Move `orders`, `customers`, `inventory`, `wholesaleEnquiries`, `whatsappLogs`, `adminUsers`, and `security` strictly behind authenticated `/api/admin/*` endpoints, and replace `/track-order` client lookup with a dedicated `POST /api/orders/track` endpoint requiring `{ orderId, emailOrPhone }`.
2. **Real Authentication, Password Hashing & Session Security:**
   - Replace plaintext password checks (`user.password !== password`) and demo OTP (`123456`) with `bcrypt`/`argon2` hashing, signed `HttpOnly` JWT/session cookies, server-side RBAC middleware (`requireRole(...)`), and real TOTP/email 2FA.
   - Add real password/OTP login for customers on `/account` (currently email-only demo login).
3. **Move from JSON File (`db.json`) to a Real Database & Cloud Storage:**
   - Migrate `server/data/db.json` to **PostgreSQL** (e.g., Supabase / Neon / Prisma) or **MongoDB** for concurrency-safe stock deductions (atomic transactions when placing orders).
   - Move `/uploads/*` to **S3 / Cloudflare R2 / Cloudinary** so uploaded product & factory videos/images persist across deployments.
4. **Add Admin CRUD for `bulkCatalogue`:**
   - Right now `bulkCatalogue` (the 4 Suta bulk cards on `/wholesale`) is loaded from `seed.mjs` and does not yet have an edit screen in `/admin`. Adding a **Bulk Catalogue Editor** inside the Wholesale Admin module lets your team update live `availableKg`, `moqKg`, and `indicativePriceRangeINR` alongside the Homepage Price Marquee.
5. **Persist Footer Newsletter Subscribers:**
   - Currently [Footer.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/components/Footer.tsx) (`handleSubscribe`) only shows a success toast without posting to an API. Add `POST /api/newsletter` + a **Newsletter Subscribers** table/CSV export in the Marketing Admin module.
6. **Connect Live Payment Gateway Webhooks:**
   - Replace the hosted simulation modal in [CheckoutPage.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/pages/CheckoutPage.tsx) with **Razorpay** (India UPI/Cards/NetBanking/Wallets) and/or **Stripe** (UK/USA/Australia multi-currency cards), verifying signatures server-side via webhooks before marking orders `Paid` and deducting stock.
7. **Connect Real WhatsApp Business Cloud API & Transactional Email:**
   - Wire `dispatchWhatsApp()` in `server/index.mjs` to the official Meta WhatsApp Cloud API (or Interakt/Gupshup) and hook order confirmations + invoices to an email provider (Resend / AWS SES / SendGrid).

---

## 9. Quick Reference: Existing Local Admin & Key Source Files

- **Live Storefront URL:** `http://localhost:4000`
- **Existing Reference Admin URL:** `http://localhost:4000/admin` (`superadmin@eatsnroots.com` / `Admin@123`, demo 2FA OTP: `123456`)
- **TypeScript Contracts:** [src/types/index.ts](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/types/index.ts)
- **Storefront State Provider:** [src/context/StoreContext.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/context/StoreContext.tsx)
- **API Client & Static Fallback:** [src/lib/api.ts](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/lib/api.ts), [src/lib/staticBackend.ts](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/lib/staticBackend.ts)
- **Backend API & Seed Data:** [server/index.mjs](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/server/index.mjs), [server/seed.mjs](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/server/seed.mjs)
- **Existing Admin Modules:** [src/admin/AdminPanel.tsx](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/admin/AdminPanel.tsx), [src/admin/rbac.ts](file:///c:/Users/naian/OneDrive/Desktop/AnkitaD/eatsnroot/src/admin/rbac.ts)
