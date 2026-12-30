# 🛒 GreenBasket — Client

A smart grocery marketplace and delivery system where customers shop from local grocery stores, store managers run their stores, and admins oversee the platform.

**Live site:** https://green-basket-client-v2.vercel.app  
**Live API:** https://green-basket-server-v2.vercel.app  
**Client repository:** https://github.com/Rakib-webdev-code/GreenBasket-Client-V2  
**Server repository:** https://github.com/Rakib-webdev-code/GreenBasket-Server-V2  

## 🎯 Purpose

To make grocery shopping quick for customers and give store owners one organised place to manage products, stock and orders.

## ✨ Key Features

**Customers**
- Product search, category filter, sorting and pagination
- Product details, cart and checkout with delivery address
- Cash on Delivery or SSLCommerz (sandbox) payment
- Order history, order cancellation and payment retry
- Wishlist with one-click save from the shop page
- Coupon discounts at checkout
- Product ratings and reviews from verified buyers
- AI grocery assistant powered by Google Gemini

**Store Managers**
- Store setup with admin approval
- Add, edit and delete products with image upload
- Order status management and store analytics

**Admins**
- Marketplace statistics and revenue
- Store approval and manager activation
- Payment transaction search and filters
- Coupon creation with expiry date, minimum order and usage limit

**General**
- Authentication with Better Auth (email/password, Google and password reset) with role-based dashboards
- Responsive layout with sidebar dashboards
- Photo category cards on the home page
- Motion animations, loading skeletons, empty states and error pages

## 📦 NPM Packages

| Package | Use |
| --- | --- |
| next, react, react-dom | Application framework |
| @tanstack/react-query | Server data fetching and caching |
| zustand | Cart state |
| zod | Validation |
| better-auth | Authentication client |
| motion | Animations |
| tailwindcss, @tailwindcss/turbopack | Styling |
| typescript, eslint, eslint-config-next | Type checking and linting |

## 🚀 Run Locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

The app runs at http://localhost:3000 and needs the API server running.

## 🔐 Environment Variables

| Name | Description |
| --- | --- |
| NEXT_PUBLIC_API_URL | API origin, without `/api/v1` |
| NEXT_PUBLIC_GOOGLE_CLIENT_ID | Google OAuth client ID |
| NEXT_PUBLIC_DELIVERY_FEE_BDT | Delivery fee shown to customers |
| NEXT_PUBLIC_FREE_DELIVERY_THRESHOLD_BDT | Order amount for free delivery |
