'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { assertAdmin } from '@/lib/auth/assertAdmin';

const CouponSchema = z.object({
  code: z.string().min(2).max(30).transform((v) => v.toUpperCase().trim()),
  discountType: z.enum(['PERCENTAGE', 'FLAT_AMOUNT', 'FREE_SHIPPING']),
  discountValue: z.coerce.number().min(0),
  minOrderValue: z.coerce.number().min(0).optional().nullable(),
  usageLimit: z.coerce.number().int().min(1).optional().nullable(),
  expiresAt: z.string().optional().nullable(),
});

export async function createCoupon(formData: FormData) {
  const actorEmail = await assertAdmin();

  const rawData = {
    code: formData.get('code'),
    discountType: formData.get('discountType'),
    discountValue: formData.get('discountValue'),
    minOrderValue: formData.get('minOrderValue') || null,
    usageLimit: formData.get('usageLimit') || null,
    expiresAt: formData.get('expiresAt') || null,
  };

  const validated = CouponSchema.safeParse(rawData);
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', '),
    };
  }

  const { code, discountType, discountValue, minOrderValue, usageLimit, expiresAt } = validated.data;

  try {
    const coupon = await prisma.coupon.create({
      data: {
        code,
        discountType,
        discountValue,
        minOrderValue: minOrderValue ?? null,
        usageLimit: usageLimit ?? null,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorEmail,
        action: 'COUPON_CREATED',
        entityType: 'Coupon',
        entityId: coupon.id,
        summary: `Created coupon "${coupon.code}" (${coupon.discountType}: ${coupon.discountValue})`,
      },
    });

    revalidatePath('/admin/coupons');
    return { success: true, coupon };
  } catch (error: any) {
    if (error?.code === 'P2002') {
      return { success: false, error: 'A coupon with this code already exists.' };
    }
    return { success: false, error: error?.message || 'Failed to create coupon.' };
  }
}

export async function toggleCouponStatus(couponId: string, isActive: boolean) {
  const actorEmail = await assertAdmin();

  try {
    const coupon = await prisma.coupon.update({
      where: { id: couponId },
      data: { isActive },
    });

    await prisma.auditLog.create({
      data: {
        actorEmail,
        action: 'COUPON_STATUS_TOGGLED',
        entityType: 'Coupon',
        entityId: coupon.id,
        summary: `Toggled coupon "${coupon.code}" to ${isActive ? 'active' : 'inactive'}`,
      },
    });

    revalidatePath('/admin/coupons');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error?.message || 'Failed to toggle coupon status.' };
  }
}

export async function deleteCoupon(couponId: string) {
  const actorEmail = await assertAdmin();

  try {
    const coupon = await prisma.coupon.delete({
      where: { id: couponId },
    });

    await prisma.auditLog.create({
      data: {
        actorEmail,
        action: 'COUPON_DELETED',
        entityType: 'Coupon',
        entityId: couponId,
        summary: `Deleted coupon "${coupon.code}"`,
      },
    });

    revalidatePath('/admin/coupons');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error?.message || 'Failed to delete coupon.' };
  }
}

export async function validateCoupon(code: string, subtotal: number) {
  if (!code) {
    return { success: false, error: 'Please enter a coupon code.' };
  }

  const cleanCode = code.toUpperCase().trim();
  const coupon = await prisma.coupon.findUnique({
    where: { code: cleanCode },
  });

  if (!coupon || !coupon.isActive) {
    return { success: false, error: 'Invalid or inactive coupon code.' };
  }

  if (coupon.expiresAt && new Date() > new Date(coupon.expiresAt)) {
    return { success: false, error: 'This coupon code has expired.' };
  }

  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    return { success: false, error: 'This coupon code usage limit has been reached.' };
  }

  if (coupon.minOrderValue && subtotal < Number(coupon.minOrderValue)) {
    return {
      success: false,
      error: `Minimum order value of $${Number(coupon.minOrderValue).toFixed(2)} required for this coupon.`,
    };
  }

  let discountAmount = 0;
  if (coupon.discountType === 'PERCENTAGE') {
    discountAmount = (subtotal * Number(coupon.discountValue)) / 100;
  } else if (coupon.discountType === 'FLAT_AMOUNT') {
    discountAmount = Math.min(subtotal, Number(coupon.discountValue));
  } else if (coupon.discountType === 'FREE_SHIPPING') {
    discountAmount = 0; // Free shipping flag
  }

  return {
    success: true,
    code: coupon.code,
    discountType: coupon.discountType,
    discountValue: Number(coupon.discountValue),
    discountAmount: Math.round(discountAmount * 100) / 100,
  };
}
