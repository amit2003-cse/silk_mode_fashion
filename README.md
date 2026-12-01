<div align="center">

<img src="public/images/da66b080-7b45-45d1-bba8-14e0583018dc.png" alt="SilkMode Fashion Emblem" width="84" />

# SilkMode Fashion

### *Handcrafted Silk Sarees, Salwar Suits & Bridal Ethnic Wear — Direct from Surat*

[![Live on Cloudflare Workers](https://img.shields.io/badge/Live_Demo-Cloudflare_Workers-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://silk-mode-fashion.billowing-lake-c6eb.workers.dev)
[![Next.js 16](https://img.shields.io/badge/Next.js-16_App_Router-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![MongoDB Atlas](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)

[Live Storefront](https://silk-mode-fashion.billowing-lake-c6eb.workers.dev) · [Health Endpoint](https://silk-mode-fashion.billowing-lake-c6eb.workers.dev/api/health) · [Architecture Plan](ECOMMERCE_UPGRADE_PLAN.md) · [Pending Tasks](PENDING_TASKS.md)

</div>

---

## ✨ About the Platform

**SilkMode Fashion** is a full-stack, serverless e-commerce storefront engineered for mobile-first Indian ethnic wear shopping. Built with **Next.js App Router**, **MongoDB Atlas**, **Cloudflare R2**, and **Cloudflare Workers (OpenNext)**, it delivers fast edge rendering, colour-and-size variant shopping, hybrid cart synchronization, Razorpay + COD checkout, and a role-protected Admin Dashboard.

---

## 🎯 Key Capabilities

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🔐 Customer Authentication</h3>
      <ul>
        <li><strong>Google Sign-In</strong> with server-verified ID tokens</li>
        <li><strong>2Factor Mobile OTP</strong> with 60s cooldown &amp; 5-attempt lockout</li>
        <li>Zero-dependency <strong>Web Crypto HS256 JWT</strong> in <code>HttpOnly</code> cookies</li>
        <li>Profile &amp; saved shipping addresses at <code>/account</code></li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>🥻 Dynamic Catalogue &amp; Variants</h3>
      <ul>
        <li><strong>114+ products</strong> in MongoDB Atlas &amp; <strong>1,042+ images</strong> on Cloudflare R2</li>
        <li>Interactive colour swatches with variant image switching</li>
        <li><strong>Salwar Suit Sizing</strong> (<code>S</code>–<code>3XL</code>) + R2-hosted Measurement Chart modal</li>
        <li>Filterable <code>/collections</code> &amp; live <code>/products/[slug]</code> pages</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🛍️ Hybrid Cart &amp; Checkout</h3>
      <ul>
        <li>Guest <code>localStorage</code> cart with automatic <code>/api/cart/merge</code> on login</li>
        <li>Slide-over Cart Drawer with <strong>Free Shipping above ₹999</strong> bar (₹99 below)</li>
        <li>Server-side price &amp; size validation on <code>/api/checkout/create-order</code></li>
        <li><strong>Razorpay</strong> (HMAC-SHA256 + idempotent webhooks) &amp; <strong>COD</strong> (up to ₹10,000)</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>🛡️ Admin Panel &amp; Policies</h3>
      <ul>
        <li>RBAC-protected <code>/admin</code> dashboard &amp; <code>/api/admin/*</code> routes</li>
        <li>Product CRUD, direct-to-R2 image uploads, colour &amp; size management</li>
        <li>Order status, courier tracking &amp; return queue management</li>
        <li>Dedicated <code>/orders</code>, <code>/return-policy</code>, <code>/shipping-policy</code>, <code>/privacy-policy</code>, <code>/terms</code> &amp; <code>/contact</code></li>
      </ul>
    </td>
  </tr>
</table>

---

## 🏗️ System Architecture

```mermaid
flowchart LR
  User["Customer / Admin Browser"] -->|"HTTPS / Edge"| Worker["Cloudflare Workers (OpenNext + Next.js 16)"]
  User -->|"Presigned PUT (Images)"| R2["Cloudflare R2 (silkmode-products)"]
  Worker -->|"Catalog, Carts, Orders, Users"| Atlas["MongoDB Atlas"]
  Worker -->|"Orders & HMAC Verify"| Razorpay["Razorpay API & Webhooks"]
  Worker -->|"OTP & Order SMS"| TwoFactor["2Factor API"]
  Worker -->|"Transactional Emails"| Resend["Resend API"]
```

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework & UI** | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons |
| **Database** | MongoDB Atlas (serverless singleton pooling + TTL &amp; unique indexes) |
| **Media Storage** | Cloudflare R2 (S3-compatible presigned URLs + public CDN) |
| **Edge Runtime** | Cloudflare Workers via `@opennextjs/cloudflare` &amp; `wrangler` |
| **Payments** | Razorpay Orders, Client Verification &amp; Idempotent Webhooks + COD |
| **Auth & Comms** | Google Identity Services, 2Factor API (OTP &amp; SMS), Resend (Email) |

---

## 📁 Project Structure

```text
silk_mode_fashion/
├── public/images/                 # Brand logo, hero & editorial banners
├── src/
│   ├── app/
│   │   ├── account/               # Customer profile & saved addresses
│   │   ├── admin/                 # RBAC-protected Admin Dashboard
│   │   ├── api/
│   │   │   ├── account/           # Address CRUD
│   │   │   ├── admin/             # Admin products, orders & returns APIs
│   │   │   ├── auth/              # Google OAuth, 2Factor OTP, me & logout
│   │   │   ├── cart/              # MongoDB cart sync & guest merge
│   │   │   ├── checkout/          # Server-validated order creation
│   │   │   ├── health/            # MongoDB & R2 health check
│   │   │   ├── orders/            # Order history & details
│   │   │   ├── payments/          # Razorpay signature verification
│   │   │   ├── products/          # Public product catalogue endpoints
│   │   │   ├── uploads/           # Direct-to-R2 presigned upload URLs
│   │   │   └── webhooks/          # Idempotent Razorpay webhook handler
│   │   ├── checkout/              # Cart & Buy Now checkout flow
│   │   ├── collections/           # Filterable & sortable catalogue
│   │   ├── contact/               # Contact & support details
│   │   ├── orders/                # Order history & detail tracking
│   │   ├── privacy-policy/        # Privacy policy
│   │   ├── products/[slug]/       # Dynamic product detail page
│   │   ├── return-policy/         # Return & refund policy
│   │   ├── shipping-policy/       # Shipping & delivery policy
│   │   └── terms/                 # Terms & conditions
│   ├── components/                # Storefront UI, CartDrawer, LoginModal, SizeChartModal
│   ├── context/                   # AuthContext & CartContext
│   ├── data/                      # Collections & seed product definitions
│   ├── lib/                       # db, r2, auth, products, cart, razorpay, notifications
│   └── scripts/                   # R2 asset migration & MongoDB seed scripts
├── .env.example                   # Environment variable template
├── wrangler.jsonc                 # Cloudflare Workers configuration
└── open-next.config.ts            # OpenNext Cloudflare adapter config
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js `>= 22.12.0`** (required for Wrangler v4)
- **Windows Developer Mode ON** (or WSL/Linux) for OpenNext symlink bundling

### 1. Install & Configure
```bash
npm install
cp .env.example .env.local
```

<details>
<summary><strong>Required Environment Variables</strong> (click to expand)</summary>

| Variable | Scope | Purpose |
| :--- | :--- | :--- |
| `MONGODB_URI`, `MONGODB_DB` | Server Secret / Var | MongoDB Atlas connection |
| `R2_ENDPOINT`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL` | Var | Cloudflare R2 storage &amp; CDN |
| `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | Server Secret | R2 presigned uploads |
| `AUTH_JWT_SECRET`, `ADMIN_EMAIL` | Server Secret / Var | Session signing &amp; Admin RBAC |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_ID` | Build + Server | Google Sign-In |
| `TWOFACTOR_API_KEY` | Server Secret | Mobile OTP &amp; SMS alerts |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | Server Secret | Online payments &amp; webhooks |
| `RESEND_API_KEY`, `RESEND_FROM_EMAIL` | Server Secret / Var | Transactional emails |

</details>

### 2. Local Development
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### 3. Build & Deploy to Cloudflare Workers
```bash
# Type check & Next.js build
npx tsc --noEmit
npm run build

# Bundle & deploy with OpenNext
npm run cf:build
npm run cf:deploy
```

---

<div align="center">

Crafted for **SilkMode Fashion, Surat** · Support: `+91 7359345438` · `silkmodefashion06@gmail.com`

</div>
