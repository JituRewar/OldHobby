'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { assertAdmin } from '@/lib/auth/assertAdmin';
import { slugify } from '@/lib/slugify';

export async function createCategory(name: string, posterUrl: string | null = null, showInShopByFit: boolean = false) {
  const actorEmail = await assertAdmin();

  const trimmed = name.trim();
  if (!trimmed || trimmed.length < 2) {
    return { success: false, error: 'Category name must be at least 2 characters.' };
  }

  const slug = slugify(trimmed);

  try {
    const existing = await prisma.category.findUnique({
      where: { slug },
    });

    if (existing) {
      return { success: false, error: 'A category with this name already exists.' };
    }

    if (showInShopByFit) {
      const activeCount = await prisma.category.count({
        where: { showInShopByFit: true },
      });

      if (activeCount >= 3) {
        return {
          success: false,
          error: 'You already have 3 categories featured in "Shop by Fit". Please uncheck one of them first.',
        };
      }
    }

    const category = await prisma.category.create({
      data: {
        name: trimmed,
        slug,
        posterUrl,
        showInShopByFit,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorEmail,
        action: 'CATEGORY_CREATED',
        entityType: 'Category',
        entityId: category.id,
        summary: `Created category "${category.name}" (${category.slug})`,
      },
    });

    revalidatePath('/products');
    revalidatePath('/');
    revalidatePath('/admin/categories');
    revalidatePath('/admin/products');

    return { success: true, category };
  } catch (error: any) {
    return { success: false, error: error?.message || 'Failed to create category.' };
  }
}

export async function updateCategory(
  id: string,
  data: { name: string; posterUrl: string | null; showInShopByFit: boolean }
) {
  const actorEmail = await assertAdmin();

  const nameTrimmed = data.name.trim();
  if (!nameTrimmed || nameTrimmed.length < 2) {
    return { success: false, error: 'Category name must be at least 2 characters.' };
  }

  const slug = slugify(nameTrimmed);

  try {
    // Check if another category has the same slug
    const existing = await prisma.category.findFirst({
      where: {
        slug,
        id: { not: id },
      },
    });

    if (existing) {
      return { success: false, error: 'A category with this name already exists.' };
    }

    if (data.showInShopByFit) {
      const activeCount = await prisma.category.count({
        where: {
          showInShopByFit: true,
          id: { not: id },
        },
      });

      if (activeCount >= 3) {
        return {
          success: false,
          error: 'You already have 3 categories featured in "Shop by Fit". Please uncheck one of them first.',
        };
      }
    }

    const category = await prisma.category.update({
      where: { id },
      data: {
        name: nameTrimmed,
        slug,
        posterUrl: data.posterUrl,
        showInShopByFit: data.showInShopByFit,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorEmail,
        action: 'CATEGORY_UPDATED',
        entityType: 'Category',
        entityId: category.id,
        summary: `Updated category "${category.name}" (showInShopByFit: ${category.showInShopByFit})`,
      },
    });

    revalidatePath('/products');
    revalidatePath('/');
    revalidatePath('/admin/categories');
    revalidatePath('/admin/products');

    return { success: true, category };
  } catch (error: any) {
    return { success: false, error: error?.message || 'Failed to update category.' };
  }
}

export async function deleteCategory(categoryId: string) {
  const actorEmail = await assertAdmin();

  try {
    // Prevent deleting the system "Archive" category
    const categoryToClose = await prisma.category.findUnique({
      where: { id: categoryId },
      select: { slug: true }
    });
    if (categoryToClose?.slug === 'archive') {
      return {
        success: false,
        error: 'Cannot delete the system "Archive" category.',
      };
    }

    const activeProductCount = await prisma.product.count({
      where: {
        categoryId,
        status: { not: 'ARCHIVED' },
      },
    });

    if (activeProductCount > 0) {
      return {
        success: false,
        error: `Cannot delete category because ${activeProductCount} active products are tagged with it. Re-assign active products first.`,
      };
    }

    const archivedProductCount = await prisma.product.count({
      where: {
        categoryId,
        status: 'ARCHIVED',
      },
    });

    if (archivedProductCount > 0) {
      // Find or create a default "Archive" category to move the archived products to
      let archiveCategory = await prisma.category.findUnique({
        where: { slug: 'archive' },
      });

      if (!archiveCategory) {
        archiveCategory = await prisma.category.create({
          data: {
            name: 'Archive',
            slug: 'archive',
            showInShopByFit: false,
          },
        });
      }

      // Reassign all archived products under the current category to the system "Archive" category
      await prisma.product.updateMany({
        where: {
          categoryId,
          status: 'ARCHIVED',
        },
        data: {
          categoryId: archiveCategory.id,
        },
      });
    }

    const category = await prisma.category.delete({
      where: { id: categoryId },
    });

    await prisma.auditLog.create({
      data: {
        actorEmail,
        action: 'CATEGORY_DELETED',
        entityType: 'Category',
        entityId: categoryId,
        summary: `Deleted category "${category.name}"`,
      },
    });

    revalidatePath('/products');
    revalidatePath('/');
    revalidatePath('/admin/categories');
    revalidatePath('/admin/products');

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error?.message || 'Failed to delete category.' };
  }
}
