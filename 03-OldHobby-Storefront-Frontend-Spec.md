# OldHobby — Customer Storefront & Cart State: UI/UX + State Management Spec

**Owner:** Lead Frontend Engineer
**Companion to:** OldHobby Master PRD
**Stack:** Next.js (App Router) · Tailwind CSS · Shadcn UI · Zustand

---

## 1. Component Tree

### 1.1 Global Shell (applies to all storefront routes)

```
app/(storefront)/layout.tsx
├── <SiteHeader />                 (Server Component: logo, nav links, category dropdown)
│   └── <CartTrigger />            (Client — reads item count from Zustand, opens drawer)
├── {children}                     (route-specific page content)
├── <CartDrawer />                 (Client — Shadcn Sheet, mounted once at layout level)
└── <SiteFooter />                 (Server Component: links, brand values)
```

### 1.2 `/` — Homepage

```
app/(storefront)/page.tsx                     [Server Component]
├── <HeroBanner />                            [Server] — static/CMS-lite content
├── <FeaturedProductGrid products={...} />    [Server] — fetches isFeatured/newest via Prisma
│   └── <ProductCard product={p} />           [Server, per item]
│       └── <AddToCartButton productId />     [Client island — only interactive leaf]
├── <CategoryTiles categories={...} />        [Server]
└── <BrandValuesSection />                    [Server] — static "OldHobby" story copy
```

### 1.3 `/products` — Catalog

```
app/(storefront)/products/page.tsx            [Server Component, reads searchParams]
├── <CatalogFilterBar />                      [Client — writes to URL searchParams]
│   ├── <CategoryFilter />
│   ├── <PriceRangeFilter />
│   ├── <StockStatusFilter />
│   └── <SortDropdown />
├── <ProductGrid products={filteredProducts} /> [Server]
│   └── <ProductCard product={p} />            [Server]
│       └── <AddToCartButton productId />       [Client island]
└── <PaginationControls />                     [Client — writes ?page= to URL]
```

### 1.4 `/products/[slug]` — Product Detail Page (PDP)

```
app/(storefront)/products/[slug]/page.tsx     [Server Component]
├── <ProductGallery images={...} />           [Client — carousel/zoom interaction]
├── <ProductInfoPanel>                        [Server, wraps client leaves]
│   ├── <StockBadge stockQuantity />           [Server]
│   ├── <PriceDisplay base discount />         [Server]
│   ├── <QuantitySelector />                   [Client — local state, clamps to stock]
│   └── <AddToCartButton productId qty />      [Client island]
├── <ProductDescription />                     [Server]
└── <RelatedProducts categoryId />              [Server]
```

### 1.5 `/cart` — Full Cart Page

```
app/(storefront)/cart/page.tsx                [Client Component — reads Zustand store]
├── <CartItemRow item={i} />                  [Client, per item]
│   ├── QuantityStepper (calls updateQuantity)
│   └── RemoveButton (calls removeItem)
├── <CartSummary subtotal total />            [Client — derived from store]
└── <CheckoutCTA />                            [Client — navigates to /checkout]
```

**Server/Client boundary principle:** Data-fetching and static presentation stay Server Components (zero JS shipped). Only components that touch `useState`, `useEffect`, browser storage, or the Zustand store are marked `'use client'` — kept as small "islands" (e.g., `<AddToCartButton />`) rather than making entire pages client-rendered.

---

## 2. Global Cart State — Zustand Architecture

### 2.1 Store Definition

```ts
// lib/store/cart-store.ts
'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface CartItem {
  productId: string;
  slug: string;
  title: string;
  price: number;          // price snapshot at time of adding
  imageUrl: string;
  quantity: number;
  maxStock: number;       // clamp guard, refreshed on cart open if desired
}

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void;
  removeItem: (productId: string) => void;
  changeQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  subtotal: () => number;
  itemCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item, quantity = 1) => {
        set((state) => {
          const existing = state.items.find((i) => i.productId === item.productId);

          if (existing) {
            const nextQty = Math.min(existing.quantity + quantity, existing.maxStock);
            return {
              items: state.items.map((i) =>
                i.productId === item.productId ? { ...i, quantity: nextQty } : i
              ),
            };
          }

          return {
            items: [...state.items, { ...item, quantity: Math.min(quantity, item.maxStock) }],
          };
        });
      },

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((i) => i.productId !== productId),
        }));
      },

      changeQuantity: (productId, quantity) => {
        set((state) => ({
          items: state.items
            .map((i) =>
              i.productId === productId
                ? { ...i, quantity: Math.max(1, Math.min(quantity, i.maxStock)) }
                : i
            )
            // auto-remove if somehow driven to 0 via direct input
            .filter((i) => i.quantity > 0),
        }));
      },

      clearCart: () => set({ items: [] }),

      subtotal: () =>
        get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),

      itemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    {
      name: 'oldhobby-cart', // LocalStorage key
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }), // don't persist derived fns
    }
  )
);
```

