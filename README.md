# GreenBasket Client

Next.js App Router frontend for the GreenBasket Smart Grocery Marketplace & Delivery System.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Environment

- `NEXT_PUBLIC_API_URL`: Express API origin, e.g. `http://localhost:5000`
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID`: Google Identity Services client ID
- `NEXT_PUBLIC_DELIVERY_FEE_BDT`: delivery fee estimate, default `60`
- `NEXT_PUBLIC_FREE_DELIVERY_THRESHOLD_BDT`: free delivery threshold, default `1500`

Never put private keys, database credentials, Gemini keys, Cloudinary secrets, or SSLCommerz secrets in client environment variables.

## Main routes

- `/` — Home
- `/products` — searchable, filterable, sortable and paginated shop
- `/products/[id]` — authenticated product details
- `/cart` and `/checkout` — customer cart and checkout
- `/login`, `/register`, `/forgot-password`, `/reset-password` — authentication
- `/customer`, `/manager`, `/admin` — role dashboards
- `/profile` — profile management
- `/payment/result` — payment result and server-verified status
