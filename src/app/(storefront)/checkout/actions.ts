'use server';

import { z } from 'zod';
import { revalidatePath, revalidateTag } from 'next/cache';
import { prisma } from '@/lib/prisma';

const OrderInputSchema = z.object({
  guestName: z.string().min(2, 'Name must be at least 2 characters'),
  guestEmail: z.string().email('Must be a valid email address'),
  shippingAddress: z.string().min(10, 'Please enter a complete shipping address'),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().positive(),
      })
    )
    .min(1, 'Cart cannot be empty'),
});

export async function createOrder(formData: FormData) {
  const rawItems = formData.get('items') as string;
  let parsedItems = [];
  try {
    parsedItems = rawItems ? JSON.parse(rawItems) : [];
  } catch {
    return { success: false, error: 'Invalid cart items payload' };
  }

  const rawData = {
    guestName: formData.get('guestName'),
    guestEmail: formData.get('guestEmail'),
    shippingAddress: formData.get('shippingAddress'),
    items: parsedItems,
  };

  const validated = OrderInputSchema.safeParse(rawData);
  if (!validated.success) {
    return {
      success: false,
      error: validated.error.errors.map((e) => e.message).join(', '),
    };
  }

  const data = validated.data;

  try {
    const result = await prisma.$transaction(async (tx) => {
      let calculatedTotal = 0;
      const lineItemData = [];

      for (const item of data.items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId, status: 'PUBLISHED' },
        });

        if (!product) {
          throw new Error(`Product not found or no longer published.`);
        }

        if (product.stockQuantity < item.quantity) {
          throw new Error(`Insufficient stock for "${product.title}". Only ${product.stockQuantity} remaining.`);
        }

        const unitPrice = product.discountPrice ? Number(product.discountPrice) : Number(product.basePrice);
        calculatedTotal += unitPrice * item.quantity;

        lineItemData.push({
          productId: product.id,
          quantity: item.quantity,
          priceAtPurchase: unitPrice,
        });

        await tx.product.update({
          where: { id: product.id },
          data: {
            stockQuantity: { decrement: item.quantity },
          },
        });
      }

      const couponCode = formData.get('couponCode') as string | null;
      let discountAmount = 0;

      if (couponCode) {
        const cleanCode = couponCode.toUpperCase().trim();
        const coupon = await tx.coupon.findUnique({
          where: { code: cleanCode, isActive: true },
        });

        if (coupon) {
          if (coupon.discountType === 'PERCENTAGE') {
            discountAmount = (calculatedTotal * Number(coupon.discountValue)) / 100;
          } else if (coupon.discountType === 'FLAT_AMOUNT') {
            discountAmount = Math.min(calculatedTotal, Number(coupon.discountValue));
          } else if (coupon.discountType === 'FREE_SHIPPING') {
            discountAmount = 0;
          }

          await tx.coupon.update({
            where: { id: coupon.id },
            data: { usedCount: { increment: 1 } },
          });
        }
      }

      const shippingCost = calculatedTotal >= 150 || couponCode === 'FREESHIP' ? 0 : 15;
      const finalTotal = Math.max(0, calculatedTotal + shippingCost - discountAmount);

      const order = await tx.order.create({
        data: {
          guestName: data.guestName,
          guestEmail: data.guestEmail,
          shippingAddress: data.shippingAddress,
          totalAmount: finalTotal,
          discountAmount: Math.round(discountAmount * 100) / 100,
          couponCode: couponCode ? couponCode.toUpperCase().trim() : null,
          paymentStatus: 'PAID',
          shippingStatus: 'PENDING',
          razorpayOrderId: `order_local_${Date.now()}`,
          items: {
            create: lineItemData,
          },
        },
      });

      return order;
    });

    revalidateTag('products');
    revalidatePath('/products');
    revalidatePath('/admin/orders');
    revalidatePath('/admin');

    return { success: true, orderId: result.id };
  } catch (error: any) {
    return { success: false, error: error?.message || 'Failed to place order.' };
  }
}