### 2.2 Usage in an Island Component

```tsx
// components/storefront/add-to-cart-button.tsx
'use client';

import { useCartStore } from '@/lib/store/cart-store';

export function AddToCartButton({ product, quantity = 1 }: { product: ProductForCart; quantity?: number }) {
  const addItem = useCartStore((s) => s.addItem);

  return (
    <button
      onClick={() =>
        addItem(
          {
            productId: product.id,
            slug: product.slug,
            title: product.title,
            price: product.discountPrice ?? product.basePrice,
            imageUrl: product.images[0]?.url,
            maxStock: product.stockQuantity,
          },
          quantity
        )
      }
      disabled={product.stockQuantity === 0}
      className="..."
    >
      {product.stockQuantity === 0 ? 'Out of Stock' : 'Add to Cart'}
    </button>
  );
}
```

### 2.3 Hydration Safety Note

Zustand's `persist` middleware reads `localStorage` only on the client, which means the server-rendered cart count is always `0` on first paint. To avoid a hydration mismatch flash, gate the visible cart badge behind a `mounted` guard:

```tsx
'use client';
import { useEffect, useState } from 'react';
import { useCartStore } from '@/lib/store/cart-store';

export function CartTrigger() {
  const [mounted, setMounted] = useState(false);
  const itemCount = useCartStore((s) => s.itemCount());

  useEffect(() => setMounted(true), []);

  return <button>Cart ({mounted ? itemCount : 0})</button>;
}
```

---

## 3. Search & Filtering Architecture (URL SearchParams)

### 3.1 Principle

All catalog state — category, price range, stock filter, sort, page — lives in the **URL**, not in client component state. This makes filtered views bookmarkable/shareable (`/products?category=vintage&sort=price_asc&page=2`), keeps the page a Server Component (SSR + SEO-friendly), and avoids any client/server state duplication.

### 3.2 Server Component Reads `searchParams`

```tsx
// app/(storefront)/products/page.tsx
import { prisma } from '@/lib/prisma';

type SearchParams = {
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  stock?: 'in' | 'out';
  sort?: 'newest' | 'price_asc' | 'price_desc';
  page?: string;
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const page = Number(params.page ?? '1');
  const pageSize = 24;

  const where = {
    status: 'PUBLISHED' as const,
    ...(params.category && { category: { slug: params.category } }),
    ...(params.stock === 'in' && { stockQuantity: { gt: 0 } }),
    ...(params.stock === 'out' && { stockQuantity: { equals: 0 } }),
    ...((params.minPrice || params.maxPrice) && {
      basePrice: {
        ...(params.minPrice && { gte: Number(params.minPrice) }),
        ...(params.maxPrice && { lte: Number(params.maxPrice) }),
      },
    }),
  };

  const orderBy =
    params.sort === 'price_asc'
      ? { basePrice: 'asc' as const }
      : params.sort === 'price_desc'
      ? { basePrice: 'desc' as const }
      : { createdAt: 'desc' as const }; // "newest" default

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { images: { orderBy: { displayOrder: 'asc' }, take: 1 }, category: true },
    }),
    prisma.product.count({ where }),
  ]);

  return (
    <>
      <CatalogFilterBar />
      <ProductGrid products={products} />
      <PaginationControls total={total} pageSize={pageSize} currentPage={page} />
    </>
  );
}
```

### 3.3 Client Filter Bar Writes to the URL

```tsx
// components/storefront/catalog-filter-bar.tsx
'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useCallback } from 'react';

export function CatalogFilterBar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const setParam = useCallback(
    (key: string, value: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value === null) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
      params.delete('page'); // reset pagination whenever a filter changes
      router.push(`${pathname}?${params.toString()}`);
    },
    [router, pathname, searchParams]
  );

  return (
    <div className="flex gap-4">
      <select onChange={(e) => setParam('category', e.target.value || null)}>
        {/* category options */}
      </select>
      <select onChange={(e) => setParam('sort', e.target.value)}>
        <option value="newest">Newest</option>
        <option value="price_asc">Price: Low to High</option>
        <option value="price_desc">Price: High to Low</option>
      </select>
      {/* price range + stock status filters follow the same setParam pattern */}
    </div>
  );
}
```

This keeps the filter UI as the *only* client-interactive piece; every navigation triggers a fresh Server Component render with the new `searchParams`, so filtering is effectively "free" SSR pagination with no client-side data cache to keep in sync.

---

## 4. Responsive Design: Breakpoints & Key UX Details

### 4.1 Breakpoints (Tailwind defaults, used consistently)

| Breakpoint | Width | Primary Target |
|---|---|---|
| (base) | < 640px | Mobile phones |
| `sm` | ≥ 640px | Large phones / small tablets (portrait) |
| `md` | ≥ 768px | Tablets |
| `lg` | ≥ 1024px | Small laptops |
| `xl` | ≥ 1280px | Desktops |
| `2xl` | ≥ 1536px | Large desktops |

