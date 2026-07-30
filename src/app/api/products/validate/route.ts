import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const idsString = searchParams.get('ids') || '';

    if (!idsString.trim()) {
      return NextResponse.json({ validIds: [] });
    }

    const ids = idsString.split(',').filter(Boolean);

    const products = await prisma.product.findMany({
      where: {
        id: { in: ids },
        status: 'PUBLISHED',
      },
      select: {
        id: true,
      },
    });

    const validIds = products.map((p) => p.id);

    return NextResponse.json({ validIds });
  } catch (error: any) {
    return NextResponse.json({ validIds: [], error: error?.message }, { status: 500 });
  }
}
