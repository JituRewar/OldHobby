# OldHobby — E-Commerce Platform PRD

**Document Owner:** Principal Technical PM / Lead Full-Stack Architect
**Status:** Draft v1.0 — Pre-launch Development
**Stage:** Local + Vercel staging (no custom domain yet)

---

## 1. Executive Summary

OldHobby is a headless-feeling but monolithic e-commerce application built entirely on the Next.js App Router. A single codebase serves two experiences from one database:

- A **public storefront** (no login required) for browsing and purchasing.
- A **whitelisted Admin Dashboard** (`/admin`) for catalog and order management.

The defining requirement is **immediacy**: anything an admin publishes must appear on the storefront without a redeploy, without manual cache-busting, and without the customer refreshing twice. This is solved with Next.js Server Components + on-demand cache revalidation, not client-side polling.

---

## 2. Tech Stack & Justification

| Layer | Choice | Why |
|---|---|---|
| Frontend/Framework | Next.js 14+ (App Router) + TypeScript | Server Components let the storefront read directly from Postgres with zero client-side data-fetching waterfalls; `revalidatePath`/`revalidateTag` give instant cache invalidation on publish; TypeScript gives end-to-end type safety with Prisma. |
| Styling/UI | Tailwind CSS + Shadcn UI | Utility-first styling ships fast; Shadcn gives accessible, unstyled-by-default primitives (Dialog, Table, Form) that are copied into the repo (not an npm black box), so they're fully customizable for both admin tables and storefront cards. |
| Database/ORM | PostgreSQL ( Neon ) + Prisma | Postgres gives relational integrity for orders/inventory; Prisma gives typed queries, migrations, and a schema that doubles as documentation. Supabase/Neon both offer free serverless-friendly tiers suitable for pre-launch. |
| Auth | NextAuth.js (Auth.js) |Support email/OAuth login out of the box. The admin whitelist is enforced at the *application* layer (env var + middleware), not by the auth provider, so either works interchangeably. NextAuth is recommended if you want zero third-party cost pre-launch;|
| Media | Cloudinary |provide on-the-fly image transformation/CDN delivery. Cloudinary is recommended when you need responsive image variants (thumbnail, zoom, OG image) generated automatically; |
| Payments | Razorpay (sandbox/test mode) | it is integrated as a "Checkout placeholder" now, wired to test keys, so the schema and order flow are payment-ready without processing real money pre-launch. Razorpay is the primary payment gateway for India. |

---

## 3. System Architecture & High-Level Data Flow

### 3.1 Conceptual Flow

```mermaid
flowchart LR
    A[Admin Dashboard /admin] -->|Server Action: createProduct/updateProduct| B[(PostgreSQL via Prisma)]
    B -->|revalidatePath / revalidateTag| C[Next.js Cache Layer]
    C -->|Server Component fetch on request| D[Storefront Pages / and /products]
    D --> E[Customer Browser]
    E -->|Add to Cart, Checkout| F[Cart Context/Zustand - Client]
    F -->|Place Order Server Action| B
```