### 4.2 Layout Behavior by Viewport

| Element | Mobile (`base`–`sm`) | Desktop (`lg`+) |
|---|---|---|
| Product Grid | 2 columns (`grid-cols-2`) | 4 columns (`lg:grid-cols-4`) |
| Cart | Full-screen `Sheet` overlay, slides from bottom or right | Slide-in drawer from the right, ~400px wide, doesn't block full viewport |
| Filter Bar | Collapsed behind a "Filters" button opening a bottom `Sheet` | Persistent sidebar or inline horizontal bar, always visible |
| Nav | Hamburger menu, category list as an accordion | Full horizontal nav with hover-triggered category dropdowns |
| PDP Gallery | Swipeable single-image carousel, thumbnails as dots | Main image + vertical thumbnail strip side-by-side, no swipe needed |
| Quantity Selector + Add to Cart | Stacked vertically, Add to Cart is a full-width sticky bottom bar | Inline side-by-side, static position within the info panel |

### 4.3 Additional Frontend Recommendations for Production

Beyond the original scope, these materially affect real-world conversion and robustness:

**Accessibility (a11y)**
- All interactive elements (`<AddToCartButton />`, quantity steppers, filter controls) must be reachable via keyboard and expose proper `aria-label`s — Shadcn's Radix-based primitives handle most of this automatically, but custom components (image carousel, cart drawer) need explicit focus-trapping and `aria-live` regions for cart-count updates.
- Color contrast for price/discount badges checked against WCAG AA, not just brand aesthetics.
- `alt` text on `ProductImage` (already in the schema) should be enforced as required in the admin form specifically because it's also what screen-reader users rely on for the storefront.

**Loading & Empty States**
- `loading.tsx` skeleton grids for `/products` and the PDP so a slow query never shows a blank page.
- An explicit empty state for `/products?category=x` when a filter combination yields zero results ("No products match these filters" + a "Clear filters" action), rather than a silently empty grid.
- Cart empty state with a "Continue Shopping" CTA linking back to `/products`.

**Search**
- A dedicated search bar (title/SKU full-text match) separate from category filtering — Postgres `tsvector`/`pg_trgm` is sufficient pre-launch; Algolia/Meilisearch is a fast-follow if catalog size or typo-tolerance needs grow.

**Discount/Coupon Codes**
- If promotional codes are anticipated at all post-launch, reserve a `couponCode`/`discountAmount` field on `Order` now, even if the redemption UI ships later — retrofitting this into historical order data is painful.

**Reviews & Ratings (fast-follow, not launch-blocking)**
- A `Review` model (rating, comment, productId, userId/guestName) is a common next-ask after launch; flagging it here so the schema isn't designed in a way that makes adding it awkward later.

**Analytics Event Hooks**
- Fire `view_item` on PDP mount, `add_to_cart` from `<AddToCartButton />`, and `begin_checkout`/`purchase` from the checkout flow — wire these as a thin wrapper around the Zustand actions so every add/remove automatically emits the corresponding analytics event without scattering tracking calls through UI components.

**Error Boundaries**
- A route-level `error.tsx` for `/products/[slug]` distinguishing "product not found" (404-style messaging) from an actual server/database error (retry messaging) — these are different user problems and shouldn't share one generic error screen.

**SEO Extras**
- Auto-generated `sitemap.xml` (Next.js `app/sitemap.ts`) enumerating all published product slugs, and `robots.txt` disallowing `/admin` and `/cart` from indexing.
- JSON-LD `Product` structured data on the PDP (price, availability, rating if/when reviews ship) so search engines can render rich snippets.

### 4.4 Key UX Details

- **Sticky Add-to-Cart on mobile PDP:** as the user scrolls past the fold, a slim sticky bar with product thumbnail, price, and an "Add to Cart" button pins to the bottom of the viewport — this is the single highest-leverage mobile conversion pattern for PDPs.
- **Touch targets:** all interactive elements (quantity stepper buttons, filter chips, cart remove icons) maintain a minimum 44×44px hit area on touch viewports, even if visually smaller.
- **Filter Sheet vs Sidebar:** rather than hiding filters behind multiple taps, mobile uses a single "Filters (2)" button showing an active-filter count badge, opening one consolidated bottom sheet with all filter controls plus an "Apply" button that performs a single URL navigation (avoiding a re-render per filter tap).
- **Image loading:** `next/image` with `sizes` set per breakpoint (e.g., `(max-width: 768px) 50vw, 25vw` for grid cards) so mobile never downloads desktop-resolution images.
- **Cart drawer vs cart page:** the drawer (`<CartDrawer />`) is for quick review/edit without leaving the current page; the full `/cart` page is the canonical, deep-linkable view used for the "proceed to checkout" step and is what search engines/back-button navigation land on.
