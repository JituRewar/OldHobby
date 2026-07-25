'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { assertAdmin } from '@/lib/auth/assertAdmin';
import { ShippingStatus, PaymentStatus } from '@/types';

export async function updateOrderStatus(
  orderId: string,
  shippingStatus: ShippingStatus
) {
  const actorEmail = await assertAdmin();

  try {
    const order = await prisma.order.update({
      where: { id: orderId },
      data: { shippingStatus },
    });

    await prisma.auditLog.create({
      data: {
        actorEmail,
        action: 'ORDER_SHIPPING_STATUS_UPDATED',
        entityType: 'Order',
        entityId: orderId,
        summary: `Changed shipping status for Order #${orderId.slice(-6)} to ${shippingStatus}`,
      },
    });

    revalidatePath('/admin/orders');
    revalidatePath('/admin');

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error?.message || 'Failed to update shipping status.' };
  }
}

export async function updatePaymentStatus(
  orderId: string,
  paymentStatus: PaymentStatus
) {
  const actorEmail = await assertAdmin();

  try {
    const order = await prisma.order.update({
      where: { id: orderId },
      data: { paymentStatus },
    });

    await prisma.auditLog.create({
      data: {
        actorEmail,
        action: 'ORDER_PAYMENT_STATUS_UPDATED',
        entityType: 'Order',
        entityId: orderId,
        summary: `Changed payment status for Order #${orderId.slice(-6)} to ${paymentStatus}`,
      },
    });

    revalidatePath('/admin/orders');
    revalidatePath('/admin');

    return { success: true };
  } catch (error: any) {
    return { success: false, error: error?.message || 'Failed to update payment status.' };
  }
}

export async function seedSampleOrder() {
  const actorEmail = await assertAdmin();

  // Find or create a published product to attach as line item
  let product = await prisma.product.findFirst({
    where: { status: 'PUBLISHED' },
  });

  if (!product) {
    let category = await prisma.category.findFirst();
    if (!category) {
      category = await prisma.category.create({
        data: { name: 'Vintage Cameras', slug: 'vintage-cameras' },
      });
    }

    product = await prisma.product.create({
      data: {
        title: '1974 Canon AE-1 35mm SLR Camera',
        slug: '1974-canon-ae1-camera',
        description: 'Classic 35mm film camera in pristine working condition with 50mm f/1.8 lens.',
        basePrice: 349.99,
        discountPrice: 299.99,
        sku: 'CAM-CANON-1974',
        stockQuantity: 4,
        status: 'PUBLISHED',
        isFeatured: true,
        categoryId: category.id,
        images: {
          create: [
            {
              url: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?q=80&w=800&auto=format&fit=crop',
              altText: 'Canon AE-1',
              displayOrder: 0,
            },
          ],
        },
      },
    });
  }

  const sampleOrder = await prisma.order.create({
    data: {
      guestName: 'Jitu Rewar',
      guestEmail: 'jiturewar9@gmail.com',
      shippingAddress: '42 Vintage Hobby Way, Suite 100, San Francisco, CA 94107',
      totalAmount: 299.99,
      paymentStatus: 'PAID',
      shippingStatus: 'PENDING',
      razorpayOrderId: `rzp_order_${Date.now()}`,
      items: {
        create: [
          {
            productId: product.id,
            quantity: 1,
            priceAtPurchase: 299.99, // Snapshot price!
          },
        ],
      },
    },
  });

  await prisma.auditLog.create({
    data: {
      actorEmail,
      action: 'SAMPLE_ORDER_SEEDED',
      entityType: 'Order',
      entityId: sampleOrder.id,
      summary: `Created sample order #${sampleOrder.id.slice(-6)} for testing`,
    },
  });

  revalidatePath('/admin/orders');
  revalidatePath('/admin');

  return { success: true, orderId: sampleOrder.id };
}
