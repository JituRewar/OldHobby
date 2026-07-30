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
    sku: product.sku,
    description: product.description,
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
    sku: p.sku,
    description: p.description,
  }));

  const isSale = !!product.discountPrice && Number(product.discountPrice) < Number(product.basePrice);
  const isOutOfStock = product.stockQuantity <= 0;

  return (
    <div className="max-w-container-max mx-auto pt-32 pb-24 px-margin-mobile md:px-margin-desktop text-[#1B1B1B]">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2.5 text-[10px] font-label uppercase tracking-widest text-[#5e5e5e] mb-12">
        <Link href="/" className="hover:text-primary transition-colors">Home</Link>
        <span className="opacity-40">/</span>
        <Link href="/products" className="hover:text-primary transition-colors">Catalog</Link>
        {product.category && (
          <>
            <span className="opacity-40">/</span>
            <Link href={`/products?category=${product.category.slug}`} className="hover:text-primary transition-colors">
              {product.category.name}
            </Link>
          </>
        )}
        <span className="opacity-40">/</span>
        <span className="text-primary font-bold truncate max-w-[120px] sm:max-w-xs">{product.title}</span>
      </nav>

      {/* Main PDP Grid (Gallery + Information Panel) */}
      <div className="grid gap-12 lg:grid-cols-2 items-start">
        {/* Left Column: Image Gallery */}
        <ProductGallery images={formattedProduct.images} title={product.title} />

        {/* Right Column: Product Info */}
        <div className="space-y-8 lg:pl-6">
          <div className="space-y-3">
            {product.category && (
              <span className="font-label text-[10px] uppercase tracking-[0.3em] text-[#264e3d] font-bold block">
                {product.category.name}
              </span>
            )}
            <h1 className="font-display text-4xl sm:text-5xl leading-tight font-normal text-primary">
              {product.title}
            </h1>
            <p className="font-label text-[10px] uppercase tracking-[0.2em] text-[#5e5e5e]">SKU: {product.sku}</p>
          </div>

          {/* Pricing & Stock Badges */}
          <div className="flex items-baseline gap-4">
            {isSale ? (
              <>
                <span className="font-display text-3xl font-normal text-primary">
                  {formatPrice(Number(product.discountPrice))}
                </span>
                <span className="font-body text-base text-[#5e5e5e] line-through">
                  {formatPrice(Number(product.basePrice))}
                </span>
                <span className="rounded-full bg-[#264e3d]/10 px-3.5 py-1.5 text-[10px] font-label uppercase tracking-wider text-[#264e3d] font-bold">
                  Save {formatPrice(Number(product.basePrice) - Number(product.discountPrice))}
                </span>
              </>
            ) : (
              <span className="font-display text-3xl font-normal text-primary">
                {formatPrice(Number(product.basePrice))}
              </span>
            )}
          </div>

          {/* Availability Badge */}
          <div>
            {isOutOfStock ? (
              <span className="inline-flex items-center gap-2 rounded-full bg-rose-500/10 px-3.5 py-1.5 text-[10px] font-label uppercase tracking-widest text-rose-600 font-bold">
                Sold Out
              </span>
            ) : product.stockQuantity <= 5 ? (
              <span className="inline-flex items-center gap-2 rounded-full bg-amber-500/10 px-3.5 py-1.5 text-[10px] font-label uppercase tracking-widest text-amber-600 font-bold">
                Low Stock — Only {product.stockQuantity} Left
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3.5 py-1.5 text-[10px] font-label uppercase tracking-widest text-[#264e3d] font-bold">
                In Stock & Ready to Ship
              </span>
            )}
          </div>

          {/* Interactive Stepper & Add to Cart Island */}
          <PdpInteractivePanel product={formattedProduct} />

          {/* Value Props & Trust Checks */}
          <div className="rounded-[28px] bg-white border border-primary/5 p-8 space-y-4 text-[12px] text-[#5e5e5e] shadow-[0_4px_30px_rgba(0,0,0,0.01)]">
            <div className="flex items-center gap-3 font-semibold text-primary">
              <ShieldCheck className="h-4 w-4 text-[#264e3d]" /> Inspected Vintage Authenticity Guarantee
            </div>
            <div className="flex items-center gap-3 font-semibold text-primary">
              <Truck className="h-4 w-4 text-[#264e3d]" /> Ships in Shock-Proof Archival Packaging
            </div>
            <div className="flex items-center gap-3 font-semibold text-primary">
              <RefreshCw className="h-4 w-4 text-[#264e3d]" /> 30-Day Inspection Return Window
            </div>
          </div>

          {/* Description Section */}
          <div className="space-y-4 pt-8 border-t border-primary/10">
            <h3 className="font-display text-lg text-primary font-normal">Product Details & Specs</h3>
            <p className="font-body text-sm text-secondary font-light leading-relaxed whitespace-pre-line">
              {product.description}
            </p>
          </div>
        </div>
      </div>

      {/* Related Products Section */}
      {formattedRelated.length > 0 && (
        <section className="space-y-12 pt-24 border-t border-primary/10 mt-16">
          <div className="text-center md:text-left">
            <span className="font-label text-[10px] uppercase tracking-[0.4em] text-[#5e5e5e] mb-4 block font-bold">Related Pieces</span>
            <h2 className="font-display text-3xl md:text-4xl italic font-normal text-primary">
              More from {product.category?.name}
            </h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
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
