'use server';

import { z } from 'zod';
import { revalidatePath, revalidateTag } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { assertAdmin } from '@/lib/auth/assertAdmin';
import { slugify } from '@/lib/slugify';

const ProductInputSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(200),
  description: z.string().min(5, 'Description must be at least 5 characters'),
  basePrice: z.coerce.number().positive('Base price must be greater than 0'),
  discountPrice: z.coerce.number().positive().optional().nullable(),
  sku: z.string().min(2, 'SKU must be at least 2 characters'),
  stockQuantity: z.coerce.number().int().min(0, 'Stock cannot be negative'),
  categoryId: z.string().min(1, 'Category is required'),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']),
  isFeatured: z.boolean().optional().default(false),
  images: z
    .array(
      z.object({
        url: z.string().min(1, 'Image URL/Path is required'),
        altText: z.string().optional().nullable(),
        displayOrder: z.number().int().default(0),
      })
    )
    .min(1, 'At least one product image is required'),
});

export async function createProduct(formData: FormData) {
  const actorEmail = await assertAdmin();

  const rawImages = formData.get('images') as string;
  let parsedImages = [];
  try {
    parsedImages = rawImages ? JSON.parse(rawImages) : [];
  } catch {
    return { success: false, error: 'Invalid images data payload' };
  }

  const rawData = {
    title: formData.get('title'),
    description: formData.get('description'),
    basePrice: formData.get('basePrice'),
    discountPrice: formData.get('discountPrice') ? formData.get('discountPrice') : null,
    sku: formData.get('sku'),
    stockQuantity: formData.get('stockQuantity'),
    categoryId: formData.get('categoryId'),
    status: formData.get('status') || 'DRAFT',
    isFeatured: formData.get('isFeatured') === 'true' || formData.get('isFeatured') === 'on',
    images: parsedImages,
  };

  const validated = ProductInputSchema.safeParse(rawData);
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', '),
    };
  }

  const data = validated.data;
  const slug = slugify(data.title);

  try {
    const product = await prisma.product.create({
      data: {
        title: data.title,
        slug,
        description: data.description,
        basePrice: data.basePrice,
        discountPrice: data.discountPrice,
        sku: data.sku,
        stockQuantity: data.stockQuantity,
        categoryId: data.categoryId,
        status: data.status,
        isFeatured: data.isFeatured,
        images: {
          create: data.images.map((img, idx) => ({
            url: img.url,
            altText: img.altText || data.title,
            displayOrder: img.displayOrder ?? idx,
          })),
        },
      },
    });

    // Write to AuditLog
    await prisma.auditLog.create({
      data: {
        actorEmail,
        action: 'PRODUCT_CREATED',
        entityType: 'Product',
        entityId: product.id,
        summary: `Created product "${product.title}" (${product.sku}) - Base Price: $${product.basePrice}`,
      },
    });

    // Revalidate storefront and admin caches
    revalidateTag('products');
    revalidatePath('/');
    revalidatePath('/products');
    revalidatePath(`/products/${slug}`);
    revalidatePath('/admin/products');
    revalidatePath('/admin');

    return { success: true, productId: product.id, slug };
  } catch (error: any) {
    if (error?.code === 'P2002') {
      return { success: false, error: 'A product with this SKU or Slug already exists.' };
    }
    return { success: false, error: error?.message || 'Failed to create product.' };
  }
}

export async function updateProduct(productId: string, formData: FormData) {
  const actorEmail = await assertAdmin();

  const rawImages = formData.get('images') as string;
  let parsedImages = [];
  try {
    parsedImages = rawImages ? JSON.parse(rawImages) : [];
  } catch {
    return { success: false, error: 'Invalid images data payload' };
  }

  const rawData = {
    title: formData.get('title'),
    description: formData.get('description'),
    basePrice: formData.get('basePrice'),
    discountPrice: formData.get('discountPrice') ? formData.get('discountPrice') : null,
    sku: formData.get('sku'),
    stockQuantity: formData.get('stockQuantity'),
    categoryId: formData.get('categoryId'),
    status: formData.get('status') || 'DRAFT',
    isFeatured: formData.get('isFeatured') === 'true' || formData.get('isFeatured') === 'on',
    images: parsedImages,
  };

  const validated = ProductInputSchema.safeParse(rawData);
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', '),
    };
  }

  const data = validated.data;
  const slug = slugify(data.title);

  try {
    await prisma.productImage.deleteMany({
      where: { productId },
    });

    const product = await prisma.product.update({
      where: { id: productId },
      data: {
        title: data.title,
        slug,
        description: data.description,
        basePrice: data.basePrice,
        discountPrice: data.discountPrice,
        sku: data.sku,
        stockQuantity: data.stockQuantity,
        categoryId: data.categoryId,
        status: data.status,
        isFeatured: data.isFeatured,
        images: {
          create: data.images.map((img, idx) => ({
            url: img.url,
            altText: img.altText || data.title,
            displayOrder: img.displayOrder ?? idx,
          })),
        },
      },
    });

    await prisma.auditLog.create({
      data: {
        actorEmail,
        action: 'PRODUCT_UPDATED',
        entityType: 'Product',
        entityId: product.id,
        summary: `Updated product "${product.title}" (${product.sku})`,
      },
    });

    revalidateTag('products');
    revalidatePath('/');
    revalidatePath('/products');
    revalidatePath(`/products/${slug}`);
    revalidatePath('/admin/products');
    revalidatePath(`/admin/products/${productId}/edit`);
    revalidatePath('/admin');

    return { success: true, productId: product.id, slug };
  } catch (error: any) {
    return { success: false, error: error?.message || 'Failed to update product.' };
  }
}

