import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import { AccountClient } from '@/components/storefront/account-client';

export const dynamic = 'force-dynamic';

export default async function AccountPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    redirect('/login?callbackUrl=/account');
  }

  const userEmail = session.user.email;

  const orders = await prisma.order.findMany({
    where: {
      OR: [
        { guestEmail: userEmail },
        { user: { email: userEmail } },
      ],
    },
    orderBy: { createdAt: 'desc' },
    include: {
      items: {
        include: {
          product: {
            select: {
              title: true,
              slug: true,
              images: { orderBy: { displayOrder: 'asc' }, take: 1 },
            },
          },
        },
      },
    },
  });

  return <AccountClient userEmail={userEmail} initialOrders={orders} />;
}

