import { prisma } from '@/lib/prisma';
import { assertAdmin } from '@/lib/auth/assertAdmin';
import ProductFormClient from './product-form-client';

export default async function NewProductPage() {
  await assertAdmin();

  // Fetch or seed initial categories if none exist
  let categories = await prisma.category.findMany({
    orderBy: { name: 'asc' },
  });

  if (categories.length === 0) {
    await prisma.category.createMany({
      data: [
        { name: 'Vintage Cameras', slug: 'vintage-cameras' },
        { name: 'Retro Gaming', slug: 'retro-gaming' },
        { name: 'Vinyl Records', slug: 'vinyl-records' },
        { name: 'Antique Instruments', slug: 'antique-instruments' },
      ],
      skipDuplicates: true,
    });

    categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
    });
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Create New Product</h1>
        <p className="text-sm text-muted-foreground">
          Fill in product details, assign stock, and upload product imagery.
        </p>
      </div>

      <ProductFormClient categories={categories} />
    </div>
  );
}
