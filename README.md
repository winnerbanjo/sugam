# SUGAM — Mobile-First Department Store

Powered by the **Nile Storefront API** (`https://api.nile.ng`).

SUGAM delivers an end-to-end shopping experience from product discovery through checkout, payment gateway authorization, and authenticated customer order tracking. Inspired by Temu for catalog density and search prominence, SUGAM carries its own refined department store identity, responsive layout, and brand voice.

---

## Features

- **Brand & Visuals:** Deep Plum (`#401735`), Warm Orange (`#FF7139`), Off-white (`#FAF8F5`), and dark text (`#211C20`) with typography in `DM Sans`.
- **Discovery Homepage:** Built in exact specified hierarchy:
  1. Live merchant store notice
  2. Prominent search ("Search SUGAM") and department navigation
  3. Featured promotion banner
  4. Shop by category horizontal scroll and department tiles
  5. Featured finds (`is_featured=true`)
  6. Best sellers (`sortBy=topSellers`)
  7. New arrivals (`sortBy=newest`)
  8. More to explore with paginated "Load more"
- **Search & Filter URLs:** Shareable URLs with query parameter persistence (`q`, `category`, `sortBy`, `sortOrder`, `page`).
- **Product Cards:** Clear photography, 2-line title readability, scan-friendly prices, authentic discount percentages, quick-add for simple goods, and options selectors for variant goods.
- **Product Detail:** Desktop split gallery, swipeable mobile gallery, image zoom, live variant selection updating price & stock in real-time, size guide modal from Nile tools, customization notes, delivery terms, and customer reviews.
- **Server-Side Cart:** Persists across sessions using `x-anonymous-cart-id`. Distinguishes multiple variants of the same product. Reconciles catalog price changes.
- **Authoritative Checkout:** Guest checkout, address destination, delivery calculation (never defaulting unknown rates to zero), order creation (`POST /storefront/v1/checkout`), price reconciliation check, and payment initialization (`POST /storefront/v1/checkout/:orderId/payment`).
- **Payment Verification:** Trusted order confirmation logic preventing false positives. Shows "Payment pending" with order reference and status retry options until verified.
- **Customer Accounts:** Passwordless 6-digit email OTP flow with cooldown timer, session token persistence, profile view, and Nile order history.
- **Store Availability & Maintenance:** Startup call to `GET /storefront/v1/status` automatically displays branded paused/maintenance screen with contact details when merchant switches off storefront.

---

## Getting Started

### 1. Environment Configuration
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Set the Nile publishable key in `.env.local` and configure the app origin in Nile:
```env
NEXT_PUBLIC_NILE_API_KEY=pk_live_...
NEXT_PUBLIC_NILE_API_URL=https://api.nile.ng
NEXT_PUBLIC_SUGAM_CURRENCY=NGN
```

The storefront requires a live Nile key. It does not include seeded product, category, cart, order, review, or customer data. If Nile is unreachable or the key is missing, the storefront shows an error instead of demo content. Add the deployed origin to the key's allowed origins in Nile.

### 2. Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Production Build
```bash
npm run build
npm run start
```

---

## Detailed Handover Documentation
Please refer to [HANDOVER.md](./HANDOVER.md) for the complete launch checklist, verified shopping journeys, and client requirements.
