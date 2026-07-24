# OldHobby — Admin Dashboard & Database Layer: Technical Specification

**Owner:** Senior Backend Architect
**Companion to:** OldHobby Master PRD
**Stack:** Next.js (App Router) · TypeScript · Prisma ORM · PostgreSQL · NextAuth · Cloudinary

---

## 1. Complete `schema.prisma`

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ---------- ENUMS ----------

enum Role {
  CUSTOMER
  ADMIN
}

enum ProductStatus {
  DRAFT
  PUBLISHED
  ARCHIVED
}

enum PaymentStatus {
  PENDING
  PAID
  FAILED
  REFUNDED
}

enum ShippingStatus {
  PENDING
  PROCESSING
  SHIPPED
  DELIVERED
  CANCELLED
}

// ---------- AUTH (NextAuth-compatible) ----------

model User {
  id            String    @id @default(cuid())
  name          String?
  email         String    @unique
  emailVerified DateTime?
  image         String?
  role          Role      @default(CUSTOMER)

  accounts Account[]
  sessions Session[]
  orders   Order[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([email])
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
  @@index([userId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
}

// ---------- CATALOG ----------

model Category {
  id       String  @id @default(cuid())
  name     String
  slug     String  @unique
  parentId String?

  parent   Category?  @relation("CategoryHierarchy", fields: [parentId], references: [id], onDelete: SetNull)
  children Category[] @relation("CategoryHierarchy")
  products Product[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([parentId])
  @@index([slug])
}

model Product {
  id              String        @id @default(cuid())
  title           String
  slug            String        @unique
  description     String        @db.Text
  basePrice       Decimal       @db.Decimal(10, 2)
  discountPrice   Decimal?      @db.Decimal(10, 2)
  sku             String        @unique
  stockQuantity   Int           @default(0)
  status          ProductStatus @default(DRAFT)
  isFeatured      Boolean       @default(false)

  categoryId String
  category   Category @relation(fields: [categoryId], references: [id], onDelete: Restrict)

  images     ProductImage[]
  orderItems OrderItem[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([categoryId])
  @@index([status])
  @@index([slug])
  @@index([status, categoryId]) // composite index for catalog filtering
}

model ProductImage {
  id           String  @id @default(cuid())
  productId    String
  url          String
  altText      String?
  displayOrder Int     @default(0)

  product Product @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@index([productId])
}

// ---------- ORDERS ----------

model Order {
  id             String         @id @default(cuid())
  userId         String?
  guestEmail     String?
  guestName      String?
  shippingAddress String        @db.Text
  totalAmount    Decimal        @db.Decimal(10, 2)
  paymentStatus  PaymentStatus  @default(PENDING)
  shippingStatus ShippingStatus @default(PENDING)

  user  User?       @relation(fields: [userId], references: [id], onDelete: SetNull)
  items OrderItem[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([userId])
  @@index([paymentStatus])
  @@index([shippingStatus])
}

model OrderItem {
  id              String  @id @default(cuid())
  orderId         String
  productId       String
  quantity        Int
  priceAtPurchase Decimal @db.Decimal(10, 2) // snapshot, immune to later price edits

  order   Order   @relation(fields: [orderId], references: [id], onDelete: Cascade)
  product Product @relation(fields: [productId], references: [id], onDelete: Restrict)

  @@index([orderId])
  @@index([productId])
}
```

**Design notes:**
- `Product.status` and the composite `[status, categoryId]` index are what make the public catalog query (`WHERE status = 'PUBLISHED' AND categoryId = ?`) fast without a full table scan.
- `OrderItem.priceAtPurchase` is a **price snapshot** — never join back to `Product.basePrice` for historical order totals, since an admin editing a price later must not retroactively change past invoices.
- `Product → OrderItem` uses `onDelete: Restrict` so a product that has ever been ordered cannot be hard-deleted (protects financial history); use the `ARCHIVED` status instead.
- `Category → Category` self-relation supports one level (or arbitrarily many levels) of parent/child hierarchy for future breadcrumb navigation.
- `Order.userId` is nullable to support guest checkout (`guestEmail`/`guestName` used instead).

---

## 2. Next.js Middleware — Admin Whitelist Enforcement

```ts
// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

const ADMIN_WHITELIST = (process.env.ADMIN_WHITELIST_EMAILS ?? '')
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Only guard /admin and its subpaths
  if (!pathname.startsWith('/admin')) {
    return NextResponse.next();
  }

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const email = token?.email?.toLowerCase();

  // Case 1: no session at all -> send to login, preserve intended destination
  if (!email) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Case 2: authenticated but not whitelisted -> 403
  if (!ADMIN_WHITELIST.includes(email)) {
    return NextResponse.redirect(new URL('/403', request.url));
  }

  // Case 3: whitelisted -> allow through
  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
```

**Defense-in-depth reminder:** middleware runs on the Edge runtime and is a UX gate, not the sole security boundary. Every Server Action in Section 3 re-validates the whitelist server-side, because Server Actions can be invoked directly (e.g., via a crafted `fetch` to the action's endpoint) bypassing middleware in edge-case configurations.

```ts
// lib/auth/assertAdmin.ts
import { auth } from '@/lib/auth'; // your NextAuth() helper

const ADMIN_WHITELIST = (process.env.ADMIN_WHITELIST_EMAILS ?? '')
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

export async function assertAdmin() {
  const session = await auth();
  const email = session?.user?.email?.toLowerCase();

  if (!email || !ADMIN_WHITELIST.includes(email)) {
    throw new Error('UNAUTHORIZED: admin access required');
  }

  return email;
}
```

---

## 3. Server Action Design

### 3.1 `createProduct`

```ts
// app/admin/products/actions.ts
'use server';

import { z } from 'zod';
import { revalidatePath, revalidateTag } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { assertAdmin } from '@/lib/auth/assertAdmin';
import { slugify } from '@/lib/slugify';

const ProductInput = z.object({
  title: z.string().min(3).max(200),
  description: z.string().min(1),
  basePrice: z.coerce.number().positive(),
  discountPrice: z.coerce.number().positive().optional(),
  sku: z.string().min(1),
  stockQuantity: z.coerce.number().int().min(0),
  categoryId: z.string().cuid(),
  status: z.enum(['DRAFT', 'PUBLISHED']),
  images: z
    .array(
      z.object({
        url: z.string().url(),
        altText: z.string().optional(),
        displayOrder: z.number().int(),
      })
    )
    .min(1, 'At least one product image is required'),
});

export async function createProduct(formData: FormData) {
  await assertAdmin();

  const raw = Object.fromEntries(formData.entries());
  const images = JSON.parse(formData.get('images') as string); // uploaded client-side beforehand
  const parsed = ProductInput.parse({ ...raw, images });

  const slug = slugify(parsed.title);

  const product = await prisma.product.create({
    data: {
      title: parsed.title,
      slug,
      description: parsed.description,
      basePrice: parsed.basePrice,
      discountPrice: parsed.discountPrice,
      sku: parsed.sku,
      stockQuantity: parsed.stockQuantity,
      categoryId: parsed.categoryId,
      status: parsed.status,
      images: {
        create: parsed.images,
      },
    },
  });

  // Cache invalidation — the core "instant sync" requirement
  revalidateTag('products');
  revalidatePath('/products');
  revalidatePath(`/products/${slug}`);
  revalidatePath('/admin/products');

  return { success: true, productId: product.id, slug };
}
```

### 3.2 `updateStock`

```ts
export async function updateStock(productId: string, newQuantity: number) {
  await assertAdmin();

  if (newQuantity < 0) throw new Error('Stock cannot be negative');

  const product = await prisma.product.update({
    where: { id: productId },
    data: { stockQuantity: newQuantity },
    select: { slug: true },
  });

  revalidateTag('products');
  revalidatePath(`/products/${product.slug}`);
  revalidatePath('/admin/products');

  return { success: true };
}
```

### 3.3 Image Upload (Cloudinary) — Client-Initiated, Signed

Images are uploaded **directly from the browser to Cloudinary** (signed upload), not proxied through the Next.js server, to avoid holding large binary payloads in a Server Action. The Server Action only ever receives the resulting Cloudinary URLs.

```ts
// app/admin/products/upload-signature/actions.ts
'use server';

import { v2 as cloudinary } from 'cloudinary';
import { assertAdmin } from '@/lib/auth/assertAdmin';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function getUploadSignature() {
  await assertAdmin(); // only admins may mint signed upload params

  const timestamp = Math.round(Date.now() / 1000);
  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder: 'oldhobby/products' },
    process.env.CLOUDINARY_API_SECRET!
  );

  return {
    timestamp,
    signature,
    apiKey: process.env.CLOUDINARY_API_KEY,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    folder: 'oldhobby/products',
  };
}
```

The admin form's uploader (drag-and-drop) calls `getUploadSignature()`, then `POST`s each file directly to `https://api.cloudinary.com/v1_1/<cloud_name>/image/upload` with the returned signature, timestamp, and API key. Resulting `secure_url`s are collected client-side and submitted as the `images` field of `createProduct`/`updateProduct`.

### 3.4 `updateOrderStatus`

```ts
export async function updateOrderStatus(
  orderId: string,
  shippingStatus: 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'
) {
  await assertAdmin();

  await prisma.order.update({
    where: { id: orderId },
    data: { shippingStatus },
  });

  // Orders aren't public data — only the admin route needs a refresh
  revalidatePath('/admin/orders');

  return { success: true };
}
```

---

## 4. Admin UI Wireframe Structure

### 4.1 `/admin/products/new`

```
┌─────────────────────────────────────────────────────────────────┐
│  Admin Sidebar │  Dashboard  Products  Orders  Analytics         │
├─────────────────────────────────────────────────────────────────┤
│  New Product                                    [Save Draft] [Publish] │
│                                                                    │
│  ┌───────────────────────────────┐  ┌───────────────────────────┐│
│  │ Title            [__________] │  │  Image Uploader (drag/drop)││
│  │ Slug (auto)      [__________] │  │  ┌─────┐ ┌─────┐ ┌─────┐  ││
│  │ Category         [combobox ▾] │  │  │ img │ │ img │ │  +  │  ││
│  │ SKU              [__________] │  │  └─────┘ └─────┘ └─────┘  ││
│  │ Base Price       [__________] │  │  (drag to reorder,         ││
│  │ Discount Price   [__________] │  │   first = primary image)   ││
│  │ Stock Quantity   [__________] │  └───────────────────────────┘│
│  │ Description                   │                                │
│  │ ┌───────────────────────────┐ │                                │
│  │ │ Rich text / Markdown box  │ │                                │
│  │ └───────────────────────────┘ │                                │
│  └───────────────────────────────┘                                │
└─────────────────────────────────────────────────────────────────┘
```

**Component breakdown (Shadcn):** `Form` + `react-hook-form` + `zod` resolver → `Input`, `Textarea`, `Combobox` (category), `Switch` (Draft/Publish), custom `<ImageUploader />` client component wrapping the Cloudinary signed-upload flow, `Button` variants for Save Draft (status=DRAFT) vs Publish (status=PUBLISHED) both calling the same `createProduct` action with a different `status` value.

### 4.2 `/admin/orders`

```
┌─────────────────────────────────────────────────────────────────┐
│  Admin Sidebar │  Dashboard  Products  Orders  Analytics         │
├─────────────────────────────────────────────────────────────────┤
│  Orders            [Search by customer/email___]  [Status ▾ Filter]│
│  ┌───────────────────────────────────────────────────────────┐  │
│  │ Order ID │ Customer      │ Total   │ Payment │ Shipping  │▾│  │
│  ├──────────┼───────────────┼─────────┼─────────┼───────────┤  │
│  │ #1042    │ J. Sharma     │ ₹2,450  │ Paid    │ [Pending▾]│  │
│  │ #1041    │ guest@a.com   │ ₹899    │ Pending │ [Pending▾]│  │
│  └──────────┴───────────────┴─────────┴─────────┴───────────┘  │
│  Row click → expandable detail: shipping address, line items    │
└─────────────────────────────────────────────────────────────────┘
```

**Component breakdown:** Shadcn `Table` (Server Component, data fetched via Prisma with pagination), row-level `Select` bound to `updateOrderStatus` Server Action (optimistic UI via `useOptimistic` recommended so status appears to update instantly while the action resolves), expandable `Collapsible`/`Accordion` row for full order detail, `Input` + debounced client search wired to a `searchParams`-driven Server Component re-fetch (same URL-param pattern as the storefront catalog — see companion Storefront spec).

---

## 5. Additional Backend Hardening for Production

Beyond what was originally scoped, a backend handling real orders and real inventory benefits from the following.

### 5.1 Idempotent Payment Webhooks
Stripe/Razorpay will retry webhook delivery on any non-2xx response or timeout — without idempotency, a retried "payment succeeded" webhook can double-fulfil an order or double-decrement stock.

```ts
// app/api/webhooks/stripe/route.ts
import Stripe from 'stripe';
import { prisma } from '@/lib/prisma';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  const body = await req.text();
  const sig = req.headers.get('stripe-signature')!;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    return new Response('Invalid signature', { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;

    // Idempotency guard: skip if this event was already processed
    const existing = await prisma.order.findFirst({
      where: { stripeEventId: event.id },
    });
    if (existing) {
      return new Response('Already processed', { status: 200 });
    }

    await prisma.$transaction(async (tx) => {
      const order = await tx.order.update({
        where: { id: session.metadata!.orderId },
        data: { paymentStatus: 'PAID', stripeEventId: event.id },
        include: { items: true },
      });

      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stockQuantity: { decrement: item.quantity } },
        });
      }
    });
  }

  return new Response('OK', { status: 200 });
}
```

*(Add a `stripeEventId String? @unique` field to the `Order` model to support the idempotency check above.)*

### 5.2 Concurrency-Safe Stock Decrements
Two simultaneous checkouts for the last unit of an item is a real race condition. Prefer an **atomic conditional update** over "read stock, check > 0, then write":

```ts
const result = await prisma.product.updateMany({
  where: { id: productId, stockQuantity: { gte: quantity } },
  data: { stockQuantity: { decrement: quantity } },
});

if (result.count === 0) {
  throw new Error('Insufficient stock — someone beat you to it');
}
```
`updateMany`'s `WHERE` clause is evaluated by Postgres atomically at the row level, which a separate read-then-write in application code cannot guarantee under concurrent load.

### 5.3 Admin Audit Log
```prisma
model AuditLog {
  id         String   @id @default(cuid())
  actorEmail String
  action     String   // e.g. "PRODUCT_CREATED", "STOCK_UPDATED", "ORDER_STATUS_CHANGED"
  entityType String   // "Product" | "Order"
  entityId   String
  summary    String   @db.Text // human-readable diff, e.g. "stock 12 -> 8"
  createdAt  DateTime @default(now())

  @@index([entityType, entityId])
  @@index([actorEmail])
}
```
Write to this from within the same `assertAdmin()`-guarded Server Actions, after a successful mutation — cheap insurance against "who changed this and when" disputes once more than one whitelisted admin is active.

### 5.4 Rate Limiting on Admin Mutations
Even whitelisted admins can have compromised sessions. Wrap sensitive Server Actions with a per-user rate limit (e.g. `@upstash/ratelimit` backed by Upstash Redis) to cap, say, product deletions/archives to a sane number per minute — cheap protection against a compromised session or a runaway script.

### 5.5 Database Connection Pooling
Next.js Server Actions on serverless (Vercel) can spin up many concurrent Postgres connections. Use **PgBouncer** (built into Supabase's pooled connection string, or Neon's pooled endpoint) for the `DATABASE_URL` used at runtime, and keep a *separate* direct (unpooled) `DIRECT_URL` for running `prisma migrate`:

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")   // pooled, for the app at runtime
  directUrl = env("DIRECT_URL")     // direct, for migrations only
}
```

### 5.6 Automated Testing for Admin Logic
- Unit test `assertAdmin()` with a mocked session for both whitelisted and non-whitelisted emails.
- Integration test the full `createProduct` → `revalidateTag` → storefront-visible flow, asserting a Draft product never appears in a public `findMany` query regardless of cache state.
- Test the stock-decrement race condition (Section 5.2) with two concurrent simulated requests against a test database.

### 5.7 Health Check Endpoint
```ts
// app/api/health/route.ts
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return Response.json({ status: 'ok' });
  } catch {
    return Response.json({ status: 'error' }, { status: 503 });
  }
}
```
Point an uptime monitor at this so a database outage is caught before a customer reports a broken checkout.

---

## 6. Security & Data-Integrity Checklist

- [ ] Every Server Action under `/admin` calls `assertAdmin()` as its first line — no exceptions, including "read-only" admin queries that expose customer PII (shipping addresses, emails).
- [ ] `middleware.ts` matcher is scoped to `/admin/:path*` only — do not accidentally gate the public storefront.
- [ ] Cloudinary upload signatures are minted server-side only after `assertAdmin()` succeeds, preventing anonymous upload abuse of your Cloudinary quota.
- [ ] Product hard-delete is disabled at the application layer; expose only "Archive" (`status: ARCHIVED`) in the UI, matching the `onDelete: Restrict` constraint on `OrderItem → Product`.
- [ ] All monetary fields use `Decimal` (never `Float`) in Prisma to avoid floating-point rounding errors in totals.
- [ ] `priceAtPurchase` is written once at order-creation time and never recomputed from the live `Product.basePrice`.
