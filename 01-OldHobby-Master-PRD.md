Product Requirements Document (PRD)
OldHobby — E-commerce Website — V1

Website Name: OldHobby Owner: You (Single Seller) Starting Category: T-Shirts only (with multiple sub-categories within T-Shirts — e.g. Graphic Tees, Plain Tees, Oversized, Full Sleeve, etc. — expandable to new top-level categories later) Tech Stack: Next.js Status: Pre-launch (no domain yet, product upload & internal use phase)

1. Overview

OldHobby is a full-featured e-commerce website for a single seller, starting with T-Shirts only. Within T-Shirts, products are organized into multiple categories (e.g. Graphic Tees, Plain Tees, Oversized, Full Sleeve) so the catalog stays organized even while selling just one product type — and new top-level product types can be added later without rearchitecting. Built in Next.js so it can be developed and tested locally/on a staging URL before a domain is purchased and the site is publicly launched.

Phase 1 goal: Get the platform functional enough to upload, organize, and manage the full product catalog — even before public launch. Phase 2 goal: Open it to real customers with full storefront, checkout, and marketing features.

2. Goals & Non-Goals

Goals

Let you (admin) upload and manage products easily, including images, variants, stock, and pricing.
Give customers a smooth browsing, search, cart, and checkout experience.
Support growth features: reviews, wishlist, coupons, and recommendations — from day one.
Be built in a way that a domain + payment gateway + shipping integration can be "switched on" later without rearchitecting (V1 launches with COD only).

Non-Goals (for V1)

