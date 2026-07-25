import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { assertAdmin } from '@/lib/auth/assertAdmin';
import ProductFormClient from '../../new/product-form-client';

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await assertAdmin();
  const { id } = await params;

  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: {
        images: { orderBy: { displayOrder: 'asc' } },
      },
    }),
    prisma.category.findMany({
      orderBy: { name: 'asc' },
    }),
  ]);

  if (!product) {
    notFound();
  }

  const formattedProduct = {
    id: product.id,
    title: product.title,
    description: product.description,
    basePrice: Number(product.basePrice),
    discountPrice: product.discountPrice ? Number(product.discountPrice) : null,
    sku: product.sku,
    stockQuantity: product.stockQuantity,
    categoryId: product.categoryId,
    status: product.status,
    isFeatured: product.isFeatured,
    images: product.images.map((img) => ({
      url: img.url,
      altText: img.altText,
      displayOrder: img.displayOrder,
    })),
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Edit Product</h1>
        <p className="text-sm text-muted-foreground">
          Update listing details, status, stock, and imagery for {product.title}.
        </p>
      </div>

      <ProductFormClient categories={categories} initialData={formattedProduct} />
    </div>
  );
}
