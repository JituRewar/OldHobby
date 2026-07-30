import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { CatalogProductCard } from '@/components/storefront/catalog-product-card';

export const revalidate = 60;

type SearchParams = {
  category?: string;
  q?: string;
};

export default async function ProductCatalogPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const activeCategorySlug = params.category;
  const q = params.q;

  let dbCategories: any[] = [];
  let dbProducts: any[] = [];

  try {
    const [fetchedCategories, fetchedProducts] = await Promise.all([
      prisma.category.findMany({
        where: {
          NOT: { slug: 'archive' },
        },
        orderBy: { name: 'asc' },
      }),
      prisma.product.findMany({
        where: {
          status: 'PUBLISHED',
          ...(activeCategorySlug ? { category: { slug: activeCategorySlug } } : {}),
          ...(q ? {
            OR: [
              { title: { contains: q, mode: 'insensitive' } },
              { description: { contains: q, mode: 'insensitive' } },
              { category: { name: { contains: q, mode: 'insensitive' } } },
            ],
          } : {}),
        },
        orderBy: { createdAt: 'desc' },
        include: {
          category: true,
          images: { orderBy: { displayOrder: 'asc' } },
        },
      }),
    ]);

    dbCategories = fetchedCategories;
    dbProducts = fetchedProducts;
  } catch (error) {
    console.error('Error fetching catalog data:', error);
  }

  // Active Category Name calculation
  const activeCategoryObj = dbCategories.find((c) => c.slug === activeCategorySlug);
  const catalogTitle = q
    ? `Search Results for "${q}"`
    : activeCategoryObj
      ? activeCategoryObj.name
      : 'Shop All';

  return (
    <main className="max-w-container-max mx-auto px-6 md:px-margin-desktop flex flex-col md:flex-row min-h-screen pt-28 pb-32 font-body text-on-background">
      {/* SideNavBar Categories */}
      <aside className="hidden md:flex flex-col gap-6 py-10 h-full w-64 pr-gutter sticky top-24 shrink-0">
        <div className="mb-4">
          <h2 className="font-display text-2xl text-primary mb-1 font-normal">Categories</h2>
          <p className="font-label text-xs text-secondary uppercase tracking-widest">Curated Selection</p>
        </div>

        <ul className="flex flex-col gap-5 font-label text-sm">
          <li>
            <Link
              href="/products"
              className={`transition-all cursor-pointer ${!activeCategorySlug && !q
                ? 'font-bold text-primary underline underline-offset-8'
                : 'text-secondary hover:text-primary'
                }`}
            >
              All T-Shirts
            </Link>
          </li>
          {dbCategories.map((cat) => {
            const isActive = activeCategorySlug === cat.slug;
            return (
              <li key={cat.id}>
                <Link
                  href={`/products?category=${cat.slug}`}
                  className={`transition-all cursor-pointer ${isActive
                    ? 'font-bold text-primary underline underline-offset-8'
                    : 'text-secondary hover:text-primary'
                    }`}
                >
                  {cat.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </aside>

      {/* Product Grid Section */}
      <section className="flex-1 py-10 md:pl-gutter">
        <div className="flex justify-between items-baseline mb-12 border-b border-primary/10 pb-6">
          <h1 className="font-display text-3xl md:text-5xl text-primary font-normal">{catalogTitle}</h1>
          <p className="font-label text-xs uppercase tracking-widest text-secondary">
            Showing {dbProducts.length} {dbProducts.length === 1 ? 'product' : 'products'}
          </p>
        </div>

        {q && (
          <div className="mb-6 flex items-center gap-2">
            <span className="text-xs font-label text-secondary uppercase tracking-wider">
              Filtered by search
            </span>
            <Link
              href={activeCategorySlug ? `/products?category=${activeCategorySlug}` : "/products"}
              className="text-xs font-label text-accent uppercase tracking-wider hover:underline flex items-center gap-1"
            >
              (Clear Search <span className="material-symbols-outlined text-[12px] inline-block align-middle">close</span>)
            </Link>
          </div>
        )}

        {dbProducts.length === 0 ? (
          <div className="py-20 text-center space-y-4 bg-surface-container-low border border-primary/5 p-12">
            <span className="material-symbols-outlined !text-4xl text-secondary/40">inventory_2</span>
            <h3 className="font-display text-2xl text-primary">No Products Found</h3>
            <p className="font-body text-xs text-secondary max-w-sm mx-auto">
              There are no published products in this category yet. Check back soon!
            </p>
            <div className="pt-2">
              <Link
                href="/products"
                className="font-label text-[11px] uppercase tracking-widest text-accent border-b border-accent pb-1"
              >
                View All T-Shirts
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-16 gap-x-gutter">
            {dbProducts.map((product) => (
              <CatalogProductCard
                key={product.id}
                product={{
                  id: product.id,
                  slug: product.slug,
                  title: product.title,
                  basePrice: Number(product.basePrice),
                  discountPrice: product.discountPrice ? Number(product.discountPrice) : null,
                  stockQuantity: product.stockQuantity,
                  isFeatured: product.isFeatured,
                  category: product.category ? { name: product.category.name, slug: product.category.slug } : null,
                  images: product.images.map((img: any) => ({ url: img.url })),
                  sku: product.sku,
                  description: product.description,
                }}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