Multi-vendor / marketplace support (explicitly single-seller only).
Native mobile app (responsive web only).
International currency/multi-language support.
3. User Roles
Role	Description
Admin (You)	Manages products, orders, coupons, inventory, and views analytics.
Customer	Browses, searches, adds to cart/wishlist, checks out, leaves reviews, tracks orders.
Guest	Can browse and add to cart, but must sign up/login to checkout.
4. Core Features (V1 — Full-Featured)
4.1 Product Catalog & Discovery
Product listing grid with pagination or infinite scroll
Product detail page: images (gallery/zoom), description, price, variants (size/color/etc.), stock status
Category structure: every product (T-shirt) is uploaded by admin with a category tag (e.g. Graphic Tees, Oversized, Plain Tees). Each product shows up ONLY under the category it was tagged with — both on its own category page and in that category's section on the homepage.
Homepage category sections: the homepage shows one section per category, each displaying the latest 5–10 uploads in that category (most recently added first). As admin uploads more products in a category, the homepage section automatically updates to show the newest ones.
Dedicated category page per category, showing the full list of products in that category (not just the latest 5–10 shown on the homepage)
Search bar with autosuggest
Filters: price range, size, color, rating, availability, sort (price, newest, popularity)
"Related products" and "You may also like" recommendation section
4.2 Cart & Checkout
Add to cart, update quantity, remove item
Persistent cart (saved even if user logs out and returns — via DB for logged-in users, local storage for guests)
Apply coupon/discount code at checkout
Order summary with tax/shipping breakdown (placeholder logic until shipping/payment integrated)
Multi-step or single-page checkout: shipping address → payment → review → confirm
Guest checkout option + login/signup checkout option
4.3 Payments — COD Only for V1
No payment gateway integration initially. Checkout supports Cash on Delivery (COD) only.
Payment gateway (Razorpay recommended for India) is a future addition — the checkout flow should be built so a payment step can be inserted later without redesigning the order flow, but it is explicitly out of scope for now.
Order confirmation & order status handling still applies (Placed → Confirmed → Shipped → Delivered), just without any online payment status to track for now.
4.4 Wishlist
Add/remove products to wishlist
Wishlist page with "move to cart" option
Persistent across sessions for logged-in users
4.5 Ratings & Reviews
Star rating + written review per product
Only verified buyers can review (optional toggle)
Review moderation from admin panel (approve/delete)
Average rating displayed on product cards & detail page
4.6 Coupons & Discounts
Admin can create coupon codes: flat discount, % discount, min order value, expiry date, usage limit
Auto-apply or manual code entry at checkout
Free shipping coupon type
4.7 Recommendations
"Related products" (same category/tags)
"Frequently bought together" (optional, based on order data)
"Recently viewed" (based on browsing history, stored client-side or per-user)
4.8 User Accounts
Signup/login (email + password, optionally Google OAuth)
Profile management: name, email, addresses (multiple saved addresses), phone
Order history with order status tracking (Placed → Confirmed → Shipped → Delivered → Cancelled/Returned)
Password reset via email
4.9 Admin Panel
Product management: add/edit/delete, bulk upload (CSV/Excel import ideal for initial catalog upload), image upload, stock/inventory tracking, low-stock alerts
Order management: view orders, update status, generate invoice
Coupon management (see 4.6)
Review moderation (see 4.5)
Basic analytics dashboard: total sales, top products, recent orders, low stock items
Category/sub-category management
Real-time sync with main website: any product added, edited, or deleted (or stock/price changed) from the admin panel is immediately reflected on the storefront. Since both admin panel and storefront read from the same database, this is automatic — no separate "publish" step needed (unless you later want a draft/published toggle for products still being prepped).
Restricted access (whitelisted emails only):
Only 2–3 pre-approved email addresses (you + business partners) can log into /admin
No public admin signup — access is granted only by manually adding an email to the whitelist (e.g. an ALLOWED_ADMIN_EMAILS list in the database or environment config)
Login can still use email/password or Google OAuth, but after login the system checks the email against the whitelist before granting access to any /admin/* route
Anyone not on the whitelist trying to reach /admin gets redirected to the regular site (or an "access denied" page) — never shown an error that reveals whether admin exists
(Optional, recommended) Each admin login is logged (who + when) for accountability since multiple people will have access
(Optional, future) Role distinction between "Owner" (you, full access) and "Partner" (limited access — e.g. can manage products/orders but not delete the whole catalog or change other admins)
4.10 Notifications
Order confirmation email
Order status update emails (shipped/delivered)
Low stock alert to admin
(Optional later) SMS/WhatsApp order updates
4.11 SEO & Performance (important since Next.js supports this well)
SSR/ISR for product pages for SEO
Dynamic meta tags per product/category
Sitemap.xml and robots.txt generation
Image optimization (Next.js Image component)
Fast page loads (target Lighthouse score 90+)
5. Suggested Page List
Page	Path (example)
Home	/
Product Listing (category/sub-category)	/category/[slug]
Product Detail	/product/[slug]
Search Results	/search
Cart	/cart
Checkout	/checkout
Order Confirmation	/order/[id]/success
Wishlist	/wishlist
Login / Signup	/login, /signup
My Account / Orders	/account, /account/orders
Admin Dashboard	/admin
Admin Products	/admin/products
Admin Orders	/admin/orders
Admin Coupons	/admin/coupons
6. High-Level Data Models
Product: id, name, slug, description, category, price, discountPrice, images[], variants[], stock, ratingAvg, ratingCount, tags[], createdAt
Category: id, name, slug, parentCategory (for sub-categories)
User: id, name, email, passwordHash, addresses[], role (customer/admin), isAdminWhitelisted (bool, checked against the whitelist at login time)
Order: id, userId, items[], totalAmount, discount, shippingAddress, paymentStatus, orderStatus, createdAt
Cart: userId/guestSessionId, items[] (productId, qty, variant)
Review: id, productId, userId, rating, comment, verifiedBuyer, status (approved/pending)
Coupon: id, code, type (flat/percent), value, minOrderValue, expiryDate, usageLimit, usedCount
Wishlist: userId, productIds[]
7. Suggested Tech Stack (Next.js ecosystem)
Frontend/Backend: Next.js (App Router), React
Styling: Tailwind CSS
Database: PostgreSQL (via Prisma ORM) or MongoDB (via Mongoose) — Postgres recommended for relational order/product data
Auth: NextAuth.js (Auth.js) — with a custom signIn callback that checks the logged-in user's email against a whitelist before allowing access to /admin/* routes; enforced again in middleware so it can't be bypassed by directly hitting an admin URL
Image storage: Cloudinary or AWS S3
Payments: None for V1 (COD only). Razorpay (India) to be added in a future phase once ready to accept online payments.
Email: Resend or Nodemailer
Hosting (pre-domain phase): Vercel free tier with a .vercel.app subdomain — perfect for your "no domain yet" phase
Admin bulk upload: CSV/Excel parsing via papaparse or xlsx
8. Phased Rollout Plan
Phase	What it includes
Phase 0 (Now)	Build product catalog + admin panel first, so you can start uploading products immediately, even without a domain (use Vercel's free subdomain)
Phase 1	Add cart, wishlist, reviews, coupons, customer accounts
Phase 2	Integrate real payment gateway (currently COD-only) + shipping logic
Phase 3	Buy domain, go live, connect analytics (Google Analytics/Meta Pixel), set up email/SMS notifications
Phase 4 (Future)	Consider multi-vendor support, mobile app, recommendation engine using order history
9. Success Metrics (post-launch)
Conversion rate (visits → orders)
Cart abandonment rate
Average order value
Repeat purchase rate
Page load speed / Core Web Vitals
10. Decisions Made / Still Open

Decided:

✅ Starting category: T-Shirts only, organized into multiple sub-categories (variant types will mainly be Size and Color)
✅ Payments: COD only for V1 — payment gateway added in a future phase
✅ Blog/content section for SEO: decision deferred — to be revisited once the working website (catalog + storefront + admin) is complete and functional