export async function updateStock(productId: string, newQuantity: number) {
  const actorEmail = await assertAdmin();

  if (newQuantity < 0) {
    return { success: false, error: 'Stock cannot be negative.' };
  }

  try {
    const product = await prisma.product.update({
      where: { id: productId },
      data: { stockQuantity: newQuantity },
      select: { slug: true, title: true },
    });

    await prisma.auditLog.create({
      data: {
        actorEmail,
        action: 'STOCK_UPDATED',
        entityType: 'Product',
        entityId: productId,
        summary: `Updated stock quantity for "${product.title}" to ${newQuantity} units`,
      },
    });

    revalidateTag('products');
    revalidatePath('/products');
    revalidatePath(`/products/${product.slug}`);
    revalidatePath('/admin/products');
    revalidatePath('/admin');

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error?.message || 'Failed to update stock.' };
  }
}

export async function toggleProductStatus(productId: string, newStatus: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED') {
  const actorEmail = await assertAdmin();

  try {
    const product = await prisma.product.update({
      where: { id: productId },
      data: { status: newStatus },
      select: { slug: true, title: true },
    });

    await prisma.auditLog.create({
      data: {
        actorEmail,
        action: 'STATUS_TOGGLED',
        entityType: 'Product',
        entityId: productId,
        summary: `Changed status of "${product.title}" to ${newStatus}`,
      },
    });

    revalidateTag('products');
    revalidatePath('/products');
    revalidatePath(`/products/${product.slug}`);
    revalidatePath('/admin/products');
    revalidatePath('/admin');

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error?.message || 'Failed to toggle status.' };
  }
}

export async function archiveProduct(productId: string) {
  const actorEmail = await assertAdmin();

  try {
    const product = await prisma.product.update({
      where: { id: productId },
      data: { status: 'ARCHIVED' },
      select: { title: true, slug: true },
    });

    await prisma.auditLog.create({
      data: {
        actorEmail,
        action: 'PRODUCT_ARCHIVED',
        entityType: 'Product',
        entityId: productId,
        summary: `Archived product "${product.title}"`,
      },
    });

    revalidateTag('products');
    revalidatePath('/products');
    revalidatePath(`/products/${product.slug}`);
    revalidatePath('/admin/products');
    revalidatePath('/admin');

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error?.message || 'Failed to archive product.' };
  }
}

export async function deleteProduct(productId: string): Promise<{ success: boolean; archived?: boolean; error?: string }> {
  const actorEmail = await assertAdmin();

  try {
    const orderItemsCount = await prisma.orderItem.count({
      where: { productId },
    });

    if (orderItemsCount > 0) {
      const res = await archiveProduct(productId);
      if (res.success) {
        return { success: true, archived: true };
      }
      return res;
    }

    const product = await prisma.product.delete({
      where: { id: productId },
      select: { title: true, slug: true },
    });

    await prisma.auditLog.create({
      data: {
        actorEmail,
        action: 'PRODUCT_DELETED',
        entityType: 'Product',
        entityId: productId,
        summary: `Deleted product "${product.title}"`,
      },
    });

    revalidateTag('products');
    revalidatePath('/products');
    revalidatePath('/admin/products');
    revalidatePath('/admin');

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error?.message || 'Failed to delete product.' };
  }
}

export async function getUploadSignature() {
  await assertAdmin();

  const timestamp = Math.round(Date.now() / 1000);
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME || 'dhnipqxa';
  const apiKey = process.env.CLOUDINARY_API_KEY || '223427882615688';
  const folder = 'oldhobby/products';

  return {
    timestamp,
    apiKey,
    cloudName,
    folder,
  };
}
