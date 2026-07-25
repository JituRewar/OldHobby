import Link from 'next/link';
import Image from 'next/image';
import { prisma } from '@/lib/prisma';
import { ProductCard } from '@/components/storefront/product-card';
import { Button } from '@/components/ui/button';
import {
  IconsaxCamera,
  IconsaxGamepad,
  IconsaxDisc,
  IconsaxMusic,
  IconsaxSparkles,
  IconsaxShieldCheck,
} from '@/components/ui/iconsax';
import { SVGatorAuthenticityBadge, SVGatorSyncPulseRing } from '@/components/ui/animated-svg';
import { ArrowRight } from 'lucide-react';

export default async function StorefrontHomePage() {
  // Query published featured products
  let featuredProducts = await prisma.product.findMany({
    where: {
      status: 'PUBLISHED',
    },
    orderBy: { createdAt: 'desc' },
    take: 8,
    include: {
      category: true,
      images: { orderBy: { displayOrder: 'asc' } },
    },
  });

  // Convert Decimal types for client props
  const formattedProducts = featuredProducts.map((p) => ({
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

  const categories = [
    { name: 'Vintage Cameras', slug: 'vintage-cameras', icon: IconsaxCamera, count: '35mm, SLR, Rangefinders' },
    { name: 'Retro Gaming', slug: 'retro-gaming', icon: IconsaxGamepad, count: '16-Bit Consoles & Handhelds' },
    { name: 'Vinyl Records', slug: 'vinyl-records', icon: IconsaxDisc, count: 'Audiophile Pressings & Decks' },
    { name: 'Antique Instruments', slug: 'antique-instruments', icon: IconsaxMusic, count: 'Acoustic & Rare Strings' },
  ];

  return (
    <div className="space-y-16 font-satoshi">
      {/* Hero Banner Section */}
      <section className="relative overflow-hidden rounded-[32px] bg-[#020617] border border-[#1e293b] shadow-token-4">
        <div className="absolute inset-0 bg-gradient-to-r from-[#020617] via-[#020617]/90 to-transparent z-10" />

        {/* Background Image */}
        <div className="absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?q=80&w=1600&auto=format&fit=crop"
            alt="Vintage Hobby Gear"
            fill
            priority
            className="object-cover object-center opacity-30"
          />
        </div>

        {/* Hero Content */}
        <div className="relative z-20 max-w-2xl p-8 sm:p-12 md:p-16 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-sky-500/10 px-4 py-1.5 text-[11px] font-extrabold text-sky-400 border border-sky-500/30">
            <IconsaxSparkles size={14} className="animate-pulse text-sky-400" /> Hand-Curated Vintage Marketplace
          </div>

          <h1 className="text-4xl font-black tracking-tight sm:text-6xl text-white leading-[1.08]">
            Timeless Gear. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-indigo-300 to-sky-300">
              Restored for a Lifetime.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed font-normal">
            Discover authenticated 35mm film cameras, pristine retro gaming consoles, original vinyl pressings, and rare antique instruments—each mechanically tested and ready for your collection.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 pt-2">
            <Button asChild size="lg" className="font-extrabold rounded-full bg-sky-500 text-slate-950 hover:bg-sky-400 shadow-token-3 h-12 text-sm px-6">
              <Link href="/products">
                Shop Curated Catalog <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="font-extrabold rounded-full border-slate-700 text-white hover:bg-slate-900 h-12 text-sm px-6">
              <Link href="/products?category=vintage-cameras">
                Explore Cameras
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Category Tiles Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black text-white tracking-tight">Browse by Category</h2>
            <p className="text-xs text-slate-400">Select a specialized vintage category to view listing specs</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {categories.map((cat) => {
            const IconComponent = cat.icon;
            return (
              <Link
                key={cat.slug}
                href={`/products?category=${cat.slug}`}
                className="group relative p-6 rounded-[24px] bg-[#020617] border border-[#1e293b] hover:border-sky-500/50 transition-all duration-200 shadow-token-1 hover:shadow-token-2 flex flex-col justify-between space-y-4 focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <div className="h-12 w-12 rounded-[16px] bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center group-hover:bg-sky-500 group-hover:text-slate-950 transition-colors duration-200">
                  <IconComponent size={26} />
                </div>
                <div>
                  <h3 className="font-extrabold text-white text-base group-hover:text-sky-400 transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 font-semibold">{cat.count}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black text-white tracking-tight">Featured Listings</h2>
            <p className="text-xs text-slate-400">Hand-selected vintage gear ready for instant checkout</p>
          </div>
          <Link href="/products" className="text-xs font-bold text-sky-400 hover:text-sky-300 flex items-center gap-1.5 focus-visible:ring-2 focus-visible:ring-sky-400 rounded px-2 py-1">
            View Full Catalog ({formattedProducts.length}) <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {formattedProducts.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-slate-800 p-12 text-center space-y-4 bg-slate-950/60">
            <div className="mx-auto h-12 w-12 rounded-full bg-slate-900 flex items-center justify-center text-slate-400 border border-slate-800">
              <IconsaxShieldCheck size={24} />
            </div>
            <p className="font-bold text-white">Catalog items being published by admin...</p>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Sign in to the Admin Dashboard to create and publish products. Published items appear here instantly without manual cache-busting.
            </p>
            <Button asChild variant="outline" size="sm" className="rounded-full border-slate-700 text-sky-400">
              <Link href="/admin/products/new">Add Product in Admin</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {formattedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Story / Authenticity Banner */}
      <section className="rounded-[32px] bg-slate-900/80 p-8 sm:p-12 border border-[#1e293b] flex flex-col md:flex-row items-center justify-between gap-8 shadow-token-2">
        <div className="space-y-3 max-w-xl">
          <div className="flex items-center gap-2">
            <SVGatorAuthenticityBadge size={28} />
            <span className="text-[11px] font-black uppercase tracking-wider text-sky-400">The OldHobby Guarantee</span>
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight">Every item mechanically tested & graded</h2>
          <p className="text-xs text-slate-300 leading-relaxed font-normal">
            We don&apos;t deal in untested estate sales. Every 35mm rangefinder, vintage synth, and retro console listed on OldHobby undergoes shutter speed accuracy checks, optical element inspection, and full functional testing.
          </p>
        </div>
        <Button asChild size="lg" className="font-extrabold rounded-full bg-white text-slate-950 hover:bg-slate-200 shrink-0 h-12 text-sm px-6">
          <Link href="/products">Browse Inspected Gear</Link>
        </Button>
      </section>
    </div>
  );
}

