import { prisma } from '@/lib/prisma';
import { assertAdmin } from '@/lib/auth/assertAdmin';
import { CouponManagerClient } from './coupon-manager-client';

export const dynamic = 'force-dynamic';

export default async function AdminCouponsPage() {
  await assertAdmin();

  const coupons = await prisma.coupon.findMany({
    orderBy: { createdAt: 'desc' },
  });

  const formattedCoupons = coupons.map((c) => ({
    id: c.id,
    code: c.code,
    discountType: c.discountType,
    discountValue: Number(c.discountValue),
    minOrderValue: c.minOrderValue ? Number(c.minOrderValue) : null,
    usageLimit: c.usageLimit,
    usedCount: c.usedCount,
    isActive: c.isActive,
    expiresAt: c.expiresAt ? c.expiresAt.toISOString() : null,
    createdAt: c.createdAt.toISOString(),
  }));

  return <CouponManagerClient coupons={formattedCoupons} />;
}
