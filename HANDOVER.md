# SUGAM Storefront & Nile Integration Handover Guide

SUGAM is a high-performance, mobile-first department store eCommerce frontend engineered with **Next.js 15 (App Router)**, **TypeScript**, and **Tailwind CSS**, powered authoritatively by the **Nile Storefront API** (`https://api.nile.ng`).

---

## 1. Store Identity & Brand Direction

* **Wordmark:** Bold `SUGAM` wordmark with primary brand accents.
* **Color Palette:**
  * Deep Plum: `#401735` (Primary buttons, headers, brand focal points)
  * Warm Orange: `#FF7139` (Promotional badges, countdown accents, action highlights)
  * Off-White Background: `#FAF8F5` (Clean department store canvas)
  * Dark Text: `#211C20` (High contrast readability)
* **Typography:** `DM Sans` applied across navigation, scan-friendly price points, and 2-line product descriptions.
* **Layout & Experience:**
  * Inspired by Temu for catalog density and search prominence, while maintaining an upscale Nigerian department store aesthetic.
  * **Desktop:** Compact top header with logo on left, wide center search bar, account and live cart badge on right, and full department navigation directly underneath.
  * **Mobile:** Full-width search bar at the top, swipeable category chips, 2-column high-density product grid, and fixed bottom navigation for `Home`, `Categories`, `Cart`, and `Account`.
  * **Z-Index & Safe Area Clearance:** Bottom navigation, sticky purchase actions on product pages, and cookie/store announcements never overlap.

---

## 2. Nile Integration Architecture

All Nile interactions are unified in a single typed integration client:
`src/lib/nile/client.ts` with strict TypeScript types in `src/types/nile.ts`.

### Endpoints Verified & Integrated:
1. **Store Availability & Maintenance:**
   * `GET /storefront/v1/status` (Called at startup; returns flat status. Renders branded paused/maintenance screen using merchant contact info and notice if `state === 'paused'` or `'unavailable'`).
2. **Store Identity & Policy Defaults:**
   * `GET /storefront/v1/store` (Identity, logo, banner, contact channels, currency, shipping thresholds, theme tokens).
3. **Department Catalog Navigation:**
   * `GET /storefront/v1/categories` (Department hierarchy, counts, and hero imagery).
   * `GET /storefront/v1/categories/:id/products` (Department-filtered listings).
4. **Product Listings & Search:**
   * `GET /storefront/v1/products` (Paginated grid with `search`, `category`, `is_featured`, `sortBy` [`newest`, `topSellers`, `price`], and `sortOrder`).
5. **Product Detail & Variants:**
   * `GET /storefront/v1/products/:uuid` (Product details, gallery images, variants with live stock & pricing updates, minimum order quantity, preorder indicators).
6. **Size Guide:**
   * `GET /storefront/v1/size-guide` (Shared store sizing tool with image or table chart modal).
7. **Customer Reviews:**
   * `GET /storefront/v1/products/:uuid/reviews` (Paginated reviews, verified buyer badge, average rating).
   * `POST /storefront/v1/reviews` (Submission with ratings 1–5 and optional order verification).
8. **Server-Side Cart:**
   * `GET /storefront/v1/cart` (Anonymous cart handle stored in `localStorage` under `sugam_anonymous_cart_id` and sent in `x-anonymous-cart-id`).
   * `POST /storefront/v1/cart/items` (Add product or specific variant, customization note).
   * `PATCH /storefront/v1/cart/items` (Quantity adjustments).
   * `DELETE /storefront/v1/cart/items/:productId` (Remove line with `variantId` query parameter).
   * `DELETE /storefront/v1/cart` (Clear cart).
9. **Authoritative Checkout & Payment Gateway:**
   * `POST /storefront/v1/checkout` (Guest & prefilled customer checkout).
   * `POST /storefront/v1/checkout/:orderId/payment` (Initializes payment with connected gateway e.g. Paystack, returns `authorizationUrl`).
10. **Customer Authentication & Order History:**
    * `POST /storefront/v1/customers/auth/sendOtp` (Passwordless 6-digit email OTP).
    * `POST /storefront/v1/customers/auth/verifyOtp` (Exchanges code for `accessToken` and `refreshToken`).
    * `GET /storefront/v1/customers/auth/profile` (Signed-in buyer identity).
    * `GET /storefront/v1/customers/auth/orders` (Authoritative purchase records with status, payment details, and item breakdowns).

