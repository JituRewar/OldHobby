import { prisma } from '@/lib/prisma';
import { assertAdmin } from '@/lib/auth/assertAdmin';
import { CategoryManagerClient } from './category-manager-client';

export const dynamic = 'force-dynamic';

export default async function AdminCategoriesPage() {
  await assertAdmin();

  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: { products: true },
      },
    },
  });

  return <CategoryManagerClient initialCategories={categories} />;
}
