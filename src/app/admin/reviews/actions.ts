'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { assertAdmin } from '@/lib/auth/assertAdmin';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

const ReviewInputSchema = z.object({
  productId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().min(5, 'Review must be at least 5 characters').max(1000),
  authorName: z.string().min(2, 'Name is required'),
  authorEmail: z.string().email('Valid email is required'),
});

export async function submitReview(formData: FormData) {
  const session = await getServerSession(authOptions);

  const rawData = {
    productId: formData.get('productId'),
    rating: formData.get('rating'),
    comment: formData.get('comment'),
    authorName: formData.get('authorName') || session?.user?.name || 'Verified Buyer',
    authorEmail: formData.get('authorEmail') || session?.user?.email || 'buyer@oldhobby.com',
  };

  const validated = ReviewInputSchema.safeParse(rawData);
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', '),
    };
  }

  const { productId, rating, comment, authorName, authorEmail } = validated.data;

  try {
    // Check if user has purchased this product
    let isVerified = false;
    if (authorEmail) {
      const pastOrder = await prisma.order.findFirst({
        where: {
          OR: [
            { guestEmail: authorEmail },
            { user: { email: authorEmail } },
          ],
          items: {
            some: { productId },
          },
        },
      });
      if (pastOrder) {
        isVerified = true;
      }
    }

    const review = await prisma.review.create({
      data: {
        productId,
        userId: session?.user ? (session.user as any).id : null,
        rating,
        comment,
        authorName,
        authorEmail,
        isVerified,
        status: 'APPROVED', // Auto-approved for immediate display
      },
      include: {
        product: { select: { slug: true } },
      },
    });

    revalidatePath(`/products/${review.product.slug}`);

    return {
      success: true,
      message: 'Thank you for your review! It has been published successfully.',
      reviewId: review.id,
    };
  } catch (error: any) {
    return { success: false, error: error?.message || 'Failed to submit review.' };
  }
}

export async function approveReview(reviewId: string) {
  const actorEmail = await assertAdmin();

  try {
    const review = await prisma.review.update({
      where: { id: reviewId },
      data: { status: 'APPROVED' },
      include: { product: true },
    });

    await prisma.auditLog.create({
      data: {
        actorEmail,
        action: 'REVIEW_APPROVED',
        entityType: 'Review',
        entityId: reviewId,
        summary: `Approved review by ${review.authorName} for product "${review.product.title}"`,
      },
    });

    revalidatePath(`/products/${review.product.slug}`);
    revalidatePath('/admin/reviews');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error?.message || 'Failed to approve review.' };
  }
}

export async function rejectReview(reviewId: string) {
  const actorEmail = await assertAdmin();

  try {
    const review = await prisma.review.update({
      where: { id: reviewId },
      data: { status: 'REJECTED' },
      include: { product: true },
    });

    await prisma.auditLog.create({
      data: {
        actorEmail,
        action: 'REVIEW_REJECTED',
        entityType: 'Review',
        entityId: reviewId,
        summary: `Rejected review by ${review.authorName}`,
      },
    });

    revalidatePath(`/products/${review.product.slug}`);
    revalidatePath('/admin/reviews');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error?.message || 'Failed to reject review.' };
  }
}

export async function deleteReview(reviewId: string) {
  const actorEmail = await assertAdmin();

  try {
    const review = await prisma.review.delete({
      where: { id: reviewId },
    });

    await prisma.auditLog.create({
      data: {
        actorEmail,
        action: 'REVIEW_DELETED',
        entityType: 'Review',
        entityId: reviewId,
        summary: `Deleted review from ${review.authorName}`,
      },
    });

    revalidatePath('/admin/reviews');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error?.message || 'Failed to delete review.' };
  }
}