---

## 3. Client Pre-Launch Checklist

The storefront is live-data-only. Configure the publishable key locally and in the hosting environment:

| Item | Status | Action Required by Client / Merchant |
| :--- | :--- | :--- |
| **Nile Publishable Key** | ✅ Live locally | Set `NEXT_PUBLIC_NILE_API_KEY` in the production environment. The local key is stored in ignored `.env.local`. |
| **Allowed Origins** | ⏳ Domain Config | Add the staging and production domains (e.g. `https://sugam.ng`, `https://staging.sugam.ng`) to **Nile Dashboard &rarr; Apps &rarr; API keys &rarr; Allowed origins** to avoid 403 `origin_not_allowed`. |
| **Payment Gateway** | ⏳ Merchant Config | Connect Paystack (or preferred provider) in **Nile Dashboard &rarr; Settings &rarr; Payment Gateways** and toggle live keys. |
| **Delivery Rules** | ⏳ Merchant Config | Define shipping fees and free delivery threshold in **Nile Dashboard &rarr; Settings &rarr; Shipping & Delivery**. (Storefront defaults to threshold `₦75,000`). |
| **Store Notice** | ⏳ Merchant Config | Set store promotion or holiday shipping announcement in **Nile Dashboard &rarr; Store &rarr; Store Notice**. Appears automatically on storefront banner. |
| **Store Size Guide** | ⏳ Merchant Config | Upload garment/footwear chart in **Nile Dashboard &rarr; Tools &rarr; Size Guide**. |
| **Legal & Policy Copy** | ⏳ Client Approval | Review `About`, `Delivery`, `Returns`, `Privacy`, and `Terms` pages to include the corporate registered entity name and legal jurisdiction. |

---

## 4. Environment Setup Instructions

### Prerequisites
* Node.js v18.17+ or v20+ / v22+
* npm, pnpm, or yarn

### Installation & Local Run
```bash
# 1. Clone repository
git clone <repo-url> sugam
cd sugam

# 2. Configure environment
cp .env.example .env.local

# Add your live publishable key in .env.local:
# NEXT_PUBLIC_NILE_API_KEY=pk_live_...
# NEXT_PUBLIC_NILE_API_URL=https://api.nile.ng

# 3. Install dependencies
npm install

# 4. Start local development server
npm run dev

# 5. Production build test
npm run build
npm run start
```

---

## 5. Verification Matrix of Shopping Journeys

| Journey | Mobile & Desktop Implementation | Nile Authoritative Mechanism |
| :--- | :--- | :--- |
| **Product Discovery & Search** | Full-width mobile search, wide desktop search, department filters, URL query persistence on refresh and back navigation. | `GET /storefront/v1/products?search=&category=&sortBy=` |
| **Multi-Variant Separation** | Variants (Color, Size) clearly distinguished on detail page, cart lines, and checkout itemization. | Line identified by `productId` + `variantID` |
| **Stock Validation** | Out-of-stock variants disabled; base product with 0 stock but available variants permitted. | Server re-checks inventory on add & update |
| **Authoritative Pricing** | Crossed-out original price only displayed when current price is genuinely discounted. | Server computes `discountedPrice` |
| **Server-Side Cart** | Cart survives page refresh and browser sessions via persistent `x-anonymous-cart-id`. | `GET /storefront/v1/cart` |
| **Price Adjustment Reconciliation** | In the event of backend price/stock adjustments during checkout, revised total is displayed for shopper review prior to payment. | Grand total compared with checkout response |
| **Payment & Return Handshake** | Trusted verification prevents false payment confirmation. Shows "Payment pending" with retry options until status is confirmed. | Reconciled via customer orders & transaction reference |
| **Passwordless OTP Sign-In** | 6-digit email OTP with 60-second cooldown timer, resend recovery, and session token storage. | `POST /storefront/v1/customers/auth/sendOtp` |
| **Store Paused / Offline Gate** | Startup status check automatically displays branded maintenance page with merchant contact info and notice. | `GET /storefront/v1/status` |
