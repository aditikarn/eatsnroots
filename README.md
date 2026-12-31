# Eatsnroots LLP — Full-Stack Website & Dynamic Admin Platform

A luxury D2C + B2B e-commerce, farm-to-factory storytelling, and 16-module dynamic Admin Control Panel built for **Eatsnroots LLP** (*From Mithila's Freshwater Ponds to Your Table*).

## Quick Start

```bash
npm install
npm run dev
```

- **Live Storefront:** http://localhost:5173
- **Admin Panel:** http://localhost:5173/admin
- **REST API Server:** http://localhost:4000

For a production build served directly by Express:

```bash
npm run build
npm start
```

## Demo Credentials & Test Codes

### Admin Panel (`/admin`) — All 6 RBAC Roles
Password for all seeded accounts: **`Admin@123`** · Demo 2FA OTP: **`123456`**

| Role | Email | Permissions |
| :--- | :--- | :--- |
| **Super Admin** | `superadmin@eatsnroots.com` | Complete website, CMS, users & security access |
| **Product Manager** | `products@eatsnroots.com` | Products, Categories, 3-Tier Inventory & Reports |
| **Order Manager** | `orders@eatsnroots.com` | Orders, Invoices, Refunds, Customers & Reports |
| **Content Manager** | `content@eatsnroots.com` | Homepage CMS, Farm-to-Factory Journey & Factory Gallery |
| **Marketing Manager** | `marketing@eatsnroots.com` | WhatsApp Automation, Offers/Coupons & Reviews |
| **Wholesale Manager** | `wholesale@eatsnroots.com` | B2B Bulk Enquiries, Quotations & Follow-ups |

### Storefront Checkout Coupons
- `ROOTS15` — 15% off orders above ₹500
- `WELCOME100` — Flat ₹100 off orders above ₹799
- `EXPORT10` — 10% off export orders above ₹2,500
- `ROYAL20` — 20% off Royal 6-Suta Handpicked Phool Makhana

### Sample Order IDs for `/track-order`
`ENR-2026-1001` (India), `ENR-2026-1002` (UK), `ENR-2026-1003` (USA), `ENR-2026-1004` (Australia), `ENR-2026-1005` (India)

# eatsnroots
