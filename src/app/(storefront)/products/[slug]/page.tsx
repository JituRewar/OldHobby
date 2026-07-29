import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { formatPrice } from '@/lib/utils';
import { ProductGallery } from '@/components/storefront/product-gallery';
import { PdpInteractivePanel } from '@/components/storefront/pdp-interactive-panel';
import { ProductCard } from '@/components/storefront/product-card';
import { PdpReviewSection } from '@/components/storefront/pdp-review-section';
import { RecentlyViewed } from '@/components/storefront/recently-viewed';
import { ShieldCheck, Truck, RefreshCw, Sparkles, ChevronRight } from 'lucide-react';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug, status: 'PUBLISHED' },
    select: { title: true, description: true, images: { take: 1 } },
  });

  if (!product) {
    return {
      title: 'Product Not Found — OldHobby',
    };
  }

  const primaryImage = product.images[0]?.url;

  return {
    title: `${product.title} — OldHobby Collectibles`,
    description: product.description.slice(0, 160),
    openGraph: {
      title: product.title,
      description: product.description.slice(0, 160),
      images: primaryImage ? [{ url: primaryImage }] : [],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug, status: 'PUBLISHED' },
    include: {
      category: true,
      images: { orderBy: { displayOrder: 'asc' } },
    },
  });

  if (!product) {
    notFound();
  }

  const [relatedProducts, approvedReviews] = await Promise.all([
    prisma.product.findMany({
      where: {
        status: 'PUBLISHED',
        categoryId: product.categoryId,
        id: { not: product.id },
      },
      take: 4,
      include: {
        category: true,
        images: { orderBy: { displayOrder: 'asc' } },
      },
    }),
    prisma.review.findMany({
      where: {
        productId: product.id,
        status: 'APPROVED',
      },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  const formattedProduct = {
    id: product.id,
    slug: product.slug,
    title: product.title,
    basePrice: Number(product.basePrice),
    discountPrice: product.discountPrice ? Number(product.discountPrice) : null,
    stockQuantity: product.stockQuantity,
    images: product.images.map((img) => ({ url: img.url, altText: img.altText })),
  };

  const formattedRelated = relatedProducts.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    basePrice: Number(p.basePrice),
    discountPrice: p.discountPrice ? Number(p.discountPrice) : null,
    stockQuantity: p.stockQuantity,
    isFeatured: p.isFeatured,
    category: p.category ? { name: p.category.name, slug: p.category.slug } : null,
    images: p.images.map((img) => ({ url: img.url, altText: img.altText })),
  }));

  const isSale = !!product.discountPrice && Number(product.discountPrice) < Number(product.basePrice);
  const isOutOfStock = product.stockQuantity <= 0;

  return (
    <div className="space-y-12 font-body max-w-container-max mx-auto pt-28 pb-16 px-6 md:px-margin-desktop">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/products" className="hover:text-foreground transition-colors">Catalog</Link>
        {product.category && (
          <>
            <ChevronRight className="h-3 w-3" />
            <Link href={`/products?category=${product.category.slug}`} className="hover:text-foreground transition-colors">
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronRight className="h-3 w-3" />
        <span className="text-foreground font-semibold truncate max-w-xs">{product.title}</span>
      </nav>

      {/* Main PDP Grid (Gallery + Information Panel) */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Left Column: Image Gallery */}
        <ProductGallery images={formattedProduct.images} title={product.title} />

        {/* Right Column: Product Info */}
        <div className="space-y-6">
          <div className="space-y-2">
            {product.category && (
              <span className="text-xs font-bold uppercase tracking-wider text-primary">
                {product.category.name}
              </span>
            )}
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
              {product.title}
            </h1>
            <p className="text-xs font-mono text-muted-foreground">SKU: {product.sku}</p>
          </div>

          {/* Pricing & Stock Badges */}
          <div className="flex items-baseline gap-3">
            {isSale ? (
              <>
                <span className="text-3xl font-black text-emerald-600">
                  {formatPrice(Number(product.discountPrice))}
                </span>
                <span className="text-lg text-muted-foreground line-through">
                  {formatPrice(Number(product.basePrice))}
                </span>
                <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-bold text-emerald-600">
                  Save {formatPrice(Number(product.basePrice) - Number(product.discountPrice))}
                </span>
              </>
            ) : (
              <span className="text-3xl font-black text-foreground">
                {formatPrice(Number(product.basePrice))}
              </span>
            )}
          </div>

          {/* Availability Badge */}
          <div>
            {isOutOfStock ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive/10 px-3 py-1 text-xs font-bold text-destructive">
                Sold Out — Out of Stock
              </span>
            ) : product.stockQuantity <= 5 ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-600">
                <Sparkles className="h-3.5 w-3.5" /> Low Stock: Only {product.stockQuantity} Left
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-600">
                In Stock & Ready to Ship
              </span>
            )}
          </div>

          {/* Interactive Stepper & Add to Cart Island */}
          <PdpInteractivePanel product={formattedProduct} />

          {/* Value Props & Trust Checks */}
          <div className="rounded-2xl bg-muted/40 p-4 border border-border space-y-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-2.5 text-foreground font-semibold">
              <ShieldCheck className="h-4 w-4 text-primary" /> Inspected Vintage Authenticity Guarantee
            </div>
            <div className="flex items-center gap-2.5 text-foreground font-semibold">
              <Truck className="h-4 w-4 text-primary" /> Ships in Shock-Proof Archival Packaging
            </div>
            <div className="flex items-center gap-2.5 text-foreground font-semibold">
              <RefreshCw className="h-4 w-4 text-primary" /> 30-Day Inspection Return Window
            </div>
          </div>

          {/* Description Section */}
          <div className="space-y-2 pt-4 border-t border-border">
            <h3 className="font-bold text-sm text-foreground">Product Details & Specs</h3>
            <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
              {product.description}
            </p>
          </div>
        </div>
      </div>

      {/* Related Products Section */}
      {formattedRelated.length > 0 && (
        <section className="space-y-6 pt-12 border-t border-border">
          <h2 className="text-2xl font-extrabold text-foreground tracking-tight">
            Related Items in {product.category?.name}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {formattedRelated.map((related) => (
              <ProductCard key={related.id} product={related} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed History */}
      <RecentlyViewed
        currentProduct={{
          id: product.id,
          slug: product.slug,
          title: product.title,
          basePrice: Number(product.basePrice),
          discountPrice: product.discountPrice ? Number(product.discountPrice) : null,
          image: product.images[0]?.url,
        }}
      />

      {/* Customer Reviews Section */}
      <PdpReviewSection
        productId={product.id}
        reviews={approvedReviews.map((r) => ({
          id: r.id,
          authorName: r.authorName,
          rating: r.rating,
          comment: r.comment,
          isVerified: r.isVerified,
          createdAt: r.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
