import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') || '';

  if (!q.trim()) {
    return NextResponse.json({ products: [] });
  }

  try {
    const products = await prisma.product.findMany({
      where: {
        status: 'PUBLISHED',
        OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } },
          { category: { name: { contains: q, mode: 'insensitive' } } },
        ],
      },
      take: 6,
      select: {
        id: true,
        title: true,
        slug: true,
        basePrice: true,
        discountPrice: true,
        category: { select: { name: true } },
        images: { orderBy: { displayOrder: 'asc' }, take: 1 },
      },
    });

    const formatted = products.map((p) => ({
      ...p,
      basePrice: Number(p.basePrice),
      discountPrice: p.discountPrice ? Number(p.discountPrice) : null,
    }));

    return NextResponse.json({ products: formatted });
  } catch (error: any) {
    return NextResponse.json({ products: [], error: error?.message }, { status: 500 });
  }
}