**Read path (storefront):** Every storefront route (`/`, `/products`, `/products/[slug]`) is a Server Component. It queries Postgres through Prisma at request time (or serves from Next.js's Full Route Cache until invalidated). There is no client-side `fetch` for product data — this eliminates loading spinners for the primary content and keeps SEO metadata server-rendered.

**Write path (admin):** All mutations (create/update/delete product, update stock, update order status) go through **Server Actions**, not REST API routes. A Server Action runs on the server, talks to Prisma directly, and — critically — calls `revalidatePath('/products')`, `revalidatePath('/products/[slug]')`, and/or `revalidateTag('products')` as its last step. This purges the Next.js Data/Full Route Cache for just the affected pages, so the very next request (even from a different visitor) sees fresh data. No polling, no websockets, no manual redeploy.

### 3.2 Why Not Client-Side Fetch + SWR/React Query for the Storefront?

For an unauthenticated storefront, SSR is strictly better: it renders correct data on the first byte for SEO/OG image bots, avoids a hydration flash of stale/empty state, and keeps the client bundle smaller. Client-side data fetching is reserved for the **Cart** (inherently client/local state) and any live interactive widgets (e.g., stock-count badge that ticks down without a full page reload).

### 3.3 Caching & Revalidation Strategy

| Trigger | Mechanism | Effect |
|---|---|---|
| Admin publishes/edits a product | `revalidateTag('products')` in the Server Action | All pages that fetch with `{ next: { tags: ['products'] } }` are invalidated — homepage grid, catalog, and that product's detail page. |
| Admin edits one specific product | `revalidatePath('/products/[slug]', 'page')` | Targeted invalidation for that PDP only, cheaper than a full tag purge. |
| Stock quantity crosses 0 | Same tag-based revalidation, plus a `Low Stock`/`Out of Stock` badge computed at render time from the fresh `stockQuantity` field. |
| Order status changes | `revalidatePath('/admin/orders')` | Refreshes the admin order table; does **not** affect public cache since orders aren't public data. |

Recommended default: fetch products with both a path revalidation *and* a shared tag, so admins get instant global consistency without needing to remember every dependent route.

```ts
// Example fetch inside a Server Component
const products = await prisma.product.findMany({
  where: { status: 'PUBLISHED' },
  // Prisma reads are always "fresh" relative to the DB;
  // the Next.js layer caches the *rendered route*, invalidated via the tags below.
});
```

```ts
// Inside the Server Action, after prisma.product.update(...)
revalidateTag('products');
revalidatePath('/products');
revalidatePath(`/products/${slug}`);
```

### 3.4 End-to-End User Flow (Purchase)

```mermaid
sequenceDiagram
    participant C as Customer
    participant SC as Storefront (Server Component)
    participant Cart as Cart Store (Zustand, client)
    participant SA as Server Action
    participant DB as PostgreSQL

    C->>SC: Visit /products/[slug]
    SC->>DB: prisma.product.findUnique()
    DB-->>SC: Product + Images + Stock
    SC-->>C: Rendered PDP (SSR)
    C->>Cart: Click "Add to Cart"
    Cart->>Cart: Persist to LocalStorage
    C->>SA: Checkout (placeholder)
    SA->>DB: prisma.order.create() + OrderItems
    SA-->>C: Order confirmation
```

---

## 4. Authentication & Whitelisted Admin Security

- **Public routes** (`/`, `/products`, `/products/[slug]`, `/cart`) require no session at all — middleware skips auth checks entirely for these paths.
- **Admin routes** (`/admin/**`) require:
  1. A valid session (NextAuth/Clerk).
  2. The session's email present in `ADMIN_WHITELIST_EMAILS` (comma-separated env var).
- Enforcement happens in **two layers** for defense in depth:
  - **Middleware** (`middleware.ts`) — matches `/admin/:path*`, decodes the session, checks the email against the whitelist, and redirects unauthorized users to a `/403` page *before* any admin code runs.
  - **Server Action / Route Handler guard** — every mutating Server Action re-checks the whitelist server-side (never trust middleware alone, since Server Actions can theoretically be invoked directly).
- No public sign-up flow is exposed for admin; whitelisted users authenticate via a normal login page (email/OAuth), and non-whitelisted authenticated users are treated identically to anonymous users for `/admin` purposes.

*(Full middleware code is provided in the companion document: "OldHobby — Admin & Backend Technical Spec".)*

---

## 5. Database Schema Specification (Overview)

Full `schema.prisma` lives in the companion Admin/Backend spec. Entity summary:

```mermaid
erDiagram
    User ||--o{ Account : has
    User ||--o{ Order : places
    Category ||--o{ Category : "parent/child"
    Category ||--o{ Product : contains
    Product ||--o{ ProductImage : has
    Product ||--o{ OrderItem : "ordered as"
    Order ||--o{ OrderItem : contains

    User {
        string id PK
        string email
        string name
        enum role
    }
    Category {
        string id PK
        string name
        string slug
        string parentId FK
    }
    Product {
        string id PK
        string title
        string slug
        string description
        decimal basePrice
        decimal discountPrice
        string sku
        int stockQuantity
        enum status
        string categoryId FK
    }
    ProductImage {
        string id PK
        string productId FK
        string url
        string altText
        int displayOrder
    }
    Order {
        string id PK
        string userId FK
        decimal totalAmount
        enum paymentStatus
        enum shippingStatus
    }
    OrderItem {
        string id PK
        string orderId FK
        string productId FK
        int quantity
        decimal priceAtPurchase
    }
```

---

## 6. Feature Set — Admin Dashboard (`/admin`)

### 6.1 Product Management (CRUD)
- Create/Edit form (`/admin/products/new`, `/admin/products/[id]/edit`):
  - Title, slug (auto-generated, editable), rich-text description (e.g., Tiptap or a Shadcn-styled textarea with Markdown), base price, discount price, SKU, stock quantity, category selector (searchable combobox), drag-and-drop multi-image uploader (Cloudinary), Publish/Draft toggle.
  - On submit → Server Action `createProduct`/`updateProduct` → Prisma write → cache revalidation.
- **Publish/Draft gating:** the storefront query always filters `WHERE status = 'PUBLISHED'`; Draft products are fully invisible to customers, including via direct slug URL (PDP returns 404 for non-published products unless the requester is an admin).

### 6.2 Inventory & Catalog Table
- Server Component table with searchable (title/SKU) and filterable (category, status, stock range) columns.
- Row actions: Quick Edit (opens a Sheet/Dialog), Delete (soft or hard delete — recommend soft delete via `status: ARCHIVED` to preserve order history integrity).
- Low-stock rows visually flagged (e.g., `stockQuantity <= 5`).

### 6.3 Order Management Hub
- Table of all orders: customer name/email, shipping address, items, total, payment status, shipping status.
- Status update control (Pending → Processing → Shipped → Delivered, or Cancelled) via Server Action, restricted to a fixed enum to prevent invalid transitions.

### 6.4 Basic Store Analytics
- Overview cards computed via Prisma aggregate queries: Total Revenue (`sum` of delivered/paid orders), Total Orders (`count`), Active Stock Count (`sum` of stockQuantity where published), Low-Stock Warnings (`count` where stockQuantity below threshold).

---

## 7. Feature Set — Public Storefront (`/`)

### 7.1 Homepage
- Hero banner (static or CMS-lite — a single `SiteSettings` row is sufficient pre-launch), featured product grid (`isFeatured` boolean or "top N by recency"), category tiles, brand story section.

### 7.2 Product Catalog (`/products`)
- Filters: category, price range, stock status (In Stock / Out of Stock).
- Sort: Newest, Price Low→High, Price High→Low.
- Implemented entirely via URL `searchParams` so filters are shareable/bookmarkable and SSR-friendly (see companion Storefront spec for full architecture).

### 7.3 Product Detail Page (`/products/[slug]`)
- Image gallery/carousel, stock badge, price (with discount strike-through if applicable), quantity selector, full description, Add to Cart CTA, dynamic `generateMetadata` for SEO/OG.

### 7.4 Cart & Checkout Flow
- Persistent cart (Zustand + LocalStorage), drawer UI, quantity modifiers, subtotal calculation, placeholder checkout screen that creates a pending `Order` record (payment gateway wired in test mode, no live charge required pre-launch).

---

## 8. Non-Functional & Operational Requirements

### 8.1 SEO & Metadata
- Every PDP and category page implements `generateMetadata` to emit title, description, canonical URL, and Open Graph image. OG images can be generated dynamically via `next/og` (ImageResponse) using the product's title/price/hero image, or sourced directly from a Cloudinary-transformed variant.

### 8.2 Environment & Staging Readiness

**Local development:**
```bash
git clone <repo>
cd oldhobby
npm install
cp .env.example .env.local
# Fill in DATABASE_URL, NEXTAUTH_SECRET, ADMIN_WHITELIST_EMAILS, CLOUDINARY_*, STRIPE_*
npx prisma migrate dev
npm run dev   # http://localhost:3000
```

**Required environment variables:**
```bash
DATABASE_URL="postgresql://user:pass@host:5432/oldhobby"
NEXTAUTH_SECRET="<random-32-byte-string>"
NEXTAUTH_URL="http://localhost:3000"
ADMIN_WHITELIST_EMAILS="partner1@example.com,partner2@example.com"
CLOUDINARY_CLOUD_NAME="..."
CLOUDINARY_API_KEY="..."
CLOUDINARY_API_SECRET="..."
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."
```

**Vercel staging deploy (no custom domain required):**
1. Push repo to GitHub.
2. Import project in Vercel → it auto-detects Next.js.
3. Add the same environment variables in Vercel Project Settings → Environment Variables (scoped to "Preview" and "Production").
4. Deploy — Vercel issues a free `oldhobby-<hash>.vercel.app` URL usable for full staging/testing before any custom domain purchase.
5. Point `NEXTAUTH_URL` (or Clerk's allowed origins) at the `.vercel.app` URL for that environment.

---

## 9. Additional Recommendations for a Truly Production-Ready Launch

These weren't in the original scope but are the difference between a working demo and a store you can safely take real money and real traffic on. Recommended as fast-follows before public launch, not necessarily before internal staging.

### 9.1 Observability & Error Monitoring
- Integrate **Sentry** (or similar) for both the Next.js server and client bundles — catches Server Action failures, unhandled Prisma errors, and client-side crashes that would otherwise silently show a blank cart or broken checkout.
- Add a `/api/health` route hitting `prisma.$queryRaw\`SELECT 1\`` so uptime monitors (Vercel's own, or UptimeRobot/BetterStack) can detect DB connectivity issues before customers do.
- Structured logging on every Server Action mutation (product create/update, order status change) — who, what, when — feeds both debugging and the audit log in Section 9.6 below.

### 9.2 Security Hardening Beyond the Admin Whitelist
- **Rate limiting** on public mutation surfaces (checkout submission, any contact/newsletter form) via `@upstash/ratelimit` or Vercel's built-in Edge Config, to blunt scripted abuse even pre-login.
- **CSRF/Origin checks** on Server Actions — Next.js Server Actions already include same-origin protection by default in recent versions; confirm this is active rather than assumed.
- **Content Security Policy** headers (`next.config.js` → `headers()`) restricting script/style sources, especially important once Cloudinary, Stripe/Razorpay, and analytics scripts are all loaded.
- **Zod validation on every Server Action input**, not just `createProduct` — never trust `FormData` shape from the client, including for `updateStock` and `updateOrderStatus`.
- **Secrets rotation plan**: document who owns `NEXTAUTH_SECRET`, Cloudinary, and Stripe/Razorpay keys, and rotate before going live from shared dev credentials.

### 9.3 Legal & Compliance Pages
- Privacy Policy, Terms of Service, Return/Refund Policy, and Shipping Policy pages — required by most payment gateways (Stripe/Razorpay onboarding checklists explicitly ask for these URLs) and by ad platforms if you ever run paid marketing.
- Cookie consent banner if any analytics/ad-tracking cookies are used and you have EU/UK/India (DPDP Act) visitors — a simple client banner gating non-essential scripts is sufficient pre-launch.
- A visible contact/support channel (email or a contact form) — required by most payment processors as part of merchant verification.

### 9.4 Transactional Email
- Order confirmation, shipping-status-change, and payment-failed emails via **Resend** or **Postmark** (both integrate cleanly with Next.js Server Actions and have generous free tiers).
- Trigger point: the same Server Actions that update `paymentStatus`/`shippingStatus` in the Admin spec (Section 3) should fire an email side-effect after the DB write succeeds — wrap in a try/catch so an email provider outage never blocks the order-status update itself.

### 9.5 Performance & Core Web Vitals
- Target Lighthouse/Core Web Vitals budgets explicitly: LCP < 2.5s, CLS < 0.1, INP < 200ms — set these as acceptance criteria for the homepage and PDP, not an afterthought.
- `next/image` everywhere product imagery appears, with explicit `sizes` per breakpoint (detailed further in the Storefront spec) to avoid shipping desktop-resolution images to mobile.
- Route-level `loading.tsx` skeletons for `/products` and `/products/[slug]` so slow DB queries never show a blank white screen.

### 9.6 Admin Audit Trail
- A lightweight `AuditLog` model (actor email, action type, entity id, timestamp, diff/summary) written to on every product and order mutation — invaluable once more than one whitelisted admin is editing the catalog, for answering "who changed this price" months later.

### 9.7 Backups & Disaster Recovery
- Confirm your chosen Postgres provider's (Supabase/Neon) automatic backup/point-in-time-recovery window and document the restore procedure once, before you need it under pressure.
- Export a manual `pg_dump` before any risky schema migration in production, even with automated backups in place.

### 9.8 Testing & CI/CD
- Minimum viable test coverage before public launch: unit tests on price/stock calculation logic, an integration test on the full add-to-cart → checkout → order-created flow, and a smoke test on the admin whitelist middleware (whitelisted email passes, non-whitelisted email is redirected).
- GitHub Actions workflow running `tsc --noEmit`, `prisma validate`, and the test suite on every PR before merge to `main`, with Vercel Preview Deployments providing a reviewable staging URL per PR automatically.

### 9.9 Analytics
- GA4 or a privacy-friendlier alternative (Plausible/PostHog) wired to key events: `view_item`, `add_to_cart`, `begin_checkout`, `purchase` — these are standard e-commerce event names most platforms recognize out of the box and will matter the moment you run any marketing.

---

## 10. Companion Documents

This master PRD is expanded by two deep-dive specifications:

1. **OldHobby — Admin & Backend Technical Spec** — full `schema.prisma`, middleware whitelist logic, Server Action designs, admin UI wireframes.
2. **OldHobby — Storefront & Cart State Deep-Dive** — component tree, Zustand cart architecture, URL-based search/filtering, responsive breakpoints.

---

## 11. Open Questions / Assumptions Log

- Assuming soft-delete (archive) for products to preserve `OrderItem` referential integrity — confirm if hard delete is acceptable for pre-launch data.
- Assuming single-currency, single-locale storefront for v1.
- Assuming no customer account/login is required to *purchase* (guest checkout) — confirm if customer accounts are in scope for v1 or a fast-follow.
- Payment gateway is integrated in test/sandbox mode only; going live requires a compliance/KYC pass with Stripe/Razorpay separately.
