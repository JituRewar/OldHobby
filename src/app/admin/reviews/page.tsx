import { prisma } from '@/lib/prisma';
import { assertAdmin } from '@/lib/auth/assertAdmin';
import { ReviewModerationClient } from './review-moderation-client';

export const dynamic = 'force-dynamic';

export default async function AdminReviewsPage() {
  await assertAdmin();

  const reviews = await prisma.review.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      product: {
        select: {
          id: true,
          title: true,
          slug: true,
        },
      },
    },
  });

  const formattedReviews = reviews.map((r) => ({
    id: r.id,
    productId: r.productId,
    productTitle: r.product.title,
    productSlug: r.product.slug,
    authorName: r.authorName,
    authorEmail: r.authorEmail,
    rating: r.rating,
    comment: r.comment,
    isVerified: r.isVerified,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
  }));

  return <ReviewModerationClient reviews={formattedReviews} />;
}
